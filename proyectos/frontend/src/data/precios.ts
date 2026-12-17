/**
 * Saneamiento de precios.
 *
 * Contrato del proyecto: todos los precios que maneja la aplicación —API,
 * base de datos y datos locales— están expresados en COP. Esta función NO
 * convierte moneda: solo descarta valores ausentes o inválidos y redondea.
 *
 * Si en el futuro el catálogo admite varias monedas, la unidad debe viajar
 * como un campo explícito (`moneda`) y no inferirse por la magnitud del valor.
 */
export function sanearPrecioCOP(valor: number | null | undefined): number {
  if (
    valor === null ||
    valor === undefined ||
    !Number.isFinite(valor) ||
    valor <= 0
  ) {
    return 0;
  }

  return Math.round(valor);
}

/**
 * Días máximos para considerar vigente un precio observado en tiendas.
 * Más allá de este umbral se advierte explícitamente como desactualizado (TEC-170).
 */
export const DIAS_PRECIO_DESACTUALIZADO = 30;

const MS_POR_DIA = 86_400_000;

export type EstadoVigenciaPrecio = "vigente" | "desactualizado" | "sin_fecha";

export interface VigenciaPrecio {
  estado: EstadoVigenciaPrecio;
  fechaFormateada: string | null;
}

const formatoFechaObservacion = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
});

/** Formatea la fecha de observación de un precio; devuelve null si es ausente o inválida. */
export function formatearFechaObservacionPrecio(
  valor: string | null | undefined,
): string | null {
  if (!valor) return null;
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return null;
  return formatoFechaObservacion.format(fecha);
}

/**
 * Indica si la fecha de observación del precio supera el umbral de vigencia.
 * Si no hay fecha o es inválida devuelve false (se trata aparte como `sin_fecha`).
 */
export function esPrecioDesactualizado(
  valor: string | null | undefined,
  ahora: Date = new Date(),
): boolean {
  if (!valor) return false;
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return false;
  return ahora.getTime() - fecha.getTime() > DIAS_PRECIO_DESACTUALIZADO * MS_POR_DIA;
}

/** Evalúa la vigencia y fecha legible de un precio observado en tienda. */
export function evaluarVigenciaPrecio(
  valor: string | null | undefined,
  ahora: Date = new Date(),
): VigenciaPrecio {
  const fechaFormateada = formatearFechaObservacionPrecio(valor);
  if (!fechaFormateada) {
    return { estado: "sin_fecha", fechaFormateada: null };
  }
  return {
    estado: esPrecioDesactualizado(valor, ahora) ? "desactualizado" : "vigente",
    fechaFormateada,
  };
}
