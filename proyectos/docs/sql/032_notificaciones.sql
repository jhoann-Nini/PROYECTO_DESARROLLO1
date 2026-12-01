-- ============================================================
-- MIGRACION 032: NOTIFICACIONES DE LA COMUNIDAD
-- Comunidad, fase 5 (especificacion: docs/superpowers/specs/2026-11-24-comunidad-design.md;
-- plan: docs/superpowers/plans/2026-11-29-comunidad-fase5.md)
-- ============================================================
-- Notificaciones solo dentro de la aplicacion (P4), sin correo ni push:
--   1. notificacion: una fila por aviso al destinatario. Guarda solo
--      identificadores; los textos los arma el backend al leer, con lo que
--      el destinatario puede ver en ese momento.
--      - Tipos: RESPUESTA_PUBLICACION, RESPUESTA_RESPUESTA, REACCION_AGRUPADA,
--        ACTIVIDAD_HILO y REPORTE_RESUELTO, cada uno con su destino (CHECK).
--      - Nadie recibe un aviso por su propia accion: todos los tipos llevan
--        actor distinto del destinatario, salvo REPORTE_RESUELTO, que no
--        guarda actor (no se revela que moderador lo resolvio).
--      - La clave se deriva del tipo y del destino (RESP:{id_respuesta},
--        MG_PUB:{id}, MG_RESP:{id}, HILO:{id_publicacion},
--        REPORTE:{id_reporte}): un error del backend no puede agrupar tipos
--        distintos bajo una misma clave.
--      - Una sola sin leer por (destinatario, clave_deduplicacion): el backend
--        agrupa con INSERT ... ON CONFLICT (id_destinatario, clave_deduplicacion)
--        WHERE NOT leida DO UPDATE SET cantidad = cantidad + 1 (el destino debe
--        escribirse WHERE NOT leida o WHERE leida = false, no IS FALSE).
--      - Sin leer, al actualizar solo cambian cantidad (sin bajar), id_actor,
--        leida y fecha_lectura; una vez leida, nada cambia.
--   2. preferencia_notificacion: una fila por usuario con un booleano por
--      tipo. Sin fila rigen los valores por defecto: todo activado salvo la
--      actividad en hilos donde se participo.
--
-- Limites conocidos (los garantiza el backend):
--   - La base no comprueba que el contenido siga visible ni que el actor
--     sea el autor real de la respuesta o del «Me gusta».
--   - No hay trigger de borrado: el backend no borra notificaciones, y una
--     limpieza futura de las antiguas no deberia requerir otra migracion.
--
-- Seguridad: RLS sin politicas; REVOKE a anon, authenticated y PUBLIC;
-- funciones con search_path = pg_catalog.
--
-- Idempotente: CREATE ... IF NOT EXISTS, constraints dentro de la tabla,
-- CREATE OR REPLACE FUNCTION, DROP TRIGGER IF EXISTS y ON CONFLICT en
-- schema_version. Reaplicarla no cambia nada.
--
-- Antes de ejecutar en Supabase: lock_timeout de 5 s; si falla por
-- bloqueo, basta con reintentar. Aplicar ANTES de desplegar el backend que
-- usa Notificacion y PreferenciaNotificacion (ddl-auto=validate).
--
-- Requisitos previos: 031 aplicada.
-- Verificacion: docs/sql/tests/032_verificacion_notificaciones.sql
-- ============================================================

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public.schema_version WHERE version = '031_apelaciones_comunidad'
    ) THEN
        RAISE EXCEPTION 'Preflight fallido: la migracion 031 debe estar aplicada antes de 032.';
    END IF;
END $$;

