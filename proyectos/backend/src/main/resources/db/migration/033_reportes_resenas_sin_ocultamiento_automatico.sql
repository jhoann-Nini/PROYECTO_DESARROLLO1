-- ============================================================
-- MIGRACION 033: LOS REPORTES NO OCULTAN RESENAS AUTOMATICAMENTE
-- TEC-163
-- ============================================================
-- Los reportes son señales para priorizar la cola de moderacion.
-- La visibilidad solo cambia mediante una decision humana explicita
-- (oculta_por_moderacion), o por el borrado logico del autor (estado).
--
-- Requisito: 032_auditoria_decisiones_automaticas_resenas aplicada.
-- Aplicar en Supabase antes de desplegar el backend de TEC-163.
-- Ejecutar con lock_timeout corto y reintentar si hay bloqueo.
-- Verificacion: docs/sql/tests/033_verificacion_reportes_resenas_visibles.sql
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public.schema_version
        WHERE version = '032_auditoria_decisiones_automaticas_resenas'
    ) THEN
        RAISE EXCEPTION 'Preflight fallido: debe estar aplicada la migracion 032 de auditoria automatica de resenas.';
    END IF;
    IF to_regclass('public.resena') IS NULL OR to_regclass('public.reporte_resena') IS NULL THEN
        RAISE EXCEPTION 'Preflight fallido: faltan public.resena o public.reporte_resena.';
    END IF;
    IF EXISTS (
        SELECT 1 FROM public.schema_version
        WHERE version = '033_reportes_resenas_sin_ocultamiento_automatico'
    ) THEN
        RAISE EXCEPTION 'La migracion 033 ya esta registrada; no se aplicaran cambios.';
    END IF;
END $$;

-- El DDL espera a que terminen las operaciones que pudieran ejecutar
-- el trigger anterior antes de continuar con la normalizacion.
DROP TRIGGER IF EXISTS trg_recalcular_ocultamiento_reporte
    ON public.reporte_resena;

DROP FUNCTION IF EXISTS public.fn_recalcular_ocultamiento_resena();

-- Limpiar exclusivamente la bandera heredada del umbral automatico.
-- No tocar ocultamiento humano, moderacion automatica ni borrado logico.
UPDATE public.resena
   SET oculta_por_reportes = FALSE
 WHERE oculta_por_reportes IS DISTINCT FROM FALSE;

INSERT INTO public.schema_version (version, descripcion)
VALUES (
    '033_reportes_resenas_sin_ocultamiento_automatico',
    'Los reportes priorizan la revision humana y no ocultan reseñas automaticamente; se preserva el ocultamiento humano y el borrado logico.'
);

COMMIT;
