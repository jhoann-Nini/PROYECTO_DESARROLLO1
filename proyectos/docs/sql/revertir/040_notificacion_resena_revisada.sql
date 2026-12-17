-- ============================================================
-- REVERSION DE LA MIGRACION 040: AVISO DE RESEÑA REVISADA
-- ============================================================
-- Quita la columna id_auditoria_resena y devuelve los CHECK y la funcion a
-- como los dejo la 032. Se niega si ya hay avisos RESENA_REVISADA: revertir
-- borraria notificaciones de usuarios. Antes, desplegar un backend que no use
-- la columna (ddl-auto=validate).
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '040_notificacion_resena_revisada') THEN
        RAISE EXCEPTION 'La migracion 040_notificacion_resena_revisada no esta aplicada: no hay nada que revertir.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.notificacion WHERE tipo = 'RESENA_REVISADA') THEN
        RAISE EXCEPTION 'Hay notificaciones RESENA_REVISADA: revertir las borraria. No se revierte nada.';
    END IF;
END $$;

ALTER TABLE public.notificacion
  DROP CONSTRAINT chk_notificacion_tipo,
  DROP CONSTRAINT chk_notificacion_actor,
  DROP CONSTRAINT chk_notificacion_destino;
ALTER TABLE public.notificacion
  DROP COLUMN id_auditoria_resena,
  ADD CONSTRAINT chk_notificacion_tipo
    CHECK (tipo IN ('RESPUESTA_PUBLICACION', 'RESPUESTA_RESPUESTA', 'REACCION_AGRUPADA',
                    'ACTIVIDAD_HILO', 'REPORTE_RESUELTO')),
  ADD CONSTRAINT chk_notificacion_actor CHECK (
    CASE WHEN tipo = 'REPORTE_RESUELTO' THEN id_actor IS NULL
         ELSE id_actor IS NOT NULL AND id_actor <> id_destinatario
    END
  ),
  ADD CONSTRAINT chk_notificacion_destino CHECK (
    CASE tipo
      WHEN 'REPORTE_RESUELTO' THEN id_reporte IS NOT NULL AND id_publicacion IS NULL AND id_respuesta IS NULL
        AND clave_deduplicacion = 'REPORTE:' || id_reporte
      WHEN 'REACCION_AGRUPADA' THEN num_nonnulls(id_publicacion, id_respuesta) = 1 AND id_reporte IS NULL
        AND clave_deduplicacion = coalesce('MG_PUB:' || id_publicacion, 'MG_RESP:' || id_respuesta)
      WHEN 'ACTIVIDAD_HILO' THEN id_publicacion IS NOT NULL AND id_reporte IS NULL
        AND clave_deduplicacion = 'HILO:' || id_publicacion
      ELSE id_publicacion IS NOT NULL AND id_respuesta IS NOT NULL AND id_reporte IS NULL
        AND clave_deduplicacion = 'RESP:' || id_respuesta
    END
  );

CREATE OR REPLACE FUNCTION public.fn_proteger_update_notificacion()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
    IF OLD.leida THEN
        RAISE EXCEPTION 'Una notificacion ya leida no se modifica.';
    END IF;
    IF NEW.id_notificacion IS DISTINCT FROM OLD.id_notificacion
       OR NEW.id_destinatario IS DISTINCT FROM OLD.id_destinatario
       OR NEW.tipo IS DISTINCT FROM OLD.tipo
       OR NEW.id_publicacion IS DISTINCT FROM OLD.id_publicacion
       OR NEW.id_respuesta IS DISTINCT FROM OLD.id_respuesta
       OR NEW.id_reporte IS DISTINCT FROM OLD.id_reporte
       OR NEW.fecha IS DISTINCT FROM OLD.fecha
       OR NEW.clave_deduplicacion IS DISTINCT FROM OLD.clave_deduplicacion THEN
        RAISE EXCEPTION 'Una notificacion solo admite cambiar cantidad, id_actor, leida y fecha_lectura.';
    END IF;
    IF NEW.cantidad < OLD.cantidad THEN
        RAISE EXCEPTION 'La cantidad de una notificacion no puede bajar.';
    END IF;
    RETURN NEW;
END $$;

DELETE FROM public.schema_version WHERE version = '040_notificacion_resena_revisada';

COMMIT;
