package com.example.backend.migration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Verifica la migración 034 y los triggers de auditoría en PostgreSQL real.
 * No utiliza Supabase ni modifica datos externos.
 */
@Testcontainers
class Migracion034RetiroResenasPostgresTest {

    @Container
    static final GenericContainer<?> postgres = new GenericContainer<>("postgres:16-alpine")
            .withExposedPorts(5432)
            .withEnv("POSTGRES_DB", "tecreview_migration_test")
            .withEnv("POSTGRES_USER", "test")
            .withEnv("POSTGRES_PASSWORD", "test")
            .waitingFor(Wait.forLogMessage(".*database system is ready to accept connections.*", 2));

    @Test
    void migracionPermiteRetirarYExigeEstadoFinalEnLaMismaTransaccion() throws Exception {
        try (Connection connection = nuevaConexion();
             Statement statement = connection.createStatement()) {
            prepararEsquemaBase(statement);
            statement.execute(leerMigracion034());

            connection.setAutoCommit(false);
            statement.execute("""
                    INSERT INTO public.resena_moderacion_auditoria
                        (id_resena, id_moderador, accion, motivo)
                    VALUES (1, 2, 'RETIRAR', 'Incumplimiento confirmado')
                    """);
            statement.execute("UPDATE public.resena SET estado = FALSE WHERE id_resena = 1");
            connection.commit();
            connection.setAutoCommit(true);

            assertEquals(0, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena WHERE id_resena = 1 AND estado = TRUE
                    """));
            assertEquals(1, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena_moderacion_auditoria
                    WHERE id_resena = 1 AND accion = 'RETIRAR'
                      AND motivo = 'Incumplimiento confirmado'
                    """));
            assertEquals(1, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.schema_version
                    WHERE version = '034_retiro_logico_resenas_moderacion'
                    """));
        }
    }

    @Test
    void migracionRechazaEventoRetirarSiLaResenaSigueActivaAlConfirmar() throws Exception {
        try (Connection connection = nuevaConexion();
             Statement statement = connection.createStatement()) {
            prepararEsquemaBase(statement);
            statement.execute(leerMigracion034());

            connection.setAutoCommit(false);
            statement.execute("""
                    INSERT INTO public.resena_moderacion_auditoria
                        (id_resena, id_moderador, accion, motivo)
                    VALUES (1, 2, 'RETIRAR', 'Motivo de prueba')
                    """);

            assertThrows(SQLException.class, connection::commit,
                    "El trigger diferido debe impedir un RETIRAR sin borrado lógico.");
            connection.rollback();
            connection.setAutoCommit(true);

            assertEquals(1, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena WHERE id_resena = 1 AND estado = TRUE
                    """));
            assertEquals(0, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena_moderacion_auditoria WHERE accion = 'RETIRAR'
                    """));
        }
    }

    private static void prepararEsquemaBase(Statement statement) throws Exception {
        statement.execute("DROP SCHEMA public CASCADE");
        statement.execute("CREATE SCHEMA public");
        statement.execute("""
                CREATE TABLE public.schema_version (
                    version VARCHAR(200) PRIMARY KEY,
                    descripcion TEXT NOT NULL
                )
                """);
        statement.execute("""
                INSERT INTO public.schema_version(version, descripcion)
                VALUES ('033_reportes_resenas_sin_ocultamiento_automatico', 'Prerequisito TEC-163')
                """);
        statement.execute("""
                CREATE TABLE public.usuario (
                    id_usuario BIGINT PRIMARY KEY
                )
                """);
        statement.execute("""
                INSERT INTO public.usuario(id_usuario) VALUES (1), (2)
                """);
        statement.execute("""
                CREATE FUNCTION public.fn_usuario_tiene_rol_activo(BIGINT, TEXT[])
                RETURNS BOOLEAN LANGUAGE SQL AS $$ SELECT TRUE $$
                """);
        statement.execute("""
                CREATE TABLE public.resena (
                    id_resena BIGINT PRIMARY KEY,
                    id_usuario BIGINT NOT NULL REFERENCES public.usuario(id_usuario),
                    estado BOOLEAN NOT NULL DEFAULT TRUE,
                    estado_moderacion VARCHAR(20) NOT NULL DEFAULT 'PUBLICADA',
                    oculta_por_moderacion BOOLEAN NOT NULL DEFAULT FALSE,
                    comentario TEXT NOT NULL
                )
                """);
        statement.execute("""
                INSERT INTO public.resena(id_resena, id_usuario, estado, estado_moderacion, comentario)
                VALUES (1, 1, TRUE, 'PUBLICADA', 'Texto de la reseña sometida a moderación')
                """);
        statement.execute("""
                CREATE TABLE public.resena_moderacion_auditoria (
                    id_auditoria BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                    id_resena BIGINT NOT NULL REFERENCES public.resena(id_resena) ON DELETE RESTRICT,
                    id_moderador BIGINT NOT NULL REFERENCES public.usuario(id_usuario) ON DELETE RESTRICT,
                    accion VARCHAR(20) NOT NULL,
                    motivo TEXT NOT NULL,
                    fecha_evento TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    comentario_revisado TEXT,
                    CONSTRAINT chk_resena_moderacion_auditoria_accion
                        CHECK (accion IN ('OCULTAR', 'RESTAURAR', 'APROBAR', 'RECHAZAR'))
                )
                """);
        // La migración 034 reemplaza los cuerpos conservando los triggers existentes.
        statement.execute("""
                CREATE FUNCTION public.fn_validar_insert_resena_moderacion_auditoria()
                RETURNS TRIGGER LANGUAGE plpgsql AS $$
                BEGIN RETURN NEW; END;
                $$
                """);
        statement.execute("""
                CREATE TRIGGER trg_validar_insert_resena_moderacion_auditoria
                BEFORE INSERT ON public.resena_moderacion_auditoria
                FOR EACH ROW EXECUTE FUNCTION public.fn_validar_insert_resena_moderacion_auditoria()
                """);
        statement.execute("""
                CREATE FUNCTION public.fn_exigir_estado_final_evento_resena()
                RETURNS TRIGGER LANGUAGE plpgsql AS $$
                BEGIN RETURN NEW; END;
                $$
                """);
        statement.execute("""
                CREATE CONSTRAINT TRIGGER trg_exigir_estado_final_evento_resena
                AFTER INSERT ON public.resena_moderacion_auditoria
                DEFERRABLE INITIALLY DEFERRED
                FOR EACH ROW EXECUTE FUNCTION public.fn_exigir_estado_final_evento_resena()
                """);
    }

    private static String leerMigracion034() throws Exception {
        try (var input = Migracion034RetiroResenasPostgresTest.class
                .getResourceAsStream("/db/migration/034_retiro_logico_resenas_moderacion.sql")) {
            if (input == null) {
                throw new IllegalStateException("No se encontró la migración 034 en el classpath.");
            }
            return new String(input.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static Connection nuevaConexion() throws Exception {
        String url = "jdbc:postgresql://%s:%d/tecreview_migration_test?sslmode=disable"
                .formatted(postgres.getHost(), postgres.getMappedPort(5432));
        return DriverManager.getConnection(url, "test", "test");
    }

    private static int consultarEntero(Statement statement, String sql) throws Exception {
        try (var result = statement.executeQuery(sql)) {
            result.next();
            return result.getInt(1);
        }
    }
}
