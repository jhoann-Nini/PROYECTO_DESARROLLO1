"""Genera la migración que da de alta productos nuevos con su ficha V3 y sus ofertas.

Uso (desde cualquier carpeta):
  python3 -I alta_sql.py <fichas-v3> <alta/configuracion.json> <carpeta migraciones> <carpeta docs/sql>

A diferencia de migracion_sql.py (que actualiza productos existentes), inserta
filas nuevas. Escribe la migración, su copia en docs/sql y la reversión.
"""
import json, os, sys

fv3, cfg, dir_mig, dir_doc = sys.argv[1:5]
C = json.load(open(cfg, encoding='utf-8'))
num, version, requiere = C['numero'], C['version'], C['requiere']

def lit(s):
    return 'NULL' if s is None else "'" + s.replace("'", "''") + "'"

filas, ofertas, nombres = [], [], set()
for p in C['productos']:
    d = json.load(open(os.path.join(fv3, p['ficha']), encoding='utf-8'))
    cat = p['ficha'].split('/')[0]
    assert d['version_esquema'] == 3 and d['categoria'] == cat, p['ficha']
    assert p['nombre'].lower() not in nombres and len(p['nombre']) <= 150, p['nombre']
    nombres.add(p['nombre'].lower())
    t = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    assert '$ficha$' not in t and '$migracion$' not in t
    filas.append(f"({len(filas) + 1}, {lit(p['nombre'])}, {lit(C['categorias'][cat])}, {lit(p['marca'])},\n"
                 f" {lit(p['descripcion'])},\n {p['precio_referencia']}, {lit(p['imagen'])},\n $ficha${t}$ficha$::jsonb)")
    for tienda, url in p['ofertas'].items():
        assert url.startswith('https://') and len(url) <= 2048, url
        ofertas.append(f"({lit(p['nombre'])}, {lit(tienda)}, {p['precio_referencia']}, {lit(url)})")
n, m = len(filas), len(ofertas)
sep = ',\n'

