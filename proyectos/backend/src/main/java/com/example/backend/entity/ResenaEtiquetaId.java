package com.example.backend.entity;

import java.io.Serializable;
import java.util.Objects;

/** Clave de {@link ResenaEtiqueta}: (reseña, etiqueta). */
public class ResenaEtiquetaId implements Serializable {

    private Long resena;
    private Long etiqueta;

    public ResenaEtiquetaId() {}

    public ResenaEtiquetaId(Long resena, Long etiqueta) {
        this.resena = resena;
        this.etiqueta = etiqueta;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ResenaEtiquetaId that)) return false;
        return Objects.equals(resena, that.resena) && Objects.equals(etiqueta, that.etiqueta);
    }

    @Override
    public int hashCode() {
        return Objects.hash(resena, etiqueta);
    }
}
