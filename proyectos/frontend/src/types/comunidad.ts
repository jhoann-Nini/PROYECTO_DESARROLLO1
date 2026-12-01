/** Comunidad (fase 1): contratos de /api/comunidad. Ver proyectos/docs/api.md. */

import type { Apelacion, EstadoApelacion } from "@/types/moderacion";

export type TipoPublicacion = "GENERAL" | "PRODUCTO";
export type OrdenComunidad = "actividad" | "recientes";
export type EstadoModeracionComunidad = "PUBLICADA" | "PENDIENTE" | "RECHAZADA";
export type EstadoVisibleRespuesta = "VISIBLE" | "ELIMINADA" | "OCULTA" | "EN_REVISION";

export interface PublicacionResumen {
  idPublicacion: number;
  tipo: TipoPublicacion;
  idProducto: number | null;
  nombreProducto: string | null;
  titulo: string;
  extracto: string;
  autor: string;
  fechaCreacion: string;
  fechaUltimaActividad: string;
  respuestas: number;
  meGusta: number;
  /** Solo para el autor y los moderadores. */
  estadoModeracion: EstadoModeracionComunidad | null;
  cerrada: boolean;
}

export interface PublicacionDetalle {
  idPublicacion: number;
  tipo: TipoPublicacion;
  idProducto: number | null;
  nombreProducto: string | null;
  titulo: string;
  contenido: string;
  autor: string;
  fechaCreacion: string;
  fechaEdicion: string | null;
  fechaUltimaActividad: string;
  respuestas: number;
  meGusta: number;
  meGustaPropio: boolean;
  esAutor: boolean;
  estadoModeracion: EstadoModeracionComunidad | null;
  cerrada: boolean;
  /** Solo en las de producto: false si el producto se desactivó y no admite respuestas nuevas. */
  productoActivo: boolean | null;
}

export interface RespuestaComunidad {
  idRespuesta: number;
  idRespuestaPadre: number | null;
  profundidad: number;
  /** Nulo cuando quien mira no puede leerla (ver estadoVisible). */
  contenido: string | null;
  autor: string | null;
  enRespuestaA: string | null;
  estadoVisible: EstadoVisibleRespuesta;
  estadoModeracion: EstadoModeracionComunidad | null;
  respuestasHijas: number;
  meGusta: number;
  meGustaPropio: boolean;
  esAutor: boolean;
  fechaCreacion: string;
  fechaEdicion: string | null;
}

export interface Pagina<T> {
  items: T[];
  nextCursor: string | null;
}

export interface PaginaPublicaciones extends Pagina<PublicacionResumen> {
  total: number;
}

export interface MeGusta {
  meGusta: number;
  meGustaPropio: boolean;
}

/** Límites del backend (RN-03): deben coincidir con ModeracionComunidad. */
export const LIMITES_COMUNIDAD = {
  tituloMin: 5,
  tituloMax: 150,
  publicacionMax: 5000,
  respuestaMax: 3000,
} as const;

// ---------- Fase 2: reportes y moderación ----------

export type MotivoReporteComunidad = "spam" | "lenguaje-ofensivo" | "acoso" | "falso" | "otro";
export type TipoContenidoComunidad = "PUBLICACION" | "RESPUESTA";
export type AccionAlAceptarReporte = "NINGUNA" | "OCULTAR" | "ELIMINAR";
export type DecisionModeracionComunidad = "aprobar" | "rechazar" | "ocultar" | "restaurar" | "eliminar";
/** Fase 4: solo las publicaciones se cierran o reabren. */
export type DecisionHiloComunidad = "cerrar" | "reabrir";

/** Estado del contenido tras una decisión de moderación; `cerrada` es null en las respuestas. */
export interface ContenidoModeradoComunidad {
  tipo: TipoContenidoComunidad;
  id: number;
  estadoModeracion: string;
  ocultaPorModeracion: boolean;
  ocultaPorReportes: boolean;
  eliminada: boolean;
  cerrada: boolean | null;
}

export const MOTIVOS_REPORTE_COMUNIDAD: { valor: MotivoReporteComunidad; etiqueta: string }[] = [
  { valor: "spam", etiqueta: "Spam o publicidad" },
  { valor: "lenguaje-ofensivo", etiqueta: "Lenguaje ofensivo" },
  { valor: "acoso", etiqueta: "Acoso a una persona" },
  { valor: "falso", etiqueta: "Información falsa" },
  { valor: "otro", etiqueta: "Otro" },
];

export interface ElementoRevisionComunidad {
  tipo: TipoContenidoComunidad;
  id: number;
  idPublicacion: number;
  titulo: string;
  contenido: string;
  autor: string;
  fechaCreacion: string;
  riesgo: "NINGUNO" | "BAJO" | "MEDIO" | "ALTO";
  motivos: string[];
}

export interface ReporteModeracionComunidad {
  idReporte: number;
  tipo: TipoContenidoComunidad;
  idContenido: number;
  idPublicacion: number;
  titulo: string;
  contenido: string;
  autorContenido: string;
  reportante: string;
  motivo: MotivoReporteComunidad;
  descripcion: string | null;
  estado: "PENDIENTE" | "EN_REVISION" | "ACEPTADO" | "RECHAZADO";
  fechaCreacion: string;
  reportesActivos: number;
  ocultaPorReportes: boolean;
  ocultaPorModeracion: boolean;
  eliminada: boolean;
}

/** Comunidad, fase 3: decisiones del foro que se pueden apelar (migración 031). */
export type AccionApelableComunidad = "RECHAZAR" | "OCULTAR" | "ELIMINAR_MODERADOR";

/** Decisión del foro sobre contenido propio (GET /api/comunidad/apelaciones/mias). */
export interface DecisionComunidadApelable {
  idAuditoria: number;
  tipo: TipoContenidoComunidad;
  idContenido: number;
  /** El hilo: la publicación, o la publicación de la respuesta. */
  idPublicacion: number;
  titulo: string;
  contenidoRevisado: string;
  accion: AccionApelableComunidad;
  motivoDecision: string;
  fechaDecision: string;
  plazoHasta: string;
  apelable: boolean;
  /** Eliminado (por moderación o por su autor): no se ofrece «Ver publicación». */
  contenidoEliminado: boolean;
  /** Si quien consulta puede abrir el hilo (false, p. ej., si un moderador lo eliminó). */
  publicacionDisponible: boolean;
  apelacion: Apelacion | null;
}

/** Apelación del foro en la cola de moderación (/api/moderacion/comunidad/apelaciones). */
export interface ApelacionComunidadModeracion {
  idApelacion: number;
  estado: EstadoApelacion;
  motivoApelacion: string;
  respuesta: string | null;
  fechaSolicitud: string;
  fechaResolucion: string | null;
  tipo: TipoContenidoComunidad;
  idContenido: number;
  idPublicacion: number;
  titulo: string;
  contenidoRevisado: string;
  accion: AccionApelableComunidad;
  motivoDecision: string;
  fechaDecision: string;
  idAutor: number;
  nombreAutor: string;
  nombreModeradorOriginal: string;
  nombreModeradorResolucion: string | null;
  contenidoEliminado: boolean;
  puedeResolver: boolean;
  /** Solo al resolver: true si se publicó o restauró; false si solo se anuló la falta. */
  contenidoRevertido: boolean | null;
}
