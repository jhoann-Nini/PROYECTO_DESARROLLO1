"use client";

import { useEffect, useState } from "react";
import { obtenerEtiquetasExperienciaCategoria } from "@/services/api";
import type { AspectoExperiencia } from "@/types/administracion";

/**
 * Fase 6: aspectos con etiquetas activas en la categoría de la comparación,
 * para decidir «No aplica» en el panel de prioridades. Devuelve null mientras
 * carga, si falla o sin categoría: entonces no se descarta ningún aspecto.
 */
export function useAspectosCategoria(idCategoria: number | null): AspectoExperiencia[] | null {
  const [resultado, setResultado] = useState<{ id: number; aspectos: AspectoExperiencia[] } | null>(null);

  useEffect(() => {
    if (idCategoria === null) return;
    let activo = true;
    obtenerEtiquetasExperienciaCategoria(idCategoria)
      .then((etiquetas) => {
        if (activo) setResultado({ id: idCategoria, aspectos: [...new Set(etiquetas.map((e) => e.aspecto))] });
      })
      .catch(() => {
        if (activo) setResultado(null);
      });
    return () => {
      activo = false;
    };
  }, [idCategoria]);

  // Si cambió la categoría y aún no llegó la nueva lista, no se usa la anterior.
  return resultado !== null && resultado.id === idCategoria ? resultado.aspectos : null;
}
