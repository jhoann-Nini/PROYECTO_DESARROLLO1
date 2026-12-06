-- Verificacion de SOLO LECTURA de la migracion 039 (etiquetas de experiencia).
-- Se puede ejecutar en produccion despues de aplicar la 039: no modifica nada.
-- Cada fila debe decir ok = true.
-- Las reglas de los triggers las cubre Migracion039EtiquetasExperienciaPostgresTest.

SELECT 'registrada en schema_version' AS control,
       EXISTS (SELECT 1 FROM public.schema_version WHERE version = '039_etiquetas_experiencia') AS ok
UNION ALL
SELECT '48 etiquetas activas de la carga inicial',
       (SELECT count(*) FROM public.etiqueta_experiencia WHERE activa AND id_creada_por IS NULL) = 48
UNION ALL
SELECT '6 positivas y 6 negativas por cada una de las 4 categorias',
       (SELECT count(*) FROM (
          SELECT id_categoria FROM public.etiqueta_experiencia WHERE activa
           GROUP BY id_categoria
          HAVING count(*) FILTER (WHERE polaridad = 'POSITIVA') = 6
             AND count(*) FILTER (WHERE polaridad = 'NEGATIVA') = 6) c) = 4
UNION ALL
SELECT 'RLS activada en las dos tablas',
       (SELECT count(*) FROM pg_class
         WHERE relnamespace = 'public'::regnamespace
           AND relname IN ('etiqueta_experiencia', 'resena_etiqueta') AND relrowsecurity) = 2
UNION ALL
SELECT 'sin privilegios para anon, authenticated ni PUBLIC',
       NOT EXISTS (SELECT 1 FROM information_schema.role_table_grants
                    WHERE table_schema = 'public'
                      AND table_name IN ('etiqueta_experiencia', 'resena_etiqueta')
                      AND grantee IN ('anon', 'authenticated', 'PUBLIC'))
UNION ALL
SELECT '6 triggers instalados',
       (SELECT count(*) FROM pg_trigger
         WHERE tgrelid IN ('public.etiqueta_experiencia'::regclass, 'public.resena_etiqueta'::regclass)
           AND NOT tgisinternal) = 6;
