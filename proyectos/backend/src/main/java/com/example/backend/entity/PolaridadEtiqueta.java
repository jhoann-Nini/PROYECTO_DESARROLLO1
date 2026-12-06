package com.example.backend.entity;

/** Sentido de una etiqueta de experiencia: cada aspecto tiene un par positivo/negativo. */
public enum PolaridadEtiqueta {
    POSITIVA,
    NEGATIVA;

    public String slug() {
        return name().toLowerCase();
    }
}
