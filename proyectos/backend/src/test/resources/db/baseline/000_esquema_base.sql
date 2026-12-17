-- Baseline mínima previa a la migración 001.
-- Solo contiene el esquema original y datos sintéticos de prueba.
-- No copiar datos ni credenciales de Supabase.

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        CREATE ROLE anon NOLOGIN;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        CREATE ROLE authenticated NOLOGIN;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        CREATE ROLE service_role NOLOGIN BYPASSRLS;
    END IF;
END $$;

CREATE TABLE public.categoria (
    id_categoria BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    estado BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE public.marca (
    id_marca BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    estado BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE public.rol (
    id_rol BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT
);

CREATE TABLE public.usuario (
    id_usuario BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    id_rol BIGINT NOT NULL REFERENCES public.rol(id_rol),
    fecha_registro TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE public.establecimiento (
    id_establecimiento BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    direccion VARCHAR(255),
    telefono VARCHAR(30),
    correo VARCHAR(150),
    descripcion TEXT,
    latitud NUMERIC(10,6),
    longitud NUMERIC(10,6),
    estado BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE public.producto (
    id_producto BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    imagen VARCHAR(1000),
    precio_referencia NUMERIC(12,2),
    id_categoria BIGINT NOT NULL REFERENCES public.categoria(id_categoria),
    id_marca BIGINT NOT NULL REFERENCES public.marca(id_marca),
    estado BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE public.producto_establecimiento (
    id_producto BIGINT NOT NULL REFERENCES public.producto(id_producto),
    id_establecimiento BIGINT NOT NULL REFERENCES public.establecimiento(id_establecimiento),
    precio NUMERIC(12,2),
    disponibilidad BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id_producto, id_establecimiento)
);

CREATE TABLE public.resena (
    id_resena BIGSERIAL PRIMARY KEY,
    id_usuario BIGINT NOT NULL REFERENCES public.usuario(id_usuario),
    id_producto BIGINT NOT NULL REFERENCES public.producto(id_producto),
    comentario TEXT NOT NULL,
    fecha_creacion TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE public.valoracion (
    id_valoracion BIGSERIAL PRIMARY KEY,
    id_usuario BIGINT NOT NULL REFERENCES public.usuario(id_usuario),
    id_producto BIGINT NOT NULL REFERENCES public.producto(id_producto),
    puntuacion INTEGER NOT NULL,
    fecha_creacion TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO public.categoria (nombre, descripcion) VALUES
    ('Móviles', 'Categoría sintética para pruebas de migraciones'),
    ('Tablets', 'Categoría sintética para pruebas de migraciones'),
    ('Laptops / Portátiles', 'Categoría sintética para pruebas de migraciones'),
    ('Auriculares', 'Categoría sintética para pruebas de migraciones');

INSERT INTO public.marca (nombre, descripcion)
VALUES ('Marca baseline', 'Marca sintética para pruebas de migraciones');

INSERT INTO public.rol (id_rol, nombre, descripcion)
VALUES (1, 'Usuario registrado', 'Rol base para fixtures de migración');

INSERT INTO public.usuario
    (id_usuario, nombre, correo, password, id_rol, fecha_registro, estado)
VALUES
    (1, 'Usuario Baseline', 'baseline@example.test', 'not-a-real-password', 1, CURRENT_TIMESTAMP, TRUE);

-- 005_unificar_valoraciones_resenas exige conservar la reseña 2 (usuario 1,
-- producto 2, activa, puntuación 2) y retirar exactamente las reseñas 1, 3 y 4.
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

SELECT setval(pg_get_serial_sequence('public.rol', 'id_rol'), COALESCE((SELECT MAX(id_rol) FROM public.rol), 1), TRUE);
SELECT setval(pg_get_serial_sequence('public.usuario', 'id_usuario'), COALESCE((SELECT MAX(id_usuario) FROM public.usuario), 1), TRUE);
SELECT setval(pg_get_serial_sequence('public.resena', 'id_resena'), COALESCE((SELECT MAX(id_resena) FROM public.resena), 1), TRUE);
SELECT setval(pg_get_serial_sequence('public.valoracion', 'id_valoracion'), COALESCE((SELECT MAX(id_valoracion) FROM public.valoracion), 1), TRUE);
