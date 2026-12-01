-- Verificacion de TEC-163 / migracion 033.
-- Ejecutar despues de aplicar 033 en Supabase o PostgreSQL de pruebas.

DO $$
DECLARE
    v_trigger BOOLEAN;
    v_funcion BOOLEAN;
    v_ocultas_automaticamente BIGINT;
    v_version BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1
          FROM pg_trigger
         WHERE tgname = 'trg_recalcular_ocultamiento_reporte'
           AND NOT tgisinternal
    ) INTO v_trigger;

    SELECT to_regprocedure('public.fn_recalcular_ocultamiento_resena()') IS NOT NULL
      INTO v_funcion;

    SELECT COUNT(*)
      INTO v_ocultas_automaticamente
      FROM public.resena
     WHERE oculta_por_reportes IS DISTINCT FROM FALSE;

    SELECT EXISTS (
        SELECT 1 FROM public.schema_version
         WHERE version = '033_reportes_resenas_sin_ocultamiento_automatico'
    ) INTO v_version;

    IF v_trigger THEN
        RAISE EXCEPTION 'FALLO: sigue instalado trg_recalcular_ocultamiento_reporte.';
    END IF;
    IF v_funcion THEN
        RAISE EXCEPTION 'FALLO: sigue existiendo fn_recalcular_ocultamiento_resena().';
    END IF;
    IF v_ocultas_automaticamente <> 0 THEN
        RAISE EXCEPTION 'FALLO: % reseñas conservan oculta_por_reportes activa.', v_ocultas_automaticamente;
    END IF;
    IF NOT v_version THEN
        RAISE EXCEPTION 'FALLO: falta el registro de la migracion 033 en schema_version.';
    END IF;

    RAISE NOTICE 'OK: trigger y funcion retirados; oculta_por_reportes normalizada; version 033 registrada.';
END $$;

-- Control adicional: las banderas humanas y el borrado logico no se modifican
-- por la migracion. Este SELECT debe devolver los valores actuales, sin cambios.
SELECT id_resena, estado, oculta_por_moderacion, oculta_por_reportes
  FROM public.resena
 WHERE oculta_por_moderacion = TRUE OR estado = FALSE
 ORDER BY id_resena;
