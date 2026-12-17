package com.example.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import org.hibernate.annotations.DynamicUpdate;

/**
 * Notificación de la comunidad dentro de la aplicación (migración 032). Solo
 * guarda identificadores: los textos se arman al leer, con lo que el
 * destinatario puede ver en ese momento. La base impide notificar al actor
 * de su propia acción y dos sin leer con la misma clave; una leída ya no
 * cambia. {@code @DynamicUpdate} para que un UPDATE solo toque lo que cambió.
 */
@Entity
@Table(name = "notificacion")
@DynamicUpdate
public class Notificacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_notificacion")
    private Long idNotificacion;

    @Column(name = "id_destinatario", nullable = false, updatable = false)
    private Long idDestinatario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30, updatable = false)
    private TipoNotificacion tipo;

    @Column(name = "id_publicacion", updatable = false)
    private Long idPublicacion;

    @Column(name = "id_respuesta", updatable = false)
    private Long idRespuesta;

    @Column(name = "id_reporte", updatable = false)
    private Long idReporte;

    @Column(name = "id_auditoria_resena", updatable = false)
    private Long idAuditoriaResena;

    @Column(name = "id_actor")
    private Long idActor;

    @Column(nullable = false)
    private int cantidad = 1;

    @Column(nullable = false)
    private boolean leida;

    @Column(nullable = false, updatable = false)
    private LocalDateTime fecha = PublicacionComunidad.ahora();

    @Column(name = "fecha_lectura")
    private LocalDateTime fechaLectura;

    @Column(name = "clave_deduplicacion", nullable = false, length = 80, updatable = false)
    private String claveDeduplicacion;

    protected Notificacion() {
    }

    public Notificacion(Long idDestinatario, TipoNotificacion tipo, Long idPublicacion, Long idRespuesta,
            Long idReporte, Long idActor, String claveDeduplicacion, LocalDateTime fecha) {
        this.idDestinatario = idDestinatario;
        this.tipo = tipo;
        this.idPublicacion = idPublicacion;
        this.idRespuesta = idRespuesta;
        this.idReporte = idReporte;
        this.idActor = idActor;
        this.claveDeduplicacion = claveDeduplicacion;
        this.fecha = PublicacionComunidad.micros(fecha);
    }

    /** Aviso al autor de la decisión {@code idAuditoria} sobre su reseña. Sin actor. */
    public static Notificacion resenaRevisada(Long idDestinatario, Long idAuditoria, String clave, LocalDateTime fecha) {
        Notificacion n = new Notificacion(idDestinatario, TipoNotificacion.RESENA_REVISADA, null, null, null, null,
            clave, fecha);
        n.idAuditoriaResena = idAuditoria;
        return n;
    }

    /** Agrupa un evento más sobre esta fila sin leer: suma uno y guarda el último actor. */
    public void agrupar(Long actor) {
        this.cantidad++;
        this.idActor = actor;
    }

    public Long getIdNotificacion() { return idNotificacion; }
    public Long getIdDestinatario() { return idDestinatario; }
    public TipoNotificacion getTipo() { return tipo; }
    public Long getIdPublicacion() { return idPublicacion; }
    public Long getIdRespuesta() { return idRespuesta; }
    public Long getIdReporte() { return idReporte; }
    public Long getIdAuditoriaResena() { return idAuditoriaResena; }
    public Long getIdActor() { return idActor; }
    public int getCantidad() { return cantidad; }
    public boolean isLeida() { return leida; }
    public LocalDateTime getFecha() { return fecha; }
    public LocalDateTime getFechaLectura() { return fechaLectura; }
    public String getClaveDeduplicacion() { return claveDeduplicacion; }
}
