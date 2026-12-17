-- Verificacion de la migracion 040 (aviso al autor de una reseña revisada).
-- Ejecutar en una base de PRUEBAS con el esquema de produccion, la 040
-- aplicada y al menos una decision en resena_moderacion_auditoria. No usar en
-- produccion: inserta datos en una transaccion y los deshace (ROLLBACK).
--
--   psql -v ON_ERROR_STOP=1 -f 040_verificacion_notificacion_resena.sql
--
-- Las reglas de los demas tipos las cubre 032_verificacion_notificaciones.sql.

\set ON_ERROR_STOP on

BEGIN;

CREATE FUNCTION pg_temp.debe_fallar(p_sql TEXT, p_regla TEXT, p_motivo TEXT) RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE v_error TEXT;
BEGIN
    BEGIN
        EXECUTE p_sql;
    EXCEPTION WHEN OTHERS THEN
        v_error := SQLERRM;
    END;
    IF v_error IS NULL THEN
        RAISE EXCEPTION 'FALLO: se permitio %', p_regla;
    END IF;
    IF strpos(v_error, p_motivo) = 0 THEN
        RAISE EXCEPTION 'FALLO: % fallo por otro motivo: %', p_regla, v_error;
    END IF;
END $$;

DO $$
DECLARE v_dec BIGINT; v_autor BIGINT; v_mod BIGINT; v_id BIGINT;
        c CONSTANT TEXT := 'INSERT INTO public.notificacion (id_destinatario, tipo, id_auditoria_resena, id_actor, clave_deduplicacion) VALUES ';
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '040_notificacion_resena_revisada') THEN
        RAISE EXCEPTION 'FALLO: la migracion 040 no esta registrada en schema_version';
    END IF;
    IF has_function_privilege('anon', 'public.fn_proteger_update_notificacion()', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.fn_proteger_update_notificacion()', 'EXECUTE')
       OR has_column_privilege('anon', 'public.notificacion', 'id_auditoria_resena', 'SELECT')
       OR has_column_privilege('authenticated', 'public.notificacion', 'id_auditoria_resena', 'SELECT') THEN
        RAISE EXCEPTION 'FALLO: la API publica tiene privilegios sobre la columna o la funcion';
    END IF;
    SELECT a.id_auditoria, r.id_usuario, a.id_moderador INTO v_dec, v_autor, v_mod
      FROM public.resena_moderacion_auditoria a JOIN public.resena r USING (id_resena)
     WHERE NOT EXISTS (SELECT 1 FROM public.notificacion n WHERE n.id_auditoria_resena = a.id_auditoria)
     LIMIT 1;
    IF v_dec IS NULL THEN
        RAISE EXCEPTION 'FALLO: hace falta al menos una decision sin avisar en resena_moderacion_auditoria';
    END IF;

    PERFORM pg_temp.debe_fallar(c || format('(%s, ''RESENA_REVISADA'', NULL, NULL, ''RESENA:1'')', v_autor),
        'un aviso sin decision', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(c || format('(%s, ''RESENA_REVISADA'', %s, NULL, ''RESENA:0'')', v_autor, v_dec),
        'una clave que no es la de la decision', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(c || format('(%s, ''RESENA_REVISADA'', %s, %s, ''RESENA:%s'')', v_autor, v_dec, v_mod, v_dec),
        'un aviso que revela al moderador', 'chk_notificacion_actor');
    PERFORM pg_temp.debe_fallar(c || format('(%s, ''REPORTE_RESUELTO'', %s, NULL, ''REPORTE:1'')', v_autor, v_dec),
        'otro tipo con la columna nueva', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(c || format('(%s, ''RESENA_REVISADA'', -1, NULL, ''RESENA:-1'')', v_autor),
        'una decision que no existe', 'fk_notificacion_auditoria_resena');

    INSERT INTO public.notificacion (id_destinatario, tipo, id_auditoria_resena, clave_deduplicacion)
    VALUES (v_autor, 'RESENA_REVISADA', v_dec, 'RESENA:' || v_dec) RETURNING id_notificacion INTO v_id;
    PERFORM pg_temp.debe_fallar(c || format('(%s, ''RESENA_REVISADA'', %s, NULL, ''RESENA:%s'')', v_autor, v_dec, v_dec),
        'dos avisos sin leer de la misma decision', 'uq_notificacion_sin_leer');
    PERFORM pg_temp.debe_fallar(format('UPDATE public.notificacion SET id_auditoria_resena = NULL WHERE id_notificacion = %s', v_id),
        'cambiar la decision avisada', 'solo admite cambiar');
    UPDATE public.notificacion SET leida = TRUE, fecha_lectura = fecha WHERE id_notificacion = v_id;
    RAISE NOTICE 'OK: verificacion de la 040 superada';
END $$;

ROLLBACK;
