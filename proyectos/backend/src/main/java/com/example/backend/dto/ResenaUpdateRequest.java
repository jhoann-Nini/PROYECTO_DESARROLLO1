package com.example.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ResenaUpdateRequest(
        @NotBlank(message = "El comentario no puede estar vacío.")
        @Size(max = 1000, message = "El comentario no puede superar los 1000 caracteres.")
        String comentario,

        @Min(value = 1, message = "La puntuación mínima es 1.")
        @Max(value = 5, message = "La puntuación máxima es 5.")
        Integer puntuacion,

        /* Fase 3: null deja las etiquetas como estaban; una lista (incluso vacía) las reemplaza. */
        @Size(max = ResenaRequest.MAX_ETIQUETAS, message = "Una reseña admite como máximo 5 etiquetas.")
        List<@NotBlank(message = "La clave de una etiqueta no puede estar vacía.")
             @Size(max = 60, message = "La clave de una etiqueta no puede superar los 60 caracteres.") String> etiquetas
) {
    public ResenaUpdateRequest(String comentario) {
        this(comentario, null, null);
    }

    /** Compatibilidad con los clientes anteriores a la fase 3: sin etiquetas. */
    public ResenaUpdateRequest(String comentario, Integer puntuacion) {
        this(comentario, puntuacion, null);
    }
}
