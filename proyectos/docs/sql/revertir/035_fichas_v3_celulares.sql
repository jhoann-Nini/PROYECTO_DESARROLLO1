-- ============================================================
-- REVERSION DE LA MIGRACION 035: FICHAS TECNICAS V3 DE CELULARES
-- ============================================================
-- Devuelve nombre, descripcion y caracteristicas de los 21 productos
-- (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 82) al estado copiado en respaldo.producto_fase3 antes de la
-- migracion 035_fichas_v3_celulares, y la quita de schema_version.
-- GENERADA por proyectos/fixtures/fichas-v3/generadores/migracion_sql.py.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE
    v_respaldo bigint := 0;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '035_fichas_v3_celulares') THEN
        RAISE EXCEPTION 'La migracion 035_fichas_v3_celulares no esta aplicada: no hay nada que revertir.';
    END IF;
    IF to_regclass('respaldo.producto_fase3') IS NOT NULL THEN
        EXECUTE 'SELECT count(*) FROM respaldo.producto_fase3 WHERE migracion = $1'
           INTO v_respaldo USING '035_fichas_v3_celulares';
    END IF;
    IF v_respaldo <> 21 THEN
        RAISE EXCEPTION 'No hay respaldo completo de la migracion 035 (% de 21 filas); no se revierte nada.', v_respaldo;
    END IF;
END $$;

UPDATE public.producto p
   SET nombre          = r.nombre,
       descripcion     = r.descripcion,
       caracteristicas = r.caracteristicas
  FROM respaldo.producto_fase3 r
 WHERE r.migracion = '035_fichas_v3_celulares'
   AND p.id_producto = r.id_producto;

DELETE FROM public.schema_version WHERE version = '035_fichas_v3_celulares';

COMMIT;
