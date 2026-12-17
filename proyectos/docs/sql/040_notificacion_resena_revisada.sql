-- ============================================================
-- MIGRACION 040: AVISO AL AUTOR CUANDO SE REVISA SU RESEÑA
-- ============================================================
-- Problema:
--   Al aprobar o rechazar una reseña retenida, su autor no se entera.
--
-- Cambios (solo en public.notificacion):
--   1. Columna id_auditoria_resena (nula): la decision APROBAR o RECHAZAR de
--      resena_moderacion_auditoria que se avisa. Se enlaza la decision y no la
--      reseña porque una reseña editada puede revisarse varias veces.
--   2. Tipo RESENA_REVISADA, con clave RESENA:{id_auditoria}. No guarda actor:
--      no se revela que moderador decidio (como REPORTE_RESUELTO).
--   3. Los CHECK de tipo, actor y destino admiten el tipo nuevo; los demas
--      tipos exigen la columna nueva en nulo.
--   4. fn_proteger_update_notificacion tambien protege la columna nueva.
--
-- No hay preferencia para desactivarlo: es una decision sobre contenido propio.
-- La base no comprueba que el destinatario sea el autor de la reseña ni que la
-- accion sea APROBAR o RECHAZAR: lo garantiza el backend (criterio de la 032).
-- No crea avisos de decisiones anteriores.
--
-- Requisito: 039_etiquetas_experiencia aplicada.
-- Reversion: proyectos/docs/sql/revertir/040_notificacion_resena_revisada.sql
-- Verificacion: proyectos/docs/sql/tests/040_verificacion_notificacion_resena.sql
-- Despliegue: aplicarla ANTES del backend que usa la columna
-- (ddl-auto=validate). El backend anterior sigue funcionando con ella.
-- ============================================================

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '039_etiquetas_experiencia') THEN
        RAISE EXCEPTION 'Preflight fallido: la migracion 039_etiquetas_experiencia debe estar aplicada antes de 040.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.schema_version WHERE version = '040_notificacion_resena_revisada') THEN
        RAISE EXCEPTION 'La migracion 040 ya esta registrada; no se aplicaran cambios.';
    END IF;
END $$;

ALTER TABLE public.notificacion
  ADD COLUMN id_auditoria_resena BIGINT NULL,
  ADD CONSTRAINT fk_notificacion_auditoria_resena FOREIGN KEY (id_auditoria_resena)
    REFERENCES public.resena_moderacion_auditoria (id_auditoria) ON DELETE RESTRICT;

ALTER TABLE public.notificacion
  DROP CONSTRAINT chk_notificacion_tipo,
  DROP CONSTRAINT chk_notificacion_actor,
  DROP CONSTRAINT chk_notificacion_destino;
ALTER TABLE public.notificacion
  ADD CONSTRAINT chk_notificacion_tipo
    CHECK (tipo IN ('RESPUESTA_PUBLICACION', 'RESPUESTA_RESPUESTA', 'REACCION_AGRUPADA',
                    'ACTIVIDAD_HILO', 'REPORTE_RESUELTO', 'RESENA_REVISADA')),
  ADD CONSTRAINT chk_notificacion_actor CHECK (
    CASE WHEN tipo IN ('REPORTE_RESUELTO', 'RESENA_REVISADA') THEN id_actor IS NULL
         ELSE id_actor IS NOT NULL AND id_actor <> id_destinatario
    END
  ),
  ADD CONSTRAINT chk_notificacion_destino CHECK (
    CASE tipo
      WHEN 'RESENA_REVISADA' THEN id_auditoria_resena IS NOT NULL
        AND num_nonnulls(id_publicacion, id_respuesta, id_reporte) = 0
        AND clave_deduplicacion = 'RESENA:' || id_auditoria_resena
      WHEN 'REPORTE_RESUELTO' THEN id_reporte IS NOT NULL AND id_publicacion IS NULL AND id_respuesta IS NULL
        AND id_auditoria_resena IS NULL AND clave_deduplicacion = 'REPORTE:' || id_reporte
      WHEN 'REACCION_AGRUPADA' THEN num_nonnulls(id_publicacion, id_respuesta) = 1 AND id_reporte IS NULL
        AND id_auditoria_resena IS NULL
        AND clave_deduplicacion = coalesce('MG_PUB:' || id_publicacion, 'MG_RESP:' || id_respuesta)
      WHEN 'ACTIVIDAD_HILO' THEN id_publicacion IS NOT NULL AND id_reporte IS NULL
        AND id_auditoria_resena IS NULL AND clave_deduplicacion = 'HILO:' || id_publicacion
      ELSE id_publicacion IS NOT NULL AND id_respuesta IS NOT NULL AND id_reporte IS NULL
        AND id_auditoria_resena IS NULL AND clave_deduplicacion = 'RESP:' || id_respuesta
    END
  );

COMMENT ON COLUMN public.notificacion.id_auditoria_resena IS
  'Decision sobre una reseña que se avisa a su autor; solo en RESENA_REVISADA.';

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
       OR NEW.id_auditoria_resena IS DISTINCT FROM OLD.id_auditoria_resena
       OR NEW.fecha IS DISTINCT FROM OLD.fecha
       OR NEW.clave_deduplicacion IS DISTINCT FROM OLD.clave_deduplicacion THEN
        RAISE EXCEPTION 'Una notificacion solo admite cambiar cantidad, id_actor, leida y fecha_lectura.';
    END IF;
    IF NEW.cantidad < OLD.cantidad THEN
        RAISE EXCEPTION 'La cantidad de una notificacion no puede bajar.';
    END IF;
    RETURN NEW;
END $$;

REVOKE ALL ON FUNCTION public.fn_proteger_update_notificacion() FROM PUBLIC, anon, authenticated;

INSERT INTO public.schema_version (version, descripcion)
VALUES (
  '040_notificacion_resena_revisada',
  'Notificacion al autor cuando se aprueba o rechaza su reseña'
);

COMMIT;
