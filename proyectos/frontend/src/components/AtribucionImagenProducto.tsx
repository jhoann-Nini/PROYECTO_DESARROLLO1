"use client";

import { useEffect, useId, useRef, useState } from "react";
import { obtenerAtribucionImagen } from "@/data/atribucionImagenes";

interface AtribucionImagenProductoProps {
  src: string | null | undefined;
  /** Posición del botón dentro del marco de la imagen (debe ser `relative`). */
  className?: string;
}

/**
 * Crédito de una imagen con licencia que exige atribución. No se muestra como
 * texto bajo la foto: queda tras un botón «i» discreto en la esquina del marco.
 * La lista completa está en /creditos-imagenes, enlazada desde el pie de página.
 */
export default function AtribucionImagenProducto({
  src,
  className = "absolute bottom-2 left-2",
}: AtribucionImagenProductoProps) {
  const atribucion = obtenerAtribucionImagen(src);
  const [abierto, setAbierto] = useState(false);
  const panelId = useId();
  const contenedor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const cerrarFuera = (evento: PointerEvent) => {
      if (contenedor.current && !contenedor.current.contains(evento.target as Node)) {
        setAbierto(false);
      }
    };
    document.addEventListener("pointerdown", cerrarFuera);
    return () => document.removeEventListener("pointerdown", cerrarFuera);
  }, [abierto]);

  if (!atribucion) return null;

  return (
    <div ref={contenedor} className={`z-10 ${className}`}>
      <button
        type="button"
        aria-label="Créditos de la imagen"
        aria-expanded={abierto}
        aria-controls={panelId}
        title="Créditos de la imagen"
        onClick={() => setAbierto((valor) => !valor)}
        onKeyDown={(evento) => {
          if (evento.key === "Escape") setAbierto(false);
        }}
        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-line bg-paper/80 text-[11px] font-medium italic text-subtle opacity-70 backdrop-blur transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
      >
        i
      </button>
      {abierto && (
        <div
          id={panelId}
          role="note"
          className="absolute bottom-8 left-0 w-64 max-w-[80vw] rounded-card border border-line bg-paper p-3 text-left text-[11px] leading-relaxed text-ink shadow-lg"
        >
          <p>
            <a
              href={atribucion.paginaOrigen}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              {atribucion.autor} · {atribucion.fuente}
              {atribucion.titulo ? ` · ${atribucion.titulo}` : ""}
            </a>
          </p>
          <p className="mt-1 text-subtle">
            Licencia{" "}
            <a
              href={atribucion.urlLicencia}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              {atribucion.licencia}
            </a>
            . {atribucion.cambios}
          </p>
        </div>
      )}
    </div>
  );
}
