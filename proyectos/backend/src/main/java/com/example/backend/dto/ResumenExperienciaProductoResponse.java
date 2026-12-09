package com.example.backend.dto;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Resumen público de la experiencia de usuarios de un producto (fase 1 del
 * comparador). Solo cuenta reseñas válidas: activas, publicadas, no ocultas,
 * de productos activos y de cuentas no suspendidas. Un producto sin reseñas
 * válidas no aparece en la lista.
 *
 * @param distribucion cantidad de reseñas con 1, 2, 3, 4 y 5 estrellas (en ese orden)
 * @param promedio media sin ajustar, redondeada a dos decimales
 * @param puntuacionAjustada media bayesiana S (ver {@code CalificacionAjustada})
 * @param limiteInferior límite inferior unilateral al 90 % de S
 * @param aspectos fase 4: etiquetas por aspecto (solo las activas, D10), en el
 *                 orden de {@code AspectoExperiencia}; vacía si no hay menciones
 */
public record ResumenExperienciaProductoResponse(
        Long idProducto,
        long cantidadResenas,
        double promedio,
        double puntuacionAjustada,
        double limiteInferior,
        List<Long> distribucion,
        LocalDateTime fechaUltimaResena,
        String versionFormula,
        List<ExperienciaAspectoResponse> aspectos
) {
    public ResumenExperienciaProductoResponse {
        aspectos = aspectos == null ? List.of() : List.copyOf(aspectos);
    }
}
