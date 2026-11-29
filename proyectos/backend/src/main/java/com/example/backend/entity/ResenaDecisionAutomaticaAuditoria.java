package com.example.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Evento inmutable de una decisión tomada por la política automática de reseñas.
 * Es independiente de ResenaModeracionAuditoria, que registra decisiones humanas.
 */
@Entity
@Table(name = "resena_decision_automatica_auditoria")
public class ResenaDecisionAutomaticaAuditoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_evento")
    private Long idEvento;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_resena", nullable = false, updatable = false)
    private Resena resena;

    @Column(name = "actor", nullable = false, length = 20, updatable = false)
    private String actor = "AUTOMATIZACION";

    @Column(name = "nivel_riesgo", nullable = false, length = 16, updatable = false)
    private String nivelRiesgo;

    @Column(name = "estado_resultante", nullable = false, length = 20, updatable = false)
    private String estadoResultante;

    @Column(name = "etapa", nullable = false, length = 50, updatable = false)
    private String etapa;

    @Column(name = "motivos_json", nullable = false, columnDefinition = "text", updatable = false)
    private String motivosJson;

    @Column(name = "segunda_validacion_superada", nullable = false, updatable = false)
    private boolean segundaValidacionSuperada;

    @Column(name = "version_reglas", nullable = false, length = 40, updatable = false)
    private String versionReglas;

    @Column(name = "id_transaccion", nullable = false, updatable = false)
    private Long idTransaccion;

    @Column(name = "fecha_evento", nullable = false, updatable = false)
    private LocalDateTime fechaEvento;

    protected ResenaDecisionAutomaticaAuditoria() {}

    public Long getIdEvento() { return idEvento; }
    public Resena getResena() { return resena; }
    public String getActor() { return actor; }
    public String getNivelRiesgo() { return nivelRiesgo; }
    public String getEstadoResultante() { return estadoResultante; }
    public String getEtapa() { return etapa; }
    public String getMotivosJson() { return motivosJson; }
    public boolean isSegundaValidacionSuperada() { return segundaValidacionSuperada; }
    public String getVersionReglas() { return versionReglas; }
    public Long getIdTransaccion() { return idTransaccion; }
    public LocalDateTime getFechaEvento() { return fechaEvento; }

    public void setResena(Resena resena) { this.resena = resena; }
    public void setNivelRiesgo(String nivelRiesgo) { this.nivelRiesgo = nivelRiesgo; }
    public void setEstadoResultante(String estadoResultante) { this.estadoResultante = estadoResultante; }
    public void setEtapa(String etapa) { this.etapa = etapa; }
    public void setMotivosJson(String motivosJson) { this.motivosJson = motivosJson; }
    public void setSegundaValidacionSuperada(boolean valor) { this.segundaValidacionSuperada = valor; }
    public void setVersionReglas(String versionReglas) { this.versionReglas = versionReglas; }
    public void setIdTransaccion(Long idTransaccion) { this.idTransaccion = idTransaccion; }
    public void setFechaEvento(LocalDateTime fechaEvento) { this.fechaEvento = fechaEvento; }
}
