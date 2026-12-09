import type { EtiquetaResena } from "@/services/api";

/**
 * Fase 3: etiquetas de experiencia de una reseña publicada. La polaridad se
 * indica con texto (+ / − y la lectura para lectores de pantalla), no solo
 * con el color.
 */
export default function EtiquetasDeResena({
  etiquetas,
}: {
  etiquetas: readonly EtiquetaResena[] | undefined;
}) {
  if (!etiquetas || etiquetas.length === 0) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Etiquetas de experiencia">
      {etiquetas.map((etiqueta) => {
        const positiva = etiqueta.polaridad === "POSITIVA";
        return (
          <li
            key={etiqueta.clave}
            className={`inline-flex items-center gap-1 rounded-card border px-2 py-0.5 text-[11px] font-medium ${
              positiva ? "border-positive text-positive" : "border-status-error text-status-error"
            }`}
          >
            <span aria-hidden="true">{positiva ? "+" : "−"}</span>
            <span className="sr-only">{positiva ? "A favor: " : "En contra: "}</span>
            {etiqueta.nombre}
          </li>
        );
      })}
    </ul>
  );
}
