-- Verificacion de comportamiento PostgreSQL para la migracion 032
-- (notificaciones de la comunidad). Ejecutar en una base de PRUEBAS con el
-- esquema de produccion y la 032 aplicada. No usar en produccion: inserta
-- datos dentro de una transaccion y los deshace (ROLLBACK). Se puede
-- ejecutar varias veces.
--
--   psql -v ON_ERROR_STOP=1 -f 032_verificacion_notificaciones.sql
--
-- Falla con 'FALLO: ...' si una regla no se cumple. Criterios CA-16 (en la
-- base: sin acciones propias ni duplicados sin leer) y CA-17.

\set ON_ERROR_STOP on

BEGIN;

CREATE TEMP TABLE ctx (k TEXT PRIMARY KEY, v BIGINT) ON COMMIT DROP;

-- Debe fallar, y por el motivo esperado: p_motivo es un fragmento del mensaje.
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

CREATE FUNCTION pg_temp.id(p_k TEXT) RETURNS BIGINT LANGUAGE sql AS $$ SELECT v FROM ctx WHERE k = p_k $$;

-- ---------- Estructura y seguridad (CA-17) ----------
DO $$
DECLARE v_tabla TEXT; v_oid OID;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '032_notificaciones') THEN
        RAISE EXCEPTION 'FALLO: la migracion 032 no esta registrada en schema_version';
    END IF;
    FOREACH v_tabla IN ARRAY ARRAY['notificacion', 'preferencia_notificacion'] LOOP
        v_oid := to_regclass('public.' || v_tabla);
        IF v_oid IS NULL THEN
            RAISE EXCEPTION 'FALLO: no existe la tabla %', v_tabla;
        END IF;
        IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = v_oid) THEN
            RAISE EXCEPTION 'FALLO: % sin RLS', v_tabla;
        END IF;
        IF EXISTS (SELECT 1 FROM pg_policy WHERE polrelid = v_oid) THEN
            RAISE EXCEPTION 'FALLO: % tiene politicas', v_tabla;
        END IF;
        IF has_table_privilege('anon', v_oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
           OR has_table_privilege('authenticated', v_oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') THEN
            RAISE EXCEPTION 'FALLO: la API publica tiene privilegios sobre %', v_tabla;
        END IF;
    END LOOP;
    IF has_sequence_privilege('anon', 'public.notificacion_id_notificacion_seq', 'USAGE,SELECT,UPDATE')
       OR has_sequence_privilege('authenticated', 'public.notificacion_id_notificacion_seq', 'USAGE,SELECT,UPDATE') THEN
        RAISE EXCEPTION 'FALLO: la API publica tiene privilegios sobre la secuencia de notificacion';
    END IF;
    IF EXISTS (
        SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'public' AND p.proname LIKE 'fn\_%notificacion%'
           AND (has_function_privilege('anon', p.oid, 'EXECUTE')
                OR has_function_privilege('authenticated', p.oid, 'EXECUTE')
                OR NOT coalesce(p.proconfig @> ARRAY['search_path=pg_catalog'], FALSE))
    ) THEN
        RAISE EXCEPTION 'FALLO: una funcion de notificaciones es ejecutable por la API publica o no fija search_path';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_proteger_update_notificacion'
                    AND tgrelid = 'public.notificacion'::regclass AND tgenabled = 'O') THEN
        RAISE EXCEPTION 'FALLO: falta o esta desactivado el trigger trg_proteger_update_notificacion';
    END IF;
END $$;

-- ---------- Datos de prueba ----------
DO $$
DECLARE
    v_rol BIGINT; v_ana BIGINT; v_bruno BIGINT; v_carla BIGINT;
    v_pub BIGINT; v_resp BIGINT; v_reporte BIGINT;
BEGIN
    INSERT INTO public.rol (nombre) VALUES ('Usuario registrado 032') RETURNING id_rol INTO v_rol;
    INSERT INTO public.usuario (correo, estado, fecha_registro, nombre, id_rol)
    VALUES ('ana032@test.local', TRUE, now(), 'Ana 032', v_rol) RETURNING id_usuario INTO v_ana;
    INSERT INTO public.usuario (correo, estado, fecha_registro, nombre, id_rol)
    VALUES ('bruno032@test.local', TRUE, now(), 'Bruno 032', v_rol) RETURNING id_usuario INTO v_bruno;
    INSERT INTO public.usuario (correo, estado, fecha_registro, nombre, id_rol)
    VALUES ('carla032@test.local', TRUE, now(), 'Carla 032', v_rol) RETURNING id_usuario INTO v_carla;
    INSERT INTO public.usuario_rol (id_usuario, id_rol) VALUES (v_ana, v_rol), (v_bruno, v_rol), (v_carla, v_rol);

    INSERT INTO public.publicacion_comunidad (tipo, id_autor, titulo, contenido)
    VALUES ('GENERAL', v_ana, 'Hilo de Ana', 'Texto') RETURNING id_publicacion INTO v_pub;
    INSERT INTO public.respuesta_comunidad (id_publicacion, id_autor, contenido, profundidad)
    VALUES (v_pub, v_bruno, 'Respuesta de Bruno', 0) RETURNING id_respuesta INTO v_resp;
    INSERT INTO public.reporte_comunidad (id_publicacion, id_usuario, motivo)
    VALUES (v_pub, v_carla, 'spam') RETURNING id_reporte INTO v_reporte;

    INSERT INTO ctx VALUES ('ana', v_ana), ('bruno', v_bruno), ('carla', v_carla),
      ('pub', v_pub), ('resp', v_resp), ('reporte', v_reporte);
END $$;

-- ---------- Reglas de la tabla notificacion ----------
-- Insercion con todas las columnas de destino; NULL se escribe como NULL.
CREATE FUNCTION pg_temp.insertar(p_dest BIGINT, p_tipo TEXT, p_pub BIGINT, p_resp BIGINT, p_rep BIGINT,
    p_actor BIGINT, p_clave TEXT) RETURNS TEXT LANGUAGE sql AS $$
  SELECT format('INSERT INTO public.notificacion (id_destinatario, tipo, id_publicacion, id_respuesta, id_reporte,'
    ' id_actor, clave_deduplicacion) VALUES (%s, %L, %s, %s, %s, %s, %L)', p_dest, p_tipo,
    coalesce(p_pub::text, 'NULL'), coalesce(p_resp::text, 'NULL'), coalesce(p_rep::text, 'NULL'),
    coalesce(p_actor::text, 'NULL'), p_clave)
$$;

DO $$
DECLARE v_id BIGINT; v_cantidad INT; v_fecha TIMESTAMP;
BEGIN
    -- Actor obligatorio salvo en el reporte resuelto, que no guarda al moderador.
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('ana'), 'RESPUESTA_PUBLICACION', pg_temp.id('pub'),
      pg_temp.id('resp'), NULL, NULL, 'RESP:' || pg_temp.id('resp')), 'una respuesta sin actor', 'chk_notificacion_actor');
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('carla'), 'REPORTE_RESUELTO', NULL, NULL,
      pg_temp.id('reporte'), pg_temp.id('ana'), 'REPORTE:' || pg_temp.id('reporte')),
      'un reporte resuelto con actor', 'chk_notificacion_actor');

    -- La clave y los destinos cuadran con el tipo.
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('ana'), 'RESPUESTA_PUBLICACION', pg_temp.id('pub'),
      NULL, NULL, pg_temp.id('bruno'), 'RESP:1'), 'una respuesta sin id_respuesta', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('ana'), 'RESPUESTA_PUBLICACION', pg_temp.id('pub'),
      pg_temp.id('resp'), NULL, pg_temp.id('bruno'), 'RESP:otra'), 'una respuesta con otra clave', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('ana'), 'REACCION_AGRUPADA', pg_temp.id('pub'),
      NULL, NULL, pg_temp.id('bruno'), 'RESP:' || pg_temp.id('pub')), 'un «Me gusta» con clave de respuesta',
      'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('ana'), 'REACCION_AGRUPADA', NULL, NULL, NULL,
      pg_temp.id('bruno'), 'MG_PUB:x'), 'un «Me gusta» sin destino', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('carla'), 'REPORTE_RESUELTO', pg_temp.id('pub'), NULL,
      pg_temp.id('reporte'), NULL, 'REPORTE:' || pg_temp.id('reporte')),
      'un reporte resuelto con publicacion', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('ana'), 'ACTIVIDAD_HILO', NULL, pg_temp.id('resp'), NULL,
      pg_temp.id('bruno'), 'HILO:x'), 'actividad de hilo sin publicacion', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(format(
      'INSERT INTO public.notificacion (id_destinatario, tipo, id_publicacion, id_actor, fecha_lectura, clave_deduplicacion)'
      ' VALUES (%s, %L, %s, %s, now(), %L)', pg_temp.id('ana'), 'ACTIVIDAD_HILO', pg_temp.id('pub'), pg_temp.id('bruno'),
      'HILO:' || pg_temp.id('pub')), 'fecha_lectura sin leida', 'chk_notificacion_lectura');

    -- Sin acciones propias (CA-16).
    PERFORM pg_temp.debe_fallar(format(
      'INSERT INTO public.notificacion (id_destinatario, tipo, id_publicacion, id_respuesta, id_actor, clave_deduplicacion)'
      ' VALUES (%s, %L, %s, %s, %s, %L)', pg_temp.id('ana'), 'RESPUESTA_PUBLICACION', pg_temp.id('pub'),
      pg_temp.id('resp'), pg_temp.id('ana'), 'RESP:' || pg_temp.id('resp')), 'notificar al actor de su propia accion',
      'chk_notificacion_actor');

    -- Tipo desconocido.
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('ana'), 'CORREO', pg_temp.id('pub'), NULL, NULL,
      pg_temp.id('bruno'), 'X:1'), 'un tipo desconocido', 'chk_notificacion');

    -- Destinos por tipo.
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('carla'), 'REPORTE_RESUELTO', NULL, NULL, NULL, NULL,
      'REPORTE:x'), 'REPORTE_RESUELTO sin id_reporte', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('ana'), 'REACCION_AGRUPADA', pg_temp.id('pub'),
      pg_temp.id('resp'), NULL, pg_temp.id('bruno'), 'MG_PUB:' || pg_temp.id('pub')),
      'REACCION_AGRUPADA con publicacion y respuesta', 'chk_notificacion_destino');
    PERFORM pg_temp.debe_fallar(format(
      'INSERT INTO public.notificacion (id_destinatario, tipo, id_publicacion, id_actor, cantidad, clave_deduplicacion)'
      ' VALUES (%s, %L, %s, %s, 0, %L)', pg_temp.id('ana'), 'ACTIVIDAD_HILO', pg_temp.id('pub'), pg_temp.id('bruno'),
      'HILO:' || pg_temp.id('pub')), 'cantidad cero', 'chk_notificacion_cantidad');

    -- Lectura coherente con su fecha.
    PERFORM pg_temp.debe_fallar(format(
      'INSERT INTO public.notificacion (id_destinatario, tipo, id_publicacion, id_actor, leida, clave_deduplicacion)'
      ' VALUES (%s, %L, %s, %s, TRUE, %L)', pg_temp.id('ana'), 'ACTIVIDAD_HILO', pg_temp.id('pub'), pg_temp.id('bruno'),
      'HILO:' || pg_temp.id('pub')), 'leida sin fecha_lectura', 'chk_notificacion_lectura');

    -- Una sola sin leer por clave (CA-16).
    INSERT INTO public.notificacion (id_destinatario, tipo, id_publicacion, id_actor, clave_deduplicacion)
    VALUES (pg_temp.id('ana'), 'REACCION_AGRUPADA', pg_temp.id('pub'), pg_temp.id('bruno'), 'MG_PUB:' || pg_temp.id('pub'))
    RETURNING id_notificacion, fecha INTO v_id, v_fecha;
    PERFORM pg_temp.debe_fallar(pg_temp.insertar(pg_temp.id('ana'), 'REACCION_AGRUPADA', pg_temp.id('pub'), NULL, NULL,
      pg_temp.id('carla'), 'MG_PUB:' || pg_temp.id('pub')),
      'dos notificaciones sin leer con la misma clave', 'uq_notificacion_sin_leer');

    -- La agrupacion suma sobre la fila sin leer, como hace el backend: cambia el actor, no la fecha.
    INSERT INTO public.notificacion (id_destinatario, tipo, id_publicacion, id_actor, clave_deduplicacion)
    VALUES (pg_temp.id('ana'), 'REACCION_AGRUPADA', pg_temp.id('pub'), pg_temp.id('carla'), 'MG_PUB:' || pg_temp.id('pub'))
    ON CONFLICT (id_destinatario, clave_deduplicacion) WHERE NOT leida
    DO UPDATE SET cantidad = public.notificacion.cantidad + 1, id_actor = EXCLUDED.id_actor;
    SELECT cantidad INTO v_cantidad FROM public.notificacion WHERE id_notificacion = v_id;
    IF v_cantidad <> 2 THEN
        RAISE EXCEPTION 'FALLO: la agrupacion dejo cantidad = % (se esperaba 2)', v_cantidad;
    END IF;
    IF (SELECT id_actor FROM public.notificacion WHERE id_notificacion = v_id) <> pg_temp.id('carla')
       OR (SELECT fecha FROM public.notificacion WHERE id_notificacion = v_id) <> v_fecha THEN
        RAISE EXCEPTION 'FALLO: la agrupacion no dejo el ultimo actor o cambio la fecha';
    END IF;

    -- Protecciones al actualizar.
    PERFORM pg_temp.debe_fallar(format('UPDATE public.notificacion SET cantidad = 1 WHERE id_notificacion = %s', v_id),
      'bajar cantidad', 'no puede bajar');
    PERFORM pg_temp.debe_fallar(format('UPDATE public.notificacion SET tipo = %L WHERE id_notificacion = %s',
      'ACTIVIDAD_HILO', v_id), 'cambiar el tipo', 'solo admite cambiar');
    PERFORM pg_temp.debe_fallar(format('UPDATE public.notificacion SET id_destinatario = %s WHERE id_notificacion = %s',
      pg_temp.id('carla'), v_id), 'cambiar el destinatario', 'solo admite cambiar');
    PERFORM pg_temp.debe_fallar(format('UPDATE public.notificacion SET fecha = fecha + interval %L WHERE id_notificacion = %s',
      '1 day', v_id), 'cambiar la fecha (reordenaria la lista)', 'solo admite cambiar');

    -- Leerla libera la clave; una leida no vuelve a sin leer.
    UPDATE public.notificacion SET leida = TRUE, fecha_lectura = now() WHERE id_notificacion = v_id;
    INSERT INTO public.notificacion (id_destinatario, tipo, id_publicacion, id_actor, clave_deduplicacion)
    VALUES (pg_temp.id('ana'), 'REACCION_AGRUPADA', pg_temp.id('pub'), pg_temp.id('bruno'), 'MG_PUB:' || pg_temp.id('pub'));
    PERFORM pg_temp.debe_fallar(format(
      'UPDATE public.notificacion SET leida = FALSE, fecha_lectura = NULL WHERE id_notificacion = %s', v_id),
      'volver a sin leer', 'ya leida no se modifica');
    PERFORM pg_temp.debe_fallar(format('UPDATE public.notificacion SET cantidad = cantidad + 1 WHERE id_notificacion = %s',
      v_id), 'cambiar una notificacion ya leida', 'ya leida no se modifica');
    PERFORM pg_temp.debe_fallar(format(
      'UPDATE public.notificacion SET fecha_lectura = fecha_lectura + interval %L WHERE id_notificacion = %s', '1 day', v_id),
      'cambiar la fecha de lectura', 'ya leida no se modifica');

    -- Reporte resuelto con su destino y sin actor; respuesta valida.
    EXECUTE pg_temp.insertar(pg_temp.id('carla'), 'REPORTE_RESUELTO', NULL, NULL, pg_temp.id('reporte'), NULL,
      'REPORTE:' || pg_temp.id('reporte'));
    EXECUTE pg_temp.insertar(pg_temp.id('ana'), 'RESPUESTA_PUBLICACION', pg_temp.id('pub'), pg_temp.id('resp'), NULL,
      pg_temp.id('bruno'), 'RESP:' || pg_temp.id('resp'));
    EXECUTE pg_temp.insertar(pg_temp.id('ana'), 'REACCION_AGRUPADA', NULL, pg_temp.id('resp'), NULL,
      pg_temp.id('bruno'), 'MG_RESP:' || pg_temp.id('resp'));

    -- Sin borrado de filas desde la API: DELETE sigue permitido al backend (no hay trigger de borrado).
END $$;

-- ---------- Preferencias ----------
DO $$
DECLARE v_pref public.preferencia_notificacion%ROWTYPE;
BEGIN
    INSERT INTO public.preferencia_notificacion (id_usuario) VALUES (pg_temp.id('ana'));
    SELECT * INTO v_pref FROM public.preferencia_notificacion WHERE id_usuario = pg_temp.id('ana');
    IF NOT (v_pref.respuesta_publicacion AND v_pref.respuesta_respuesta AND v_pref.reacciones
            AND v_pref.reporte_resuelto AND NOT v_pref.actividad_hilo) THEN
        RAISE EXCEPTION 'FALLO: los valores por defecto de preferencia_notificacion no son los acordados';
    END IF;
    PERFORM pg_temp.debe_fallar(format('INSERT INTO public.preferencia_notificacion (id_usuario) VALUES (%s)',
      pg_temp.id('ana')), 'dos filas de preferencias por usuario', 'preferencia_notificacion_pkey');
END $$;

\echo 'OK: todas las verificaciones de la 032 pasaron'
ROLLBACK;
