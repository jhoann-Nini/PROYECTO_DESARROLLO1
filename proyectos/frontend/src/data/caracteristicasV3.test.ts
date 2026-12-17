import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { crearProductoViewModel } from "./productoViewModel";

const RAIZ = resolve(process.cwd(), "../fixtures/fichas-v3");
const NOMBRES = { celulares: "Móviles", tablets: "Tablets", portatiles: "Laptops / PCs", auriculares: "Audífonos" };

function caracteristicas(categoria: keyof typeof NOMBRES, archivo: string) {
  const ficha = JSON.parse(readFileSync(resolve(RAIZ, categoria, archivo), "utf8"));
  return crearProductoViewModel({
    idProducto: 1, nombre: archivo, descripcion: "", idCategoria: 1, idMarca: 1, imagen: null, precioReferencia: 1,
    estado: true, nombreCategoria: NOMBRES[categoria], caracteristicas: ficha,
  }).caracteristicas;
}

describe("filtros de características con las fichas V3 del catálogo", () => {
  const conteo = Object.fromEntries((Object.keys(NOMBRES) as (keyof typeof NOMBRES)[]).map((categoria) => {
    const todas = readdirSync(resolve(RAIZ, categoria)).filter((a) => a.endsWith(".json"))
      .map((archivo) => [archivo, caracteristicas(categoria, archivo)] as const);
    return [categoria, {
      total: todas.length,
      rendimiento: todas.filter(([, c]) => c.includes("alto-rendimiento")).map(([a]) => a),
      bateria: todas.filter(([, c]) => c.includes("gran-bateria")).map(([a]) => a),
    }];
  }));

  it("separan el catálogo: ni cero ni todos", () => {
    for (const categoria of ["celulares", "tablets", "portatiles"]) {
      for (const filtro of ["rendimiento", "bateria"] as const) {
        expect(conteo[categoria][filtro].length, `${categoria} ${filtro}`).toBeGreaterThan(0);
        expect(conteo[categoria][filtro].length, `${categoria} ${filtro}`).toBeLessThan(conteo[categoria].total);
      }
    }
    expect(conteo.auriculares.rendimiento).toEqual([]);
    expect(conteo.auriculares.bateria.length).toBeGreaterThan(0);
  });

  it("no confunde el Snapdragon 870 con la serie 8 ni inventa la batería que Apple no publica", () => {
    expect(conteo.tablets.rendimiento.some((a) => /xiaomi-pad-6\.json/.test(a))).toBe(false);
    expect(conteo.celulares.bateria.some((a) => a.includes("iphone"))).toBe(false);
    expect(conteo.celulares.rendimiento.some((a) => a.includes("iphone-16-pro"))).toBe(true);
  });
});
