package com.example.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Etiqueta de experiencia marcada en una reseña (migración 039). Cuenta solo
 * si la reseña es válida. La usará el formulario de reseñas (fase 3).
 */
@Entity
@Table(name = "resena_etiqueta")
@IdClass(ResenaEtiquetaId.class)
public class ResenaEtiqueta {

    @Id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_resena", nullable = false)
    private Resena resena;

    @Id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_etiqueta", nullable = false)
    private EtiquetaExperiencia etiqueta;

    @Column(name = "fecha_creacion", nullable = false, updatable = false)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    public ResenaEtiqueta() {}

    public ResenaEtiqueta(Resena resena, EtiquetaExperiencia etiqueta) {
        this.resena = resena;
        this.etiqueta = etiqueta;
    }

    public Resena getResena() { return resena; }
    public EtiquetaExperiencia getEtiqueta() { return etiqueta; }
    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
}
