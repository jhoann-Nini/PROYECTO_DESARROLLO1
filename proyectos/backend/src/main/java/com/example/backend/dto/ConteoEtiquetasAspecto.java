package com.example.backend.dto;

import com.example.backend.entity.AspectoExperiencia;
import com.example.backend.entity.PolaridadEtiqueta;

/**
 * Fila interna de la consulta agrupada de etiquetas (fase 4): cuántas reseñas
 * válidas de un producto marcaron una polaridad de un aspecto. No se expone.
 */
public record ConteoEtiquetasAspecto(
        Long idProducto,
        AspectoExperiencia aspecto,
        PolaridadEtiqueta polaridad,
        Long cantidad
) {}
