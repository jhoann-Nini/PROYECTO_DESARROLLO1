import { describe, expect, it } from "vitest";
import type { EvaluacionCriterio } from "./comparador";
import type { ProductoViewModel } from "./productoViewModel";
import {
  MAX_PRIORIDADES,
  alternarPrioridad,
  construirMatrizDecision,
  criterioPertenece,
  normalizarPrioridades,
  textoResumen,
} from "./decisionComparador";

const producto = (idProducto: number, nombre: string) =>
  ({ idProducto, nombre, categoria: "moviles" }) as unknown as ProductoViewModel;
const A = producto(1, "Alfa");
const B = producto(2, "Beta");

const evaluacion = (
  id: string,
  resultado: EvaluacionCriterio["resultado"],
  idsProductos: number[] = [],
  dimension: EvaluacionCriterio["dimension"] = "tecnica",
): EvaluacionCriterio => ({ id, criterio: `Criterio ${id}`, resultado, idsProductos, fuente: `Fuente ${id}`, dimension });

describe("decisionComparador (fase 6)", () => {
  it("asigna cada criterio a su prioridad", () => {
    expect(criterioPertenece("precio", "mejor-oferta")).toBe(true);
    expect(criterioPertenece("precio", "mas-tiendas")).toBe(false);
    expect(criterioPertenece("bateria", "v3:battery.capacity")).toBe(true);
    expect(criterioPertenece("bateria", "aspecto:BATERIA")).toBe(true);
    expect(criterioPertenece("categoria", "v3:battery.capacity")).toBe(false);
    expect(criterioPertenece("categoria", "v3:weight")).toBe(true);
    expect(criterioPertenece("rendimiento", "aspecto:RENDIMIENTO")).toBe(true);
    expect(criterioPertenece("rendimiento", "v3:memory.ram")).toBe(false);
    expect(criterioPertenece("experiencia_general", "mejor-valorado")).toBe(true);
    expect(criterioPertenece("experiencia_general", "mas-opiniones")).toBe(false);
  });

  it("marca «Destaca» al ganador y «No destaca» a los demás, con el motivo y su dimensión", () => {
    const { filas } = construirMatrizDecision([A, B], ["bateria"], [
      evaluacion("v3:battery.capacity", "otorgada", [1]),
      evaluacion("aspecto:BATERIA", "otorgada", [1], "experiencia"),
    ], null);
    expect(filas[0].celdas.map((c) => c.estado)).toEqual(["destaca", "no_destaca"]);
    expect(filas[0].celdas[0].motivos.map((m) => m.dimension)).toEqual(["tecnica", "experiencia"]);
    expect(filas[0].celdas[0].motivos[0].fuente).toBe("Fuente v3:battery.capacity");
  });

  it("combina criterios: destacar en uno basta; si otro gana, «No destaca» pesa más que un empate", () => {
    const { filas } = construirMatrizDecision([A, B], ["precio"], [
      evaluacion("precio-referencia", "sin_diferencia"),
      evaluacion("precio-tiendas", "otorgada", [2]),
      evaluacion("mejor-oferta", "datos_insuficientes"),
    ], null);
    expect(filas[0].celdas.map((c) => c.estado)).toEqual(["no_destaca", "destaca"]);
  });

  it("«Empata» si todos tienen datos y nadie destaca; «Sin datos suficientes» si faltan", () => {
    const empate = construirMatrizDecision([A, B], ["experiencia_general"], [evaluacion("mejor-valorado", "sin_diferencia")], null);
    expect(empate.filas[0].celdas.map((c) => c.estado)).toEqual(["empata", "empata"]);
    const faltan = construirMatrizDecision([A, B], ["experiencia_general"], [evaluacion("mejor-valorado", "datos_insuficientes")], null);
    expect(faltan.filas[0].celdas.map((c) => c.estado)).toEqual(["sin_datos", "sin_datos"]);
  });

  it("«No aplica» si la categoría no tiene el aspecto; con la lista desconocida, «Sin datos suficientes»", () => {
    const auriculares = ["SONIDO", "CANCELACION_RUIDO", "COMODIDAD", "BATERIA", "CONEXION", "MICROFONO"] as const;
    const conLista = construirMatrizDecision([A, B], ["rendimiento", "construccion", "bateria"], [], [...auriculares]);
    // Orden de PRIORIDADES: rendimiento, batería, construcción.
    expect(conLista.filas.map((f) => [f.prioridad.id, f.celdas[0].estado])).toEqual([
      ["rendimiento", "no_aplica"],
      ["bateria", "sin_datos"],
      ["construccion", "no_aplica"],
    ]);
    const sinLista = construirMatrizDecision([A, B], ["rendimiento"], [], null);
    expect(sinLista.filas[0].celdas[0].estado).toBe("sin_datos");
  });

  it("resume en cuántas prioridades destaca cada producto, sin puntuación total", () => {
    const { resumen } = construirMatrizDecision([A, B], ["precio", "experiencia_general", "categoria"], [
      evaluacion("precio-referencia", "otorgada", [1]),
      evaluacion("mejor-valorado", "otorgada", [1], "experiencia"),
      evaluacion("v3:weight", "otorgada", [2]),
    ], null);
    expect(resumen.map(textoResumen)).toEqual(["Destaca en 2 de 3 prioridades", "Destaca en 1 de 3 prioridades"]);
    expect(resumen[0]).not.toHaveProperty("puntuacion");
  });

  it("sigue el orden de la lista de prioridades, no el de selección", () => {
    const { filas } = construirMatrizDecision([A, B], ["categoria", "precio"], [], null);
    expect(filas.map((f) => f.prioridad.id)).toEqual(["precio", "categoria"]);
  });

  it(`alterna prioridades sin pasar de ${MAX_PRIORIDADES}`, () => {
    let seleccion = alternarPrioridad([], "precio");
    seleccion = alternarPrioridad(seleccion, "bateria");
    seleccion = alternarPrioridad(seleccion, "rendimiento");
    expect(alternarPrioridad(seleccion, "categoria")).toEqual(["precio", "bateria", "rendimiento"]);
    expect(alternarPrioridad(seleccion, "bateria")).toEqual(["precio", "rendimiento"]);
  });

  it("normaliza lo guardado: descarta valores desconocidos, duplicados y el exceso", () => {
    expect(normalizarPrioridades(["precio", "precio", "otra", 3, "bateria", "rendimiento", "categoria"]))
      .toEqual(["precio", "bateria", "rendimiento"]);
    expect(normalizarPrioridades({ precio: true })).toEqual([]);
    expect(normalizarPrioridades(null)).toEqual([]);
  });
});
