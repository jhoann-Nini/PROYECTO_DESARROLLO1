import type { ExperienciaAspecto, ResumenExperienciaProducto } from "@/types/producto";
import type { AspectoExperiencia } from "@/types/administracion";
import type { ProductoViewModel } from "./productoViewModel";
import {
  crearFilaComparacion,
  type EvaluacionCriterio,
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
/** Fase 4: menciones mínimas de un aspecto por producto para la insignia de ese aspecto (D3). */
export const MIN_MENCIONES_ASPECTO = 8;

/** Orden de los aspectos: el de AspectoExperiencia en el backend. */
const ORDEN_ASPECTOS: readonly AspectoExperiencia[] = [
  "BATERIA", "CAMARA", "RENDIMIENTO", "PANTALLA", "TEMPERATURA", "CARGA", "SONIDO",
  "CANCELACION_RUIDO", "COMODIDAD", "CONEXION", "MICROFONO", "TECLADO",
  "REFRIGERACION", "RUIDO", "CONSTRUCCION",
];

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

/** «80 %», con espacio como pide la norma del español (Intl en es-CO da «80%»). */
function textoPorcentaje(proporcion: number): string {
  return `${Math.round(proporcion * 100)} %`;
}

export function textoMenciones(cantidad: number): string {
  return `${cantidad} ${cantidad === 1 ? "mención" : "menciones"}`;
}

/** «80 % positivas · 10 menciones». */
export function textoAspecto(aspecto: ExperienciaAspecto): string {
  return `${textoPorcentaje(aspecto.proporcionPositiva)} positivas · ${textoMenciones(aspecto.menciones)}`;
}

function aspectoDe(resumen: ResumenExperienciaProducto | undefined, clave: AspectoExperiencia) {
  return resumen?.aspectos?.find((a) => a.aspecto === clave);
}

/** Aspectos con alguna mención entre los productos comparados, en el orden del backend. */
function aspectosMencionados(datos: (ResumenExperienciaProducto | undefined)[]): ExperienciaAspecto[] {
  const vistos = new Map<AspectoExperiencia, ExperienciaAspecto>();
  for (const resumen of datos) {
    for (const aspecto of resumen?.aspectos ?? []) {
      if (aspecto.menciones > 0 && !vistos.has(aspecto.aspecto)) vistos.set(aspecto.aspecto, aspecto);
    }
  }
  return [...vistos.values()].sort(
    (a, b) => ORDEN_ASPECTOS.indexOf(a.aspecto) - ORDEN_ASPECTOS.indexOf(b.aspecto),
  );
}

/** Nombre del aspecto dentro de una frase: «Batería» → «batería». */
function aspectoEnFrase(etiquetaAspecto: string): string {
  return etiquetaAspecto.charAt(0).toLowerCase() + etiquetaAspecto.slice(1);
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
  // Fase 4: una fila por aspecto con menciones, separada de las filas técnicas.
  const filasAspecto = aspectosMencionados(datos).map(({ aspecto, etiquetaAspecto }) =>
    crearFilaComparacion(
      `experiencia:aspecto:${aspecto}`,
      `${etiquetaAspecto} según usuarios`,
      datos.map((resumen) => {
        const dato = aspectoDe(resumen, aspecto);
        if (!dato || dato.menciones === 0) return "Sin menciones";
        const texto = textoAspecto(dato);
        return dato.menciones < MIN_MENCIONES_ASPECTO ? `${texto} (pocas para comparar)` : texto;
      }),
    ),
  );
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
    ...filasAspecto,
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
 * - Fase 4, «Mejor experiencia de <aspecto>»: por cada aspecto con menciones,
 *   todos con ≥ 8 menciones, un único líder por proporción positiva y su
 *   límite de Wilson por encima de la proporción de cada uno de los demás.
 */
export function generarInsigniasExperiencia(
  productos: ProductoViewModel[],
  resumenes: ResumenExperienciaProducto[] | null,
): ResultadoInsignias {
  if (productos.length < 2) {
    return { insignias: [], notas: [], mensaje: "Agrega al menos dos productos para comparar la experiencia de usuarios.", evaluaciones: [] };
  }
  if (new Set(productos.map((producto) => producto.categoria)).size !== 1) {
    return {
      insignias: [],
      notas: [],
      mensaje: "La experiencia de usuarios solo se compara entre productos de la misma categoría.",
      evaluaciones: [],
    };
  }
  if (resumenes === null) {
    return {
      insignias: [],
      notas: ["No se pudo consultar la experiencia de usuarios. Inténtalo más tarde."],
      mensaje: "Sin datos de experiencia de usuarios por ahora.",
      evaluaciones: [],
    };
  }

  const porId = indexar(resumenes);
  const datos = productos.map((producto) => ({ producto, resumen: porId.get(producto.idProducto) }));
  const cantidad = (resumen?: ResumenExperienciaProducto) => resumen?.cantidadResenas ?? 0;
  const insignias: InsigniaComparacion[] = [];
  const notas: string[] = [];
  // Fase 6: resultado de cada criterio para el panel de prioridades.
  const evaluaciones: EvaluacionCriterio[] = [];
  const evaluar = (
    id: string,
    criterio: string,
    fuente: string,
    resultado: EvaluacionCriterio["resultado"],
    ganador?: ProductoViewModel,
  ) => evaluaciones.push({
    id, criterio, fuente, resultado, idsProductos: ganador ? [ganador.idProducto] : [], dimension: "experiencia",
  });
  const FUENTE_VALORADO = "Reseñas válidas de TecReview; calificación ajustada por cantidad de opiniones (90 % de confianza).";
  const FUENTE_OPINIONES = "Reseñas válidas de TecReview. Cuenta opiniones: no indica satisfacción.";
  const FUENTE_ASPECTO = "Etiquetas de las reseñas válidas de TecReview; proporción de menciones positivas con 90 % de confianza (Wilson). Es la opinión de los usuarios, no una medición técnica.";

  // Mejor valorado por los usuarios
  const insuficientes = datos.filter(({ resumen }) => cantidad(resumen) < MIN_OPINIONES_INSIGNIA);
  if (insuficientes.length > 0) {
    notas.push(`«Mejor valorado por los usuarios» requiere ${MIN_OPINIONES_INSIGNIA} opiniones válidas en cada producto: ${
      insuficientes.map(({ producto, resumen }) => `${producto.nombre} (${cantidad(resumen)})`).join(", ")}.`);
    evaluar("mejor-valorado", "Mejor valorado por los usuarios", FUENTE_VALORADO, "datos_insuficientes");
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
        FUENTE_VALORADO,
      ));
      evaluar("mejor-valorado", "Mejor valorado por los usuarios", FUENTE_VALORADO, "otorgada", lider.producto);
    } else {
      notas.push("Calificación de usuarios: Sin diferencia clara entre los productos con las opiniones disponibles.");
      evaluar("mejor-valorado", "Mejor valorado por los usuarios", FUENTE_VALORADO, "sin_diferencia");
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
      FUENTE_OPINIONES,
    ));
    evaluar("mas-opiniones", "Más opiniones válidas", FUENTE_OPINIONES, "otorgada", porCantidad[0].producto);
  } else {
    evaluar("mas-opiniones", "Más opiniones válidas", FUENTE_OPINIONES,
      primero < MIN_OPINIONES_INSIGNIA ? "datos_insuficientes" : "sin_diferencia");
  }

  // Fase 4: «Mejor experiencia de <aspecto>», separada de las filas técnicas.
  for (const { aspecto, etiquetaAspecto } of aspectosMencionados(datos.map(({ resumen }) => resumen))) {
    const criterio = `Mejor experiencia de ${aspectoEnFrase(etiquetaAspecto)}`;
    const porProducto = datos.map(({ producto, resumen }) => ({ producto, dato: aspectoDe(resumen, aspecto) }));
    const menciones = (dato?: ExperienciaAspecto) => dato?.menciones ?? 0;
    const pocas = porProducto.filter(({ dato }) => menciones(dato) < MIN_MENCIONES_ASPECTO);
    if (pocas.length > 0) {
      notas.push(`«${criterio}» requiere ${MIN_MENCIONES_ASPECTO} menciones en cada producto: ${
        pocas.map(({ producto, dato }) => `${producto.nombre} (${menciones(dato)})`).join(", ")}.`);
      evaluar(`aspecto:${aspecto}`, criterio, FUENTE_ASPECTO, "datos_insuficientes");
      continue;
    }
    const ordenados = [...porProducto].sort((a, b) => b.dato!.proporcionPositiva - a.dato!.proporcionPositiva);
    const [lider, ...resto] = ordenados;
    const unico = resto.every(({ dato }) => dato!.proporcionPositiva < lider.dato!.proporcionPositiva);
    const claro = resto.every(({ dato }) => lider.dato!.limiteInferior > dato!.proporcionPositiva);
    if (unico && claro) {
      insignias.push(insigniaExperiencia(
        criterio,
        lider.producto,
        textoAspecto(lider.dato!),
        FUENTE_ASPECTO,
      ));
      evaluar(`aspecto:${aspecto}`, criterio, FUENTE_ASPECTO, "otorgada", lider.producto);
    } else {
      notas.push(`${etiquetaAspecto} según usuarios: Sin diferencia clara entre los productos con las menciones disponibles.`);
      evaluar(`aspecto:${aspecto}`, criterio, FUENTE_ASPECTO, "sin_diferencia");
    }
  }

  return {
    insignias,
    notas,
    mensaje: insignias.length > 0
      ? "Insignias basadas en las reseñas válidas de la comunidad. No hay un ganador global."
      : "Con las opiniones disponibles, ningún producto destaca por la experiencia de usuarios (faltan opiniones suficientes o no hay diferencia clara).",
    evaluaciones,
  };
}
