package com.example.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Etiqueta rápida de experiencia de una categoría (fase 2 del comparador,
 * migración 039). No se renombra ni se borra: se desactiva. {@code creadaPor}
 * es null en la carga inicial de la migración.
 */
@Entity
@Table(name = "etiqueta_experiencia")
public class EtiquetaExperiencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_etiqueta")
    private Long idEtiqueta;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_categoria", nullable = false)
    private Categoria categoria;

    @Column(nullable = false, length = 60)
    private String clave;

    @Column(nullable = false, length = 60)
    private String nombre;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private AspectoExperiencia aspecto;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 8)
    private PolaridadEtiqueta polaridad;

    @Column(nullable = false)
    private Short orden = 0;

    @Column(nullable = false)
    private Boolean activa = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_creada_por")
    private Usuario creadaPor;

    @Column(name = "fecha_creacion", nullable = false, updatable = false)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_desactivada_por")
    private Usuario desactivadaPor;

    @Column(name = "fecha_desactivacion")
    private LocalDateTime fechaDesactivacion;

    public Long getIdEtiqueta() { return idEtiqueta; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public String getClave() { return clave; }
    public void setClave(String clave) { this.clave = clave; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public AspectoExperiencia getAspecto() { return aspecto; }
    public void setAspecto(AspectoExperiencia aspecto) { this.aspecto = aspecto; }
    public PolaridadEtiqueta getPolaridad() { return polaridad; }
    public void setPolaridad(PolaridadEtiqueta polaridad) { this.polaridad = polaridad; }
    public Short getOrden() { return orden; }
    public void setOrden(Short orden) { this.orden = orden; }
    public Boolean getActiva() { return activa; }
    public void setActiva(Boolean activa) { this.activa = activa; }
    public Usuario getCreadaPor() { return creadaPor; }
    public void setCreadaPor(Usuario creadaPor) { this.creadaPor = creadaPor; }
    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
    public Usuario getDesactivadaPor() { return desactivadaPor; }
    public void setDesactivadaPor(Usuario desactivadaPor) { this.desactivadaPor = desactivadaPor; }
    public LocalDateTime getFechaDesactivacion() { return fechaDesactivacion; }
    public void setFechaDesactivacion(LocalDateTime fechaDesactivacion) { this.fechaDesactivacion = fechaDesactivacion; }
}
