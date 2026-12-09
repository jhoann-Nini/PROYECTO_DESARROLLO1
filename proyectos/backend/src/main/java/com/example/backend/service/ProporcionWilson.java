package com.example.backend.service;

/**
 * Límite inferior del intervalo de Wilson para una proporción (fase 4 del
 * comparador, decisión D3): con pocas menciones el límite baja, así un 100 %
 * con 3 menciones no gana a un 90 % con 50.
 */
public final class ProporcionWilson {

    /** z del 90 % usado en las insignias por aspecto. */
    public static final double Z_90 = 1.645;

    private ProporcionWilson() {}

    /** Límite inferior al 90 %; 0 si no hay menciones. */
    public static double limiteInferior(long positivas, long menciones) {
        if (menciones <= 0) {
            return 0.0;
        }
        double n = menciones;
        double p = positivas / n;
        double z2 = Z_90 * Z_90;
        double centro = p + z2 / (2 * n);
        double margen = Z_90 * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n));
        return Math.max(0.0, (centro - margen) / (1 + z2 / n));
    }
}
