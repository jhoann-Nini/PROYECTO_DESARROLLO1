package com.example.backend.dto;

/**
 * Experiencia de un aspecto (batería, cámara…) según las etiquetas de las
 * reseñas válidas de un producto (fase 4 del comparador).
 *
 * @param menciones reseñas válidas que marcaron el aspecto (positivas + negativas);
 *                  una reseña no puede marcar las dos polaridades
 * @param proporcionPositiva positivas / menciones, con cuatro decimales
 * @param limiteInferior límite inferior de Wilson al 90 % (z = 1,645) de esa proporción
 */
public record ExperienciaAspectoResponse(
        String aspecto,
        String etiquetaAspecto,
        long positivas,
        long negativas,
        long menciones,
        double proporcionPositiva,
        double limiteInferior
) {}
