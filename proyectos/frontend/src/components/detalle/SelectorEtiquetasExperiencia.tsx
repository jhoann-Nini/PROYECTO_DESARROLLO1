"use client";

import type { EtiquetaExperienciaPublica } from "@/types/administracion";
import {
  agruparEtiquetasPorAspecto,
  alternarEtiqueta,
  etiquetaBloqueada,
  MAX_ETIQUETAS_RESENA,
} from "@/data/etiquetasResena";
import { CLASE_FOCO } from "@/components/ui/foco";

interface SelectorEtiquetasExperienciaProps {
  /** Etiquetas activas de la categoría del producto. */
  disponibles: readonly EtiquetaExperienciaPublica[];
  seleccion: readonly string[];
  onCambiar: (seleccion: string[]) => void;
  /** Para distinguir el selector del formulario nuevo y el de edición. */
  idBase: string;
  deshabilitado?: boolean;
}

/**
 * Fase 3: etiquetas rápidas de experiencia, opcionales. Una por aspecto
 * (elegir la otra polaridad reemplaza la anterior) y hasta 5 en total.
 */
export default function SelectorEtiquetasExperiencia({
  disponibles,
  seleccion,
  onCambiar,
  idBase,
  deshabilitado = false,
}: SelectorEtiquetasExperienciaProps) {
  if (disponibles.length === 0) return null;
  const grupos = agruparEtiquetasPorAspecto(disponibles);
  const lleno = seleccion.length >= MAX_ETIQUETAS_RESENA;

  return (
    <fieldset className="mt-3" aria-describedby={`${idBase}-ayuda`}>
      <legend className="text-xs font-medium text-subtle">
        ¿Qué destacarías? (opcional)
      </legend>
      <p id={`${idBase}-ayuda`} className="mt-0.5 text-xs text-subtle">
        Elige hasta {MAX_ETIQUETAS_RESENA}, una por aspecto.
      </p>
      <ul className="mt-2 space-y-2">
        {grupos.map((grupo) => (
          <li
            key={grupo.aspecto}
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label={grupo.etiquetaAspecto}
          >
            <span aria-hidden="true" className="w-28 shrink-0 text-xs text-subtle">
              {grupo.etiquetaAspecto}
            </span>
            {grupo.etiquetas.map((etiqueta) => {
              const marcada = seleccion.includes(etiqueta.clave);
              const bloqueada = etiquetaBloqueada(seleccion, etiqueta, disponibles);
              const positiva = etiqueta.polaridad === "POSITIVA";
              return (
                <button
                  key={etiqueta.clave}
                  type="button"
                  aria-pressed={marcada}
                  disabled={deshabilitado || bloqueada}
                  onClick={() => onCambiar(alternarEtiqueta(seleccion, etiqueta, disponibles))}
                  className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-card border px-3 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${CLASE_FOCO} ${
                    marcada
                      ? positiva
                        ? "border-positive bg-positive text-on-positive"
                        : "border-status-error bg-status-error text-paper"
                      : "border-line bg-paper text-ink hover:border-ink"
                  }`}
                >
                  <span aria-hidden="true">{positiva ? "+" : "−"}</span>
                  {etiqueta.nombre}
                </button>
              );
            })}
          </li>
        ))}
      </ul>
      <p role="status" className="mt-1 text-xs text-subtle">
        {lleno
          ? `Llegaste al máximo de ${MAX_ETIQUETAS_RESENA} etiquetas. Quita una para elegir otra.`
          : ""}
      </p>
    </fieldset>
  );
}
