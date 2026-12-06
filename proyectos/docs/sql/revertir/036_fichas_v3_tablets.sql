-- ============================================================
-- REVERSION DE LA MIGRACION 036: FICHAS TECNICAS V3 DE TABLETS
-- ============================================================
-- Devuelve nombre, descripcion y caracteristicas de los 20 productos
-- (22, 23, 25, 26, 27, 33, 34, 35, 36, 43, 46, 47, 49, 55, 56, 59, 60, 69, 77, 78) al estado copiado en respaldo.producto_fase3 antes de la
-- migracion 036_fichas_v3_tablets, y la quita de schema_version.
-- GENERADA por proyectos/fixtures/fichas-v3/generadores/migracion_sql.py.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE
    v_respaldo bigint := 0;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '036_fichas_v3_tablets') THEN
        RAISE EXCEPTION 'La migracion 036_fichas_v3_tablets no esta aplicada: no hay nada que revertir.';
    END IF;
    IF to_regclass('respaldo.producto_fase3') IS NOT NULL THEN
        EXECUTE 'SELECT count(*) FROM respaldo.producto_fase3 WHERE migracion = $1'
           INTO v_respaldo USING '036_fichas_v3_tablets';
    END IF;
    IF v_respaldo <> 20 THEN
        RAISE EXCEPTION 'No hay respaldo completo de la migracion 036 (% de 20 filas); no se revierte nada.', v_respaldo;
    END IF;
END $$;

UPDATE public.producto p
   SET nombre          = r.nombre,
       descripcion     = r.descripcion,
       caracteristicas = r.caracteristicas
  FROM respaldo.producto_fase3 r
 WHERE r.migracion = '036_fichas_v3_tablets'
   AND p.id_producto = r.id_producto;

DELETE FROM public.schema_version WHERE version = '036_fichas_v3_tablets';

COMMIT;
