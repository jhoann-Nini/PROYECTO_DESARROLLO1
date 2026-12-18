"""Fase 3: genera la migración que carga las fichas V3 de una categoría y su
script de reversión.

Uso (desde cualquier carpeta):
  python3 -I migracion_sql.py <fichas-v3> <fase3/categoria.json> <carpeta migraciones> <carpeta revertir>

Entrada:
- <fichas-v3>/<categoria>/*.json: las fichas validadas.
- <fichas-v3>/<categoria>/<categoria>.csv: da el id_producto de cada ficha
  (columna producto = modelo de sus variantes).
- fase3/<categoria>.json: categoría en la BD, número de migración y, por
  producto, el nombre actual y los cambios aprobados de nombre y descripción.

La migración:
1. Comprueba que la migración previa (campo requiere) está aplicada y que esta no lo está.
2. Comprueba que cada id existe, está en la categoría esperada, tiene el nombre
   actual esperado (y la descripción actual, si se cambia), y que la categoría
   no tiene productos fuera de la lista: la categoría se carga entera.
3. Copia nombre, descripción y características actuales a
   respaldo.producto_fase3 (esquema no expuesto por la API).
4. Actualiza las filas y verifica que toda la categoría quedó en V3.
5. Se registra en schema_version.
"""
import csv, glob, json, os, sys

fv3, cambios_path, dir_mig, dir_rev = sys.argv[1:5]
C = json.load(open(cambios_path, encoding='utf-8'))
cat, num, version, requiere = C['categoria'], C['numero'], C['version'], C['requiere']

ids = {}
for r in csv.DictReader(open(os.path.join(fv3, cat, f'{cat}.csv'), encoding='utf-8')):
    if r['id_producto'].isdigit():  # los N01… son altas nuevas (alta_sql.py)
        ids.setdefault(r['producto'], int(r['id_producto']))
altas = {p['ficha'] for a in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'alta', '*.json'))
         for p in json.load(open(a, encoding='utf-8'))['productos']}
fichas = {}
for f in sorted(glob.glob(os.path.join(fv3, cat, '*.json'))):
    if f'{cat}/{os.path.basename(f)}' in altas:
        continue
    d = json.load(open(f, encoding='utf-8'))
    assert d['version_esquema'] == 3 and d['categoria'] == cat, f
    pid = {ids[v['modelo']] for v in d['variantes'] if v['modelo'] in ids}
    assert len(pid) == 1, (f, pid)
    pid = pid.pop()
    assert pid not in fichas, (f, pid)
    fichas[pid] = d
prods = {int(k): v for k, v in C['productos'].items()}
assert set(prods) == set(fichas), (sorted(set(prods) ^ set(fichas)))

def lit(s):
    return 'NULL' if s is None else "'" + s.replace("'", "''") + "'"
def js(d):
    t = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    assert '$ficha$' not in t and '$migracion$' not in t
    return '$ficha$' + t + '$ficha$'

n = len(fichas)
filas = []
for pid in sorted(fichas):
    p = prods[pid]
    filas.append(f"({pid}, {lit(p['nombre_actual'])}, {lit(p.get('nombre_nuevo', p['nombre_actual']))}, "
                 f"{lit(p.get('descripcion_actual'))}, {lit(p.get('descripcion_nueva'))},\n {js(fichas[pid])}::jsonb)")
lista = ', '.join(str(i) for i in sorted(fichas))
cambios_n = sum(1 for p in prods.values() if 'nombre_nuevo' in p)
cambios_d = sum(1 for p in prods.values() if 'descripcion_nueva' in p)

