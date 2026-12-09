"use client";

import { CLASE_FOCO } from "@/components/ui/foco";
import {
  MAX_PRIORIDADES,
  PRIORIDADES,
  TEXTO_ESTADO,
  textoResumen,
  type EstadoPrioridad,
  type IdPrioridad,
  type MatrizDecision,
} from "@/data/decisionComparador";
import type { ProductoViewModel } from "@/data/productoViewModel";

interface PanelPrioridadesProps {
  productos: ProductoViewModel[];
  prioridades: readonly IdPrioridad[];
  matriz: MatrizDecision;
  onAlternar: (id: IdPrioridad) => void;
  onLimpiar: () => void;
}

const CLASE_ESTADO: Record<EstadoPrioridad, string> = {
  destaca: "font-medium text-positive",
  no_destaca: "text-ink",
  empata: "text-ink",
  sin_datos: "text-subtle",
  no_aplica: "text-subtle",
};

const TEXTO_DIMENSION = { tecnica: "ficha técnica", experiencia: "según usuarios" } as const;

/**
 * Fase 6: decisión de compra por prioridades. El comprador elige hasta tres;
 * la matriz dice, por producto, si destaca, empata, no destaca, faltan datos o
 * no aplica, con la fuente de cada mérito. No hay puntuación total ni pesos.
 */
export default function PanelPrioridades({
  productos,
  prioridades,
  matriz,
  onAlternar,
  onLimpiar,
}: PanelPrioridadesProps) {
  const lleno = prioridades.length >= MAX_PRIORIDADES;

  return (
    <section
      aria-labelledby="titulo-prioridades"
      className="mt-6 rounded-card border border-line bg-paper p-5"
    >
      <h2 id="titulo-prioridades" className="text-lg font-medium uppercase tracking-normal text-ink">
        Decide según tus prioridades
      </h2>
      <p className="mt-1 text-sm text-subtle">
        Elige hasta {MAX_PRIORIDADES} cosas que te importan. Verás en qué destaca cada producto, sin
        una puntuación total.
      </p>

      <fieldset className="mt-3">
        <legend className="sr-only">Prioridades</legend>
        <div className="flex flex-wrap gap-2">
          {PRIORIDADES.map((prioridad) => {
            const marcada = prioridades.includes(prioridad.id);
            return (
              <button
                key={prioridad.id}
                type="button"
                aria-pressed={marcada}
                disabled={!marcada && lleno}
                title={prioridad.descripcion}
                onClick={() => onAlternar(prioridad.id)}
                className={`min-h-11 cursor-pointer rounded-card border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${CLASE_FOCO} ${
                  marcada ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink hover:border-ink"
                }`}
              >
                {prioridad.etiqueta}
              </button>
            );
          })}
          {prioridades.length > 0 && (
            <button
              type="button"
              onClick={onLimpiar}
              className={`min-h-11 cursor-pointer rounded-card px-3 text-sm text-subtle underline ${CLASE_FOCO}`}
            >
              Quitar prioridades
            </button>
          )}
        </div>
        <p role="status" className="mt-1 text-xs text-subtle">
          {lleno ? `Elegiste ${MAX_PRIORIDADES}. Quita una para cambiarla.` : ""}
        </p>
      </fieldset>

      {matriz.filas.length === 0 ? (
        <p className="mt-3 text-sm text-subtle">Elige al menos una prioridad para ver la comparación.</p>
      ) : (
        <>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-sm">
              <caption className="sr-only">Comparación por prioridades</caption>
              <thead>
                <tr>
                  <th scope="col" className="border-b border-line py-2 pr-3 text-left text-xs font-medium uppercase text-subtle">
                    Prioridad
                  </th>
                  {productos.map((producto) => (
                    <th key={producto.idProducto} scope="col" className="border-b border-line px-3 py-2 text-left text-xs font-medium uppercase text-ink">
                      {producto.nombre}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matriz.filas.map((fila) => (
                  <tr key={fila.prioridad.id}>
                    <th scope="row" className="border-b border-dotted border-line py-2 pr-3 text-left align-top font-medium text-ink">
                      {fila.prioridad.etiqueta}
                      <span className="block text-xs font-normal text-subtle">{fila.prioridad.descripcion}</span>
                    </th>
                    {fila.celdas.map((celda, indice) => (
                      <td key={productos[indice].idProducto} className="border-b border-dotted border-line px-3 py-2 align-top">
                        <span className={CLASE_ESTADO[celda.estado]}>{TEXTO_ESTADO[celda.estado]}</span>
                        {celda.motivos.length > 0 && (
                          <ul className="mt-1 space-y-0.5 text-xs text-subtle">
                            {celda.motivos.map((motivo) => (
                              <li key={motivo.criterio} title={`Fuente: ${motivo.fuente}`}>
                                {motivo.criterio} ({TEXTO_DIMENSION[motivo.dimension]})
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Resumen por producto">
            {matriz.resumen.map((resumen) => (
              <li key={resumen.idProducto}>
                <span className="font-medium text-ink">{resumen.nombre}:</span>{" "}
                <span className="text-ink">{textoResumen(resumen)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs leading-relaxed text-subtle">
            «Destaca» sale de las insignias de arriba, con la misma regla y fuente. «Sin datos
            suficientes» significa que falta información para aplicar la regla, no que el producto
            sea peor. No se suman ni se ponderan las prioridades.
          </p>
        </>
      )}
    </section>
  );
}
