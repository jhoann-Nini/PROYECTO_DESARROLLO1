import type { EtiquetaExperienciaPublica } from "@/types/administracion";
import type { EtiquetaResena } from "@/services/api";

/**
 * Fase 3 del comparador con experiencia de usuarios: reglas del selector de
 * etiquetas del formulario de reseñas. Repiten las del backend
 * (ResenaEtiquetasService), que es la autoridad: máximo 5 y una por aspecto.
 */
export const MAX_ETIQUETAS_RESENA = 5;

export interface GrupoEtiquetas {
  aspecto: EtiquetaExperienciaPublica["aspecto"];
  etiquetaAspecto: string;
  /** Las etiquetas activas del aspecto, positiva primero. */
  etiquetas: EtiquetaExperienciaPublica[];
}

/** Agrupa por aspecto, en el orden que da la categoría (campo `orden`). */
export function agruparEtiquetasPorAspecto(
  disponibles: readonly EtiquetaExperienciaPublica[],
): GrupoEtiquetas[] {
  const ordenadas = [...disponibles].sort(
    (a, b) => a.orden - b.orden || a.idEtiqueta - b.idEtiqueta,
  );
  const grupos = new Map<string, GrupoEtiquetas>();
  for (const etiqueta of ordenadas) {
    let grupo = grupos.get(etiqueta.aspecto);
    if (!grupo) {
      grupo = { aspecto: etiqueta.aspecto, etiquetaAspecto: etiqueta.etiquetaAspecto, etiquetas: [] };
      grupos.set(etiqueta.aspecto, grupo);
    }
    grupo.etiquetas.push(etiqueta);
  }
  for (const grupo of grupos.values()) {
    grupo.etiquetas.sort((a, b) =>
      a.polaridad === b.polaridad ? 0 : a.polaridad === "POSITIVA" ? -1 : 1,
    );
  }
  return [...grupos.values()];
}

/**
 * Marca o desmarca una etiqueta. Elegir otra del mismo aspecto reemplaza la
 * anterior (no se pueden marcar las dos polaridades). Si ya hay 5 de otros
 * aspectos, la selección no cambia.
 */
export function alternarEtiqueta(
  seleccion: readonly string[],
  etiqueta: EtiquetaExperienciaPublica,
  disponibles: readonly EtiquetaExperienciaPublica[],
): string[] {
  if (seleccion.includes(etiqueta.clave)) {
    return seleccion.filter((clave) => clave !== etiqueta.clave);
  }
  const aspectoDe = new Map(disponibles.map((e) => [e.clave, e.aspecto]));
  const sinMismoAspecto = seleccion.filter(
    (clave) => aspectoDe.get(clave) !== etiqueta.aspecto,
  );
  if (sinMismoAspecto.length >= MAX_ETIQUETAS_RESENA) {
    return [...seleccion];
  }
  return [...sinMismoAspecto, etiqueta.clave];
}

/** True si la etiqueta no se puede marcar porque ya hay 5 de otros aspectos. */
export function etiquetaBloqueada(
  seleccion: readonly string[],
  etiqueta: EtiquetaExperienciaPublica,
  disponibles: readonly EtiquetaExperienciaPublica[],
): boolean {
  if (seleccion.includes(etiqueta.clave)) return false;
  const aspectoDe = new Map(disponibles.map((e) => [e.clave, e.aspecto]));
  const deOtrosAspectos = seleccion.filter(
    (clave) => aspectoDe.get(clave) !== etiqueta.aspecto,
  );
  return deOtrosAspectos.length >= MAX_ETIQUETAS_RESENA;
}

/**
 * Selección inicial al editar: las etiquetas de la reseña que siguen
 * activas. Las desactivadas no se ofrecen y se quitan al guardar.
 */
export function seleccionInicialDeResena(
  etiquetasResena: readonly EtiquetaResena[] | undefined,
  disponibles: readonly EtiquetaExperienciaPublica[],
): string[] {
  const activas = new Set(disponibles.map((e) => e.clave));
  return (etiquetasResena ?? [])
    .map((e) => e.clave)
    .filter((clave) => activas.has(clave));
}
