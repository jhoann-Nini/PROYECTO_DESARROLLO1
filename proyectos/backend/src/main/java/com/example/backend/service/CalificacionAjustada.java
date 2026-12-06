package com.example.backend.service;

/**
 * Calificación ajustada por cantidad de opiniones (fase 1 del comparador con
 * experiencia de usuarios).
 *
 * <p>Media bayesiana con previa de Dirichlet (método de Evan Miller para
 * valoraciones con estrellas): a cada nivel k de 1 a 5 se le suman α<sub>k</sub>
 * opiniones ficticias.</p>
 *
 * <pre>
 * S   = Σ k·(n_k + α_k) / (N + A)
 * Var = (Σ k²·(n_k + α_k) / (N + A) − S²) / (N + A + 1)
 * LI  = S − 1,2816·√Var   (límite inferior unilateral al 90 %)
 * </pre>
 *
 * <p>La previa es neutra (α<sub>k</sub> = 1) mientras la categoría tenga menos de
 * {@value #MIN_RESENAS_CATEGORIA_PREVIA} reseñas válidas; desde ahí son
 * {@value #PESO_PREVIA} opiniones repartidas como la distribución de la categoría.</p>
 */
public final class CalificacionAjustada {

    /** Versión de la fórmula, para que el cliente sepa con qué se calculó. */
    public static final String VERSION_FORMULA = "dirichlet-v1";
    public static final int NIVELES = 5;
    public static final int MIN_RESENAS_CATEGORIA_PREVIA = 30;
    public static final double PESO_PREVIA = 5.0;
    /** z de una cola al 90 %. */
    public static final double Z_90 = 1.2816;

    private CalificacionAjustada() {
    }

    /** Puntuación ajustada S y su límite inferior al 90 %. */
    public record Resultado(double puntuacion, double limiteInferior) {
    }

    public static double[] previaUniforme() {
        return new double[] {1, 1, 1, 1, 1};
    }

    /**
     * Previa para los productos de una categoría a partir de la distribución de
     * todas sus reseñas válidas (índice 0 = 1 estrella).
     */
    public static double[] previaDeCategoria(long[] distribucionCategoria) {
        validar(distribucionCategoria);
        long total = 0;
        for (long n : distribucionCategoria) {
            total += n;
        }
        if (total < MIN_RESENAS_CATEGORIA_PREVIA) {
            return previaUniforme();
        }
        double[] previa = new double[NIVELES];
        for (int i = 0; i < NIVELES; i++) {
            previa[i] = PESO_PREVIA * distribucionCategoria[i] / total;
        }
        return previa;
    }

    /** Calcula S y LI para una distribución de reseñas (índice 0 = 1 estrella). */
    public static Resultado calcular(long[] distribucion, double[] previa) {
        validar(distribucion);
        if (previa == null || previa.length != NIVELES) {
            throw new IllegalArgumentException("La previa debe tener " + NIVELES + " niveles.");
        }
        double total = 0;
        for (int i = 0; i < NIVELES; i++) {
            total += distribucion[i] + previa[i];
        }
        double media = 0;
        double mediaCuadrados = 0;
        for (int i = 0; i < NIVELES; i++) {
            int estrellas = i + 1;
            double peso = (distribucion[i] + previa[i]) / total;
            media += estrellas * peso;
            mediaCuadrados += estrellas * estrellas * peso;
        }
        double varianza = Math.max(0, (mediaCuadrados - media * media) / (total + 1));
        return new Resultado(media, media - Z_90 * Math.sqrt(varianza));
    }

    private static void validar(long[] distribucion) {
        if (distribucion == null || distribucion.length != NIVELES) {
            throw new IllegalArgumentException("La distribución debe tener " + NIVELES + " niveles.");
        }
        for (long n : distribucion) {
            if (n < 0) {
                throw new IllegalArgumentException("La distribución no admite cantidades negativas.");
            }
        }
    }
}
