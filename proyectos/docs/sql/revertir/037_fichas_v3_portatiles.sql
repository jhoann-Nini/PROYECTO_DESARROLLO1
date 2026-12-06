-- ============================================================
-- REVERSION DE LA MIGRACION 037: FICHAS TECNICAS V3 DE PORTATILES
-- ============================================================
-- Devuelve nombre, descripcion y caracteristicas de los 22 productos
-- (29, 30, 31, 32, 44, 45, 48, 50, 51, 52, 53, 54, 61, 62, 64, 65, 70, 71, 72, 79, 83, 84) al estado copiado en respaldo.producto_fase3 antes de la
-- migracion 037_fichas_v3_portatiles, y la quita de schema_version.
-- GENERADA por proyectos/fixtures/fichas-v3/generadores/migracion_sql.py.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE
    v_respaldo bigint := 0;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '037_fichas_v3_portatiles') THEN
        RAISE EXCEPTION 'La migracion 037_fichas_v3_portatiles no esta aplicada: no hay nada que revertir.';
    END IF;
    IF to_regclass('respaldo.producto_fase3') IS NOT NULL THEN
        EXECUTE 'SELECT count(*) FROM respaldo.producto_fase3 WHERE migracion = $1'
           INTO v_respaldo USING '037_fichas_v3_portatiles';
    END IF;
    IF v_respaldo <> 22 THEN
        RAISE EXCEPTION 'No hay respaldo completo de la migracion 037 (% de 22 filas); no se revierte nada.', v_respaldo;
    END IF;
END $$;

UPDATE public.producto p
   SET nombre          = r.nombre,
       descripcion     = r.descripcion,
       caracteristicas = r.caracteristicas
  FROM respaldo.producto_fase3 r
 WHERE r.migracion = '037_fichas_v3_portatiles'
   AND p.id_producto = r.id_producto;

DELETE FROM public.schema_version WHERE version = '037_fichas_v3_portatiles';

COMMIT;
