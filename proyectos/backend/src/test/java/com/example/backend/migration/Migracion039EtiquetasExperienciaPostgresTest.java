package com.example.backend.migration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Fase 2 del comparador con experiencia de usuarios: migración 039 (etiquetas
 * de experiencia) en PostgreSQL real. No usa Supabase. El usuario 1 es
 * administrador activo; el 2 no.
 */
@Testcontainers
class Migracion039EtiquetasExperienciaPostgresTest {

    private static final String VERSION = "039_etiquetas_experiencia";

    @Container
    static final GenericContainer<?> postgres = new GenericContainer<>("postgres:16-alpine")
            .withExposedPorts(5432)
            .withEnv("POSTGRES_DB", "tecreview_migration_test")
            .withEnv("POSTGRES_USER", "test")
            .withEnv("POSTGRES_PASSWORD", "test")
            .waitingFor(Wait.forLogMessage(".*database system is ready to accept connections.*", 2));

    private Connection connection;
    private Statement sql;

    @BeforeEach
    void prepararEsquemaBase() throws Exception {
        connection = DriverManager.getConnection(
                "jdbc:postgresql://%s:%d/tecreview_migration_test?sslmode=disable"
                        .formatted(postgres.getHost(), postgres.getMappedPort(5432)), "test", "test");
        sql = connection.createStatement();
        sql.execute("DROP SCHEMA public CASCADE");
        sql.execute("CREATE SCHEMA public");
        sql.execute("""
                DO $$ BEGIN
                  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon; END IF;
                  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated; END IF;
                END $$
                """);
        sql.execute("GRANT USAGE ON SCHEMA public TO anon, authenticated");
        sql.execute("CREATE TABLE public.schema_version (version VARCHAR(200) PRIMARY KEY, descripcion TEXT NOT NULL)");
        sql.execute("INSERT INTO public.schema_version VALUES ('038_fichas_v3_auriculares', 'Prerrequisito')");
        sql.execute("CREATE TABLE public.usuario (id_usuario BIGINT PRIMARY KEY)");
        sql.execute("INSERT INTO public.usuario VALUES (1), (2)");
        sql.execute("""
                CREATE FUNCTION public.fn_usuario_tiene_rol_activo(p_usuario BIGINT, p_roles TEXT[])
                RETURNS BOOLEAN LANGUAGE SQL AS $$ SELECT p_usuario = 1 AND 'administrador' = ANY (p_roles) $$
                """);
        sql.execute("""
                CREATE TABLE public.categoria (
                  id_categoria BIGINT PRIMARY KEY, nombre VARCHAR(100) NOT NULL, estado BOOLEAN NOT NULL)
                """);
        sql.execute("""
                INSERT INTO public.categoria VALUES
                  (1, 'Móviles', TRUE), (2, 'Laptops / Portátiles', TRUE), (3, 'Tablets', TRUE),
                  (4, 'Auriculares', TRUE), (7, 'teclados', FALSE)
                """);
        sql.execute("""
                CREATE TABLE public.producto (
                  id_producto BIGINT PRIMARY KEY,
                  id_categoria BIGINT NOT NULL REFERENCES public.categoria(id_categoria))
                """);
        sql.execute("INSERT INTO public.producto VALUES (10, 1), (40, 4)");
        sql.execute("""
                CREATE TABLE public.resena (
                  id_resena BIGINT PRIMARY KEY,
                  id_producto BIGINT NOT NULL REFERENCES public.producto(id_producto),
                  id_usuario BIGINT NOT NULL REFERENCES public.usuario(id_usuario))
                """);
        sql.execute("INSERT INTO public.resena VALUES (100, 10, 2), (101, 10, 1), (400, 40, 2)");
    }

    @AfterEach
    void cerrar() throws Exception {
        connection.close();
    }

    private void aplicar() throws Exception {
        sql.execute(Files.readString(Path.of("src/main/resources/db/migration/" + VERSION + ".sql")));
    }

    private void revertir() throws Exception {
        sql.execute(Files.readString(raizProyectos().resolve("docs/sql/revertir/" + VERSION + ".sql")));
    }

    private static Path raizProyectos() {
        return Files.isDirectory(Path.of("../docs")) ? Path.of("..") : Path.of("proyectos");
    }

    private int entero(String consulta) throws Exception {
        try (var r = sql.executeQuery(consulta)) {
            r.next();
            return r.getInt(1);
        }
    }

    private long idEtiqueta(String clave, long categoria) throws Exception {
        try (var r = sql.executeQuery("SELECT id_etiqueta FROM public.etiqueta_experiencia WHERE clave = '%s' AND id_categoria = %d"
                .formatted(clave, categoria))) {
            r.next();
            return r.getLong(1);
        }
    }

    /** Un script con BEGIN que falla deja la sesión en una transacción abortada, como en psql. */
    private SQLException scriptFalla(org.junit.jupiter.api.function.Executable script) throws Exception {
        SQLException e = assertThrows(SQLException.class, script);
        sql.execute("ROLLBACK");
        return e;
    }

