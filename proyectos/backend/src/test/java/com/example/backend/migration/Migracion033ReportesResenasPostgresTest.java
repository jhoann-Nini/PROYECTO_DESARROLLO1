package com.example.backend.migration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Ejecuta la migración 033 completa contra PostgreSQL real aislado.
 * Verifica eliminación del trigger/función y normalización sin alterar
 * ocultamiento humano ni borrado lógico.
 */
@Testcontainers
class Migracion033ReportesResenasPostgresTest {

    @Container
    static final GenericContainer<?> postgres = new GenericContainer<>("postgres:16-alpine")
            .withExposedPorts(5432)
            .withEnv("POSTGRES_DB", "tecreview_migration_test")
            .withEnv("POSTGRES_USER", "test")
            .withEnv("POSTGRES_PASSWORD", "test")
            // La imagen oficial inicia un servidor temporal durante la inicialización
            // y luego arranca el servidor definitivo. Esperar la segunda señal evita
            // conectarse al servidor temporal justo antes de que se detenga.
            .waitingFor(Wait.forLogMessage(".*database system is ready to accept connections.*", 2));

    @Test
    void migracion033RetiraTriggerYFuncionYPreservaEstadosHumanosYBorradoLogico() throws Exception {
        try (Connection connection = DriverManager.getConnection(
                jdbcUrl(), "test", "test");
             Statement statement = connection.createStatement()) {
            prepararEsquemaHistorico(statement);

            statement.execute(leerMigracion033());

            assertEquals(0, consultarEntero(statement, """
                    SELECT COUNT(*) FROM pg_trigger
                    WHERE tgname = 'trg_recalcular_ocultamiento_reporte'
                      AND NOT tgisinternal
                    """), "El trigger histórico debe quedar eliminado.");

            assertEquals(0, consultarEntero(statement, """
                    SELECT CASE WHEN to_regprocedure(
                        'public.fn_recalcular_ocultamiento_resena()'
                    ) IS NULL THEN 0 ELSE 1 END
                    """), "La función histórica debe quedar eliminada.");

            assertEquals(0, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena
                    WHERE oculta_por_reportes IS DISTINCT FROM FALSE
                    """), "La bandera histórica de reportes debe normalizarse.");

            assertFalse(consultarBooleano(statement, """
                    SELECT oculta_por_moderacion FROM public.resena WHERE id_resena = 1
                    """), "La migración no debe inventar ocultamiento humano.");

            assertTrue(consultarBooleano(statement, """
                    SELECT oculta_por_moderacion FROM public.resena WHERE id_resena = 2
                    """), "Debe conservarse el ocultamiento humano.");

            assertFalse(consultarBooleano(statement, """
                    SELECT estado FROM public.resena WHERE id_resena = 3
                    """), "Debe conservarse el borrado lógico.");

            assertEquals(1, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.schema_version
                    WHERE version = '033_reportes_resenas_sin_ocultamiento_automatico'
                    """), "La versión 033 debe quedar registrada.");
        }
    }

    private static void prepararEsquemaHistorico(Statement statement) throws Exception {
        statement.execute("""
                CREATE TABLE public.schema_version (
                    version VARCHAR(200) PRIMARY KEY,
                    descripcion TEXT NOT NULL
                )
                """);
        statement.execute("""
                INSERT INTO public.schema_version(version, descripcion)
                VALUES ('032_auditoria_decisiones_automaticas_resenas', 'Prerequisito TEC-163')
                """);
        statement.execute("""
                CREATE TABLE public.resena (
                    id_resena BIGINT PRIMARY KEY,
                    estado BOOLEAN NOT NULL,
                    oculta_por_moderacion BOOLEAN NOT NULL DEFAULT FALSE,
                    oculta_por_reportes BOOLEAN NOT NULL DEFAULT FALSE
                )
                """);
        statement.execute("""
                CREATE TABLE public.reporte_resena (
                    id_reporte BIGINT PRIMARY KEY,
                    id_resena BIGINT NOT NULL
                )
                """);

        // Representa la instalación histórica que debe retirar la migración.
        statement.execute("""
                CREATE FUNCTION public.fn_recalcular_ocultamiento_resena()
                RETURNS TRIGGER
                LANGUAGE plpgsql
                AS $$
                BEGIN
                    RETURN NEW;
                END;
                $$
                """);
        statement.execute("""
                CREATE TRIGGER trg_recalcular_ocultamiento_reporte
                AFTER INSERT OR UPDATE ON public.reporte_resena
                FOR EACH ROW
                EXECUTE FUNCTION public.fn_recalcular_ocultamiento_resena()
                """);

        statement.execute("""
                INSERT INTO public.resena
                    (id_resena, estado, oculta_por_moderacion, oculta_por_reportes)
                VALUES
                    (1, TRUE, FALSE, TRUE),
                    (2, TRUE, TRUE, TRUE),
                    (3, FALSE, FALSE, TRUE)
                """);
    }

    private static String leerMigracion033() throws IOException {
        try (var input = Migracion033ReportesResenasPostgresTest.class
                .getResourceAsStream("/db/migration/033_reportes_resenas_sin_ocultamiento_automatico.sql")) {
            if (input == null) {
                throw new IOException("No se encontró la migración 033 en el classpath.");
            }
            return new String(input.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static String jdbcUrl() {
        return "jdbc:postgresql://%s:%d/tecreview_migration_test?sslmode=disable"
                .formatted(postgres.getHost(), postgres.getMappedPort(5432));
    }

    private static int consultarEntero(Statement statement, String sql) throws Exception {
        try (ResultSet result = statement.executeQuery(sql)) {
            result.next();
            return result.getInt(1);
        }
    }

    private static boolean consultarBooleano(Statement statement, String sql) throws Exception {
        try (ResultSet result = statement.executeQuery(sql)) {
            result.next();
            return result.getBoolean(1);
        }
    }
}
