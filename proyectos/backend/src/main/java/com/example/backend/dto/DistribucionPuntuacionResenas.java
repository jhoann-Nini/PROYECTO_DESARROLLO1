package com.example.backend.dto;

import java.time.LocalDateTime;

/**
 * Fila interna de la consulta agrupada de reseñas válidas: cuántas reseñas
 * tiene un producto con una puntuación concreta. No se expone en la API.
 */
public record DistribucionPuntuacionResenas(
        Long idProducto,
        Long idCategoria,
        Integer puntuacion,
        Long cantidad,
        LocalDateTime fechaMasReciente
) {}
