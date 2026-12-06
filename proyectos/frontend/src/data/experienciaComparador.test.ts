import { describe, expect, it } from "vitest";
import type { ProductoViewModel } from "./productoViewModel";
import type { ResumenExperienciaProducto } from "@/types/producto";
import {
  MIN_OPINIONES_INSIGNIA,
  construirFilasExperiencia,
  generarInsigniasExperiencia,
} from "./experienciaComparador";
import { construirFilasComparacion, generarInsignias } from "./comparador";

const producto = (idProducto: number, nombre: string, categoria = "moviles"): ProductoViewModel => ({
  idProducto,
  nombre,
  marca: "Marca",
  categoria,
  categoriaEtiqueta: "Móviles",
  imagen: null,
  precioCOP: 1_000_000,
  precioFormateado: "$ 1.000.000",
  disponible: true,
  rating: null,
  cantidadResenas: null,
  especificaciones: { pantalla: null, procesador: null, ram: null, almacenamiento: null, camaras: null, bateria: null },
  datosFichaTecnica: { metricasComparables: [], benchmarks: [] },
  caracteristicas: [],
  textoBusqueda: nombre,
}) as unknown as ProductoViewModel;

const resumen = (
  idProducto: number,
  cantidadResenas: number,
  promedio: number,
  puntuacionAjustada: number,
  limiteInferior: number,
): ResumenExperienciaProducto => ({
  idProducto,
  cantidadResenas,
  promedio,
  puntuacionAjustada,
  limiteInferior,
  distribucion: [0, 0, 0, 0, cantidadResenas],
  fechaUltimaResena: "2026-11-30T10:00:00",
  versionFormula: "dirichlet-v1",
});

const A = producto(1, "Alfa");
const B = producto(2, "Beta");

describe("construirFilasExperiencia", () => {
  it("muestra la calificación y las opiniones válidas, y «Sin opiniones» si el producto no tiene", () => {
    const filas = construirFilasExperiencia([A, B], [resumen(1, 40, 4.5, 4.33, 4.16)]);
    expect(filas.map((f) => [f.clave, f.etiqueta, f.valores])).toEqual([
      ["experiencia:calificacion", "Calificación de usuarios", ["4,5 / 5", "Sin opiniones"]],
      ["experiencia:opiniones", "Opiniones válidas", ["40 opiniones", "Sin opiniones"]],
    ]);
    expect(filas.every((f) => f.difiere)).toBe(true);
  });

  it("avisa cuando hay menos opiniones de las necesarias para comparar", () => {
    const filas = construirFilasExperiencia([A, B], [resumen(1, 1, 5, 3.33, 2.61), resumen(2, 9, 4, 3.8, 3.4)]);
    expect(filas[1].valores).toEqual(["1 opinión (pocas para comparar)", "9 opiniones (pocas para comparar)"]);
  });

  it("dice «No disponible» si no se pudo consultar el resumen", () => {
    const filas = construirFilasExperiencia([A, B], null);
    expect(filas.map((f) => f.valores)).toEqual([["No disponible", "No disponible"], ["No disponible", "No disponible"]]);
    expect(filas.every((f) => !f.difiere)).toBe(true);
  });

  it("no genera filas sin productos", () => {
    expect(construirFilasExperiencia([], [])).toEqual([]);
  });
});

