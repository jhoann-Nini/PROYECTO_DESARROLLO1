/**
 * Tipos de moderación de reseñas y reportes, alineados con los DTO del backend:
 * `ModeracionResenasController` y `ResenaReportadaResponse`.
 */

/**
 * Estado de moderación del contenido de una reseña (`EstadoModeracion` en el backend).
 * PENDIENTE: retenida por el filtro automático hasta que un moderador la revise.
 * RECHAZADA: un moderador decidió no publicarla.
 */
export type EstadoModeracionResena = "PUBLICADA" | "PENDIENTE" | "RECHAZADA";

/** Reseña retenida por el filtro automático (`ResenaEnRevisionResponse`). */
export interface ResenaEnRevisionResponse {
  idResena: number;
  idProducto: number | null;
  nombreProducto: string | null;
  idUsuario: number | null;
  nombreUsuario: string | null;
  comentario: string;
  puntuacion?: number | null;
  fechaCreacion: string;
  estadoModeracion: EstadoModeracionResena;
  ocultaPorModeracion?: boolean;
  ocultaPorReportes?: boolean;
  /** Por qué el filtro la retuvo (enlace, lenguaje no permitido, texto repetido). */
  motivosDeteccion: string[];
  /** Caso 6: nivel de riesgo del filtro. ALTO (posible amenaza o acoso) va primero. */
  riesgo?: "NINGUNO" | "BAJO" | "MEDIO" | "ALTO" | "CRITICO";
}

export type EstadoReporte =
  | "PENDIENTE"
  | "EN_REVISION"
  | "ACEPTADO"
  | "RECHAZADO";

export interface ReporteResenaResponse {
  idReporte: number;
  idUsuarioReportante: number;
  nombreReportante: string;
  motivo: string;
  descripcion?: string | null;
  estado: EstadoReporte;
  fechaCreacion: string;
}

export interface ResenaReportadaResponse {
  idResena: number;
  idProducto: number;
  nombreProducto: string;
  idAutor: number;
  nombreAutor: string;
  comentario: string;
  puntuacion?: number | null;
  fechaCreacion: string;
  estado: boolean;
  estadoModeracion: EstadoModeracionResena;
  /** @deprecated Los reportes ya no determinan la visibilidad. */
  ocultaPorReportes: boolean;
  ocultaPorModeracion?: boolean;
  totalReportes: number;
  reportesPendientes: number;
  reportes: ReporteResenaResponse[];
}

export type ReporteResenaItem = ReporteResenaResponse;

export interface AccionModeracionRequest {
  motivo?: string;
}

export interface FiltrosResenasReportadas {
  estado?: EstadoReporte;
  oculta?: boolean;
  idProducto?: number;
}

/** Evento del historial de un reporte de oferta (Fase 2, migración 021). */
export interface ReporteOfertaHistorialResponse {
  idHistorial: number;
  estadoAnterior: EstadoReporte;
  estadoNuevo: EstadoReporte;
  idModerador: number;
  nombreModerador: string | null;
  justificacion: string | null;
  fechaEvento: string;
}

/** Reporte de precio o enlace tal como lo ve un moderador. */
export interface ReporteOfertaModeracionResponse {
  idReporte: number;
  idProducto: number;
  nombreProducto: string | null;
  idEstablecimiento: number;
  nombreEstablecimiento: string | null;
  precioActual: number | null;
  disponibilidadActual: boolean | null;
  idUsuario: number;
  nombreUsuario: string | null;
  motivo: "precio_incorrecto" | "enlace_incorrecto";
  descripcion: string | null;
  estado: EstadoReporte;
  fechaCreacion: string;
  fechaActualizacion: string;
  historial: ReporteOfertaHistorialResponse[];
}

export type AccionReporteOferta = "en-revision" | "aceptar" | "rechazar";

/** Contador de pendientes del panel (`GET /api/moderacion/pendientes/resumen`, Caso 6). */
export interface ResumenPendientesModeracion {
  /** Reseñas retenidas por el filtro automático. */
  revisionAutomatica: number;
  /** Reportes de reseñas pendientes o en revisión. */
  reportesResenas: number;
  /** Reportes de ofertas pendientes o en revisión. */
  reportesOfertas: number;
  /** Apelaciones pendientes. */
  apelaciones: number;
  /** Contenido de la comunidad retenido por el filtro (fase 2). */
  comunidadRevision?: number;
  /** Reportes de la comunidad pendientes o en revisión (fase 2). */
  comunidadReportes?: number;
  /** Apelaciones del foro pendientes (fase 3). */
  comunidadApelaciones?: number;
  total: number;
}

/** Restricción vigente por reincidencia (Caso 6). */
export type NivelReincidencia = "NINGUNO" | "AVISO" | "REVISION_PREVIA" | "BLOQUEO";

/** `GET /api/usuarios/me/reincidencia`. Fechas ISO; nulas cuando no aplican. */
export interface EstadoReincidencia {
  faltas: number;
  nivel: NivelReincidencia;
  ultimaFalta: string | null;
  revisionPreviaHasta: string | null;
  bloqueoHasta: string | null;
  proximaCaducidad: string | null;
}

/** `GET /api/admin/usuarios/reincidentes`: cuenta activa con 4 faltas o más. */
export interface CuentaReincidente {
  idUsuario: number;
  nombre: string;
  correo: string;
  faltas: number;
  ultimaFalta: string;
}

/** Estado de una apelación (migración 026). */
export type EstadoApelacion = "PENDIENTE" | "ACEPTADA" | "RECHAZADA";

/** Apelación tal como la ve su autor. */
export interface Apelacion {
  idApelacion: number;
  estado: EstadoApelacion;
  motivo: string;
  respuesta: string | null;
  fechaSolicitud: string;
  fechaResolucion: string | null;
}

/** `GET /api/apelaciones/mias`: decisión reciente sobre una reseña del autor. */
export interface DecisionApelable {
  idAuditoria: number;
  idResena: number;
  nombreProducto: string | null;
  comentarioRevisado: string | null;
  accion: "RECHAZAR" | "OCULTAR";
  motivoDecision: string;
  fechaDecision: string;
  plazoHasta: string;
  apelable: boolean;
  apelacion: Apelacion | null;
}

/** `GET /api/moderacion/apelaciones`: apelación tal como la ve un moderador. */
export interface ApelacionModeracion {
  idApelacion: number;
  estado: EstadoApelacion;
  motivoApelacion: string;
  respuesta: string | null;
  fechaSolicitud: string;
  fechaResolucion: string | null;
  idResena: number;
  nombreProducto: string | null;
  comentarioRevisado: string | null;
  accion: "RECHAZAR" | "OCULTAR";
  motivoDecision: string;
  fechaDecision: string;
  idAutor: number;
  nombreAutor: string;
  nombreModeradorOriginal: string;
  nombreModeradorResolucion: string | null;
  puedeResolver: boolean;
}
