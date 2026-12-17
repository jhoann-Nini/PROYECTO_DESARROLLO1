package com.example.backend.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.backend.entity.AspectoExperiencia;
import com.example.backend.entity.Categoria;
import com.example.backend.entity.EtiquetaExperiencia;
import com.example.backend.entity.Marca;
import com.example.backend.entity.PolaridadEtiqueta;
import com.example.backend.entity.Producto;
import com.example.backend.entity.Rol;
import com.example.backend.entity.Usuario;
import com.example.backend.repository.CategoriaRepository;
import com.example.backend.repository.EtiquetaExperienciaRepository;
import com.example.backend.repository.MarcaRepository;
import com.example.backend.repository.ProductoRepository;
import com.example.backend.repository.ResenaEtiquetaRepository;
import com.example.backend.repository.ResenaRepository;
import com.example.backend.repository.RolRepository;
import com.example.backend.repository.UsuarioRepository;
import com.example.backend.support.TestJwtHelper;
import java.math.BigDecimal;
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
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

/**
 * Fase 3 del comparador con experiencia de usuarios: etiquetas de experiencia
 * dentro de una reseña. H2 no ejecuta los triggers de la migración 039: aquí
 * se prueba la validación del servicio, que es la primera barrera.
 */
@SpringBootTest
@Transactional
@DisplayName("Etiquetas de experiencia en las reseñas")
class ResenaEtiquetasIntegrationTest {

    @Autowired private WebApplicationContext context;
    @Autowired private CategoriaRepository categoriaRepository;
    @Autowired private MarcaRepository marcaRepository;
    @Autowired private ProductoRepository productoRepository;
    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private RolRepository rolRepository;
    @Autowired private EtiquetaExperienciaRepository etiquetaRepository;
    @Autowired private ResenaRepository resenaRepository;
    @Autowired private ResenaEtiquetaRepository resenaEtiquetaRepository;

