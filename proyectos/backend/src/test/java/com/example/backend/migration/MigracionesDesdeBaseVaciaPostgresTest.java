package com.example.backend.migration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.InputStream;
import java.time.Duration;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.utility.DockerImageName;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.MountableFile;

/**
 * Reproduce la instalación desde un esquema inicial sintético y valida la
 * actualización completa hasta la migración 040 sobre PostgreSQL real.
 *
 * No se conecta a Supabase ni usa credenciales/datos de producción.
 */
@Testcontainers
class MigracionesDesdeBaseVaciaPostgresTest {

    @org.testcontainers.junit.jupiter.Container
    static final GenericContainer<?> POSTGRES = new GenericContainer<>(DockerImageName.parse("postgres:17-alpine"))
            .withEnv("POSTGRES_DB", "postgres")
            .withEnv("POSTGRES_USER", "postgres")
            .withEnv("POSTGRES_PASSWORD", "postgres")
            .withExposedPorts(5432)
            .waitingFor(Wait.forLogMessage(".*database system is ready to accept connections.*\\n", 2)
                    .withStartupTimeout(Duration.ofMinutes(2)));

    private static final List<String> MIGRACIONES = List.of(
            "001_sincronizacion_modelo_s1_18.sql",
            "002_soporte_supabase_auth.sql",
            "003_alineacion_roles.sql",
            "004_resenas_titulo_ventajas_desventajas.sql",
            "005_unificar_valoraciones_resenas.sql",
            "006_reportes_resenas.sql",
            "007_moderacion_reportes.sql",
            "008_multirole_y_representantes.sql",
            "009_auditoria_asignaciones.sql",
            "010_auditoria_decisiones_moderacion.sql",
            "011_integridad_multirole_y_auditoria_moderacion.sql",
            "012_moderacion_automatica_resenas.sql",
            "013_imagenes_licenciadas_catalogo.sql",
            "014_precios_referencia_auriculares.sql",
            "015_ampliar_url_imagen_producto.sql",
            "016_precios_referencia_auriculares_lote2.sql",
            "017_verificacion_establecimientos.sql",
            "018_reportes_ofertas.sql",
            "019_secure_function_search_path.sql",
            "020_revision_resenas_moderacion_automatica.sql",
            "021_moderacion_reportes_ofertas.sql",
            "022_enlace_y_fecha_ofertas.sql",
            "023_revocar_privilegios_api_publica.sql",
            "024_texto_revisado_y_suspension_cuentas.sql",
            "025_indice_resena_usuario.sql",
            "026_apelaciones.sql",
            "027_terminos_moderacion.sql",
            "028_rls_tablas_publicas.sql",
            "029_comunidad.sql",
            "030_moderacion_comunidad.sql",
            "031_apelaciones_comunidad.sql",
            "032_auditoria_decisiones_automaticas_resenas.sql",
            "032_notificaciones.sql",
            "033_reportes_resenas_sin_ocultamiento_automatico.sql",
            "034_retiro_logico_resenas_moderacion.sql",
            "035_fichas_v3_celulares.sql",
            "036_fichas_v3_tablets.sql",
            "037_fichas_v3_portatiles.sql",
            "038_fichas_v3_auriculares.sql",
            "039_etiquetas_experiencia.sql",
            "040_notificacion_resena_revisada.sql",
            "041_traducir_evidencias_fichas_v3.sql",
            "042_productos_2026.sql"
    );

