-- ============================================================
-- MIGRACION 034: RETIRO LOGICO DE RESENAS POR MODERACION
-- TEC-163: decision humana explicita, motivada y auditable.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public.schema_version
        WHERE version = '033_reportes_resenas_sin_ocultamiento_automatico'
    ) THEN
        RAISE EXCEPTION 'Preflight fallido: la migracion 033 debe estar aplicada antes de 034.';
    END IF;
    IF to_regclass('public.resena') IS NULL
       OR to_regclass('public.resena_moderacion_auditoria') IS NULL THEN
        RAISE EXCEPTION 'Preflight fallido: faltan las tablas de resenas o auditoria.';
    END IF;
    IF EXISTS (
        SELECT 1 FROM public.schema_version
        WHERE version = '034_retiro_logico_resenas_moderacion'
    ) THEN
        RAISE EXCEPTION 'La migracion 034 ya esta registrada; no se aplicaran cambios.';
    END IF;
END $$;

-- RETIRAR es una decision nueva; se conserva la auditoria append-only existente.
ALTER TABLE public.resena_moderacion_auditoria
    DROP CONSTRAINT IF EXISTS chk_resena_moderacion_auditoria_accion;

ALTER TABLE public.resena_moderacion_auditoria
    ADD CONSTRAINT chk_resena_moderacion_auditoria_accion
    CHECK (accion IN ('OCULTAR', 'RESTAURAR', 'APROBAR', 'RECHAZAR', 'RETIRAR'));

-- El actor debe seguir siendo moderador/administrador activo y distinto del autor.
-- RETIRAR solo puede registrarse sobre una reseña todavía activa y publicada.
CREATE OR REPLACE FUNCTION public.fn_validar_insert_resena_moderacion_auditoria()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $function$
DECLARE
    v_oculta BOOLEAN;
    v_autor BIGINT;
    v_estado_moderacion VARCHAR(20);
    v_estado BOOLEAN;
    v_comentario TEXT;
BEGIN
    IF NOT public.fn_usuario_tiene_rol_activo(NEW.id_moderador, ARRAY['moderador', 'administrador']) THEN
        RAISE EXCEPTION 'El actor de moderacion debe tener cuenta y rol activo.';
    END IF;

    SELECT oculta_por_moderacion, id_usuario, estado_moderacion, estado, comentario
      INTO v_oculta, v_autor, v_estado_moderacion, v_estado, v_comentario
    FROM public.resena
    WHERE id_resena = NEW.id_resena
    FOR KEY SHARE;

    IF NOT FOUND OR v_autor = NEW.id_moderador THEN
        RAISE EXCEPTION 'No existe la resena o el actor tiene conflicto de interes.';
    END IF;

    IF (NEW.accion = 'OCULTAR' AND v_oculta IS DISTINCT FROM FALSE)
       OR (NEW.accion = 'RESTAURAR' AND v_oculta IS DISTINCT FROM TRUE) THEN
        RAISE EXCEPTION 'La accion de auditoria no coincide con el estado previo del ocultamiento manual.';
    END IF;

    IF NEW.accion IN ('APROBAR', 'RECHAZAR')
       AND v_estado_moderacion IS DISTINCT FROM 'PENDIENTE' THEN
        RAISE EXCEPTION 'Solo se puede aprobar o rechazar una resena pendiente de revision.';
    END IF;

    IF NEW.accion = 'RETIRAR'
       AND (v_estado IS DISTINCT FROM TRUE OR v_estado_moderacion IS DISTINCT FROM 'PUBLICADA') THEN
        RAISE EXCEPTION 'Solo se puede retirar por moderacion una resena activa y publicada.';
    END IF;

    -- El texto revisado lo decide la base de datos, no el cliente.
    NEW.comentario_revisado := v_comentario;
    RETURN NEW;
END;
$function$;

-- El evento RETIRAR solo es valido si el borrado logico queda aplicado
-- dentro de la misma transaccion.
CREATE OR REPLACE FUNCTION public.fn_exigir_estado_final_evento_resena()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $function$
DECLARE
    v_oculta BOOLEAN;
    v_estado_moderacion VARCHAR(20);
    v_estado BOOLEAN;
BEGIN
    SELECT oculta_por_moderacion, estado_moderacion, estado
      INTO v_oculta, v_estado_moderacion, v_estado
    FROM public.resena
    WHERE id_resena = NEW.id_resena;

    IF NEW.accion IN ('OCULTAR', 'RESTAURAR') THEN
        IF v_oculta IS DISTINCT FROM (NEW.accion = 'OCULTAR') THEN
            RAISE EXCEPTION 'El evento de auditoria no coincide con el ocultamiento manual final de la resena %.', NEW.id_resena;
        END IF;
    ELSIF NEW.accion = 'APROBAR' THEN
        IF v_estado_moderacion IS DISTINCT FROM 'PUBLICADA' THEN
            RAISE EXCEPTION 'El evento APROBAR no coincide con el estado final de la resena %.', NEW.id_resena;
        END IF;
    ELSIF NEW.accion = 'RECHAZAR' THEN
        IF v_estado_moderacion IS DISTINCT FROM 'RECHAZADA' THEN
            RAISE EXCEPTION 'El evento RECHAZAR no coincide con el estado final de la resena %.', NEW.id_resena;
        END IF;
    ELSIF NEW.accion = 'RETIRAR' THEN
        IF v_estado IS DISTINCT FROM FALSE THEN
            RAISE EXCEPTION 'El evento RETIRAR no coincide con el borrado logico final de la resena %.', NEW.id_resena;
        END IF;
    END IF;

    RETURN NEW;
END;
$function$;

INSERT INTO public.schema_version (version, descripcion)
VALUES (
    '034_retiro_logico_resenas_moderacion',
    'Permite retirar logicamente resenas publicadas por decision de moderacion con motivo y auditoria append-only.'
);

COMMIT;
