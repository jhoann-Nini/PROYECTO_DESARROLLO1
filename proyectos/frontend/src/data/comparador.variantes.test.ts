import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { construirFilasComparacion, etiquetaVarianteFichaV3 } from "./comparador";
import type { DatosFichaTecnicaV3, VarianteFichaV3 } from "@/types/fichaTecnicaV3";
import type { ProductoViewModel } from "./productoViewModel";
import { normalizarDatosFichaTecnica } from "./fichaTecnica";

const v = (id: string, identificadores: Record<string, string>, extra: Partial<VarianteFichaV3> = {}): VarianteFichaV3 =>
  ({ id, modelo: "Redmi Note 13 (4G)", sku: null, mercado: null, identificadores, ...extra });

describe("etiquetaVarianteFichaV3", () => {
  it("muestra lo que distingue cada variante, con la RAM antes del almacenamiento", () => {
    const variantes = [
      v("6gb-128gb", { almacenamiento: "128 GB", ram: "6 GB" }),
      v("8gb-256gb", { almacenamiento: "256 GB", ram: "8 GB" }),
    ];
    expect(variantes.map((x) => etiquetaVarianteFichaV3(x, variantes))).toEqual(["6 GB · 128 GB", "8 GB · 256 GB"]);
  });

  it("añade SKU y mercado cuando existen", () => {
    const variante = v("a", { almacenamiento: "256 GB" }, { sku: "SM-X", mercado: "Colombia" });
    expect(etiquetaVarianteFichaV3(variante, [variante])).toBe("256 GB · SM-X · Colombia");
  });

  it("usa el modelo cuando no hay identificadores y desempata etiquetas repetidas con el id", () => {
    const variantes = [v("uno", {}), v("dos", {})];
    expect(variantes.map((x) => etiquetaVarianteFichaV3(x, variantes))).toEqual(["Redmi Note 13 (4G) (uno)", "Redmi Note 13 (4G) (dos)"]);
  });

  it("da una etiqueta distinta a cada variante de las 106 fichas del catálogo", () => {
    const raiz = resolve(process.cwd(), "../fixtures/fichas-v3");
    for (const categoria of ["celulares", "tablets", "portatiles", "auriculares"]) {
      for (const archivo of readdirSync(resolve(raiz, categoria)).filter((a) => a.endsWith(".json"))) {
        const ficha = JSON.parse(readFileSync(resolve(raiz, categoria, archivo), "utf8")) as DatosFichaTecnicaV3;
        const etiquetas = ficha.variantes.map((x) => etiquetaVarianteFichaV3(x, ficha.variantes));
        expect(new Set(etiquetas).size, `${categoria}/${archivo}: ${etiquetas.join(" | ")}`).toBe(etiquetas.length);
      }
    }
  });
});

describe("filas V3 sin variante elegida", () => {
  it("pide elegir variante en vez de decir que falta la ficha", () => {
    const raiz = resolve(process.cwd(), "../fixtures/fichas-v3/celulares");
    const ficha = (archivo: string) => JSON.parse(readFileSync(resolve(raiz, archivo), "utf8")) as DatosFichaTecnicaV3;
    const producto = (idProducto: number, nombre: string, datos: DatosFichaTecnicaV3): ProductoViewModel => ({
      idProducto, nombre, marca: "M", categoria: "moviles", categoriaEtiqueta: "Móviles", imagen: null,
      precioCOP: null, precioFormateado: "", disponible: true, rating: null, cantidadResenas: null,
      especificaciones: {}, caracteristicas: [], textoBusqueda: nombre,
      datosFichaTecnica: normalizarDatosFichaTecnica(null),
      fichaTecnica: { version: "v3", estado: "valida", original: datos as unknown as Record<string, unknown>, ficha: datos },
    }) as unknown as ProductoViewModel;
    const filas = construirFilasComparacion(
      [producto(15, "Redmi", ficha("xiaomi-redmi-note-13-4g.json")), producto(16, "Pixel 8a", ficha("google-pixel-8a.json"))],
      [],
      {},
    );
    const ram = filas.find((f) => f.etiqueta.startsWith("Memoria RAM"));
    // La RAM del Redmi depende de la variante; la del Pixel 8a es la misma en todas.
    expect(ram?.valores).toEqual(["Selecciona una variante", "8 GB"]);
  });
});