    @Test
    void instalaCadenaCompletaDesdeBaseVaciaYValidaActualizacionDesde034() throws Exception {
        ejecutarRecurso("db/baseline/000_esquema_base.sql", "/tmp/000_esquema_base.sql");
        prepararCatalogoDesdeFixturesDeMigracion();
        ejecutarRecurso("db/baseline/001_datos_resenas.sql", "/tmp/001_datos_resenas.sql");

        for (String migracion : MIGRACIONES) {
            ejecutarMigracion(migracion);

            // 028, 029 y 030 declaran ser reaplicables. Se comprueba antes de
            // 031 porque NO se debe volver a aplicar 030 después de 031:
            // hacerlo restauraría funciones anteriores y perdería la reversión
            // de rechazos protegida por la migración 031.
            if (migracion.equals("028_rls_tablas_publicas.sql")
                    || migracion.equals("029_comunidad.sql")
                    || migracion.equals("030_moderacion_comunidad.sql")) {
                ejecutarMigracion(migracion);
            }

            if (migracion.equals("034_retiro_logico_resenas_moderacion.sql")) {
                assertEquals("35", consultar("SELECT count(*) FROM public.schema_version"),
                        "La instalación debe registrar 35 versiones hasta 034 (incluidos los dos scripts 032).");
            }
        }

        assertEquals("43", consultar("SELECT count(*) FROM public.schema_version"),
                "La instalación completa debe registrar 43 migraciones, contando las dos versiones 032.");

        assertEquals("1", consultar("""
                SELECT count(*) FROM public.schema_version
                WHERE version = '032_auditoria_decisiones_automaticas_resenas'
                """));
        assertEquals("1", consultar("""
                SELECT count(*) FROM public.schema_version
                WHERE version = '032_notificaciones'
                """));

        assertEquals("0", consultar("""
                SELECT count(*) FROM pg_class c
                JOIN pg_namespace n ON n.oid = c.relnamespace
                WHERE n.nspname = 'public'
                  AND c.relkind IN ('r', 'p')
                  AND NOT c.relrowsecurity
                """), "Todas las tablas públicas deben conservar RLS.");

        assertEquals("0", consultar("""
                SELECT count(*) FROM pg_class c
                JOIN pg_namespace n ON n.oid = c.relnamespace
                WHERE n.nspname = 'public'
                  AND c.relkind IN ('r', 'p')
                  AND (
                    has_table_privilege('anon', c.oid, 'SELECT')
                    OR has_table_privilege('anon', c.oid, 'INSERT')
                    OR has_table_privilege('authenticated', c.oid, 'SELECT')
                    OR has_table_privilege('authenticated', c.oid, 'INSERT')
                  )
                """), "anon y authenticated no deben recibir privilegios directos sobre tablas públicas.");

        assertEquals("1", consultar("""
                SELECT count(*) FROM pg_proc p
                JOIN pg_namespace n ON n.oid = p.pronamespace
                WHERE n.nspname = 'public'
                  AND p.proname = 'fn_exigir_auditoria_contenido_comunidad'
                  AND pg_get_functiondef(p.oid) LIKE
                    '%Publicar algo rechazado exige aceptar su apelacion%'
                """), "La función de auditoría debe conservar la versión protegida por 031.");

        assertEquals("27", consultar("SELECT count(*) FROM public.producto p JOIN public.categoria c USING (id_categoria) WHERE c.nombre = 'Móviles' AND p.caracteristicas IS NOT NULL"));
        assertEquals("25", consultar("SELECT count(*) FROM public.producto p JOIN public.categoria c USING (id_categoria) WHERE c.nombre = 'Tablets' AND p.caracteristicas IS NOT NULL"));
        assertEquals("27", consultar("SELECT count(*) FROM public.producto p JOIN public.categoria c USING (id_categoria) WHERE c.nombre = 'Laptops / Portátiles' AND p.caracteristicas IS NOT NULL"));
        assertEquals("27", consultar("SELECT count(*) FROM public.producto p JOIN public.categoria c USING (id_categoria) WHERE c.nombre = 'Auriculares' AND p.caracteristicas IS NOT NULL"));

        assertTrue(Integer.parseInt(consultar("SELECT count(*) FROM public.etiqueta_experiencia")) >= 48,
                "La migración 039 debe cargar el catálogo de etiquetas de experiencia.");
        assertEquals("1", consultar("SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name='notificacion'"));
    }

    private void prepararCatalogoDesdeFixturesDeMigracion() throws Exception {
        seedProductos("035_fichas_v3_celulares.sql", "Móviles");
        seedProductos("036_fichas_v3_tablets.sql", "Tablets");
        seedProductos("037_fichas_v3_portatiles.sql", "Laptops / Portátiles");
        seedProductos("038_fichas_v3_auriculares.sql", "Auriculares");

        ejecutarSql("""
                SELECT setval(
                    pg_get_serial_sequence('public.producto', 'id_producto'),
                    (SELECT MAX(id_producto) FROM public.producto),
                    TRUE
                );
                """, "/tmp/seed_producto_sequence.sql");
    }

