-- Verificacion de la migracion 032. Ejecutar en una BD de pruebas con
-- al menos una resena existente. Todo el bloque termina en ROLLBACK.
BEGIN;

DO $$
DECLARE
    v_id_resena BIGINT;
    v_id_evento BIGINT;
    v_bloqueo BOOLEAN := FALSE;
BEGIN
    IF to_regclass('public.resena_decision_automatica_auditoria') IS NULL THEN
        RAISE EXCEPTION 'Falta aplicar la migracion 032.';
    END IF;

    SELECT id_resena INTO v_id_resena FROM public.resena ORDER BY id_resena LIMIT 1;
    IF v_id_resena IS NULL THEN
        RAISE EXCEPTION 'La verificacion requiere al menos una resena de prueba.';
    END IF;

    INSERT INTO public.resena_decision_automatica_auditoria
        (id_resena, nivel_riesgo, estado_resultante, etapa, motivos_json,
         segunda_validacion_superada, version_reglas)
    VALUES
        (v_id_resena, 'BAJO', 'PUBLICADA', 'VALIDACION_AUTOMATICA_INICIAL',
         '[]', FALSE, 'test-verification')
    RETURNING id_evento INTO v_id_evento;

    BEGIN
        UPDATE public.resena_decision_automatica_auditoria
           SET etapa = 'REVISION_HUMANA'
         WHERE id_evento = v_id_evento;
    EXCEPTION WHEN raise_exception THEN
        v_bloqueo := TRUE;
    END;
    IF NOT v_bloqueo THEN
        RAISE EXCEPTION 'FALLO: UPDATE no fue bloqueado.';
    END IF;

    v_bloqueo := FALSE;
    BEGIN
        DELETE FROM public.resena_decision_automatica_auditoria
         WHERE id_evento = v_id_evento;
    EXCEPTION WHEN raise_exception THEN
        v_bloqueo := TRUE;
    END;
    IF NOT v_bloqueo THEN
        RAISE EXCEPTION 'FALLO: DELETE no fue bloqueado.';
    END IF;

    v_bloqueo := FALSE;
    BEGIN
        EXECUTE 'TRUNCATE public.resena_decision_automatica_auditoria';
    EXCEPTION WHEN raise_exception THEN
        v_bloqueo := TRUE;
    END;
    IF NOT v_bloqueo THEN
        RAISE EXCEPTION 'FALLO: TRUNCATE no fue bloqueado.';
    END IF;

    RAISE NOTICE 'OK: INSERT permitido y UPDATE/DELETE/TRUNCATE bloqueados.';
END $$;

ROLLBACK;
