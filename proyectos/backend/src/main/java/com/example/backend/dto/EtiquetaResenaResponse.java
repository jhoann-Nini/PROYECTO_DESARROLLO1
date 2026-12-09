package com.example.backend.dto;

/**
 * Etiqueta de experiencia marcada en una reseña (fase 3 del comparador).
 * Se muestra aunque un administrador la haya desactivado después: es lo que
 * dijo el autor. Si cuenta o no en las métricas lo decide la fase 4 (D10).
 */
public record EtiquetaResenaResponse(
    String clave,
    String nombre,
    String aspecto,
    String etiquetaAspecto,
    String polaridad
) {}
