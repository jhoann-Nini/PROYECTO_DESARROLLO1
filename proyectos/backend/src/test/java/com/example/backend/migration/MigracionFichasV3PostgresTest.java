package com.example.backend.migration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Map;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Ejecuta contra PostgreSQL real las migraciones de la fase 3 que cargan las
 * fichas V3 de una categoría (035 a 038), con su script de reversión.
 * Comprueba la carga, el respaldo, la protección contra doble aplicación, los
 * controles previos y que revertir y volver a aplicar funciona.
 */
@Testcontainers
class MigracionFichasV3PostgresTest {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    @Container
    static final GenericContainer<?> postgres = new GenericContainer<>("postgres:16-alpine")
            .withExposedPorts(5432)
            .withEnv("POSTGRES_DB", "tecreview_migration_test")
            .withEnv("POSTGRES_USER", "test")
            .withEnv("POSTGRES_PASSWORD", "test")
            .waitingFor(Wait.forLogMessage(".*database system is ready to accept connections.*", 2));

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"celulares", "tablets", "portatiles", "auriculares"})
    void cargaRespaldaRevierteYVuelveACargar(String categoria) throws Exception {
        Map<String, Object> cambios = MAPPER.readValue(Files.readString(
                fichasV3().resolve("generadores/fase3/" + categoria + ".json")), new TypeReference<>() {});
        String version = (String) cambios.get("version");
        String categoriaBd = (String) cambios.get("categoria_bd");
        String requiere = (String) cambios.get("requiere");
        @SuppressWarnings("unchecked")
        Map<String, Map<String, String>> productos = (Map<String, Map<String, String>>) cambios.get("productos");
        int total = productos.size();
        String migracion = Files.readString(Path.of("src/main/resources/db/migration/" + version + ".sql"));
        String reversion = Files.readString(raizProyectos().resolve("docs/sql/revertir/" + version + ".sql"));

        try (Connection c = DriverManager.getConnection(jdbcUrl(), "test", "test");
             Statement st = c.createStatement()) {
            prepararEsquema(c, st, categoriaBd, requiere, productos);

            SQLException sinAplicar = assertThrows(SQLException.class, () -> st.execute(reversion));
            assertTrue(sinAplicar.getMessage().contains("no hay nada que revertir"), sinAplicar.getMessage());
            st.execute("ROLLBACK");

            st.execute(migracion);
            assertEquals(total, entero(st, "SELECT count(*) FROM producto WHERE id_categoria = 1"
                    + " AND caracteristicas->>'version_esquema' = '3' AND caracteristicas->>'categoria' = '" + categoria + "'"));
            assertEquals(total, entero(st, "SELECT count(*) FROM respaldo.producto_fase3 WHERE migracion = '" + version + "'"));
            assertEquals("{}", texto(st, "SELECT caracteristicas::text FROM producto WHERE id_producto = 100000"),
                    "La migración no debe tocar otras categorías.");
            for (var e : productos.entrySet()) {
                Map<String, String> p = e.getValue();
                assertEquals(p.getOrDefault("nombre_nuevo", p.get("nombre_actual")),
                        texto(st, "SELECT nombre FROM producto WHERE id_producto = " + e.getKey()));
                if (p.containsKey("descripcion_nueva")) {
                    assertEquals(p.get("descripcion_nueva"),
                            texto(st, "SELECT descripcion FROM producto WHERE id_producto = " + e.getKey()));
                }
            }
            assertEquals(1, entero(st, "SELECT count(*) FROM schema_version WHERE version = '" + version + "'"));

            SQLException repetida = assertThrows(SQLException.class, () -> st.execute(migracion));
            assertTrue(repetida.getMessage().contains("ya esta registrada"), repetida.getMessage());
            st.execute("ROLLBACK");

            st.execute(reversion);
            assertEquals(0, entero(st, "SELECT count(*) FROM producto WHERE caracteristicas->>'version_esquema' = '3'"));
            assertEquals(0, entero(st, "SELECT count(*) FROM schema_version WHERE version = '" + version + "'"));
            for (var e : productos.entrySet()) {
                assertEquals(e.getValue().get("nombre_actual"),
                        texto(st, "SELECT nombre FROM producto WHERE id_producto = " + e.getKey()));
            }

            st.execute(migracion);
            assertEquals(total, entero(st, "SELECT count(*) FROM producto WHERE caracteristicas->>'version_esquema' = '3'"));

            st.execute(reversion);
            String primerId = productos.keySet().iterator().next();
            st.execute("UPDATE producto SET nombre = 'Cambiado' WHERE id_producto = " + primerId);
            SQLException preflight = assertThrows(SQLException.class, () -> st.execute(migracion));
            assertTrue(preflight.getMessage().contains("Preflight fallido"), preflight.getMessage());
            st.execute("ROLLBACK");
            assertEquals(0, entero(st, "SELECT count(*) FROM producto WHERE caracteristicas->>'version_esquema' = '3'"),
                    "Un preflight fallido no debe dejar cambios a medias.");
        }
    }

    private static void prepararEsquema(Connection c, Statement st, String categoriaBd, String requiere,
                                        Map<String, Map<String, String>> productos) throws SQLException {
        // Las categorías comparten contenedor: cada ejecución parte de un esquema limpio.
        st.execute("""
                DROP SCHEMA IF EXISTS respaldo CASCADE;
                DROP TABLE IF EXISTS public.producto, public.categoria, public.schema_version;
                CREATE TABLE public.categoria (id_categoria bigint PRIMARY KEY, nombre varchar NOT NULL);
                CREATE TABLE public.producto (
                    id_producto bigint PRIMARY KEY, descripcion text, estado boolean, imagen text,
                    nombre varchar NOT NULL, precio_referencia numeric, id_categoria bigint,
                    id_marca bigint, caracteristicas jsonb);
                CREATE TABLE public.schema_version (
                    version varchar PRIMARY KEY, descripcion varchar, aplicado_en timestamp DEFAULT now());
                INSERT INTO public.categoria VALUES (2, 'Otra categoria');
                INSERT INTO public.producto (id_producto, nombre, id_categoria, caracteristicas)
                    VALUES (100000, 'Producto de otra categoria', 2, '{}');
                """);
        try (PreparedStatement sv = c.prepareStatement("INSERT INTO public.schema_version (version) VALUES (?)")) {
            sv.setString(1, requiere);
            sv.executeUpdate();
        }
        try (PreparedStatement cat = c.prepareStatement("INSERT INTO public.categoria VALUES (1, ?)");
             PreparedStatement prod = c.prepareStatement("""
                     INSERT INTO public.producto (id_producto, nombre, descripcion, id_categoria, caracteristicas)
                     VALUES (?, ?, ?, 1, '{"legacy": true}')""")) {
            cat.setString(1, categoriaBd);
            cat.executeUpdate();
            for (var e : productos.entrySet()) {
                prod.setLong(1, Long.parseLong(e.getKey()));
                prod.setString(2, e.getValue().get("nombre_actual"));
                prod.setString(3, e.getValue().getOrDefault("descripcion_actual", "Descripcion previa"));
                prod.executeUpdate();
            }
        }
    }

    private static Path raizProyectos() {
        return Files.isDirectory(Path.of("../fixtures")) ? Path.of("..") : Path.of("proyectos");
    }

    private static Path fichasV3() {
        return raizProyectos().resolve("fixtures/fichas-v3");
    }

    private static String jdbcUrl() {
        return "jdbc:postgresql://%s:%d/tecreview_migration_test?sslmode=disable"
                .formatted(postgres.getHost(), postgres.getMappedPort(5432));
    }

    private static int entero(Statement st, String sql) throws SQLException {
        try (ResultSet r = st.executeQuery(sql)) {
            r.next();
            return r.getInt(1);
        }
    }

    private static String texto(Statement st, String sql) throws SQLException {
        try (ResultSet r = st.executeQuery(sql)) {
            r.next();
            return r.getString(1);
        }
    }
}
