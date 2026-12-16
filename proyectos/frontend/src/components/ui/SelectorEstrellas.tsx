"use client";

import { useState } from "react";
import { CLASE_FOCO } from "./foco";

interface SelectorEstrellasProps {
  /** Calificación elegida (1 a 5) o null si todavía no se ha elegido. */
  valor: number | null;
  onCambiar: (estrellas: number) => void;
}

/** Selector de 1 a 5 estrellas para calificar un producto en una reseña. */
export default function SelectorEstrellas({ valor, onCambiar }: SelectorEstrellasProps) {
  const [resaltada, setResaltada] = useState(0);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-subtle">Calificación:</span>
      <div role="group" aria-label="Calificación con estrellas" className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((estrella) => {
          const activa = (resaltada || valor || 0) >= estrella;
          return (
            <button
              key={estrella}
              type="button"
              onClick={() => onCambiar(estrella)}
              onMouseEnter={() => setResaltada(estrella)}
              onMouseLeave={() => setResaltada(0)}
              aria-label={`Calificar con ${estrella} ${estrella === 1 ? "estrella" : "estrellas"}`}
              aria-pressed={valor === estrella}
              className={`cursor-pointer rounded-card p-1 text-3xl leading-none transition-transform hover:scale-110 ${CLASE_FOCO}`}
            >
              <span aria-hidden="true" className={activa ? "text-star" : "text-subtle dark:text-subtle"}>
                {activa ? "★" : "☆"}
              </span>
            </button>
          );
        })}
      </div>
      {valor !== null && <span className="whitespace-nowrap text-xs font-medium text-ink">{valor} / 5</span>}
    </div>
  );
}
