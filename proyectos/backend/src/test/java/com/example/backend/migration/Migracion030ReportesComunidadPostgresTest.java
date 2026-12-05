package com.example.backend.migration;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Ejecuta la migración 030 completa contra PostgreSQL real y desechable.
 * Verifica el umbral de tres reportes y su recálculo para publicaciones y
 * respuestas. No usa H2, Supabase ni datos externos.
 */
@Testcontainers
class Migracion030ReportesComunidadPostgresTest {

    @Container
    static final GenericContainer<?> postgres = new GenericContainer<>("postgres:16-alpine")
            .withExposedPorts(5432)
            .withEnv("POSTGRES_DB", "tecreview_comunidad_test")
            .withEnv("POSTGRES_USER", "test")
            .withEnv("POSTGRES_PASSWORD", "test")
            .waitingFor(Wait.forLogMessage(".*database system is ready to accept connections.*", 2));

    @Test
    void tercerReporteOcultaPublicacionYRechazoRestaura() throws Exception {
        try (Connection connection = nuevaConexion();
             Statement statement = connection.createStatement()) {
            prepararEsquemaBase(statement);
            statement.execute(leerMigracion030());
            insertarDatosBase(statement, 100L);

            long idPublicacion = 100L;
            for (int i = 0; i < 3; i++) {
                insertarReportePublicacion(connection, idPublicacion, 2L + i);
                boolean oculta = consultarBooleano(statement,
                        "SELECT oculta_por_reportes FROM public.publicacion_comunidad WHERE id_publicacion = " + idPublicacion);
                if (i < 2) {
                    assertFalse(oculta, "La publicación no debe ocultarse antes del tercer reporte.");
                } else {
                    assertTrue(oculta, "El tercer reporte debe ocultar automáticamente la publicación.");
                }
            }

            rechazarReporte(connection, 1L, 5L);
            assertFalse(consultarBooleano(statement,
                    "SELECT oculta_por_reportes FROM public.publicacion_comunidad WHERE id_publicacion = " + idPublicacion),
                    "Al bajar a dos reportes no rechazados, la publicación debe volver a ser visible.");
        }
    }

    @Test
    void tercerReporteOcultaRespuestaYRechazoRestaura() throws Exception {
        try (Connection connection = nuevaConexion();
             Statement statement = connection.createStatement()) {
            prepararEsquemaBase(statement);
            statement.execute(leerMigracion030());
            insertarDatosBase(statement, 200L);

            long idRespuesta = 200L;
            for (int i = 0; i < 3; i++) {
                insertarReporteRespuesta(connection, idRespuesta, 2L + i);
                boolean oculta = consultarBooleano(statement,
                        "SELECT oculta_por_reportes FROM public.respuesta_comunidad WHERE id_respuesta = " + idRespuesta);
                if (i < 2) {
                    assertFalse(oculta, "La respuesta no debe ocultarse antes del tercer reporte.");
                } else {
                    assertTrue(oculta, "El tercer reporte debe ocultar automáticamente la respuesta.");
                }
            }

            rechazarReporte(connection, 1L, 5L);
            assertFalse(consultarBooleano(statement,
                    "SELECT oculta_por_reportes FROM public.respuesta_comunidad WHERE id_respuesta = " + idRespuesta),
                    "Al bajar a dos reportes no rechazados, la respuesta debe volver a ser visible.");
        }
    }

    /**
     * El esquema mínimo representa las tablas previas a 030 que esta migración
     * referencia. Se ejecuta el archivo 030 real, sin copiar ni reimplementar
     * sus triggers en el test.
     */
    private static void prepararEsquemaBase(Statement statement) throws Exception {
        // El contenedor se comparte entre los métodos de prueba: cada uno parte
        // de un esquema limpio y vuelve a ejecutar la migración real.
        statement.execute("DROP SCHEMA public CASCADE");
        statement.execute("CREATE SCHEMA public");
        statement.execute("DROP ROLE IF EXISTS anon");
        statement.execute("DROP ROLE IF EXISTS authenticated");
        statement.execute("CREATE ROLE anon");
        statement.execute("CREATE ROLE authenticated");
        statement.execute("""
                CREATE TABLE public.schema_version (
                    version VARCHAR(200) PRIMARY KEY,
                    descripcion TEXT NOT NULL
                )
                """);
        statement.execute("""
                INSERT INTO public.schema_version(version, descripcion)
                VALUES ('029_comunidad', 'Esquema base aislado para probar migración 030')
                """);
        statement.execute("""
                CREATE TABLE public.usuario (
                    id_usuario BIGINT PRIMARY KEY,
                    estado BOOLEAN NOT NULL DEFAULT TRUE
                )
                """);
        statement.execute("""
                CREATE TABLE public.publicacion_comunidad (
                    id_publicacion BIGINT PRIMARY KEY,
                    id_autor BIGINT NOT NULL REFERENCES public.usuario(id_usuario),
                    estado_moderacion VARCHAR(20) NOT NULL DEFAULT 'PUBLICADA',
                    oculta_por_moderacion BOOLEAN NOT NULL DEFAULT FALSE,
                    oculta_por_reportes BOOLEAN NOT NULL DEFAULT FALSE,
                    eliminada BOOLEAN NOT NULL DEFAULT FALSE,
                    cerrada BOOLEAN NOT NULL DEFAULT FALSE,
                    fecha_edicion TIMESTAMP NULL
                )
                """);
        statement.execute("""
                CREATE TABLE public.respuesta_comunidad (
                    id_respuesta BIGINT PRIMARY KEY,
                    id_publicacion BIGINT NOT NULL REFERENCES public.publicacion_comunidad(id_publicacion),
                    id_autor BIGINT NOT NULL REFERENCES public.usuario(id_usuario),
                    estado_moderacion VARCHAR(20) NOT NULL DEFAULT 'PUBLICADA',
                    oculta_por_moderacion BOOLEAN NOT NULL DEFAULT FALSE,
                    oculta_por_reportes BOOLEAN NOT NULL DEFAULT FALSE,
                    eliminada BOOLEAN NOT NULL DEFAULT FALSE,
                    fecha_edicion TIMESTAMP NULL
                )
                """);
        // La migración 030 depende de esta función creada por la 029.
        // Para esta prueba de conteo solo importa que el actor esté autorizado;
        // el flujo de autorización del backend tiene su propia cobertura.
        statement.execute("""
                CREATE FUNCTION public.fn_usuario_tiene_rol_activo(BIGINT, TEXT[])
                RETURNS BOOLEAN
                LANGUAGE SQL
                AS $$ SELECT TRUE $$
                """);
    }

