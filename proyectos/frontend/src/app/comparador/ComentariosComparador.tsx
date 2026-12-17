"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ProductoViewModel } from "@/data/productoViewModel";
import { useComentariosComparador } from "@/hooks/useComentariosComparador";
import Button from "@/components/ui/Button";
import { CLASE_FOCO } from "@/components/ui/foco";

const FORMATO_FECHA = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
});

function formatearFecha(valor: string): string {
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? valor : FORMATO_FECHA.format(fecha);
}

/**
 * Sección complementaria de comentarios recientes de usuarios en `/comparador`.
 * Se carga bajo demanda y no modifica la evaluación técnica ni las insignias.
 */
export default function ComentariosComparador({
  productos,
}: {
  productos: readonly ProductoViewModel[];
}) {
  const [abierto, setAbierto] = useState(false);

  const idsValidos = useMemo(
    () => productos.map((p) => p.idProducto).filter((id) => id > 0),
    [productos],
  );

  const { comentariosPorProducto, cargando } = useComentariosComparador(
    idsValidos,
    abierto,
  );

  return (
    <section
      aria-labelledby="titulo-comentarios-comparador"
      className="mt-6 rounded-card border border-line bg-paper p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="titulo-comentarios-comparador"
            className="text-lg font-medium uppercase tracking-normal text-ink"
          >
            Comentarios de usuarios
          </h2>
          <p className="mt-1 text-sm text-subtle">
            Opiniones recientes de la comunidad como referencia complementaria. No modifican las
            especificaciones técnicas ni las insignias.
          </p>
        </div>

        <Button
          variant="secondary"
          type="button"
          aria-expanded={abierto}
          onClick={() => setAbierto((actual) => !actual)}
          className="shrink-0 text-xs"
        >
          {abierto ? "Ocultar comentarios" : "Ver comentarios recientes"}
        </Button>
      </div>

      {abierto && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {productos.map((producto) => {
            const tieneIdValido = producto.idProducto > 0;
            const comentarios = tieneIdValido
              ? comentariosPorProducto[producto.idProducto]
              : [];

            return (
              <article
                key={producto.idProducto}
                className="flex flex-col justify-between rounded-card border border-line bg-paper p-4"
              >
                <div>
                  <h3 className="text-sm font-medium uppercase text-ink">
                    {producto.nombre}
                  </h3>
                  <p className="mt-0.5 text-xs text-subtle">{producto.marca}</p>

                  {comentarios === undefined && cargando ? (
                    <p role="status" className="mt-3 text-xs text-subtle">
                      Cargando comentarios…
                    </p>
                  ) : comentarios === null ? (
                    <p role="status" className="mt-3 text-xs text-subtle">
                      No fue posible cargar los comentarios de este producto.
                    </p>
                  ) : !comentarios || comentarios.length === 0 ? (
                    <p className="mt-3 text-xs italic text-subtle">
                      Aún no hay comentarios publicados para este producto.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-3">
                      {comentarios.map((resena) => (
                        <li
                          key={resena.idResena}
                          className="border-t border-dotted border-line pt-2.5 text-xs first:border-t-0 first:pt-0"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-subtle">
                            <span className="font-medium text-ink">
                              {resena.nombreUsuario}
                            </span>
                            <span>
                              {resena.puntuacion != null
                                ? `${resena.puntuacion} / 5 · `
                                : ""}
                              {formatearFecha(resena.fechaCreacion)}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-3 leading-relaxed text-ink">
                            {resena.comentario}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {tieneIdValido && (
                  <div className="mt-3 border-t border-dotted border-line pt-2.5">
                    <Link
                      href={`/productos/${producto.idProducto}`}
                      className={`text-xs font-medium text-brand-blue hover:underline ${CLASE_FOCO}`}
                    >
                      Ver ficha y opiniones
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
