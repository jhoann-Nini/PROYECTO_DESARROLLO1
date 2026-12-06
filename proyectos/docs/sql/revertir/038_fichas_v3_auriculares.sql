-- ============================================================
-- REVERSION DE LA MIGRACION 038: FICHAS TECNICAS V3 DE AURICULARES
-- ============================================================
-- Devuelve nombre, descripcion y caracteristicas de los 21 productos
-- (21, 24, 28, 37, 38, 39, 40, 41, 42, 57, 58, 63, 66, 67, 68, 73, 74, 75, 76, 80, 85) al estado copiado en respaldo.producto_fase3 antes de la
-- migracion 038_fichas_v3_auriculares, y la quita de schema_version.
-- GENERADA por proyectos/fixtures/fichas-v3/generadores/migracion_sql.py.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE
    v_respaldo bigint := 0;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '038_fichas_v3_auriculares') THEN
        RAISE EXCEPTION 'La migracion 038_fichas_v3_auriculares no esta aplicada: no hay nada que revertir.';
    END IF;
    IF to_regclass('respaldo.producto_fase3') IS NOT NULL THEN
        EXECUTE 'SELECT count(*) FROM respaldo.producto_fase3 WHERE migracion = $1'
           INTO v_respaldo USING '038_fichas_v3_auriculares';
    END IF;
    IF v_respaldo <> 21 THEN
        RAISE EXCEPTION 'No hay respaldo completo de la migracion 038 (% de 21 filas); no se revierte nada.', v_respaldo;
    END IF;
END $$;

UPDATE public.producto p
   SET nombre          = r.nombre,
       descripcion     = r.descripcion,
       caracteristicas = r.caracteristicas
  FROM respaldo.producto_fase3 r
 WHERE r.migracion = '038_fichas_v3_auriculares'
   AND p.id_producto = r.id_producto;

DELETE FROM public.schema_version WHERE version = '038_fichas_v3_auriculares';

COMMIT;