-- ---------- 1. Notificaciones ----------
CREATE TABLE IF NOT EXISTS public.notificacion (
  id_notificacion     BIGSERIAL PRIMARY KEY,
  id_destinatario     BIGINT NOT NULL,
  tipo                VARCHAR(30) NOT NULL,
  id_publicacion      BIGINT NULL,
  id_respuesta        BIGINT NULL,
  id_reporte          BIGINT NULL,
  id_actor            BIGINT NULL,
  cantidad            INT NOT NULL DEFAULT 1,
  leida               BOOLEAN NOT NULL DEFAULT FALSE,
  fecha               TIMESTAMP NOT NULL DEFAULT now(),
  fecha_lectura       TIMESTAMP NULL,
  clave_deduplicacion VARCHAR(80) NOT NULL,
  CONSTRAINT fk_notificacion_destinatario FOREIGN KEY (id_destinatario)
    REFERENCES public.usuario (id_usuario) ON DELETE RESTRICT,
  CONSTRAINT fk_notificacion_publicacion FOREIGN KEY (id_publicacion)
    REFERENCES public.publicacion_comunidad (id_publicacion) ON DELETE RESTRICT,
  CONSTRAINT fk_notificacion_respuesta FOREIGN KEY (id_respuesta)
    REFERENCES public.respuesta_comunidad (id_respuesta) ON DELETE RESTRICT,
  CONSTRAINT fk_notificacion_reporte FOREIGN KEY (id_reporte)
    REFERENCES public.reporte_comunidad (id_reporte) ON DELETE RESTRICT,
  CONSTRAINT fk_notificacion_actor FOREIGN KEY (id_actor)
    REFERENCES public.usuario (id_usuario) ON DELETE RESTRICT,
  CONSTRAINT chk_notificacion_tipo
    CHECK (tipo IN ('RESPUESTA_PUBLICACION', 'RESPUESTA_RESPUESTA', 'REACCION_AGRUPADA',
                    'ACTIVIDAD_HILO', 'REPORTE_RESUELTO')),
  CONSTRAINT chk_notificacion_actor CHECK (
    CASE WHEN tipo = 'REPORTE_RESUELTO' THEN id_actor IS NULL
         ELSE id_actor IS NOT NULL AND id_actor <> id_destinatario
    END
  ),
  CONSTRAINT chk_notificacion_cantidad
    CHECK (cantidad >= 1),
  CONSTRAINT chk_notificacion_lectura
    CHECK (leida = (fecha_lectura IS NOT NULL) AND (fecha_lectura IS NULL OR fecha_lectura >= fecha)),
  CONSTRAINT chk_notificacion_clave
    CHECK (btrim(clave_deduplicacion) <> ''),
  CONSTRAINT chk_notificacion_destino CHECK (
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
  ),
  -- La respuesta pertenece a la publicacion de la notificacion (como la FK compuesta de la 029).
  CONSTRAINT fk_notificacion_respuesta_publicacion FOREIGN KEY (id_respuesta, id_publicacion)
    REFERENCES public.respuesta_comunidad (id_respuesta, id_publicacion) ON DELETE RESTRICT
);

COMMENT ON TABLE public.notificacion IS
  'Notificaciones de la comunidad dentro de la aplicacion: solo identificadores; una sin leer por clave.';

CREATE UNIQUE INDEX IF NOT EXISTS uq_notificacion_sin_leer
  ON public.notificacion (id_destinatario, clave_deduplicacion) WHERE NOT leida;
CREATE INDEX IF NOT EXISTS idx_notificacion_destinatario_fecha
  ON public.notificacion (id_destinatario, fecha DESC, id_notificacion DESC);
CREATE INDEX IF NOT EXISTS idx_notificacion_sin_leer
  ON public.notificacion (id_destinatario) WHERE NOT leida;
-- Las claves sin agrupar se generan una vez por destinatario, leidas o no.
CREATE INDEX IF NOT EXISTS idx_notificacion_destinatario_clave
  ON public.notificacion (id_destinatario, clave_deduplicacion);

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

DROP TRIGGER IF EXISTS trg_proteger_update_notificacion ON public.notificacion;
CREATE TRIGGER trg_proteger_update_notificacion
  BEFORE UPDATE ON public.notificacion
  FOR EACH ROW EXECUTE FUNCTION public.fn_proteger_update_notificacion();

-- ---------- 2. Preferencias ----------
CREATE TABLE IF NOT EXISTS public.preferencia_notificacion (
  id_usuario            BIGINT PRIMARY KEY,
  respuesta_publicacion BOOLEAN NOT NULL DEFAULT TRUE,
  respuesta_respuesta   BOOLEAN NOT NULL DEFAULT TRUE,
  reacciones            BOOLEAN NOT NULL DEFAULT TRUE,
  actividad_hilo        BOOLEAN NOT NULL DEFAULT FALSE,
  reporte_resuelto      BOOLEAN NOT NULL DEFAULT TRUE,
  fecha_actualizacion   TIMESTAMP NOT NULL DEFAULT now(),
  CONSTRAINT fk_preferencia_notificacion_usuario FOREIGN KEY (id_usuario)
    REFERENCES public.usuario (id_usuario) ON DELETE RESTRICT
);

COMMENT ON TABLE public.preferencia_notificacion IS
  'Preferencias de notificacion por usuario; sin fila rigen los valores por defecto.';

-- ---------- 3. Seguridad ----------
ALTER TABLE public.notificacion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preferencia_notificacion ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.notificacion FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.preferencia_notificacion FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.notificacion_id_notificacion_seq FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fn_proteger_update_notificacion() FROM PUBLIC, anon, authenticated;

INSERT INTO public.schema_version (version, descripcion)
VALUES (
  '032_notificaciones',
  'Comunidad: notificaciones dentro de la aplicacion y preferencias por tipo'
)
ON CONFLICT (version) DO NOTHING;

COMMIT;
