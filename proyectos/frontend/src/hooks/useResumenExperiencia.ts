"use client";

import { useEffect, useState } from "react";
import { obtenerResumenExperiencia } from "@/services/api";
import type { ResumenExperienciaProducto } from "@/types/producto";

/**
 * Fase 1 del comparador con experiencia de usuarios: carga una vez el resumen
 * de reseñas válidas. Devuelve `undefined` mientras carga y `null` si la
 * consulta falla; la comparación técnica sigue funcionando en ambos casos.
 */
export function useResumenExperiencia(): ResumenExperienciaProducto[] | null | undefined {
  const [resumen, setResumen] = useState<ResumenExperienciaProducto[] | null | undefined>(undefined);

  useEffect(() => {
    let activo = true;
    obtenerResumenExperiencia()
      .then((datos) => {
        if (activo) setResumen(datos);
      })
      .catch(() => {
        if (activo) setResumen(null);
      });
    return () => {
      activo = false;
    };
  }, []);

  return resumen;
}
