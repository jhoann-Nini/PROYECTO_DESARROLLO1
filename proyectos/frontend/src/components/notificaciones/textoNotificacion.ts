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
    if (n.tipo === "RESENA_REVISADA" && n.resultadoResena) {
      return n.resultadoResena === "APROBADA"
        ? "Revisamos una reseña tuya y la aprobamos."
        : "Revisamos una reseña tuya y no la publicamos.";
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
    case "RESENA_REVISADA":
      return n.resultadoResena === "APROBADA"
        ? `Aprobamos tu reseña de ${titulo}: ya es pública.`
        : `No publicamos tu reseña de ${titulo}. En tu perfil puedes ver el motivo y apelar.`;
  }
}

/** Enlace al contenido de la notificación, o null si ya no está disponible. */
export function enlaceNotificacion(n: NotificacionComunidad): string | null {
  if (n.tipo === "RESENA_REVISADA") {
    if (n.resultadoResena === "RECHAZADA") return "/perfil";
    return n.disponible && n.idProducto ? `/productos/${n.idProducto}` : null;
  }
  return n.disponible && n.idPublicacion !== null ? `/comunidad/publicacion/${n.idPublicacion}` : null;
}