describe("generarInsigniasExperiencia · Mejor valorado por los usuarios", () => {
  it("se otorga cuando todos tienen 10 o más opiniones y el límite inferior del primero supera a los demás", () => {
    const r = generarInsigniasExperiencia([A, B], [resumen(1, 40, 4.5, 4.33, 4.16), resumen(2, 12, 3.9, 3.8, 3.5)]);
    const insignia = r.insignias.find((i) => i.criterio === "Mejor valorado por los usuarios");
    expect(insignia).toMatchObject({
      idsProductos: [1],
      nombres: ["Alfa"],
      dato: "4,5 / 5 · 40 opiniones",
      dimension: "experiencia",
    });
    expect(insignia?.fuente).toContain("ajustada por cantidad de opiniones");
  });

  it(`no se otorga si algún producto tiene menos de ${MIN_OPINIONES_INSIGNIA} opiniones, y lo explica`, () => {
    const r = generarInsigniasExperiencia([A, B], [resumen(1, 40, 4.5, 4.33, 4.16), resumen(2, 9, 3, 3.1, 2.7)]);
    expect(r.insignias.find((i) => i.criterio === "Mejor valorado por los usuarios")).toBeUndefined();
    expect(r.notas.join(" ")).toContain("Beta (9)");
  });

  it("con exactamente 10 opiniones en todos sí puede otorgarse", () => {
    const r = generarInsigniasExperiencia([A, B], [resumen(1, 10, 5, 4.5, 4.2), resumen(2, 10, 3, 3.0, 2.6)]);
    expect(r.insignias.some((i) => i.criterio === "Mejor valorado por los usuarios")).toBe(true);
  });

  it("no se otorga si no hay diferencia clara (límite inferior del primero ≤ puntuación de otro)", () => {
    const r = generarInsigniasExperiencia([A, B], [resumen(1, 20, 4.3, 4.2, 3.95), resumen(2, 20, 4.1, 4.0, 3.7)]);
    expect(r.insignias.find((i) => i.criterio === "Mejor valorado por los usuarios")).toBeUndefined();
    expect(r.notas.join(" ")).toContain("Sin diferencia clara");
  });

  it("no se otorga con empate en la puntuación ajustada", () => {
    const r = generarInsigniasExperiencia([A, B], [resumen(1, 20, 4.3, 4.2, 3.95), resumen(2, 20, 4.3, 4.2, 3.95)]);
    expect(r.insignias.find((i) => i.criterio === "Mejor valorado por los usuarios")).toBeUndefined();
  });
});

describe("generarInsigniasExperiencia · Más opiniones válidas", () => {
  const criterio = "Más opiniones válidas";

  it("se otorga con al menos 10, 1,5 veces el segundo y 10 opiniones más, y avisa que no es satisfacción", () => {
    const r = generarInsigniasExperiencia([A, B], [resumen(1, 20, 4, 3.9, 3.6), resumen(2, 10, 4, 3.8, 3.4)]);
    const insignia = r.insignias.find((i) => i.criterio === criterio);
    expect(insignia).toMatchObject({ idsProductos: [1], dato: "20 opiniones", dimension: "experiencia" });
    expect(insignia?.fuente).toContain("no indica satisfacción");
  });

  it("no se otorga si la diferencia es menor de 10 opiniones", () => {
    const r = generarInsigniasExperiencia([A, B], [resumen(1, 15, 4, 3.9, 3.6), resumen(2, 10, 4, 3.8, 3.4)]);
    expect(r.insignias.find((i) => i.criterio === criterio)).toBeUndefined();
  });

  it("no se otorga si el primero no llega a 1,5 veces el segundo", () => {
    const r = generarInsigniasExperiencia([A, B], [resumen(1, 29, 4, 3.9, 3.6), resumen(2, 20, 4, 3.8, 3.4)]);
    expect(r.insignias.find((i) => i.criterio === criterio)).toBeUndefined();
  });

  it("no se otorga si el primero tiene menos de 10 opiniones", () => {
    const r = generarInsigniasExperiencia([A, B], [resumen(1, 9, 4, 3.6, 3.2)]);
    expect(r.insignias.find((i) => i.criterio === criterio)).toBeUndefined();
  });
});

describe("generarInsigniasExperiencia · casos generales", () => {
  it("pide dos productos de la misma categoría", () => {
    expect(generarInsigniasExperiencia([A], []).insignias).toEqual([]);
    const r = generarInsigniasExperiencia([A, producto(3, "Tablet", "tablets")], []);
    expect(r.insignias).toEqual([]);
    expect(r.mensaje).toContain("misma categoría");
  });

  it("explica que no se pudo consultar la experiencia de usuarios", () => {
    const r = generarInsigniasExperiencia([A, B], null);
    expect(r.insignias).toEqual([]);
    expect(r.notas.join(" ")).toContain("No se pudo consultar");
  });

  it("sin opiniones suficientes lo dice en el mensaje", () => {
    const r = generarInsigniasExperiencia([A, B], []);
    expect(r.insignias).toEqual([]);
    expect(r.mensaje).toContain("opiniones suficientes");
  });
});

describe("dimensiones separadas", () => {
  it("las insignias técnicas actuales se marcan como dimensión técnica", () => {
    const barato = { ...A, precioCOP: 500_000, precioFormateado: "$ 500.000" } as ProductoViewModel;
    const filas = construirFilasComparacion([barato, B]);
    const tecnicas = generarInsignias([barato, B], filas).insignias;
    expect(tecnicas.length).toBeGreaterThan(0);
    expect(tecnicas.every((i) => i.dimension === "tecnica")).toBe(true);
  });
});
