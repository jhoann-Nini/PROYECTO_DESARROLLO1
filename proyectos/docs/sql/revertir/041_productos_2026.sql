-- ============================================================
-- REVERSION DE LA MIGRACION 041: 22 PRODUCTOS NUEVOS
-- ============================================================
-- Borra los productos creados por 041_productos_2026 (ids en
-- respaldo.producto_alta) y todas sus ofertas. Se niega si alguno ya tiene
-- reseñas, valoraciones, publicaciones del foro u ofertas reportadas:
-- revertir borraria contenido de usuarios.
-- GENERADA por proyectos/fixtures/fichas-v3/generadores/alta_sql.py.
-- ============================================================

BEGIN;

DO $reversion$
DECLARE
    v_n bigint := 0;
BEGIN
    PERFORM set_config('lock_timeout', '5s', true);

    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '041_productos_2026') THEN
        RAISE EXCEPTION 'La migracion 041_productos_2026 no esta aplicada: no hay nada que revertir.';
    END IF;
    IF to_regclass('respaldo.producto_alta') IS NOT NULL THEN
        SELECT count(*) INTO v_n FROM respaldo.producto_alta WHERE migracion = '041_productos_2026';
    END IF;
    IF v_n <> 22 THEN
        RAISE EXCEPTION 'No esta la lista completa de productos creados (% de 22); no se revierte nada.', v_n;
    END IF;

    BEGIN
        DELETE FROM public.producto_establecimiento
         WHERE id_producto IN (SELECT id_producto FROM respaldo.producto_alta WHERE migracion = '041_productos_2026');
        DELETE FROM public.producto
         WHERE id_producto IN (SELECT id_producto FROM respaldo.producto_alta WHERE migracion = '041_productos_2026');
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE EXCEPTION 'Algun producto ya tiene contenido de usuarios (%); no se revierte nada.', SQLERRM;
    END;

    DELETE FROM respaldo.producto_alta WHERE migracion = '041_productos_2026';
    DELETE FROM public.schema_version WHERE version = '041_productos_2026';
END
$reversion$;

COMMIT;
