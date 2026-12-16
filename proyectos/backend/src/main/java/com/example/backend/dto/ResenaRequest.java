package com.example.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ResenaRequest(
        @NotNull(message = "El id del producto es obligatorio.")
        Long idProducto,

        @NotBlank(message = "El comentario no puede estar vacío.")
        @Size(max = 1000, message = "El comentario no puede superar los 1000 caracteres.")
        String comentario,

        @NotNull(message = "La puntuación es obligatoria.")
        @Min(value = 1, message = "La puntuación mínima es 1.")
        @Max(value = 5, message = "La puntuación máxima es 5.")
        Integer puntuacion,

        /*
         * Fase 3: claves de las etiquetas de experiencia, opcional. Si se omite
         * (null), las etiquetas de una reseña que ya existía no cambian; una
         * lista, incluso vacía, reemplaza el conjunto.
         */
        @Size(max = ResenaRequest.MAX_ETIQUETAS, message = "Una reseña admite como máximo 5 etiquetas.")
        List<@NotBlank(message = "La clave de una etiqueta no puede estar vacía.")
             @Size(max = 60, message = "La clave de una etiqueta no puede superar los 60 caracteres.") String> etiquetas,

        /*
         * Opcional. Con true, si la persona ya tiene una opinión activa del
         * producto se responde 409 en vez de reemplazarla. Sin el campo se
         * conserva el comportamiento anterior (crear o actualizar).
         */
        Boolean soloCrear
) {
    public static final int MAX_ETIQUETAS = 5;

    // Sin valor por defecto: una reseña sin estrellas se rechaza con 400
    // en lugar de guardarse como 5 (fase 0, integridad de las reseñas).

    /** Compatibilidad con los clientes anteriores a la fase 3: sin etiquetas. */
    public ResenaRequest(Long idProducto, String comentario, Integer puntuacion) {
        this(idProducto, comentario, puntuacion, null, null);
    }

    public ResenaRequest(Long idProducto, String comentario, Integer puntuacion, List<String> etiquetas) {
        this(idProducto, comentario, puntuacion, etiquetas, null);
    }
}