sql = f"""-- ============================================================
-- MIGRACION {num}: FICHAS TECNICAS V3 DE {cat.upper()}
-- Fase 3 del catalogo de fichas V3 (docs/catalogo/procedencia-fichas-tecnicas.md)
-- ============================================================
-- Carga las {n} fichas V3 de la categoria '{C['categoria_bd']}' en producto.caracteristicas
-- y aplica {cambios_n} cambio(s) de nombre y {cambios_d} de descripcion aprobados por el equipo
-- (docs/catalogo/fase3-nombres-descripciones.md).
--
-- GENERADA por proyectos/fixtures/fichas-v3/generadores/migracion_sql.py a partir de
-- proyectos/fixtures/fichas-v3/{cat}/*.json. No editar a mano: regenerar.
--
-- Todo el trabajo va en un unico bloque DO: el editor SQL de Supabase no puede
-- ejecutar trozos sueltos, y si algo falla no queda ningun cambio.
-- Antes de cambiar nada copia las filas a respaldo.producto_fase3.
-- Reversion: proyectos/docs/sql/revertir/{version}.sql
-- Requisito: {requiere} aplicada.
-- ============================================================

BEGIN;

DO $migracion$
DECLARE
    v_categoria bigint;
    v_fallos    text;
    v_total     bigint;
    v_v3        bigint;
BEGIN
    PERFORM set_config('lock_timeout', '5s', true);

    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '{requiere}') THEN
        RAISE EXCEPTION 'Preflight fallido: debe estar aplicada la migracion {requiere}.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.schema_version WHERE version = '{version}') THEN
        RAISE EXCEPTION 'La migracion {num} ya esta registrada; no se aplicaran cambios.';
    END IF;

    CREATE SCHEMA IF NOT EXISTS respaldo;
    REVOKE ALL ON SCHEMA respaldo FROM PUBLIC;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON SCHEMA respaldo FROM anon, authenticated';
    END IF;
    CREATE TABLE IF NOT EXISTS respaldo.producto_fase3 (
        migracion       varchar(80) NOT NULL,
        id_producto     bigint      NOT NULL,
        nombre          varchar     NOT NULL,
        descripcion     text,
        caracteristicas jsonb,
        respaldado_en   timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (migracion, id_producto)
    );

    DROP TABLE IF EXISTS pg_temp.fase3_carga;
    CREATE TEMP TABLE fase3_carga (
        id_producto        bigint PRIMARY KEY,
        nombre_actual      varchar NOT NULL,
        nombre_nuevo       varchar NOT NULL,
        descripcion_actual text,
        descripcion_nueva  text,
        ficha              jsonb NOT NULL
    ) ON COMMIT DROP;

    INSERT INTO fase3_carga (id_producto, nombre_actual, nombre_nuevo, descripcion_actual, descripcion_nueva, ficha) VALUES
{(','+chr(10)).join(filas)};

    SELECT id_categoria INTO v_categoria FROM public.categoria WHERE nombre = {lit(C['categoria_bd'])};
    IF v_categoria IS NULL THEN
        RAISE EXCEPTION 'Preflight fallido: no existe la categoria {C['categoria_bd']}.';
    END IF;

    SELECT string_agg(f.id_producto::text, ', ' ORDER BY f.id_producto) INTO v_fallos
      FROM fase3_carga f
      LEFT JOIN public.producto p ON p.id_producto = f.id_producto
     WHERE p.id_producto IS NULL
        OR p.id_categoria IS DISTINCT FROM v_categoria
        OR p.nombre IS DISTINCT FROM f.nombre_actual
        OR (f.descripcion_nueva IS NOT NULL AND p.descripcion IS DISTINCT FROM f.descripcion_actual);
    IF v_fallos IS NOT NULL THEN
        RAISE EXCEPTION 'Preflight fallido: id, categoria, nombre o descripcion distintos de lo esperado en %', v_fallos;
    END IF;

    SELECT string_agg(p.id_producto::text, ', ' ORDER BY p.id_producto) INTO v_fallos
      FROM public.producto p
     WHERE p.id_categoria = v_categoria
       AND p.id_producto NOT IN (SELECT id_producto FROM fase3_carga);
    IF v_fallos IS NOT NULL THEN
        RAISE EXCEPTION 'Preflight fallido: la categoria tiene productos sin ficha V3 preparada: %', v_fallos;
    END IF;

    -- Si la migracion se revirtio antes, su respaldo anterior se sustituye por el estado actual.
    DELETE FROM respaldo.producto_fase3 WHERE migracion = '{version}';
    INSERT INTO respaldo.producto_fase3 (migracion, id_producto, nombre, descripcion, caracteristicas)
    SELECT '{version}', p.id_producto, p.nombre, p.descripcion, p.caracteristicas
      FROM public.producto p
     WHERE p.id_producto IN (SELECT id_producto FROM fase3_carga);

    UPDATE public.producto p
       SET caracteristicas = f.ficha,
           nombre          = f.nombre_nuevo,
           descripcion     = COALESCE(f.descripcion_nueva, p.descripcion)
      FROM fase3_carga f
     WHERE p.id_producto = f.id_producto;

    SELECT count(*),
           count(*) FILTER (WHERE p.caracteristicas->>'version_esquema' = '3'
                              AND p.caracteristicas->>'categoria' = '{cat}')
      INTO v_total, v_v3
      FROM public.producto p
     WHERE p.id_categoria = v_categoria;
    IF v_total <> {n} OR v_v3 <> {n} THEN
        RAISE EXCEPTION 'Verificacion fallida: % productos en la categoria y % con ficha V3 (se esperaban {n}).', v_total, v_v3;
    END IF;

    INSERT INTO public.schema_version (version, descripcion)
    VALUES ('{version}', 'Fichas tecnicas V3 de {cat} ({n} productos) con respaldo en respaldo.producto_fase3.');

    DROP TABLE fase3_carga;
END
$migracion$;

COMMIT;
"""
rev = f"""-- ============================================================
-- REVERSION DE LA MIGRACION {num}: FICHAS TECNICAS V3 DE {cat.upper()}
-- ============================================================
-- Devuelve nombre, descripcion y caracteristicas de los {n} productos
-- ({lista}) al estado copiado en respaldo.producto_fase3 antes de la
-- migracion {version}, y la quita de schema_version.
-- GENERADA por proyectos/fixtures/fichas-v3/generadores/migracion_sql.py.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE
    v_respaldo bigint := 0;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version WHERE version = '{version}') THEN
        RAISE EXCEPTION 'La migracion {version} no esta aplicada: no hay nada que revertir.';
    END IF;
    IF to_regclass('respaldo.producto_fase3') IS NOT NULL THEN
        EXECUTE 'SELECT count(*) FROM respaldo.producto_fase3 WHERE migracion = $1'
           INTO v_respaldo USING '{version}';
    END IF;
    IF v_respaldo <> {n} THEN
        RAISE EXCEPTION 'No hay respaldo completo de la migracion {num} (% de {n} filas); no se revierte nada.', v_respaldo;
    END IF;
END $$;

UPDATE public.producto p
   SET nombre          = r.nombre,
       descripcion     = r.descripcion,
       caracteristicas = r.caracteristicas
  FROM respaldo.producto_fase3 r
 WHERE r.migracion = '{version}'
   AND p.id_producto = r.id_producto;

DELETE FROM public.schema_version WHERE version = '{version}';

COMMIT;
"""
os.makedirs(dir_mig, exist_ok=True); os.makedirs(dir_rev, exist_ok=True)
destino = os.path.join(dir_mig, f'{version}.sql')
if os.path.exists(destino) and '--forzar' not in sys.argv:
    # Una migración ya aplicada no se reescribe (035 y 036 se generaron con un formato anterior).
    sys.exit(f'{destino} ya existe; usa --forzar solo si no está aplicada en ninguna base.')
for d, t in ((dir_mig, sql), (dir_rev, rev)):
    with open(os.path.join(d, f'{version}.sql'), 'w', encoding='utf-8') as o:
        o.write(t)
print(version, n, 'fichas', cambios_n, 'nombres', cambios_d, 'descripciones', len(sql.encode()) // 1024, 'KB')
