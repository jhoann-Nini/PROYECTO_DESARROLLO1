package com.example.backend.dto;

import com.example.backend.entity.AspectoExperiencia;
import com.example.backend.entity.PolaridadEtiqueta;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Alta de una etiqueta de experiencia (solo administradores). La clave la genera el servidor. */
public record CrearEtiquetaExperienciaRequest(
    @NotNull(message = "Elige una categoría.")
    Long idCategoria,
    @NotNull(message = "Elige un aspecto.")
    AspectoExperiencia aspecto,
    @NotNull(message = "Elige si la etiqueta es positiva o negativa.")
    PolaridadEtiqueta polaridad,
    @NotBlank(message = "Escribe el texto de la etiqueta.")
    @Size(max = 60, message = "La etiqueta no puede superar los 60 caracteres.")
    String nombre
) {}
