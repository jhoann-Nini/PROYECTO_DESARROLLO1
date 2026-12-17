package com.example.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

/**
 * Preferencias de notificación de un usuario (migración 032). Sin fila rigen
 * los valores por defecto: todo activado salvo la actividad en hilos.
 */
@Entity
@Table(name = "preferencia_notificacion")
public class PreferenciaNotificacion {

    @Id
    @Column(name = "id_usuario")
    private Long idUsuario;

    @Column(name = "respuesta_publicacion", nullable = false)
    private boolean respuestaPublicacion = true;

    @Column(name = "respuesta_respuesta", nullable = false)
    private boolean respuestaRespuesta = true;

    @Column(nullable = false)
    private boolean reacciones = true;

    @Column(name = "actividad_hilo", nullable = false)
    private boolean actividadHilo = false;

    @Column(name = "reporte_resuelto", nullable = false)
    private boolean reporteResuelto = true;

    @Column(name = "fecha_actualizacion", nullable = false)
    private LocalDateTime fechaActualizacion = PublicacionComunidad.ahora();

    protected PreferenciaNotificacion() {
    }

    /** Preferencias por defecto de un usuario (sin guardar). */
    public PreferenciaNotificacion(Long idUsuario) {
        this.idUsuario = idUsuario;
    }

    public void actualizar(boolean respuestaPublicacion, boolean respuestaRespuesta, boolean reacciones,
            boolean actividadHilo, boolean reporteResuelto) {
        this.respuestaPublicacion = respuestaPublicacion;
        this.respuestaRespuesta = respuestaRespuesta;
        this.reacciones = reacciones;
        this.actividadHilo = actividadHilo;
        this.reporteResuelto = reporteResuelto;
        this.fechaActualizacion = PublicacionComunidad.ahora();
    }

    /** Si el usuario quiere recibir este tipo. */
    public boolean acepta(TipoNotificacion tipo) {
        return switch (tipo) {
            case RESPUESTA_PUBLICACION -> respuestaPublicacion;
            case RESPUESTA_RESPUESTA -> respuestaRespuesta;
            case REACCION_AGRUPADA -> reacciones;
            case ACTIVIDAD_HILO -> actividadHilo;
            case REPORTE_RESUELTO -> reporteResuelto;
            // Una decisión sobre contenido propio se avisa siempre.
            case RESENA_REVISADA -> true;
        };
    }

    public Long getIdUsuario() { return idUsuario; }
    public boolean isRespuestaPublicacion() { return respuestaPublicacion; }
    public boolean isRespuestaRespuesta() { return respuestaRespuesta; }
    public boolean isReacciones() { return reacciones; }
    public boolean isActividadHilo() { return actividadHilo; }
    public boolean isReporteResuelto() { return reporteResuelto; }
    public LocalDateTime getFechaActualizacion() { return fechaActualizacion; }
}
