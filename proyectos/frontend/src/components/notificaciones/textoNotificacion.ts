import type { NotificacionComunidad } from "@/types/notificaciones";

/** Texto de una notificación, en tuteo. Solo usa lo que el servidor dejó ver. */
export function textoNotificacion(n: NotificacionComunidad): string {
  if (!n.disponible) {
    // Un reporte aceptado suele ocultar o eliminar el contenido: el resultado se muestra igual, sin título.
    if (n.tipo === "REPORTE_RESUELTO" && n.resultadoReporte) {
      return n.resultadoReporte === "ACEPTADO"
        ? "Revisamos un reporte tuyo: tomamos medidas."
        : "Revisamos un reporte tuyo: no incumple las normas.";
    }
    return "Este contenido ya no está disponible.";
  }
  const titulo = `«${n.titulo ?? ""}»`;
  switch (n.tipo) {
    case "RESPUESTA_PUBLICACION":
      return `${n.actor ?? "Alguien"} respondió tu publicación ${titulo}`;
    case "RESPUESTA_RESPUESTA":
      return `${n.actor ?? "Alguien"} respondió tu respuesta en ${titulo}`;
    case "REACCION_AGRUPADA": {
      const destino = n.idRespuesta !== null ? `tu respuesta en ${titulo}` : `tu publicación ${titulo}`;
      return n.cantidad > 1 ? `A ${n.cantidad} personas les gustó ${destino}` : `A alguien le gustó ${destino}`;
    }
    case "ACTIVIDAD_HILO":
      return n.cantidad > 1 ? `Hay ${n.cantidad} respuestas nuevas en ${titulo}` : `Hay una respuesta nueva en ${titulo}`;
    case "REPORTE_RESUELTO":
      return n.resultadoReporte === "ACEPTADO"
        ? `Revisamos tu reporte sobre ${titulo}: tomamos medidas.`
        : `Revisamos tu reporte sobre ${titulo}: no incumple las normas.`;
  }
}

/** Enlace a la publicación de la notificación, o null si ya no está disponible. */
export function enlaceNotificacion(n: NotificacionComunidad): string | null {
  return n.disponible && n.idPublicacion !== null ? `/comunidad/publicacion/${n.idPublicacion}` : null;
}