    private static void insertarDatosBase(Statement statement, long idContenido) throws Exception {
        for (long id = 1; id <= 5; id++) {
            statement.executeUpdate("INSERT INTO public.usuario(id_usuario, estado) VALUES (" + id + ", TRUE)");
        }
        statement.executeUpdate("""
                INSERT INTO public.publicacion_comunidad
                    (id_publicacion, id_autor, estado_moderacion)
                VALUES (%d, 1, 'PUBLICADA')
                """.formatted(idContenido));
        statement.executeUpdate("""
                INSERT INTO public.respuesta_comunidad
                    (id_respuesta, id_publicacion, id_autor, estado_moderacion)
                VALUES (%d, %d, 1, 'PUBLICADA')
                """.formatted(idContenido, idContenido));
    }

    private static void insertarReportePublicacion(Connection connection, long idPublicacion, long idReportante)
            throws Exception {
        try (PreparedStatement ps = connection.prepareStatement("""
                INSERT INTO public.reporte_comunidad(id_publicacion, id_usuario, motivo)
                VALUES (?, ?, 'spam')
                """)) {
            ps.setLong(1, idPublicacion);
            ps.setLong(2, idReportante);
            ps.executeUpdate();
        }
    }

    private static void insertarReporteRespuesta(Connection connection, long idRespuesta, long idReportante)
            throws Exception {
        try (PreparedStatement ps = connection.prepareStatement("""
                INSERT INTO public.reporte_comunidad(id_respuesta, id_usuario, motivo)
                VALUES (?, ?, 'spam')
                """)) {
            ps.setLong(1, idRespuesta);
            ps.setLong(2, idReportante);
            ps.executeUpdate();
        }
    }

    private static void rechazarReporte(Connection connection, long idReporte, long idModerador) throws Exception {
        connection.setAutoCommit(false);
        try {
            insertarHistorial(connection, idReporte, idModerador, "PENDIENTE", "EN_REVISION");
            actualizarEstadoReporte(connection, idReporte, "EN_REVISION");
            insertarHistorial(connection, idReporte, idModerador, "EN_REVISION", "RECHAZADO");
            actualizarEstadoReporte(connection, idReporte, "RECHAZADO");
            connection.commit();
        } catch (Exception error) {
            connection.rollback();
            throw error;
        } finally {
            connection.setAutoCommit(true);
        }
    }

    private static void insertarHistorial(Connection connection, long idReporte, long idModerador,
                                          String anterior, String nuevo) throws Exception {
        try (PreparedStatement ps = connection.prepareStatement("""
                INSERT INTO public.reporte_comunidad_historial
                    (id_reporte, id_moderador, estado_anterior, estado_nuevo, justificacion)
                VALUES (?, ?, ?, ?, 'Prueba automatizada de transición')
                """)) {
            ps.setLong(1, idReporte);
            ps.setLong(2, idModerador);
            ps.setString(3, anterior);
            ps.setString(4, nuevo);
            ps.executeUpdate();
        }
    }

    private static void actualizarEstadoReporte(Connection connection, long idReporte, String estado) throws Exception {
        try (PreparedStatement ps = connection.prepareStatement(
                "UPDATE public.reporte_comunidad SET estado = ? WHERE id_reporte = ?")) {
            ps.setString(1, estado);
            ps.setLong(2, idReporte);
            ps.executeUpdate();
        }
    }

    private static boolean consultarBooleano(Statement statement, String sql) throws Exception {
        try (ResultSet result = statement.executeQuery(sql)) {
            if (!result.next()) {
                throw new AssertionError("La consulta no devolvió resultado: " + sql);
            }
            return result.getBoolean(1);
        }
    }

    private static String leerMigracion030() throws Exception {
        try (var input = Migracion030ReportesComunidadPostgresTest.class
                .getResourceAsStream("/db/migration/030_moderacion_comunidad.sql")) {
            if (input == null) {
                throw new IllegalStateException("No se encontró la migración 030 en el classpath.");
            }
            return new String(input.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static Connection nuevaConexion() throws Exception {
        String url = "jdbc:postgresql://%s:%d/tecreview_comunidad_test?sslmode=disable"
                .formatted(postgres.getHost(), postgres.getMappedPort(5432));
        return DriverManager.getConnection(url, "test", "test");
    }
}
