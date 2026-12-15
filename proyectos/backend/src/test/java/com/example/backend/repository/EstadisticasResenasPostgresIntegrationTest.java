package com.example.backend.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.example.backend.dto.ValoracionPublicaStats;
import com.example.backend.dto.ValoracionStats;
import com.example.backend.dto.ResenaStats;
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
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Ejecuta las consultas JPQL reales de estadísticas públicas contra PostgreSQL.
 * Verifica que una reseña reportada pero visible siga contando y que los estados
 * no publicables, ocultos o de cuentas suspendidas queden excluidos.
 */
@Testcontainers
@SpringBootTest
@Transactional
class EstadisticasResenasPostgresIntegrationTest {

    @Container
    static final GenericContainer<?> postgres = new GenericContainer<>("postgres:16-alpine")
            .withExposedPorts(5432)
            .withEnv("POSTGRES_DB", "tecreview_estadisticas_test")
            .withEnv("POSTGRES_USER", "test")
            .withEnv("POSTGRES_PASSWORD", "test")
            .waitingFor(Wait.forLogMessage(".*database system is ready to accept connections.*", 2));

    @DynamicPropertySource
    static void configurarPostgres(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> "jdbc:postgresql://%s:%d/tecreview_estadisticas_test?sslmode=disable"
                .formatted(postgres.getHost(), postgres.getMappedPort(5432)));
        registry.add("spring.datasource.username", () -> "test");
        registry.add("spring.datasource.password", () -> "test");
        registry.add("spring.datasource.driver-class-name", () -> "org.postgresql.Driver");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "create-drop");
    }

    @Autowired private CategoriaRepository categoriaRepository;
    @Autowired private MarcaRepository marcaRepository;
    @Autowired private ProductoRepository productoRepository;
    @Autowired private ResenaRepository resenaRepository;
    @Autowired private RolRepository rolRepository;
    @Autowired private UsuarioRepository usuarioRepository;

    private Producto producto;
    private Usuario moderador;
    private Usuario autorActivo;
    private Usuario autorSuspendido;

    @BeforeEach
    void prepararDatos() {
        Categoria categoria = new Categoria();
        categoria.setNombre("Categoría PG " + UUID.randomUUID());
        categoria.setDescripcion("Categoría para prueba PostgreSQL");
        categoria.setEstado(true);
        categoria = categoriaRepository.saveAndFlush(categoria);

        Marca marca = new Marca();
        marca.setNombre("Marca PG " + UUID.randomUUID());
        marca.setDescripcion("Marca para prueba PostgreSQL");
        marca = marcaRepository.saveAndFlush(marca);

        producto = new Producto();
        producto.setNombre("Producto PG " + UUID.randomUUID());
        producto.setDescripcion("Producto para estadísticas PostgreSQL");
        producto.setCategoria(categoria);
        producto.setMarca(marca);
        producto.setPrecioReferencia(new BigDecimal("1000000"));
        producto.setEstado(true);
        producto = productoRepository.saveAndFlush(producto);

        Rol rolUsuario = crearRol("Usuario registrado");
        Rol rolModerador = crearRol("Moderador");
        autorActivo = crearUsuario("Autor PG", rolUsuario, true);
        autorSuspendido = crearUsuario("Autor suspendido PG", rolUsuario, false);
        moderador = crearUsuario("Moderador PG", rolModerador, true);

        guardarResena(autorActivo, 5, EstadoModeracion.PUBLICADA, true, false, false);
        // Un reporte por sí solo no oculta la reseña ni la elimina de estadísticas.
        guardarResena(autorActivo, 1, EstadoModeracion.PUBLICADA, true, false, true);
        guardarResena(autorActivo, 2, EstadoModeracion.PUBLICADA, true, true, false);
        guardarResena(autorActivo, 3, EstadoModeracion.PENDIENTE, true, false, false);
        guardarResena(autorActivo, 4, EstadoModeracion.PUBLICADA, false, false, false);
        guardarResena(autorSuspendido, 1, EstadoModeracion.PUBLICADA, true, false, false);
    }

    @Test
    void estadisticasYRankingsAplicanElegibilidadEnPostgres() {
        ValoracionPublicaStats stats = resenaRepository.findStatsPublicasByProducto(producto.getIdProducto());

        assertNotNull(stats);
        assertEquals(2L, stats.cantidadValoraciones());
        assertEquals(3.0, stats.promedioPuntuacion(), 0.0001);

        var mejorValorados = resenaRepository.findMejorValoradosStats(PageRequest.of(0, 10));
        assertEquals(1, mejorValorados.size());
        ValoracionStats mejor = mejorValorados.get(0);
        assertEquals(producto.getIdProducto(), mejor.idProducto());
        assertEquals(3.0, mejor.promedio(), 0.0001);
        assertEquals(2L, mejor.total());

        var masComentados = resenaRepository.findMasComentadosStats(PageRequest.of(0, 10));
        assertEquals(1, masComentados.size());
        ResenaStats mas = masComentados.get(0);
        assertEquals(producto.getIdProducto(), mas.idProducto());
        assertEquals(2L, mas.total());
    }

    private Rol crearRol(String nombre) {
        return rolRepository.findByNombre(nombre).orElseGet(() -> {
            Rol rol = new Rol();
            rol.setNombre(nombre);
            rol.setDescripcion(nombre);
            return rolRepository.save(rol);
        });
    }

    private Usuario crearUsuario(String nombre, Rol rol, boolean activo) {
        Usuario usuario = new Usuario();
        usuario.setNombre(nombre);
        usuario.setCorreo("pg_" + UUID.randomUUID() + "@tecreview.test");
        usuario.setSupabaseUid(UUID.randomUUID().toString());
        usuario.setRol(rol);
        usuario.setEstado(activo);
        usuario.setFechaRegistro(LocalDateTime.now());
        return usuarioRepository.saveAndFlush(usuario);
    }

    private void guardarResena(
            Usuario autor,
            int puntuacion,
            EstadoModeracion estadoModeracion,
            boolean activa,
            boolean ocultaPorModeracion,
            boolean ocultaPorReportes) {
        Resena resena = new Resena();
        resena.setUsuario(autor);
        resena.setProducto(producto);
        resena.setComentario("Reseña de prueba " + UUID.randomUUID());
        resena.setPuntuacion(puntuacion);
        resena.setEstado(activa);
        resena.setEstadoModeracion(estadoModeracion);
        resena.setOcultaPorModeracion(ocultaPorModeracion);
        resena.setOcultaPorReportes(ocultaPorReportes);
        if (ocultaPorModeracion) {
            resena.setModeradaPor(moderador);
            resena.setFechaModeracion(LocalDateTime.now());
            resena.setMotivoModeracion("Ocultamiento manual de prueba");
        }
        resena.setFechaCreacion(LocalDateTime.now());
        resenaRepository.saveAndFlush(resena);
    }
}
