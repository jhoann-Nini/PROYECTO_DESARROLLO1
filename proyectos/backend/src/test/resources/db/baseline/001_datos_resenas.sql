-- Datos sintéticos requeridos por 005_unificar_valoraciones_resenas.sql.
-- Se ejecuta después de preparar los 84 productos desde los fixtures 035–038.
INSERT INTO public.resena
    (id_resena, id_usuario, id_producto, comentario, fecha_creacion, estado)
VALUES
    (1, 1, 1, 'hola', CURRENT_TIMESTAMP, TRUE),
    (2, 1, 2, 'reseña sintética de baseline', CURRENT_TIMESTAMP, TRUE),
    (3, 1, 25, 'hola', CURRENT_TIMESTAMP, TRUE),
    (4, 1, 23, 'hola', CURRENT_TIMESTAMP, TRUE);

INSERT INTO public.valoracion
    (id_valoracion, id_usuario, id_producto, puntuacion, fecha_creacion)
VALUES
    (1, 1, 2, 2, CURRENT_TIMESTAMP);

SELECT setval(pg_get_serial_sequence('public.resena', 'id_resena'), COALESCE((SELECT MAX(id_resena) FROM public.resena), 1), TRUE);
SELECT setval(pg_get_serial_sequence('public.valoracion', 'id_valoracion'), COALESCE((SELECT MAX(id_valoracion) FROM public.valoracion), 1), TRUE);
