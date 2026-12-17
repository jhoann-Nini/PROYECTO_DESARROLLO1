#!/usr/bin/env node
/**
 * Prepara un PostgreSQL desechable con la baseline histórica y todas las
 * migraciones para la capa E2E de pila completa.
 *
 * Requiere E2E_PG_CONTENEDOR apuntando a un contenedor postgres recién creado.
 * No consulta Supabase ni utiliza datos/credenciales de producción.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(scriptDir, "..");
const migrationsDir = path.join(backendRoot, "src/main/resources/db/migration");
const baselinePath = path.join(backendRoot, "src/test/resources/db/baseline/000_esquema_base.sql");
const reviewSeedPath = path.join(backendRoot, "src/test/resources/db/baseline/001_datos_resenas.sql");
const container = process.env.E2E_PG_CONTENEDOR;
const database = process.env.E2E_PG_DB ?? "postgres";

if (!container) {
  throw new Error("Define E2E_PG_CONTENEDOR con el nombre del contenedor PostgreSQL desechable.");
}

function ejecutarSql(sql, etiqueta) {
  try {
    execFileSync(
      "docker",
      ["exec", "-i", container, "psql", "-X", "-v", "ON_ERROR_STOP=1", "-U", "postgres", "-d", database, "-f", "-"],
      { input: sql, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
    );
    process.stdout.write(`[postgres-e2e] OK: ${etiqueta}\n`);
  } catch (error) {
    process.stderr.write(`[postgres-e2e] ERROR en ${etiqueta}\n`);
    if (error.stderr) process.stderr.write(error.stderr.toString());
    throw error;
  }
}

function consultar(sql) {
  return execFileSync(
    "docker",
    ["exec", container, "psql", "-X", "-A", "-t", "-U", "postgres", "-d", database, "-c", sql],
    { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
  ).trim();
}

function insertarProductosDesdeCarga(categoria) {
  return `
    INSERT INTO public.producto
      (id_producto, nombre, descripcion, imagen, precio_referencia,
       id_categoria, id_marca, estado)
    SELECT f.id_producto, f.nombre_actual, f.descripcion_actual,
           NULL, NULL, c.id_categoria, m.id_marca, TRUE
    FROM fase3_carga f
    JOIN public.categoria c ON c.nombre = '${categoria}'
    CROSS JOIN (SELECT id_marca FROM public.marca ORDER BY id_marca LIMIT 1) m
    ON CONFLICT (id_producto) DO NOTHING;
  `;
}

function sembrarProductos(nombreArchivo, categoria) {
  const script = readFileSync(path.join(migrationsDir, nombreArchivo), "utf8");
  const inicio = script.indexOf("CREATE TEMP TABLE fase3_carga");
  const fin = script.indexOf("\nDO $$", inicio);
  let bloque;
  let sql;

  if (inicio >= 0 && fin > inicio) {
    // 035 y 036: la tabla temporal y sus fixtures están fuera del DO.
    bloque = script.slice(inicio, fin);
    sql = `BEGIN;\n${bloque}\n${insertarProductosDesdeCarga(categoria)}\nCOMMIT;\n`;
  } else {
    // 037 y 038: la carga está dentro de un DO atómico.
    const inicioBloque = script.indexOf("DROP TABLE IF EXISTS pg_temp.fase3_carga;");
    const finBloque = script.indexOf("SELECT id_categoria INTO v_categoria", inicioBloque);
    if (inicioBloque < 0 || finBloque <= inicioBloque) {
      throw new Error(`No se encontró el bloque de fixtures de ${nombreArchivo}`);
    }
    bloque = script.slice(inicioBloque, finBloque);
    sql = `BEGIN;\nDO $seed$\nBEGIN\n${bloque}\n${insertarProductosDesdeCarga(categoria)}\nEND\n$seed$;\nCOMMIT;\n`;
  }

  ejecutarSql(sql, `fixtures de ${nombreArchivo}`);
}

if (consultar("SELECT to_regclass('public.schema_version') IS NULL") !== "t") {
  throw new Error("La base E2E no está vacía: ya existe public.schema_version.");
}

ejecutarSql(readFileSync(baselinePath, "utf8"), "baseline del esquema original");
sembrarProductos("035_fichas_v3_celulares.sql", "Móviles");
sembrarProductos("036_fichas_v3_tablets.sql", "Tablets");
sembrarProductos("037_fichas_v3_portatiles.sql", "Laptops / Portátiles");
sembrarProductos("038_fichas_v3_auriculares.sql", "Auriculares");
ejecutarSql(
  "SELECT setval(pg_get_serial_sequence('public.producto', 'id_producto'), (SELECT MAX(id_producto) FROM public.producto), TRUE);",
  "secuencia de productos",
);
ejecutarSql(readFileSync(reviewSeedPath, "utf8"), "fixtures sintéticos de reseñas");

const migraciones = readdirSync(migrationsDir)
  .filter((nombre) => /^\d{3}_.+\.sql$/.test(nombre) && !nombre.toLowerCase().includes("obsoleta"))
  .sort();

if (migraciones.length !== 41) {
  throw new Error(`Se esperaban 41 archivos de migración ejecutables y se encontraron ${migraciones.length}. Revisar el orden antes de continuar.`);
}

for (const migracion of migraciones) {
  ejecutarSql(readFileSync(path.join(migrationsDir, migracion), "utf8"), migracion);
}

const versiones = consultar("SELECT count(*) FROM public.schema_version");
if (versiones !== "41") {
  throw new Error(`La cadena de migraciones registró ${versiones} versiones; se esperaban 41.`);
}

const tablasSinRls = consultar(`
  SELECT count(*) FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relkind IN ('r', 'p')
    AND NOT c.relrowsecurity
`);
if (tablasSinRls !== "0") {
  throw new Error(`Quedaron ${tablasSinRls} tablas públicas sin RLS.`);
}

const privilegiosApi = consultar(`
  SELECT count(*) FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relkind IN ('r', 'p')
    AND (
      has_table_privilege('anon', c.oid, 'SELECT')
      OR has_table_privilege('anon', c.oid, 'INSERT')
      OR has_table_privilege('authenticated', c.oid, 'SELECT')
      OR has_table_privilege('authenticated', c.oid, 'INSERT')
    )
`);
if (privilegiosApi !== "0") {
  throw new Error(`Se detectaron ${privilegiosApi} privilegios directos no permitidos para anon/authenticated.`);
}

process.stdout.write("[postgres-e2e] Baseline, 41 migraciones, RLS y privilegios validados.\n");
