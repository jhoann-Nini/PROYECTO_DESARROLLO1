package com.example.backend.dto.notificaciones;

/** Preferencias por tipo; al guardar, los cinco campos son obligatorios. */
public record PreferenciasNotificacionDto(
    Boolean respuestaPublicacion,
    Boolean respuestaRespuesta,
    Boolean reacciones,
    Boolean actividadHilo,
    Boolean reporteResuelto) {
}
