/** Notificaciones de la comunidad (fase 5, /api/notificaciones). */

export type TipoNotificacion =
  | "RESPUESTA_PUBLICACION"
  | "RESPUESTA_RESPUESTA"
  | "REACCION_AGRUPADA"
  | "ACTIVIDAD_HILO"
  | "REPORTE_RESUELTO"
  | "RESENA_REVISADA";

/**
 * Tal como la ve su destinatario. Si ya no puede ver el contenido,
 * `disponible` es false y título, actor e identificadores llegan nulos.
 */
export interface NotificacionComunidad {
  idNotificacion: number;
  tipo: TipoNotificacion;
  leida: boolean;
  fecha: string;
  cantidad: number;
  idPublicacion: number | null;
  idRespuesta: number | null;
  titulo: string | null;
  actor: string | null;
  resultadoReporte: "ACEPTADO" | "RECHAZADO" | null;
  disponible: boolean;
  /** Solo en RESENA_REVISADA; ahí `titulo` es el nombre del producto. */
  idProducto?: number | null;
  resultadoResena?: "APROBADA" | "RECHAZADA" | null;
}

export interface PaginaNotificaciones {
  items: NotificacionComunidad[];
  nextCursor: string | null;
}

export interface ResumenNotificaciones {
  noLeidas: number;
}

export interface PreferenciasNotificacion {
  respuestaPublicacion: boolean;
  respuestaRespuesta: boolean;
  reacciones: boolean;
  actividadHilo: boolean;
  reporteResuelto: boolean;
}
