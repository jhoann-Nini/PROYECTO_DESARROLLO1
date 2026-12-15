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
 * Ejecuta la migración 020 real en PostgreSQL 16 desechable.
 * Protege el orden de escritura exigido por los triggers de moderación:
 * primero auditoría sobre PENDIENTE y después cambio a RECHAZADA.
 */
@Testcontainers
class Migracion020ReincidenciaPostgresTest {

    @Container
    static final GenericContainer<?> postgres = new GenericContainer<>("postgres:16-alpine")
            .withExposedPorts(5432)
            .withEnv("POSTGRES_DB", "tecreview_reincidencia_test")
            .withEnv("POSTGRES_USER", "test")
            .withEnv("POSTGRES_PASSWORD", "test")
            .waitingFor(Wait.forLogMessage(".*database system is ready to accept connections.*", 2));

    @Test
    void registraRechazoEnElOrdenExigidoPorLosTriggers() throws Exception {
        try (Connection connection = nuevaConexion();
             Statement statement = connection.createStatement()) {
            prepararEsquemaBase(statement);
            statement.execute(leerMigracion020());
            insertarResenaPendiente(statement, 1L);

            connection.setAutoCommit(false);
            statement.execute("""
                    INSERT INTO public.resena_moderacion_auditoria
                        (id_resena, id_moderador, accion, motivo)
                    VALUES (1, 2, 'RECHAZAR', 'Incumplimiento confirmado')
                    """);
            statement.execute("""
                    UPDATE public.resena
                    SET estado_moderacion = 'RECHAZADA'
                    WHERE id_resena = 1
                    """);
            connection.commit();
            connection.setAutoCommit(true);

            assertEquals(1, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena
                    WHERE id_resena = 1 AND estado_moderacion = 'RECHAZADA'
                    """));
            assertEquals(1, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena_moderacion_auditoria
                    WHERE id_resena = 1 AND accion = 'RECHAZAR'
                    """));
            assertEquals(1, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.schema_version
                    WHERE version = '020_revision_resenas_moderacion_automatica'
                    """));
        }
    }

    @Test
    void rechazaAuditoriaInsertadaDespuesDeCambiarLaResena() throws Exception {
        try (Connection connection = nuevaConexion();
             Statement statement = connection.createStatement()) {
            prepararEsquemaBase(statement);
            statement.execute(leerMigracion020());
            insertarResenaPendiente(statement, 1L);

            connection.setAutoCommit(false);
            statement.execute("""
                    UPDATE public.resena
                    SET estado_moderacion = 'RECHAZADA'
                    WHERE id_resena = 1
                    """);

            assertThrows(SQLException.class, () -> statement.execute("""
                    INSERT INTO public.resena_moderacion_auditoria
                        (id_resena, id_moderador, accion, motivo)
                    VALUES (1, 2, 'RECHAZAR', 'Orden incorrecto')
                    """), "El trigger debe exigir que la reseña siga PENDIENTE al insertar la auditoría.");
            connection.rollback();
            connection.setAutoCommit(true);

            assertEquals(1, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena
                    WHERE id_resena = 1 AND estado_moderacion = 'PENDIENTE'
                    """));
            assertEquals(0, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena_moderacion_auditoria
                    """));
        }
    }

    @Test
    void noPermiteSalirDePendienteSinAuditoriaEnLaMismaTransaccion() throws Exception {
        try (Connection connection = nuevaConexion();
             Statement statement = connection.createStatement()) {
            prepararEsquemaBase(statement);
            statement.execute(leerMigracion020());
            insertarResenaPendiente(statement, 1L);

            connection.setAutoCommit(false);
            statement.execute("""
                    UPDATE public.resena
                    SET estado_moderacion = 'RECHAZADA'
                    WHERE id_resena = 1
                    """);

            assertThrows(SQLException.class, connection::commit,
                    "El trigger diferido debe impedir la transición sin auditoría.");
            connection.rollback();
            connection.setAutoCommit(true);

            assertEquals(1, consultarEntero(statement, """
                    SELECT COUNT(*) FROM public.resena
                    WHERE id_resena = 1 AND estado_moderacion = 'PENDIENTE'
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
                VALUES ('019_secure_function_search_path', 'Esquema previo aislado')
                """);
        statement.execute("""
                CREATE TABLE public.usuario (
                    id_usuario BIGINT PRIMARY KEY
                )
                """);
        statement.execute("INSERT INTO public.usuario(id_usuario) VALUES (1), (2)");
        statement.execute("""
                CREATE FUNCTION public.fn_usuario_tiene_rol_activo(BIGINT, TEXT[])
                RETURNS BOOLEAN LANGUAGE SQL AS $$ SELECT $1 = 2 $$
                """);
        statement.execute("""
                CREATE TABLE public.resena (
                    id_resena BIGINT PRIMARY KEY,
                    id_usuario BIGINT NOT NULL REFERENCES public.usuario(id_usuario),
                    estado_moderacion VARCHAR(20) NOT NULL,
                    oculta_por_moderacion BOOLEAN NOT NULL DEFAULT FALSE,
                    comentario TEXT NOT NULL,
                    CONSTRAINT chk_resena_estado_moderacion
                        CHECK (estado_moderacion IN ('PUBLICADA', 'PENDIENTE'))
                )
                """);
        statement.execute("""
                CREATE TABLE public.resena_moderacion_auditoria (
                    id_auditoria BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                    id_resena BIGINT NOT NULL REFERENCES public.resena(id_resena),
                    id_moderador BIGINT NOT NULL REFERENCES public.usuario(id_usuario),
                    accion VARCHAR(20) NOT NULL,
                    motivo TEXT NOT NULL,
                    id_transaccion BIGINT NOT NULL DEFAULT txid_current(),
                    fecha_evento TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    comentario_revisado TEXT,
                    CONSTRAINT chk_resena_moderacion_auditoria_accion
                        CHECK (accion IN ('OCULTAR', 'RESTAURAR'))
                )
                """);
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

    private static void insertarResenaPendiente(Statement statement, long id) throws SQLException {
        statement.execute("""
                INSERT INTO public.resena(id_resena, id_usuario, estado_moderacion, comentario)
                VALUES (%d, 1, 'PENDIENTE', 'Texto retenido para revisión')
                """.formatted(id));
    }

    private static String leerMigracion020() throws Exception {
        try (var input = Migracion020ReincidenciaPostgresTest.class
                .getResourceAsStream("/db/migration/020_revision_resenas_moderacion_automatica.sql")) {
            if (input == null) {
                throw new IllegalStateException("No se encontró la migración 020 en el classpath.");
            }
            return new String(input.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static Connection nuevaConexion() throws Exception {
        String url = "jdbc:postgresql://%s:%d/tecreview_reincidencia_test?sslmode=disable"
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
