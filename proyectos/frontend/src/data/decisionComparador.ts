import type { AspectoExperiencia } from "@/types/administracion";
import type { EvaluacionCriterio } from "./comparador";
import type { ProductoViewModel } from "./productoViewModel";

/**
 * Fase 6 del comparador con experiencia de usuarios: decisión de compra por
 * prioridades. No calcula datos nuevos ni una puntuación total: cruza las
 * prioridades que elige el comprador con las evaluaciones de las insignias
 * técnicas y de experiencia (ResultadoInsignias.evaluaciones).
 */

export type IdPrioridad =
  | "precio"
  | "rendimiento"
  | "bateria"
  | "construccion"
  | "experiencia_general"
  | "categoria";

export interface Prioridad {
  id: IdPrioridad;
  etiqueta: string;
  /** De dónde salen los datos, para mostrarlo junto a la prioridad. */
  descripcion: string;
}

export const MAX_PRIORIDADES = 3;
/** Clave propia: no toca `tecreview:comparador` (la selección de productos). */
export const CLAVE_PRIORIDADES = "tecreview:comparador:prioridades";

export const PRIORIDADES: readonly Prioridad[] = [
  { id: "precio", etiqueta: "Precio", descripcion: "Precio de referencia, precio en tiendas y mejor oferta." },
  { id: "rendimiento", etiqueta: "Rendimiento", descripcion: "Según usuarios (etiquetas de las reseñas); no hay pruebas de rendimiento comparables." },
  { id: "bateria", etiqueta: "Batería", descripcion: "Ficha técnica y experiencia de usuarios, por separado." },
  { id: "construccion", etiqueta: "Construcción", descripcion: "Según usuarios (etiquetas de las reseñas)." },
  { id: "experiencia_general", etiqueta: "Experiencia general", descripcion: "Mejor valorado por los usuarios." },
  { id: "categoria", etiqueta: "Propias de la categoría", descripcion: "Datos de la ficha técnica con regla de comparación: peso, pantalla, memoria…" },
];

/** Aspecto de experiencia del que depende una prioridad, para decidir «No aplica». */
const ASPECTO_DE: Partial<Record<IdPrioridad, AspectoExperiencia>> = {
  rendimiento: "RENDIMIENTO",
  bateria: "BATERIA",
  construccion: "CONSTRUCCION",
};

const CRITERIOS_PRECIO = new Set(["precio-referencia", "precio-tiendas", "mejor-oferta"]);
const PREFIJO_V3_BATERIA = "v3:battery.";

/** Criterios (por id de evaluación) que alimentan cada prioridad. */
export function criterioPertenece(prioridad: IdPrioridad, idCriterio: string): boolean {
  switch (prioridad) {
    case "precio":
      return CRITERIOS_PRECIO.has(idCriterio);
    case "rendimiento":
      return idCriterio === "aspecto:RENDIMIENTO";
    case "bateria":
      return idCriterio.startsWith(PREFIJO_V3_BATERIA) || idCriterio === "aspecto:BATERIA";
    case "construccion":
      return idCriterio === "aspecto:CONSTRUCCION";
    case "experiencia_general":
      return idCriterio === "mejor-valorado";
    case "categoria":
      return idCriterio.startsWith("v3:") && !idCriterio.startsWith(PREFIJO_V3_BATERIA);
  }
}

/**
 * Estado de un producto en una prioridad. «no_destaca»: otro producto destaca
 * en un criterio de la prioridad (no es un empate).
 */
export type EstadoPrioridad = "destaca" | "no_destaca" | "empata" | "sin_datos" | "no_aplica";

export const TEXTO_ESTADO: Record<EstadoPrioridad, string> = {
  destaca: "Destaca",
  no_destaca: "No destaca",
  empata: "Empata",
  sin_datos: "Sin datos suficientes",
  no_aplica: "No aplica",
};

/** Precedencia al combinar varios criterios de una prioridad. */
const PRECEDENCIA: readonly EstadoPrioridad[] = ["destaca", "no_destaca", "empata", "sin_datos", "no_aplica"];

export interface CeldaDecision {
  estado: EstadoPrioridad;
  /** Criterios en los que destaca, con su dimensión y fuente. */
  motivos: Array<{ criterio: string; dimension: EvaluacionCriterio["dimension"]; fuente: string }>;
}

