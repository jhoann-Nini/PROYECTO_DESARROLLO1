package com.example.backend.dto;

import java.time.LocalDateTime;

/** Etiqueta de experiencia tal como la ve un administrador. */
public record EtiquetaExperienciaResponse(
    Long idEtiqueta,
    Long idCategoria,
    String nombreCategoria,
    String clave,
    String nombre,
    String aspecto,
    String etiquetaAspecto,
    String polaridad,
    int orden,
    boolean activa,
    String creadaPor,
    LocalDateTime fechaCreacion,
    String desactivadaPor,
    LocalDateTime fechaDesactivacion
) {}