sql = f"""-- ============================================================
-- MIGRACION {num}: {n} PRODUCTOS NUEVOS CON FICHA V3 Y {m} OFERTAS
-- ============================================================
-- Da de alta {n} productos (celulares, tablets, portatiles y auriculares) con
-- ficha tecnica V3, precio de referencia y sus ofertas en las tiendas.
-- Precios y existencias leidos en las tiendas el {C['precios_consultados']}.
-- Las imagenes son solo fotos con licencia libre comprobada
-- (frontend/src/data/atribucionImagenes.ts); las demas quedan en NULL.
--
-- OJO: la fecha del precio la pone un trigger al insertar (022). Si se aplica
-- varios dias despues de la consulta, comprobar antes los precios.
--
-- GENERADA por proyectos/fixtures/fichas-v3/generadores/alta_sql.py a partir de
-- generadores/alta/{os.path.basename(cfg)}. No editar a mano: regenerar.
--
-- Todo va en un unico bloque DO: si algo falla no queda ningun cambio.
-- Categorias, marcas y tiendas se buscan por nombre; no se crea ninguna.
-- Los ids creados se guardan en respaldo.producto_alta para poder revertir.
-- Reversion: proyectos/docs/sql/revertir/{version}.sql
-- Requisito: {requiere} aplicada.
-- ============================================================

BEGIN;

DO $migracion$
DECLARE
    v_fallos text;
    v_n      bigint;
BEGIN
    PERFORM set_config('lock_timeout', '5s', true);

    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '{requiere}') THEN
        RAISE EXCEPTION 'Preflight fallido: debe estar aplicada la migracion {requiere}.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.schema_version WHERE version = '{version}') THEN
        RAISE EXCEPTION 'La migracion {num} ya esta registrada; no se aplicaran cambios.';
    END IF;

    -- Nadie puede crear productos mientras se comprueban nombres e ids.
    LOCK TABLE public.producto IN SHARE ROW EXCLUSIVE MODE;

    DROP TABLE IF EXISTS pg_temp.alta_carga;
    CREATE TEMP TABLE alta_carga (
        orden       integer PRIMARY KEY,
        nombre      varchar NOT NULL UNIQUE,
        categoria   varchar NOT NULL,
        marca       varchar NOT NULL,
        descripcion text    NOT NULL,
        precio      numeric NOT NULL,
        imagen      text,
        ficha       jsonb   NOT NULL
    ) ON COMMIT DROP;
    DROP TABLE IF EXISTS pg_temp.alta_ofertas;
    CREATE TEMP TABLE alta_ofertas (
        producto varchar NOT NULL,
        tienda   varchar NOT NULL,
        precio   numeric NOT NULL,
        url      text    NOT NULL,
        PRIMARY KEY (producto, tienda)
    ) ON COMMIT DROP;

    INSERT INTO alta_carga (orden, nombre, categoria, marca, descripcion, precio, imagen, ficha) VALUES
{sep.join(filas)};

    INSERT INTO alta_ofertas (producto, tienda, precio, url) VALUES
{sep.join(ofertas)};

    SELECT string_agg(p.nombre, ', ' ORDER BY p.nombre) INTO v_fallos
      FROM public.producto p
     WHERE lower(btrim(p.nombre)) IN (SELECT lower(nombre) FROM alta_carga);
    IF v_fallos IS NOT NULL THEN
        RAISE EXCEPTION 'Preflight fallido: ya existen productos con estos nombres: %', v_fallos;
    END IF;

    -- Cada categoria, marca y tienda debe existir exactamente una vez.
    SELECT string_agg(x.que || ' ' || x.nombre, ', ' ORDER BY x.que, x.nombre) INTO v_fallos
      FROM (SELECT DISTINCT 'categoria' AS que, categoria AS nombre,
                   (SELECT count(*) FROM public.categoria c WHERE c.nombre = a.categoria) AS veces FROM alta_carga a
            UNION ALL
            SELECT DISTINCT 'marca', marca,
                   (SELECT count(*) FROM public.marca q WHERE q.nombre = a.marca) FROM alta_carga a
            UNION ALL
            SELECT DISTINCT 'tienda', tienda,
                   (SELECT count(*) FROM public.establecimiento e WHERE e.nombre = o.tienda) FROM alta_ofertas o) x
     WHERE x.veces <> 1;
    IF v_fallos IS NOT NULL THEN
        RAISE EXCEPTION 'Preflight fallido: falta o esta repetido: %', v_fallos;
    END IF;

    -- La secuencia no puede repetir un id cargado a mano.
    PERFORM setval(pg_get_serial_sequence('public.producto', 'id_producto'),
                   GREATEST((SELECT max(id_producto) FROM public.producto),
                            nextval(pg_get_serial_sequence('public.producto', 'id_producto')) - 1, 1));

    INSERT INTO public.producto (nombre, descripcion, estado, imagen, precio_referencia, id_categoria, id_marca, caracteristicas)
    SELECT a.nombre, a.descripcion, TRUE, a.imagen, a.precio, c.id_categoria, q.id_marca, a.ficha
      FROM alta_carga a
      JOIN public.categoria c ON c.nombre = a.categoria
      JOIN public.marca q ON q.nombre = a.marca
     ORDER BY a.orden;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> {n} THEN
        RAISE EXCEPTION 'Verificacion fallida: % productos insertados (se esperaban {n}).', v_n;
    END IF;

    INSERT INTO public.producto_establecimiento (id_producto, id_establecimiento, precio, disponibilidad, url_oferta)
    SELECT p.id_producto, e.id_establecimiento, o.precio, TRUE, o.url
      FROM alta_ofertas o
      JOIN public.producto p ON p.nombre = o.producto
      JOIN public.establecimiento e ON e.nombre = o.tienda;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> {m} THEN
        RAISE EXCEPTION 'Verificacion fallida: % ofertas insertadas (se esperaban {m}).', v_n;
    END IF;

    CREATE SCHEMA IF NOT EXISTS respaldo;
    REVOKE ALL ON SCHEMA respaldo FROM PUBLIC;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON SCHEMA respaldo FROM anon, authenticated';
    END IF;
    CREATE TABLE IF NOT EXISTS respaldo.producto_alta (
        migracion   varchar(80) NOT NULL,
        id_producto bigint      NOT NULL,
        nombre      varchar     NOT NULL,
        creado_en   timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (migracion, id_producto)
    );
    INSERT INTO respaldo.producto_alta (migracion, id_producto, nombre)
    SELECT '{version}', p.id_producto, p.nombre
      FROM public.producto p JOIN alta_carga a ON a.nombre = p.nombre;

    INSERT INTO public.schema_version (version, descripcion)
    VALUES ('{version}', 'Alta de {n} productos con ficha V3 y {m} ofertas; ids en respaldo.producto_alta.');

    DROP TABLE alta_carga;
    DROP TABLE alta_ofertas;
END
$migracion$;

COMMIT;
"""
rev = f"""-- ============================================================
-- REVERSION DE LA MIGRACION {num}: {n} PRODUCTOS NUEVOS
-- ============================================================
-- Borra los productos creados por {version} (ids en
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

    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '{version}') THEN
        RAISE EXCEPTION 'La migracion {version} no esta aplicada: no hay nada que revertir.';
    END IF;
    IF to_regclass('respaldo.producto_alta') IS NOT NULL THEN
        SELECT count(*) INTO v_n FROM respaldo.producto_alta WHERE migracion = '{version}';
    END IF;
    IF v_n <> {n} THEN
        RAISE EXCEPTION 'No esta la lista completa de productos creados (% de {n}); no se revierte nada.', v_n;
    END IF;

    BEGIN
        DELETE FROM public.producto_establecimiento
         WHERE id_producto IN (SELECT id_producto FROM respaldo.producto_alta WHERE migracion = '{version}');
        DELETE FROM public.producto
         WHERE id_producto IN (SELECT id_producto FROM respaldo.producto_alta WHERE migracion = '{version}');
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE EXCEPTION 'Algun producto ya tiene contenido de usuarios (%); no se revierte nada.', SQLERRM;
    END;

    DELETE FROM respaldo.producto_alta WHERE migracion = '{version}';
    DELETE FROM public.schema_version WHERE version = '{version}';
END
$reversion$;

COMMIT;
"""
destino = os.path.join(dir_mig, f'{version}.sql')
if os.path.exists(destino) and '--forzar' not in sys.argv:
    sys.exit(f'{destino} ya existe; usa --forzar solo si no está aplicada en ninguna base.')
for d, t in ((dir_mig, sql), (dir_doc, sql), (os.path.join(dir_doc, 'revertir'), rev)):
    with open(os.path.join(d, f'{version}.sql'), 'w', encoding='utf-8') as o:
        o.write(t)
print(version, n, 'productos', m, 'ofertas', len(sql.encode()) // 1024, 'KB')
