package com.example.backend.service;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Fase 1: media bayesiana con previa de Dirichlet (método de Evan Miller) y
 * límite inferior unilateral al 90 %. Los valores esperados son los de la
 * propuesta aprobada (sección 6).
 */
class CalificacionAjustadaTest {

    private static final double TOLERANCIA = 1e-4;

    @Test
    @DisplayName("Una sola reseña de 5 estrellas queda en 3,33 con límite inferior 2,61")
    void unaResenaDeCincoEstrellas() {
        CalificacionAjustada.Resultado r = CalificacionAjustada.calcular(
                new long[] {0, 0, 0, 0, 1}, CalificacionAjustada.previaUniforme());
        assertEquals(3.3333, r.puntuacion(), TOLERANCIA);
        assertEquals(2.6112, r.limiteInferior(), TOLERANCIA);
    }

    @Test
    @DisplayName("40 reseñas (25×5, 10×4, 5×3) quedan en 4,33 con límite inferior 4,16")
    void cuarentaResenas() {
        CalificacionAjustada.Resultado r = CalificacionAjustada.calcular(
                new long[] {0, 0, 5, 10, 25}, CalificacionAjustada.previaUniforme());
        assertEquals(4.3333, r.puntuacion(), TOLERANCIA);
        assertEquals(4.1552, r.limiteInferior(), TOLERANCIA);
    }

    @Test
    @DisplayName("Sin reseñas la puntuación es la de la previa neutra (3)")
    void sinResenas() {
        CalificacionAjustada.Resultado r = CalificacionAjustada.calcular(
                new long[] {0, 0, 0, 0, 0}, CalificacionAjustada.previaUniforme());
        assertEquals(3.0, r.puntuacion(), TOLERANCIA);
        assertEquals(2.2601, r.limiteInferior(), TOLERANCIA);
    }

    @Test
    @DisplayName("Con menos de 30 reseñas en la categoría la previa es uniforme")
    void previaUniformeBajoElUmbral() {
        assertArrayEquals(new double[] {1, 1, 1, 1, 1},
                CalificacionAjustada.previaDeCategoria(new long[] {0, 0, 0, 10, 19}), TOLERANCIA);
    }

    @Test
    @DisplayName("Desde 30 reseñas en la categoría la previa son 5 opiniones repartidas como la categoría")
    void previaDeCategoriaDesdeElUmbral() {
        assertArrayEquals(new double[] {0, 0, 0, 5.0 / 3, 10.0 / 3},
                CalificacionAjustada.previaDeCategoria(new long[] {0, 0, 0, 10, 20}), TOLERANCIA);
    }

    @Test
    @DisplayName("Rechaza distribuciones que no tienen exactamente cinco niveles")
    void rechazaDistribucionMalFormada() {
        assertThrows(IllegalArgumentException.class, () -> CalificacionAjustada.calcular(
                new long[] {1, 2, 3}, CalificacionAjustada.previaUniforme()));
    }
}
