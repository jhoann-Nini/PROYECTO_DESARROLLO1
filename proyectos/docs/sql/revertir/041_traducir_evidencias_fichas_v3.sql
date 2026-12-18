-- ============================================================
-- REVERSION DE LA MIGRACION 041: TRADUCCION DE EVIDENCIAS V3
-- ============================================================
-- Restaura caracteristicas de los productos modificados desde respaldo.producto_fase3
-- y elimina el registro de schema_version.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE
    v_respaldo bigint := 0;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '041_traducir_evidencias_fichas_v3') THEN
        RAISE EXCEPTION 'La migracion 041_traducir_evidencias_fichas_v3 no esta aplicada: no hay nada que revertir.';
    END IF;
    IF to_regclass('respaldo.producto_fase3') IS NOT NULL THEN
        EXECUTE 'SELECT count(*) FROM respaldo.producto_fase3 WHERE migracion = $1'
           INTO v_respaldo USING '041_traducir_evidencias_fichas_v3';
    END IF;
    IF v_respaldo = 0 THEN
        RAISE EXCEPTION 'No hay respaldo de la migracion 041 en respaldo.producto_fase3; no se revierte nada.';
    END IF;
END $$;

UPDATE public.producto p
   SET caracteristicas = r.caracteristicas
  FROM respaldo.producto_fase3 r
 WHERE r.migracion = '041_traducir_evidencias_fichas_v3'
   AND p.id_producto = r.id_producto;

DELETE FROM public.schema_version WHERE version = '041_traducir_evidencias_fichas_v3';

COMMIT;
