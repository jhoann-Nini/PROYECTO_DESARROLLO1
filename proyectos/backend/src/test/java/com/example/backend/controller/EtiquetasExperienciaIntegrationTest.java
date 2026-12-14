package com.example.backend.controller;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.backend.entity.Categoria;
import com.example.backend.entity.Rol;
import com.example.backend.entity.Usuario;
import com.example.backend.entity.UsuarioRol;
import com.example.backend.repository.CategoriaRepository;
import com.example.backend.repository.RolRepository;
import com.example.backend.repository.UsuarioRepository;
import com.example.backend.repository.UsuarioRolRepository;
import com.example.backend.support.TestJwtHelper;
import java.time.LocalDateTime;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

/**
 * Fase 2 del comparador con experiencia de usuarios: administración de las
 * etiquetas de experiencia (migración 039) y lista pública por categoría.
 * H2 no ejecuta los triggers: las reglas de la base las cubre
 * Migracion039EtiquetasExperienciaPostgresTest.
 */
@SpringBootTest
@Transactional
@DisplayName("Etiquetas de experiencia")
class EtiquetasExperienciaIntegrationTest {

    private static final String BASE = "/api/admin/etiquetas-experiencia";

    @Autowired private WebApplicationContext context;
    @Autowired private CategoriaRepository categoriaRepository;
    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private RolRepository rolRepository;
    @Autowired private UsuarioRolRepository usuarioRolRepository;

