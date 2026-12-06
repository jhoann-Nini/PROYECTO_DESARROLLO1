-- ============================================================
-- REVERSION DE LA MIGRACION 039: ETIQUETAS DE EXPERIENCIA
-- ============================================================
-- Borra las tablas etiqueta_experiencia y resena_etiqueta con sus funciones
-- y quita la 039 de schema_version.
-- Se niega si alguna reseña ya tiene etiquetas: revertir borraria datos de
-- usuarios. Antes, desplegar un backend que no use las entidades
-- EtiquetaExperiencia ni ResenaEtiqueta (ddl-auto=validate).
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '039_etiquetas_experiencia') THEN
        RAISE EXCEPTION 'La migracion 039_etiquetas_experiencia no esta aplicada: no hay nada que revertir.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.resena_etiqueta) THEN
        RAISE EXCEPTION 'Hay filas en resena_etiqueta: revertir borraria etiquetas de reseñas. No se revierte nada.';
    END IF;
END $$;

DROP TABLE public.resena_etiqueta;
DROP TABLE public.etiqueta_experiencia;
DROP FUNCTION public.fn_validar_insert_resena_etiqueta();
DROP FUNCTION public.fn_proteger_update_resena_etiqueta();
DROP FUNCTION public.fn_validar_insert_etiqueta_experiencia();
DROP FUNCTION public.fn_validar_update_etiqueta_experiencia();
DROP FUNCTION public.fn_proteger_etiqueta_experiencia();

DELETE FROM public.schema_version WHERE version = '039_etiquetas_experiencia';

COMMIT;
