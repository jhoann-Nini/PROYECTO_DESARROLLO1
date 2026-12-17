package com.example.backend.entity;

/** Tipos de notificación de la comunidad (migración 032). */
public enum TipoNotificacion {
    RESPUESTA_PUBLICACION,
    RESPUESTA_RESPUESTA,
    REACCION_AGRUPADA,
    ACTIVIDAD_HILO,
    REPORTE_RESUELTO,
    /** Decisión sobre una reseña propia (migración 040). */
    RESENA_REVISADA
}
