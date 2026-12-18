import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { validarDatosFichaTecnicaV3, type DatosFichaTecnicaV3 } from "@/types/fichaTecnicaV3";

// Fichas V3 del catálogo (fase 2), las que cargan las migraciones 035 a 038 y 041.
// El backend valida los mismos archivos en FichasTecnicasV3CatalogoTest.
const RAIZ = resolve(process.cwd(), "../fixtures/fichas-v3");
const ESPERADAS = { celulares: 27, tablets: 25, portatiles: 27, auriculares: 27 } as const;

function leer(categoria: string): Array<[string, DatosFichaTecnicaV3]> {
  return readdirSync(resolve(RAIZ, categoria))
    .filter((archivo) => archivo.endsWith(".json"))
    .sort()
    .map((archivo) => [archivo, JSON.parse(readFileSync(resolve(RAIZ, categoria, archivo), "utf8")) as DatosFichaTecnicaV3]);
}

describe("Fichas V3 del catálogo", () => {
  for (const [categoria, total] of Object.entries(ESPERADAS)) {
    describe(categoria, () => {
      const fichas = leer(categoria);

      it(`tiene ${total} fichas válidas de la categoría ${categoria}`, () => {
        expect(fichas).toHaveLength(total);
        for (const [archivo, ficha] of fichas) {
          const resultado = validarDatosFichaTecnicaV3(ficha);
          expect(resultado.errores, archivo).toEqual([]);
          expect(ficha.categoria, archivo).toBe(categoria);
        }
      });

      it("usa un solo nombre por clave, para que la fila del comparador no cambie según el orden", () => {
        const nombres = new Map<string, Set<string>>();
        for (const [, ficha] of fichas) {
          for (const s of ficha.especificaciones) {
            nombres.set(s.clave, (nombres.get(s.clave) ?? new Set()).add(s.nombre));
          }
        }
        const repetidas = [...nombres].filter(([, n]) => n.size > 1).map(([clave, n]) => `${clave}: ${[...n].join(" | ")}`);
        expect(repetidas).toEqual([]);
      });

      it("define igual cada regla de comparación en todas las fichas", () => {
        // Una clave puede usar reglas distintas a propósito (por ejemplo, brillo medido en
        // condiciones distintas, o batería en Wh frente a mAh): así no se comparan entre sí.
        // Lo que no puede pasar es que la misma regla tenga dos definiciones.
        const reglas = new Map<string, Set<string>>();
        for (const [, ficha] of fichas) {
          for (const s of ficha.especificaciones) {
            if (!s.comparacion.habilitada) continue;
            reglas.set(s.comparacion.id, (reglas.get(s.comparacion.id) ?? new Set()).add(`${s.clave} ${JSON.stringify(s.comparacion)}`));
          }
        }
        const distintas = [...reglas].filter(([, r]) => r.size > 1).map(([id]) => id);
        expect(distintas).toEqual([]);
      });

      it("ninguna especificación está marcada como verificado", () => {
        for (const [archivo, ficha] of fichas) {
          expect(ficha.especificaciones.filter((s) => s.verificacion.estado === "verificado").map((s) => s.id), archivo).toEqual([]);
        }
      });
    });
  }
});