    private MockMvc mockMvc;
    private Categoria categoria;
    private Usuario administrador;
    private Usuario moderador;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        categoria = categoria("Móviles etiquetas " + UUID.randomUUID(), true);
        administrador = usuario("Administrador", rol("Administrador"));
        moderador = usuario("Moderador", rol("Moderador"));
    }

    @Test
    @DisplayName("Un administrador crea una etiqueta; la clave sale del aspecto y la polaridad")
    void crea201() throws Exception {
        crear(categoria.getIdCategoria(), "PANTALLA", "POSITIVA", "  Pantalla brillante ")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idCategoria").value(categoria.getIdCategoria()))
                .andExpect(jsonPath("$.nombreCategoria").value(categoria.getNombre()))
                .andExpect(jsonPath("$.clave").value("pantalla-positiva"))
                .andExpect(jsonPath("$.nombre").value("Pantalla brillante"))
                .andExpect(jsonPath("$.aspecto").value("PANTALLA"))
                .andExpect(jsonPath("$.etiquetaAspecto").value("Pantalla"))
                .andExpect(jsonPath("$.polaridad").value("POSITIVA"))
                .andExpect(jsonPath("$.activa").value(true))
                .andExpect(jsonPath("$.creadaPor").value("Administrador"));
    }

    @Test
    @DisplayName("No puede haber dos etiquetas activas del mismo aspecto y polaridad en una categoría")
    void duplicado409() throws Exception {
        crear(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "Buena batería").andExpect(status().isCreated());
        crear(categoria.getIdCategoria(), "BATERIA", "NEGATIVA", "Batería corta").andExpect(status().isCreated());

        crear(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "Batería que rinde")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("Ya hay una etiqueta activa")));
        // En otra categoría sí puede existir.
        Categoria otra = categoria("Tablets etiquetas " + UUID.randomUUID(), true);
        crear(otra.getIdCategoria(), "BATERIA", "POSITIVA", "Buena batería").andExpect(status().isCreated());
    }

    @Test
    @DisplayName("Valida aspecto, polaridad, nombre y categoría")
    void validaciones() throws Exception {
        crear(categoria.getIdCategoria(), "PRECIO", "POSITIVA", "Barato").andExpect(status().isBadRequest());
        crear(categoria.getIdCategoria(), "BATERIA", "NEUTRA", "Normal").andExpect(status().isBadRequest());
        crear(categoria.getIdCategoria(), "BATERIA", "POSITIVA", " ").andExpect(status().isBadRequest());
        crear(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "x").andExpect(status().isBadRequest());
        crear(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "a".repeat(61)).andExpect(status().isBadRequest());
        crear(999_999L, "BATERIA", "POSITIVA", "Buena batería").andExpect(status().isNotFound());
        Categoria inactiva = categoria("Inactiva " + UUID.randomUUID(), false);
        crear(inactiva.getIdCategoria(), "BATERIA", "POSITIVA", "Buena batería")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("inactiva")));
    }

    @Test
    @DisplayName("Desactivar funciona una vez y permite volver a crear el par con otra clave")
    void desactivar() throws Exception {
        long id = idDe(crear(categoria.getIdCategoria(), "CAMARA", "NEGATIVA", "Cámara floja"));

        desactivar(id)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activa").value(false))
                .andExpect(jsonPath("$.desactivadaPor").value("Administrador"))
                .andExpect(jsonPath("$.fechaDesactivacion").isNotEmpty());
        desactivar(id).andExpect(status().isConflict());
        desactivar(999_999L).andExpect(status().isNotFound());

        crear(categoria.getIdCategoria(), "CAMARA", "NEGATIVA", "Cámara decepcionante")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.clave").value("camara-negativa-2"));
    }

    @Test
    @DisplayName("Editar versiona la opción y conserva la configuración anterior para las reseñas existentes")
    void editarVersionaEtiqueta() throws Exception {
        long anterior = idDe(crear(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "Buena batería"));

        mockMvc.perform(put(BASE + "/{id}", anterior).with(como(administrador))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(cuerpo(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "Batería de larga duración")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idEtiqueta").value(org.hamcrest.Matchers.not(anterior)))
                .andExpect(jsonPath("$.clave").value("bateria-positiva-2"))
                .andExpect(jsonPath("$.nombre").value("Batería de larga duración"))
                .andExpect(jsonPath("$.activa").value(true));

        mockMvc.perform(get(BASE + "?idCategoria={id}&estado=TODAS", categoria.getIdCategoria()).with(como(administrador)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].activa").value(false))
                .andExpect(jsonPath("$[0].nombre").value("Buena batería"))
                .andExpect(jsonPath("$[1].activa").value(true))
                .andExpect(jsonPath("$[1].nombre").value("Batería de larga duración"));
    }

    @Test
    @DisplayName("La lista filtra por categoría y estado")
    void listar() throws Exception {
        long bateria = idDe(crear(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "Buena batería"));
        crear(categoria.getIdCategoria(), "CAMARA", "POSITIVA", "Buena cámara").andExpect(status().isCreated());
        desactivar(bateria).andExpect(status().isOk());
        String filtro = "?idCategoria=" + categoria.getIdCategoria();

        mockMvc.perform(get(BASE + filtro).with(como(administrador)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].clave").value("camara-positiva"));
        mockMvc.perform(get(BASE + filtro + "&estado=INACTIVAS").with(como(administrador)))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].clave").value("bateria-positiva"));
        mockMvc.perform(get(BASE + filtro + "&estado=TODAS").with(como(administrador)))
                .andExpect(jsonPath("$", hasSize(2)));
        mockMvc.perform(get(BASE + "?estado=OTRO").with(como(administrador)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Solo administradores: 401 sin token y 403 a un moderador")
    void seguridad() throws Exception {
        String cuerpo = cuerpo(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "Buena batería");
        mockMvc.perform(get(BASE)).andExpect(status().isUnauthorized());
        mockMvc.perform(post(BASE).contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(put(BASE + "/1/desactivar")).andExpect(status().isUnauthorized());
        mockMvc.perform(put(BASE + "/1").contentType(MediaType.APPLICATION_JSON).content(cuerpo(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "Buena batería")))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get(BASE).with(como(moderador))).andExpect(status().isForbidden());
        mockMvc.perform(post(BASE).with(como(moderador)).contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isForbidden());
        mockMvc.perform(put(BASE + "/1/desactivar").with(como(moderador))).andExpect(status().isForbidden());
        mockMvc.perform(put(BASE + "/1").with(como(moderador)).contentType(MediaType.APPLICATION_JSON)
                        .content(cuerpo(categoria.getIdCategoria(), "BATERIA", "POSITIVA", "Buena batería")))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("La lista pública de una categoría es anónima, solo activas, en orden y sin datos de administración")
    void listaPublica() throws Exception {
        crear(categoria.getIdCategoria(), "CAMARA", "POSITIVA", "Buena cámara").andExpect(status().isCreated());
        long negativa = idDe(crear(categoria.getIdCategoria(), "CAMARA", "NEGATIVA", "Cámara floja"));
        crear(categoria.getIdCategoria(), "BATERIA", "NEGATIVA", "Batería corta").andExpect(status().isCreated());
        desactivar(negativa).andExpect(status().isOk());

        mockMvc.perform(get("/api/categorias/{id}/etiquetas-experiencia", categoria.getIdCategoria()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].clave").value("camara-positiva"))
                .andExpect(jsonPath("$[0].etiquetaAspecto").value("Cámara"))
                .andExpect(jsonPath("$[0].polaridad").value("POSITIVA"))
                .andExpect(jsonPath("$[1].clave").value("bateria-negativa"))
                .andExpect(jsonPath("$[0].creadaPor").doesNotExist())
                .andExpect(jsonPath("$[0].activa").doesNotExist());
        mockMvc.perform(get("/api/categorias/{id}/etiquetas-experiencia", 999_999L))
                .andExpect(status().isNotFound());
    }

    private ResultActions crear(Long idCategoria, String aspecto, String polaridad, String nombre) throws Exception {
        return mockMvc.perform(post(BASE).with(como(administrador)).contentType(MediaType.APPLICATION_JSON)
                .content(cuerpo(idCategoria, aspecto, polaridad, nombre)));
    }

    private ResultActions desactivar(long id) throws Exception {
        return mockMvc.perform(put(BASE + "/" + id + "/desactivar").with(como(administrador)));
    }

    private static String cuerpo(Long idCategoria, String aspecto, String polaridad, String nombre) {
        return "{\"idCategoria\":%d,\"aspecto\":\"%s\",\"polaridad\":\"%s\",\"nombre\":\"%s\"}"
                .formatted(idCategoria, aspecto, polaridad, nombre);
    }

    private long idDe(ResultActions r) throws Exception {
        String json = r.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return Long.parseLong(json.replaceAll(".*\"idEtiqueta\":(\\d+).*", "$1"));
    }

    private RequestPostProcessor como(Usuario usuario) {
        return TestJwtHelper.jwtUsuario(usuario);
    }

    private Categoria categoria(String nombre, boolean activa) {
        Categoria c = new Categoria();
        c.setNombre(nombre);
        c.setDescripcion("Categoría de prueba");
        c.setEstado(activa);
        return categoriaRepository.save(c);
    }

    private Rol rol(String nombre) {
        return rolRepository.findByNombre(nombre).orElseGet(() -> {
            Rol r = new Rol();
            r.setNombre(nombre);
            r.setDescripcion(nombre);
            return rolRepository.save(r);
        });
    }

    private Usuario usuario(String nombre, Rol rol) {
        Usuario u = new Usuario();
        u.setNombre(nombre);
        u.setCorreo("etq_" + UUID.randomUUID() + "@tecreview.test");
        u.setSupabaseUid(UUID.randomUUID().toString());
        u.setRol(rol);
        u.setEstado(true);
        u.setFechaRegistro(LocalDateTime.now());
        u = usuarioRepository.save(u);
        UsuarioRol ur = new UsuarioRol();
        ur.setUsuario(u);
        ur.setRol(rol);
        ur.setEstado(true);
        ur.setFechaAsignacion(LocalDateTime.now());
        u.agregarRol(ur);
        usuarioRolRepository.save(ur);
        return usuarioRepository.save(u);
    }
}