    private void debeFallar(String sentencia, String mensaje) {
        SQLException e = assertThrows(SQLException.class, () -> sql.execute(sentencia), sentencia);
        assertTrue(e.getMessage().contains(mensaje), e.getMessage());
    }

    @Test
    @DisplayName("Carga las 48 etiquetas aprobadas (D2): 6 aspectos con un par positivo y negativo por categoría")
    void cargaLasEtiquetasAprobadas() throws Exception {
        aplicar();

        assertEquals(48, entero("SELECT COUNT(*) FROM public.etiqueta_experiencia WHERE activa"));
        for (int categoria = 1; categoria <= 4; categoria++) {
            assertEquals(6, entero("SELECT COUNT(*) FROM public.etiqueta_experiencia WHERE id_categoria = %d AND polaridad = 'POSITIVA'".formatted(categoria)));
            assertEquals(6, entero("SELECT COUNT(*) FROM public.etiqueta_experiencia WHERE id_categoria = %d AND polaridad = 'NEGATIVA'".formatted(categoria)));
        }
        assertEquals(0, entero("SELECT COUNT(*) FROM public.etiqueta_experiencia WHERE id_categoria = 7"));
        assertEquals(1, entero("""
                SELECT COUNT(*) FROM public.etiqueta_experiencia
                WHERE id_categoria = 4 AND clave = 'cancelacion-ruido-negativa'
                  AND nombre = 'Cancelación de ruido débil' AND aspecto = 'CANCELACION_RUIDO' AND id_creada_por IS NULL
                """));
        assertEquals(1, entero("SELECT COUNT(*) FROM public.schema_version WHERE version = '" + VERSION + "'"));
    }

    @Test
    @DisplayName("Exige la 038 y no se aplica dos veces")
    void preflight() throws Exception {
        sql.execute("DELETE FROM public.schema_version");
        SQLException sin038 = scriptFalla(this::aplicar);
        assertTrue(sin038.getMessage().contains("038"), sin038.getMessage());

        sql.execute("INSERT INTO public.schema_version VALUES ('038_fichas_v3_auriculares', 'Prerrequisito')");
        aplicar();
        SQLException dosVeces = scriptFalla(this::aplicar);
        assertTrue(dosVeces.getMessage().contains("ya esta registrada"), dosVeces.getMessage());
    }

    @Test
    @DisplayName("Alta: solo administradores, activa y sin duplicar el par aspecto-polaridad activo")
    void reglasDeAlta() throws Exception {
        aplicar();
        String alta = """
                INSERT INTO public.etiqueta_experiencia (id_categoria, clave, nombre, aspecto, polaridad, id_creada_por, activa)
                VALUES (1, '%s', 'Pantalla brillante', 'PANTALLA', 'POSITIVA', %d, %s)
                """;
        debeFallar(alta.formatted("pantalla-positiva", 2, "TRUE"), "administrador");
        debeFallar(alta.formatted("pantalla-positiva", 1, "FALSE"), "se crea activa");
        debeFallar(alta.formatted("Pantalla Positiva", 1, "TRUE"), "chk_etiqueta_experiencia_clave");
        sql.execute(alta.formatted("pantalla-positiva", 1, "TRUE"));
        debeFallar(alta.formatted("pantalla-positiva-2", 1, "TRUE"), "uk_etiqueta_experiencia_aspecto_activa");
        debeFallar("""
                INSERT INTO public.etiqueta_experiencia (id_categoria, clave, nombre, aspecto, polaridad, id_creada_por)
                VALUES (1, 'otra', 'Otra', 'PRECIO', 'POSITIVA', 1)
                """, "chk_etiqueta_experiencia_aspecto");
    }

    @Test
    @DisplayName("Solo se desactiva, una vez y por un administrador; no se renombra ni se borra")
    void reglasDeCambio() throws Exception {
        aplicar();
        long id = idEtiqueta("bateria-positiva", 1);
        debeFallar("UPDATE public.etiqueta_experiencia SET nombre = 'Otra' WHERE id_etiqueta = " + id, "no se pueden modificar");
        debeFallar("UPDATE public.etiqueta_experiencia SET activa = FALSE, id_desactivada_por = 2, fecha_desactivacion = now() WHERE id_etiqueta = " + id, "administrador");
        sql.execute("UPDATE public.etiqueta_experiencia SET activa = FALSE, id_desactivada_por = 1, fecha_desactivacion = now() WHERE id_etiqueta = " + id);
        debeFallar("UPDATE public.etiqueta_experiencia SET activa = TRUE, id_desactivada_por = NULL, fecha_desactivacion = NULL WHERE id_etiqueta = " + id, "ya esta desactivada");
        debeFallar("DELETE FROM public.etiqueta_experiencia WHERE id_etiqueta = " + id, "no se borran");
        debeFallar("TRUNCATE public.etiqueta_experiencia CASCADE", "no se borran");

        // Desactivada la anterior, el par puede volver a crearse con otra clave.
        sql.execute("""
                INSERT INTO public.etiqueta_experiencia (id_categoria, clave, nombre, aspecto, polaridad, id_creada_por)
                VALUES (1, 'bateria-positiva-2', 'Batería que rinde', 'BATERIA', 'POSITIVA', 1)
                """);
    }