    /**
     * Reutiliza los valores originales de las migraciones 035–038 para poblar
     * el catálogo previo, sin copiar datos de producción ni mantener una
     * segunda lista manual de 84 productos.
     */
    private void seedProductos(String migracion, String categoria) throws Exception {
        String script = leerRecurso("db/migration/" + migracion);
        String bloqueFixtures;
        String sql;
        int inicio = script.indexOf("CREATE TEMP TABLE fase3_carga");
        int fin = script.indexOf("\nDO $$", inicio);

        if (inicio >= 0 && fin > inicio) {
            // 035 y 036 declaran la tabla temporal y sus fixtures fuera del DO.
            bloqueFixtures = script.substring(inicio, fin);
            sql = """
                    BEGIN;
                    %s
                    %s
                    COMMIT;
                    """.formatted(bloqueFixtures, insertarProductosDesdeCarga(categoria));
        } else {
            // 037 y 038 encapsulan todo en un único DO para que Supabase SQL
            // Editor ejecute la migración atómicamente. Se extrae solo la carga
            // de datos y se añade el INSERT de la baseline dentro del mismo DO.
            int inicioBloque = script.indexOf("DROP TABLE IF EXISTS pg_temp.fase3_carga;");
            int finBloque = script.indexOf("SELECT id_categoria INTO v_categoria", inicioBloque);
            assertTrue(inicioBloque >= 0 && finBloque > inicioBloque,
                    "No se encontró el bloque de fixtures encapsulado en " + migracion);
            bloqueFixtures = script.substring(inicioBloque, finBloque);
            sql = """
                    BEGIN;
                    DO $seed$
                    BEGIN
                    %s
                    %s
                    END
                    $seed$;
                    COMMIT;
                    """.formatted(bloqueFixtures, insertarProductosDesdeCarga(categoria));
        }

        ejecutarSql(sql, "/tmp/seed_" + migracion);
    }

    private String insertarProductosDesdeCarga(String categoria) {
        return """
                INSERT INTO public.producto
                    (id_producto, nombre, descripcion, imagen, precio_referencia,
                     id_categoria, id_marca, estado)
                SELECT f.id_producto, f.nombre_actual, f.descripcion_actual,
                       NULL, NULL, c.id_categoria, m.id_marca, TRUE
                FROM fase3_carga f
                JOIN public.categoria c ON c.nombre = '%s'
                CROSS JOIN (SELECT id_marca FROM public.marca ORDER BY id_marca LIMIT 1) m
                ON CONFLICT (id_producto) DO NOTHING;
                """.formatted(categoria);
    }

    private void ejecutarMigracion(String migracion) throws Exception {
        ejecutarRecurso("db/migration/" + migracion, "/tmp/" + migracion);
    }

    private void ejecutarRecurso(String recurso, String destino) throws Exception {
        ejecutarSql(leerRecurso(recurso), destino);
    }

    private String leerRecurso(String recurso) throws Exception {
        try (InputStream input = getClass().getClassLoader().getResourceAsStream(recurso)) {
            if (input == null) {
                throw new IllegalStateException("No existe el recurso de prueba: " + recurso);
            }
            return new String(input.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private void ejecutarSql(String sql, String destino) throws Exception {
        Path archivo = Files.createTempFile("tecreview-migracion-", ".sql");
        try {
            Files.writeString(archivo, sql, StandardCharsets.UTF_8);
            POSTGRES.copyFileToContainer(MountableFile.forHostPath(archivo.toAbsolutePath().toString()), destino);
            org.testcontainers.containers.Container.ExecResult result = POSTGRES.execInContainer(
                    "psql", "-X", "-v", "ON_ERROR_STOP=1",
                    "-U", "postgres", "-d", "postgres",
                    "-f", destino
            );
            assertEquals(0, result.getExitCode(),
                    "Falló SQL " + destino + "\nSTDOUT:\n" + result.getStdout()
                            + "\nSTDERR:\n" + result.getStderr());
        } finally {
            Files.deleteIfExists(archivo);
        }
    }

    private String consultar(String sql) throws Exception {
        org.testcontainers.containers.Container.ExecResult result = POSTGRES.execInContainer(
                "psql", "-X", "-v", "ON_ERROR_STOP=1", "-A", "-t",
                "-U", "postgres", "-d", "postgres", "-c", sql
        );
        assertEquals(0, result.getExitCode(),
                "Falló consulta de verificación:\n" + result.getStdout() + "\n" + result.getStderr());
        return result.getStdout().trim();
    }
}
