package com.example.backend.dto;

/** Etiqueta activa de una categoría para el formulario de reseñas (sin datos de administración). */
public record EtiquetaExperienciaPublicaResponse(
    Long idEtiqueta,
    String clave,
    String nombre,
    String aspecto,
    String etiquetaAspecto,
    String polaridad,
    int orden
) {}