    @Test
    @DisplayName("Reseña-etiqueta: misma categoría, activa, máximo 5 y sin las dos polaridades de un aspecto")
    void reglasDeResenaEtiqueta() throws Exception {
        aplicar();
        String marcar = "INSERT INTO public.resena_etiqueta (id_resena, id_etiqueta) VALUES (%d, %d)";
        sql.execute(marcar.formatted(100, idEtiqueta("bateria-positiva", 1)));
        debeFallar(marcar.formatted(100, idEtiqueta("bateria-positiva", 1)), "pk_resena_etiqueta");
        debeFallar(marcar.formatted(100, idEtiqueta("sonido-positiva", 4)), "categoria");
        debeFallar(marcar.formatted(100, idEtiqueta("bateria-negativa", 1)), "mismo aspecto");

        long camaraNegativa = idEtiqueta("camara-negativa", 1);
        sql.execute("UPDATE public.etiqueta_experiencia SET activa = FALSE, id_desactivada_por = 1, fecha_desactivacion = now() WHERE id_etiqueta = " + camaraNegativa);
        debeFallar(marcar.formatted(100, camaraNegativa), "desactivada");

        for (String clave : new String[] {"camara-positiva", "rendimiento-positiva", "temperatura-positiva", "carga-positiva"}) {
            sql.execute(marcar.formatted(100, idEtiqueta(clave, 1)));
        }
        debeFallar(marcar.formatted(100, idEtiqueta("construccion-positiva", 1)), "5 etiquetas");
        assertEquals(5, entero("SELECT COUNT(*) FROM public.resena_etiqueta WHERE id_resena = 100"));

        debeFallar("UPDATE public.resena_etiqueta SET id_etiqueta = id_etiqueta WHERE id_resena = 100", "no se modifican");
        // Reemplazar el conjunto (fase 3) borra y vuelve a insertar.
        sql.execute("DELETE FROM public.resena_etiqueta WHERE id_resena = 100");
        assertEquals(0, entero("SELECT COUNT(*) FROM public.resena_etiqueta"));
    }

    @Test
    @DisplayName("RLS activada y sin privilegios para anon ni authenticated")
    void sinAccesoDesdeLaApiPublica() throws Exception {
        aplicar();
        assertEquals(2, entero("""
                SELECT COUNT(*) FROM pg_class WHERE relnamespace = 'public'::regnamespace
                  AND relname IN ('etiqueta_experiencia', 'resena_etiqueta') AND relrowsecurity
                """));
        assertEquals(0, entero("""
                SELECT COUNT(*) FROM information_schema.role_table_grants
                WHERE table_schema = 'public' AND table_name IN ('etiqueta_experiencia', 'resena_etiqueta')
                  AND grantee IN ('anon', 'authenticated', 'PUBLIC')
                """));
    }

    @Test
    @DisplayName("El script de verificación de solo lectura da ok en todas sus filas tras aplicar la 039")
    void verificacionDeSoloLectura() throws Exception {
        aplicar();
        String verificacion = Files.readString(raizProyectos().resolve("docs/sql/tests/039_verificacion_etiquetas.sql"));
        int filas = 0;
        try (var r = sql.executeQuery(verificacion)) {
            while (r.next()) {
                filas++;
                assertTrue(r.getBoolean("ok"), "Control fallido: " + r.getString("control"));
            }
        }
        assertEquals(6, filas);
    }

    @Test
    @DisplayName("La reversión deja el esquema como antes y se niega si hay etiquetas en reseñas")
    void reversion() throws Exception {
        SQLException sinAplicar = scriptFalla(this::revertir);
        assertTrue(sinAplicar.getMessage().contains("no hay nada que revertir"), sinAplicar.getMessage());

        aplicar();
        sql.execute("INSERT INTO public.resena_etiqueta (id_resena, id_etiqueta) VALUES (100, %d)"
                .formatted(idEtiqueta("bateria-positiva", 1)));
        SQLException conDatos = scriptFalla(this::revertir);
        assertTrue(conDatos.getMessage().contains("resena_etiqueta"), conDatos.getMessage());

        sql.execute("DELETE FROM public.resena_etiqueta");
        revertir();
        assertEquals(0, entero("SELECT COUNT(*) FROM pg_class WHERE relname IN ('etiqueta_experiencia', 'resena_etiqueta')"));
        assertEquals(0, entero("SELECT COUNT(*) FROM public.schema_version WHERE version = '" + VERSION + "'"));
        aplicar();
        assertEquals(48, entero("SELECT COUNT(*) FROM public.etiqueta_experiencia"));
    }
}
