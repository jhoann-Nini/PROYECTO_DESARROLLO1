"use client";

import { useEffect, useMemo, useState } from "react";
import { obtenerResenas, type ResenaResponse } from "@/services/api";

/** Cantidad máxima de comentarios recientes mostrados por producto en el comparador. */
export const MAX_COMENTARIOS_COMPARADOR = 2;

export type ComentariosPorProducto = Record<number, ResenaResponse[] | null>;

interface ResultadoComentarios {
  clave: string;
  porProducto: ComentariosPorProducto;
}

/**
 * Carga bajo demanda los comentarios públicos más recientes para los productos
 * comparados. No dispara peticiones hasta que `activo` sea `true`.
 */
export function useComentariosComparador(
  idsProductos: readonly number[],
  activo: boolean,
): {
  comentariosPorProducto: ComentariosPorProducto;
  cargando: boolean;
} {
  const claveIds = useMemo(() => {
    if (!activo) return "";
    const unicos = Array.from(
      new Set(idsProductos.filter((id) => Number.isInteger(id) && id > 0)),
    );
    return unicos.join(",");
  }, [idsProductos, activo]);

  const [resultado, setResultado] = useState<ResultadoComentarios | null>(null);

  useEffect(() => {
    if (!claveIds) return;
    let vigente = true;
    const ids = claveIds.split(",").map(Number);

    Promise.allSettled(
      ids.map(async (id) => ({
        id,
        resenas: await obtenerResenas(id),
      })),
    ).then((respuestas) => {
      if (!vigente) return;
      const porProducto: ComentariosPorProducto = {};
      respuestas.forEach((entrada, indice) => {
        const id = ids[indice];
        if (entrada.status === "fulfilled") {
          porProducto[id] = entrada.value.resenas
            .filter((resena) => resena.estado !== false)
            .slice(0, MAX_COMENTARIOS_COMPARADOR);
        } else {
          porProducto[id] = null;
        }
      });
      setResultado({ clave: claveIds, porProducto });
    });

    return () => {
      vigente = false;
    };
  }, [claveIds]);

  const comentariosPorProducto = useMemo<ComentariosPorProducto>(() => {
    if (!claveIds || !resultado || resultado.clave !== claveIds) return {};
    return resultado.porProducto;
  }, [claveIds, resultado]);

  const cargando = Boolean(claveIds) && resultado?.clave !== claveIds;

  return { comentariosPorProducto, cargando };
}
