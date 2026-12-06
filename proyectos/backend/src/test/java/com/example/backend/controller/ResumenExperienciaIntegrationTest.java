package com.example.backend.controller;

import static org.hamcrest.Matchers.closeTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.backend.entity.Categoria;
import com.example.backend.entity.EstadoModeracion;
import com.example.backend.entity.Marca;
import com.example.backend.entity.Producto;
import com.example.backend.entity.Resena;
import com.example.backend.entity.Rol;
import com.example.backend.entity.Usuario;
import com.example.backend.repository.CategoriaRepository;
import com.example.backend.repository.MarcaRepository;
import com.example.backend.repository.ProductoRepository;
import com.example.backend.repository.ResenaRepository;
import com.example.backend.repository.RolRepository;
import com.example.backend.repository.UsuarioRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

/**
 * Fase 1: resumen público de la experiencia de usuarios por producto.
 * Solo cuentan las reseñas válidas: activas, publicadas, no ocultas, de
 * productos activos y de cuentas no suspendidas (D5).
 */
@SpringBootTest
@Transactional
class ResumenExperienciaIntegrationTest {

    private static final String RUTA = "/api/productos/resumen-experiencia";

    @Autowired private WebApplicationContext context;
    @Autowired private ProductoRepository productoRepository;
    @Autowired private CategoriaRepository categoriaRepository;
    @Autowired private MarcaRepository marcaRepository;
    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private RolRepository rolRepository;
    @Autowired private ResenaRepository resenaRepository;

    private MockMvc mockMvc;
    private Categoria categoria;
    private Marca marca;
    private Rol rol;
    private int usuariosCreados;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        categoria = new Categoria();
        categoria.setNombre("Experiencia");
        categoria.setDescripcion("Categoría de prueba");
        categoria.setEstado(true);
        categoria = categoriaRepository.save(categoria);
        marca = new Marca();
        marca.setNombre("MarcaExperiencia");
        marca.setDescripcion("Marca de prueba");
        marca.setEstado(true);
        marca = marcaRepository.save(marca);
        rol = rolRepository.findByNombre("Usuario registrado").orElseGet(() -> {
            Rol r = new Rol();
            r.setNombre("Usuario registrado");
            r.setDescripcion("Usuario estándar");
            return rolRepository.save(r);
        });
    }

    private Usuario usuario(boolean activo) {
        usuariosCreados++;
        Usuario u = new Usuario();
        u.setNombre("Usuario " + usuariosCreados);
        u.setCorreo("experiencia" + usuariosCreados + "@tecreview.com");
        u.setRol(rol);
        u.setEstado(activo);
        return usuarioRepository.save(u);
    }

    private Producto producto(String nombre, boolean activo) {
        Producto p = new Producto();
        p.setNombre(nombre);
        p.setDescripcion("Descripción de " + nombre);
        p.setCategoria(categoria);
        p.setMarca(marca);
        p.setPrecioReferencia(new BigDecimal("1000.00"));
        p.setEstado(activo);
        return productoRepository.save(p);
    }

    private Resena resena(Producto p, Usuario u, int puntuacion) {
        Resena r = new Resena();
        r.setProducto(p);
        r.setUsuario(u);
        r.setPuntuacion(puntuacion);
        r.setComentario("Reseña de " + puntuacion + " estrellas");
        r.setFechaCreacion(LocalDateTime.of(2026, 11, puntuacion, 10, 0));
        r.setEstado(true);
        return resenaRepository.save(r);
    }

    @Test
    @DisplayName("Es público y entrega distribución, media, puntuación ajustada y límite inferior")
    void resumenPublicoConDistribucionYPuntuacionAjustada() throws Exception {
        Producto p = producto("Phone Experiencia", true);
        resena(p, usuario(true), 5);
        resena(p, usuario(true), 5);
        resena(p, usuario(true), 4);

        mockMvc.perform(get(RUTA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].idProducto").value(p.getIdProducto()))
                .andExpect(jsonPath("$[0].cantidadResenas").value(3))
                .andExpect(jsonPath("$[0].promedio").value(4.67))
                .andExpect(jsonPath("$[0].distribucion[0]").value(0))
                .andExpect(jsonPath("$[0].distribucion[3]").value(1))
                .andExpect(jsonPath("$[0].distribucion[4]").value(2))
                // S = (1 + 2 + 3 + 4·2 + 5·3) / 8 = 3,625
                .andExpect(jsonPath("$[0].puntuacionAjustada", closeTo(3.625, 0.0001)))
                .andExpect(jsonPath("$[0].limiteInferior", closeTo(3.0232, 0.001)))
                .andExpect(jsonPath("$[0].fechaUltimaResena").value("2026-11-05T10:00:00"))
                .andExpect(jsonPath("$[0].versionFormula").value("dirichlet-v1"));
    }

    @Test
    @DisplayName("No cuentan reseñas pendientes, rechazadas, ocultas, eliminadas ni de cuentas suspendidas")
    void soloCuentanResenasValidas() throws Exception {
        Producto p = producto("Phone Filtrado", true);
        resena(p, usuario(true), 4);

        Resena pendiente = resena(p, usuario(true), 1);
        pendiente.setEstadoModeracion(EstadoModeracion.PENDIENTE);
        Resena rechazada = resena(p, usuario(true), 1);
        rechazada.setEstadoModeracion(EstadoModeracion.RECHAZADA);
        Resena oculta = resena(p, usuario(true), 1);
        oculta.setOcultaPorModeracion(true);
        oculta.setModeradaPor(usuario(true));
        oculta.setFechaModeracion(LocalDateTime.now());
        oculta.setMotivoModeracion("Incumple las normas");
        Resena eliminada = resena(p, usuario(true), 1);
        eliminada.setEstado(false);
        resena(p, usuario(false), 1); // autor suspendido (D5)
        resenaRepository.saveAllAndFlush(java.util.List.of(pendiente, rechazada, oculta, eliminada));

        mockMvc.perform(get(RUTA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].cantidadResenas").value(1))
                .andExpect(jsonPath("$[0].promedio").value(4.0))
                .andExpect(jsonPath("$[0].distribucion[0]").value(0));
    }

    @Test
    @DisplayName("Los productos sin reseñas válidas o inactivos no aparecen")
    void productosSinResenasOInactivosNoAparecen() throws Exception {
        producto("Phone Sin Reseñas", true);
        Producto inactivo = producto("Phone Inactivo", false);
        resena(inactivo, usuario(true), 5);

        mockMvc.perform(get(RUTA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }
}
