import type { ResumenExperienciaProducto } from "@/types/producto";
import type { ProductoViewModel } from "./productoViewModel";
import {
  crearFilaComparacion,
  type FilaComparacion,
  type InsigniaComparacion,
  type ResultadoInsignias,
} from "./comparador";

/**
 * Fase 1 del comparador con experiencia de usuarios (decisión D3).
 * Las cifras salen de GET /api/productos/resumen-experiencia, que solo cuenta
 * reseñas válidas. Aquí no se recalcula nada: solo se presentan y se aplican
 * los umbrales de las insignias.
 */

/** Opiniones válidas mínimas por producto para otorgar una insignia de experiencia. */
export const MIN_OPINIONES_INSIGNIA = 10;
/** «Más opiniones válidas»: el primero debe tener al menos 1,5 veces las del segundo… */
export const FACTOR_MAS_OPINIONES = 1.5;
/** …y al menos 10 opiniones más. */
export const DIFERENCIA_MIN_OPINIONES = 10;

const SIN_OPINIONES = "Sin opiniones";
const NO_DISPONIBLE = "No disponible";

const formatoCalificacion = new Intl.NumberFormat("es-CO", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function textoCalificacion(promedio: number): string {
  return `${formatoCalificacion.format(promedio)} / 5`;
}

export function textoOpiniones(cantidad: number): string {
  return `${cantidad} ${cantidad === 1 ? "opinión" : "opiniones"}`;
}

function indexar(resumenes: ResumenExperienciaProducto[]): Map<number, ResumenExperienciaProducto> {
  return new Map(resumenes.map((resumen) => [resumen.idProducto, resumen]));
}

/**
 * Filas «experiencia:calificacion» y «experiencia:opiniones». Con
 * `resumenes = null` (consulta fallida o en curso) dicen «No disponible».
 */
export function construirFilasExperiencia(
  productos: ProductoViewModel[],
  resumenes: ResumenExperienciaProducto[] | null,
): FilaComparacion[] {
  if (productos.length === 0) return [];
  if (resumenes === null) {
    const valores = productos.map(() => NO_DISPONIBLE);
    return [
      crearFilaComparacion("experiencia:calificacion", "Calificación de usuarios", valores),
      crearFilaComparacion("experiencia:opiniones", "Opiniones válidas", [...valores]),
    ];
  }
  const porId = indexar(resumenes);
  const datos = productos.map((producto) => porId.get(producto.idProducto));
  return [
    crearFilaComparacion(
      "experiencia:calificacion",
      "Calificación de usuarios",
      datos.map((resumen) => (resumen ? textoCalificacion(resumen.promedio) : SIN_OPINIONES)),
    ),
    crearFilaComparacion(
      "experiencia:opiniones",
      "Opiniones válidas",
      datos.map((resumen) => {
        if (!resumen) return SIN_OPINIONES;
        const texto = textoOpiniones(resumen.cantidadResenas);
        return resumen.cantidadResenas < MIN_OPINIONES_INSIGNIA ? `${texto} (pocas para comparar)` : texto;
      }),
    ),
  ];
}

function insigniaExperiencia(
  criterio: string,
  producto: ProductoViewModel,
  dato: string,
  fuente: string,
): InsigniaComparacion {
  return {
    criterio,
    idsProductos: [producto.idProducto],
    nombres: [producto.nombre],
    dato,
    fuente,
    dimension: "experiencia",
  };
}

/**
 * Insignias de experiencia (D3). Nunca declaran un ganador global:
 * - «Mejor valorado por los usuarios»: todos con ≥ 10 opiniones, un único
 *   líder por puntuación ajustada y su límite inferior por encima de la
 *   puntuación ajustada de cada uno de los demás.
 * - «Más opiniones válidas»: ≥ 10, ≥ 1,5 veces el segundo y ≥ 10 más.
 */
export function generarInsigniasExperiencia(
  productos: ProductoViewModel[],
  resumenes: ResumenExperienciaProducto[] | null,
): ResultadoInsignias {
  if (productos.length < 2) {
    return { insignias: [], notas: [], mensaje: "Agrega al menos dos productos para comparar la experiencia de usuarios." };
  }
  if (new Set(productos.map((producto) => producto.categoria)).size !== 1) {
    return {
      insignias: [],
      notas: [],
      mensaje: "La experiencia de usuarios solo se compara entre productos de la misma categoría.",
    };
  }
  if (resumenes === null) {
    return {
      insignias: [],
      notas: ["No se pudo consultar la experiencia de usuarios. Inténtalo más tarde."],
      mensaje: "Sin datos de experiencia de usuarios por ahora.",
    };
  }

  const porId = indexar(resumenes);
  const datos = productos.map((producto) => ({ producto, resumen: porId.get(producto.idProducto) }));
  const cantidad = (resumen?: ResumenExperienciaProducto) => resumen?.cantidadResenas ?? 0;
  const insignias: InsigniaComparacion[] = [];
  const notas: string[] = [];

  // Mejor valorado por los usuarios
  const insuficientes = datos.filter(({ resumen }) => cantidad(resumen) < MIN_OPINIONES_INSIGNIA);
  if (insuficientes.length > 0) {
    notas.push(`«Mejor valorado por los usuarios» requiere ${MIN_OPINIONES_INSIGNIA} opiniones válidas en cada producto: ${
      insuficientes.map(({ producto, resumen }) => `${producto.nombre} (${cantidad(resumen)})`).join(", ")}.`);
  } else {
    const ordenados = [...datos].sort((a, b) => b.resumen!.puntuacionAjustada - a.resumen!.puntuacionAjustada);
    const [lider, ...resto] = ordenados;
    const unico = resto.every(({ resumen }) => resumen!.puntuacionAjustada < lider.resumen!.puntuacionAjustada);
    const claro = resto.every(({ resumen }) => lider.resumen!.limiteInferior > resumen!.puntuacionAjustada);
    if (unico && claro) {
      insignias.push(insigniaExperiencia(
        "Mejor valorado por los usuarios",
        lider.producto,
        `${textoCalificacion(lider.resumen!.promedio)} · ${textoOpiniones(lider.resumen!.cantidadResenas)}`,
        "Reseñas válidas de TecReview; calificación ajustada por cantidad de opiniones (90 % de confianza).",
      ));
    } else {
      notas.push("Calificación de usuarios: Sin diferencia clara entre los productos con las opiniones disponibles.");
    }
  }

  // Más opiniones válidas
  const porCantidad = [...datos].sort((a, b) => cantidad(b.resumen) - cantidad(a.resumen));
  const primero = cantidad(porCantidad[0].resumen);
  const segundo = cantidad(porCantidad[1].resumen);
  if (
    primero >= MIN_OPINIONES_INSIGNIA &&
    primero >= FACTOR_MAS_OPINIONES * segundo &&
    primero - segundo >= DIFERENCIA_MIN_OPINIONES
  ) {
    insignias.push(insigniaExperiencia(
      "Más opiniones válidas",
      porCantidad[0].producto,
      textoOpiniones(primero),
      "Reseñas válidas de TecReview. Cuenta opiniones: no indica satisfacción.",
    ));
  }

  return {
    insignias,
    notas,
    mensaje: insignias.length > 0
      ? "Insignias basadas en las reseñas válidas de la comunidad. No hay un ganador global."
      : "Con las opiniones disponibles, ningún producto destaca por la experiencia de usuarios (faltan opiniones suficientes o no hay diferencia clara).",
  };
}
