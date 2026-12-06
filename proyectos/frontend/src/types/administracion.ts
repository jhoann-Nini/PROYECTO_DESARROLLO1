/**
 * Tipos de las consultas administrativas de cuentas y roles.
 * Reflejan `UsuarioAdminResponse` y `RolResponse` del backend.
 */

export interface UsuarioAdmin {
  idUsuario: number;
  nombre: string;
  correo: string;
  rol: string;
  activo: boolean;
  fechaRegistro: string;
  roles: string[];
}

export interface RolAdmin {
  idRol: number;
  nombre: string;
  descripcion: string | null;
}

/** Aspecto de una etiqueta de experiencia (fase 2 del comparador, migración 039). */
export type AspectoExperiencia =
  | "BATERIA" | "CAMARA" | "RENDIMIENTO" | "PANTALLA" | "TEMPERATURA" | "CARGA" | "SONIDO"
  | "CANCELACION_RUIDO" | "COMODIDAD" | "CONEXION" | "MICROFONO" | "TECLADO"
  | "REFRIGERACION" | "RUIDO" | "CONSTRUCCION";

export type PolaridadEtiqueta = "POSITIVA" | "NEGATIVA";

/** `GET /api/admin/etiquetas-experiencia`. `creadaPor` null = carga inicial de la migración 039. */
export interface EtiquetaExperienciaAdmin {
  idEtiqueta: number;
  idCategoria: number;
  nombreCategoria: string;
  clave: string;
  nombre: string;
  aspecto: AspectoExperiencia;
  etiquetaAspecto: string;
  polaridad: PolaridadEtiqueta;
  orden: number;
  activa: boolean;
  creadaPor: string | null;
  fechaCreacion: string;
  desactivadaPor: string | null;
  fechaDesactivacion: string | null;
}

/** `GET /api/categorias/{id}/etiquetas-experiencia` (público): etiquetas activas para el formulario. */
export interface EtiquetaExperienciaPublica {
  idEtiqueta: number;
  clave: string;
  nombre: string;
  aspecto: AspectoExperiencia;
  etiquetaAspecto: string;
  polaridad: PolaridadEtiqueta;
  orden: number;
}

export interface CrearEtiquetaExperienciaRequest {
  idCategoria: number;
  aspecto: AspectoExperiencia;
  polaridad: PolaridadEtiqueta;
  nombre: string;
}

/** Categoría de un término de moderación agregado (Caso 6, migración 027). */
export type CategoriaTerminoModeracion = "AMENAZA" | "ACOSO" | "DISCRIMINACION" | "INSULTO" | "SPAM";

/** `GET /api/admin/terminos-moderacion`. */
export interface TerminoModeracion {
  idTermino: number;
  termino: string;
  categoria: CategoriaTerminoModeracion;
  etiquetaCategoria: string;
  activo: boolean;
  creadoPor: string | null;
  fechaCreacion: string;
  desactivadoPor: string | null;
  fechaDesactivacion: string | null;
}