export interface FilaDecision {
  prioridad: Prioridad;
  celdas: CeldaDecision[];
}

export interface ResumenProductoDecision {
  idProducto: number;
  nombre: string;
  /** Prioridades elegidas en las que destaca. */
  destacaEn: number;
  total: number;
}

export interface MatrizDecision {
  filas: FilaDecision[];
  resumen: ResumenProductoDecision[];
}

function estadoEnCriterio(evaluacion: EvaluacionCriterio, idProducto: number): EstadoPrioridad {
  if (evaluacion.resultado === "otorgada") {
    return evaluacion.idsProductos.includes(idProducto) ? "destaca" : "no_destaca";
  }
  return evaluacion.resultado === "sin_diferencia" ? "empata" : "sin_datos";
}

/**
 * Matriz prioridad × producto.
 *
 * @param evaluaciones las de las insignias técnicas y de experiencia juntas
 * @param aspectosCategoria aspectos con etiquetas activas en la categoría, o
 *   null si no se pudieron consultar (entonces nunca se dice «No aplica» por
 *   ese motivo)
 */
export function construirMatrizDecision(
  productos: ProductoViewModel[],
  prioridades: readonly IdPrioridad[],
  evaluaciones: readonly EvaluacionCriterio[],
  aspectosCategoria: readonly AspectoExperiencia[] | null,
): MatrizDecision {
  const elegidas = PRIORIDADES.filter((p) => prioridades.includes(p.id));
  const filas = elegidas.map((prioridad) => {
    const propias = evaluaciones.filter((e) => criterioPertenece(prioridad.id, e.id));
    const aspecto = ASPECTO_DE[prioridad.id];
    const aspectoExiste = aspecto === undefined || aspectosCategoria === null || aspectosCategoria.includes(aspecto);
    // Sin ninguna evaluación: «No aplica» si la categoría no tiene ese aspecto
    // (y la prioridad no tiene parte técnica); si no, faltan datos.
    const sinEvaluaciones: EstadoPrioridad =
      !aspectoExiste && prioridad.id !== "bateria" ? "no_aplica" : "sin_datos";

    const celdas = productos.map((producto): CeldaDecision => {
      if (propias.length === 0) return { estado: sinEvaluaciones, motivos: [] };
      const estados = propias.map((e) => estadoEnCriterio(e, producto.idProducto));
      const estado = PRECEDENCIA.find((candidato) => estados.includes(candidato)) ?? "sin_datos";
      const motivos = propias
        .filter((e) => e.resultado === "otorgada" && e.idsProductos.includes(producto.idProducto))
        .map((e) => ({ criterio: e.criterio, dimension: e.dimension, fuente: e.fuente }));
      return { estado, motivos };
    });
    return { prioridad, celdas };
  });

  const resumen = productos.map((producto, indice) => ({
    idProducto: producto.idProducto,
    nombre: producto.nombre,
    destacaEn: filas.filter((fila) => fila.celdas[indice].estado === "destaca").length,
    total: filas.length,
  }));
  return { filas, resumen };
}

/** Marca o desmarca una prioridad; no pasa de MAX_PRIORIDADES. */
export function alternarPrioridad(seleccion: readonly IdPrioridad[], id: IdPrioridad): IdPrioridad[] {
  if (seleccion.includes(id)) return seleccion.filter((p) => p !== id);
  if (seleccion.length >= MAX_PRIORIDADES) return [...seleccion];
  return [...seleccion, id];
}

/** Lee lo guardado en localStorage: descarta lo desconocido, duplicados y el exceso. */
export function normalizarPrioridades(valor: unknown): IdPrioridad[] {
  if (!Array.isArray(valor)) return [];
  const validas = new Set<string>(PRIORIDADES.map((p) => p.id));
  const resultado: IdPrioridad[] = [];
  for (const item of valor) {
    if (typeof item === "string" && validas.has(item) && !resultado.includes(item as IdPrioridad)) {
      resultado.push(item as IdPrioridad);
    }
    if (resultado.length === MAX_PRIORIDADES) break;
  }
  return resultado;
}

/** «Destaca en 2 de 3 prioridades». */
export function textoResumen(resumen: ResumenProductoDecision): string {
  return `Destaca en ${resumen.destacaEn} de ${resumen.total} ${resumen.total === 1 ? "prioridad" : "prioridades"}`;
}