    private MockMvc mockMvc;
    private Producto producto;
    private Usuario autor;
    private EtiquetaExperiencia bateriaPositiva;
    private EtiquetaExperiencia bateriaNegativa;
    private EtiquetaExperiencia camaraPositiva;
    private EtiquetaExperiencia pantallaNegativa;
    private EtiquetaExperiencia deOtraCategoria;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        Categoria categoria = categoria("Móviles reseñas etiquetas " + UUID.randomUUID());
        Categoria otra = categoria("Tablets reseñas etiquetas " + UUID.randomUUID());
        producto = producto(categoria);
        autor = usuario();
        // Orden de la categoría: cámara (0), batería (1 y 2), pantalla (3).
        camaraPositiva = etiqueta(categoria, AspectoExperiencia.CAMARA, PolaridadEtiqueta.POSITIVA, "Buena cámara", 0);
        bateriaPositiva = etiqueta(categoria, AspectoExperiencia.BATERIA, PolaridadEtiqueta.POSITIVA, "Buena batería", 1);
        bateriaNegativa = etiqueta(categoria, AspectoExperiencia.BATERIA, PolaridadEtiqueta.NEGATIVA, "Dura poco", 2);
        pantallaNegativa = etiqueta(categoria, AspectoExperiencia.PANTALLA, PolaridadEtiqueta.NEGATIVA, "Pantalla mejorable", 3);
        deOtraCategoria = etiqueta(otra, AspectoExperiencia.SONIDO, PolaridadEtiqueta.POSITIVA, "Buen sonido", 0);
    }

    @Test
    @DisplayName("Se guardan con la reseña y vuelven en la respuesta y en la lista, en el orden de la categoría")
    void creaConEtiquetas() throws Exception {
        publicar("[\"bateria-positiva\", \"camara-positiva\"]")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.etiquetas", hasSize(2)))
                .andExpect(jsonPath("$.etiquetas[0].clave").value("camara-positiva"))
                .andExpect(jsonPath("$.etiquetas[0].nombre").value("Buena cámara"))
                .andExpect(jsonPath("$.etiquetas[0].aspecto").value("CAMARA"))
                .andExpect(jsonPath("$.etiquetas[0].etiquetaAspecto").value("Cámara"))
                .andExpect(jsonPath("$.etiquetas[0].polaridad").value("POSITIVA"))
                .andExpect(jsonPath("$.etiquetas[1].clave").value("bateria-positiva"));

        mockMvc.perform(get("/api/resenas").param("idProducto", producto.getIdProducto().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].etiquetas", hasSize(2)))
                .andExpect(jsonPath("$[0].etiquetas[1].clave").value("bateria-positiva"));
    }

    @Test
    @DisplayName("El autor ve sus reseñas en revisión; el público y otras personas no")
    void misResenasIncluyenLasQueNoSonPublicas() throws Exception {
        publicar(null).andExpect(status().isCreated());
        var resena = resenaRepository.findByUsuarioIdUsuarioAndProductoIdProductoAndEstadoTrue(
                autor.getIdUsuario(), producto.getIdProducto()).orElseThrow();
        resena.setEstadoModeracion(com.example.backend.entity.EstadoModeracion.PENDIENTE);
        resenaRepository.saveAndFlush(resena);

        mockMvc.perform(get("/api/resenas/mias").with(TestJwtHelper.jwtUsuario(autor)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].idProducto").value(producto.getIdProducto()))
                .andExpect(jsonPath("$[0].estadoModeracion").value("PENDIENTE"))
                .andExpect(jsonPath("$[0].ocultaPorModeracion").value(false));
        mockMvc.perform(get("/api/resenas/mias").with(TestJwtHelper.jwtUsuario(usuario())))
                .andExpect(jsonPath("$", hasSize(0)));
        mockMvc.perform(get("/api/resenas/mias")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/resenas").param("idProducto", producto.getIdProducto().toString()))
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("Con soloCrear no reemplaza en silencio una opinión anterior: responde 409 y la conserva")
    void soloCrearNoReemplaza() throws Exception {
        publicarSoloCrear("Primera opinión", 5).andExpect(status().isCreated());

        publicarSoloCrear("Segunda opinión", 1)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("Ya tienes una opinión")));
        mockMvc.perform(get("/api/resenas").param("idProducto", producto.getIdProducto().toString()))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].comentario").value("Primera opinión"))
                .andExpect(jsonPath("$[0].puntuacion").value(5));

        // Sin el campo se conserva el contrato anterior: actualiza la existente.
        publicar(null).andExpect(status().isCreated());
        mockMvc.perform(get("/api/resenas").param("idProducto", producto.getIdProducto().toString()))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].comentario", org.hamcrest.Matchers.not("Primera opinión")));
    }

    @Test
    @DisplayName("Sin el campo etiquetas la reseña se crea igual, con una lista vacía")
    void sinEtiquetas() throws Exception {
        publicar(null)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.etiquetas", hasSize(0)));
    }

    @Test
    @DisplayName("Rechaza con 400 claves desconocidas, de otra categoría, desactivadas o dos del mismo aspecto, sin crear la reseña")
    void rechazos() throws Exception {
        publicar("[\"no-existe\"]")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("no válida")));
        publicar("[\"" + deOtraCategoria.getClave() + "\"]").andExpect(status().isBadRequest());
        publicar("[\"bateria-positiva\", \"bateria-negativa\"]")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("mismo aspecto")));
        publicar("[\" \"]").andExpect(status().isBadRequest());

        desactivar(camaraPositiva);
        publicar("[\"camara-positiva\"]")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("ya no está disponible")));

        assertThat(resenaRepository.findByUsuarioIdUsuarioAndProductoIdProductoAndEstadoTrue(
                autor.getIdUsuario(), producto.getIdProducto())).isEmpty();
    }

    @Test
    @DisplayName("Más de 5 etiquetas es un 400; las claves repetidas cuentan una vez")
    void maximoYDuplicados() throws Exception {
        publicar("[\"a\",\"b\",\"c\",\"d\",\"e\",\"f\"]")
                .andExpect(status().isBadRequest());
        publicar("[\"camara-positiva\", \" camara-positiva \"]")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.etiquetas", hasSize(1)));
    }

    @Test
    @DisplayName("Al editar: una lista reemplaza el conjunto, sin el campo no cambia y una lista vacía las quita")
    void edicion() throws Exception {
        long id = idDe(publicar("[\"bateria-positiva\", \"camara-positiva\"]"));

        editar(id, "[\"bateria-negativa\", \"pantalla-negativa\"]")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.etiquetas", hasSize(2)))
                .andExpect(jsonPath("$.etiquetas[0].clave").value("bateria-negativa"))
                .andExpect(jsonPath("$.etiquetas[1].clave").value("pantalla-negativa"));

        editar(id, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.etiquetas", hasSize(2)));

        editar(id, "[]")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.etiquetas", hasSize(0)));
        assertThat(resenaEtiquetaRepository.findConEtiquetaByResenas(java.util.List.of(id))).isEmpty();
    }

    @Test
    @DisplayName("Una edición rechazada no cambia ni el comentario ni las etiquetas")
    void edicionRechazadaNoCambiaNada() throws Exception {
        long id = idDe(publicar("[\"camara-positiva\"]"));

        editar(id, "[\"no-existe\"]").andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/resenas").param("idProducto", producto.getIdProducto().toString()))
                .andExpect(jsonPath("$[0].comentario").value("Muy buen equipo en general"))
                .andExpect(jsonPath("$[0].etiquetas", hasSize(1)))
                .andExpect(jsonPath("$[0].etiquetas[0].clave").value("camara-positiva"));
    }

    @Test
    @DisplayName("Una etiqueta desactivada que la reseña ya tenía se conserva, pero no se puede volver a añadir")
    void desactivadaYaPresente() throws Exception {
        long id = idDe(publicar("[\"camara-positiva\", \"bateria-positiva\"]"));
        desactivar(camaraPositiva);

        editar(id, "[\"camara-positiva\", \"bateria-negativa\"]")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.etiquetas[0].clave").value("camara-positiva"))
                .andExpect(jsonPath("$.etiquetas[1].clave").value("bateria-negativa"));

        editar(id, "[]").andExpect(status().isOk());
        editar(id, "[\"camara-positiva\"]").andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Volver a publicar sobre la misma reseña (upsert) reemplaza las etiquetas o las conserva si se omiten")
    void upsert() throws Exception {
        publicar("[\"camara-positiva\"]").andExpect(status().isCreated());

        publicar(null)
                .andExpect(jsonPath("$.etiquetas", hasSize(1)))
                .andExpect(jsonPath("$.etiquetas[0].clave").value("camara-positiva"));
        publicar("[\"bateria-negativa\"]")
                .andExpect(jsonPath("$.etiquetas", hasSize(1)))
                .andExpect(jsonPath("$.etiquetas[0].clave").value("bateria-negativa"));
    }

    private ResultActions publicar(String etiquetasJson) throws Exception {
        return mockMvc.perform(post("/api/resenas")
                .with(TestJwtHelper.jwtUsuario(autor))
                .contentType(MediaType.APPLICATION_JSON)
                .content(cuerpo(producto.getIdProducto(), etiquetasJson)));
    }

    private ResultActions publicarSoloCrear(String comentario, int puntuacion) throws Exception {
        return mockMvc.perform(post("/api/resenas")
                .with(TestJwtHelper.jwtUsuario(autor))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"idProducto\":" + producto.getIdProducto() + ",\"comentario\":\"" + comentario
                        + "\",\"puntuacion\":" + puntuacion + ",\"soloCrear\":true}"));
    }

    private ResultActions editar(long idResena, String etiquetasJson) throws Exception {
        String cuerpo = etiquetasJson == null
                ? "{\"comentario\":\"Comentario editado\",\"puntuacion\":4}"
                : "{\"comentario\":\"Comentario editado\",\"puntuacion\":4,\"etiquetas\":" + etiquetasJson + "}";
        return mockMvc.perform(put("/api/resenas/{id}", idResena)
                .with(TestJwtHelper.jwtUsuario(autor))
                .contentType(MediaType.APPLICATION_JSON)
                .content(cuerpo));
    }

    private static String cuerpo(Long idProducto, String etiquetasJson) {
        String base = "{\"idProducto\":%d,\"comentario\":\"Muy buen equipo en general\",\"puntuacion\":5".formatted(idProducto);
        return etiquetasJson == null ? base + "}" : base + ",\"etiquetas\":" + etiquetasJson + "}";
    }

    private long idDe(ResultActions r) throws Exception {
        String json = r.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return Long.parseLong(json.replaceAll(".*\"idResena\":(\\d+).*", "$1"));
    }

    private void desactivar(EtiquetaExperiencia etiqueta) {
        etiqueta.setActiva(false);
        etiqueta.setFechaDesactivacion(LocalDateTime.now());
        etiquetaRepository.saveAndFlush(etiqueta);
    }

    private Categoria categoria(String nombre) {
        Categoria c = new Categoria();
        c.setNombre(nombre);
        c.setDescripcion("Categoría de prueba");
        c.setEstado(true);
        return categoriaRepository.save(c);
    }

    private Producto producto(Categoria categoria) {
        Marca marca = new Marca();
        marca.setNombre("Marca etiquetas " + UUID.randomUUID());
        marca = marcaRepository.save(marca);
        Producto p = new Producto();
        p.setNombre("Producto etiquetas");
        p.setMarca(marca);
        p.setCategoria(categoria);
        p.setPrecioReferencia(new BigDecimal("1000000.00"));
        p.setEstado(true);
        return productoRepository.save(p);
    }

    private EtiquetaExperiencia etiqueta(Categoria categoria, AspectoExperiencia aspecto,
            PolaridadEtiqueta polaridad, String nombre, int orden) {
        EtiquetaExperiencia e = new EtiquetaExperiencia();
        e.setCategoria(categoria);
        e.setClave(aspecto.slug() + "-" + polaridad.slug());
        e.setNombre(nombre);
        e.setAspecto(aspecto);
        e.setPolaridad(polaridad);
        e.setOrden((short) orden);
        return etiquetaRepository.save(e);
    }

    private Usuario usuario() {
        Rol rol = rolRepository.findByNombre("Usuario registrado").orElseGet(() -> {
            Rol r = new Rol();
            r.setNombre("Usuario registrado");
            r.setDescripcion("Rol base");
            return rolRepository.save(r);
        });
        Usuario u = new Usuario();
        u.setNombre("Autor etiquetas");
        u.setCorreo("resena_etq_" + UUID.randomUUID() + "@tecreview.test");
        u.setSupabaseUid(UUID.randomUUID().toString());
        u.setRol(rol);
        u.setEstado(true);
        u.setFechaRegistro(LocalDateTime.now());
        return usuarioRepository.save(u);
    }
}
