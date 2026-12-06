-- ============================================================
-- MIGRACION 032: AUDITORIA APPEND-ONLY DE DECISIONES AUTOMATICAS
-- ============================================================
-- Registra exclusivamente decisiones del motor automatico de resenas.
-- No sustituye resena_moderacion_auditoria (decisiones humanas).
-- No almacena el comentario ni datos personales del contenido.
--
-- Requisito: 031_apelaciones_comunidad aplicada.
-- Ejecutar primero en entorno de pruebas PostgreSQL. No aplicar en
-- Supabase/produccion hasta aprobar la validacion y el despliegue backend.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public.schema_version
        WHERE version = '031_apelaciones_comunidad'
    ) THEN
        RAISE EXCEPTION 'Preflight fallido: la migracion 031 debe estar aplicada antes de 032.';
    END IF;
    IF to_regclass('public.resena') IS NULL THEN
        RAISE EXCEPTION 'Preflight fallido: no existe public.resena.';
    END IF;
END $$;

CREATE TABLE public.resena_decision_automatica_auditoria (
    id_evento BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_resena BIGINT NOT NULL,
    actor VARCHAR(20) NOT NULL DEFAULT 'AUTOMATIZACION',
    nivel_riesgo VARCHAR(16) NOT NULL,
    estado_resultante VARCHAR(20) NOT NULL,
    etapa VARCHAR(50) NOT NULL,
    motivos_json TEXT NOT NULL,
    segunda_validacion_superada BOOLEAN NOT NULL DEFAULT FALSE,
    version_reglas VARCHAR(40) NOT NULL,
    id_transaccion BIGINT NOT NULL DEFAULT txid_current(),
    fecha_evento TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_resena_decision_auto_resena
        FOREIGN KEY (id_resena) REFERENCES public.resena(id_resena) ON DELETE RESTRICT,
    CONSTRAINT chk_resena_decision_auto_actor
        CHECK (actor = 'AUTOMATIZACION'),
    CONSTRAINT chk_resena_decision_auto_riesgo
        CHECK (nivel_riesgo IN ('NINGUNO', 'BAJO', 'MEDIO', 'ALTO', 'CRITICO')),
    CONSTRAINT chk_resena_decision_auto_estado
        CHECK (estado_resultante IN ('PUBLICADA', 'PENDIENTE')),
    CONSTRAINT chk_resena_decision_auto_etapa
        CHECK (etapa IN (
            'VALIDACION_AUTOMATICA_INICIAL',
            'SEGUNDA_VALIDACION_AUTOMATICA',
            'REVISION_HUMANA',
            'CONTENCION_CRITICA',
            'REVISION_PREVIA_REINCIDENCIA'
        )),
    CONSTRAINT chk_resena_decision_auto_motivos_json
        CHECK (motivos_json IS JSON ARRAY),
    CONSTRAINT chk_resena_decision_auto_version
        CHECK (btrim(version_reglas) <> '')
);

COMMENT ON TABLE public.resena_decision_automatica_auditoria IS
    'Historial append-only de decisiones automaticas de moderacion de resenas. No contiene texto del comentario ni decisiones humanas.';

CREATE INDEX idx_resena_decision_auto_resena_fecha
    ON public.resena_decision_automatica_auditoria (id_resena, fecha_evento DESC, id_evento DESC);
CREATE INDEX idx_resena_decision_auto_nivel_fecha
    ON public.resena_decision_automatica_auditoria (nivel_riesgo, fecha_evento DESC);

CREATE OR REPLACE FUNCTION public.fn_proteger_resena_decision_automatica()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $function$
BEGIN
    RAISE EXCEPTION
        'Operacion denegada: resena_decision_automatica_auditoria es append-only; no se permiten UPDATE, DELETE ni TRUNCATE.';
END;
$function$;

CREATE TRIGGER trg_proteger_resena_decision_automatica_update_delete
BEFORE UPDATE OR DELETE ON public.resena_decision_automatica_auditoria
FOR EACH ROW EXECUTE FUNCTION public.fn_proteger_resena_decision_automatica();

CREATE TRIGGER trg_proteger_resena_decision_automatica_truncate
BEFORE TRUNCATE ON public.resena_decision_automatica_auditoria
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_proteger_resena_decision_automatica();

ALTER TABLE public.resena_decision_automatica_auditoria ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.resena_decision_automatica_auditoria FROM PUBLIC;
REVOKE ALL ON public.resena_decision_automatica_auditoria FROM anon, authenticated;

INSERT INTO public.schema_version (version, descripcion)
VALUES (
    '032_auditoria_decisiones_automaticas_resenas',
    'Registra decisiones automaticas de moderacion de resenas en historial append-only'
)
ON CONFLICT (version) DO NOTHING;

COMMIT;
