package com.example.backend.dto.notificaciones;

import java.time.LocalDateTime;

/**
 * Notificación tal como la ve su destinatario. Si ya no puede ver el
 * contenido, {@code disponible} es false y {@code titulo}, {@code actor} e
 * identificadores llegan nulos. {@code actor} solo se informa en las
 * respuestas; {@code resultadoReporte} solo en REPORTE_RESUELTO;
 * {@code resultadoResena} (APROBADA o RECHAZADA) e {@code idProducto} solo en
 * RESENA_REVISADA, donde {@code titulo} es el nombre del producto.
 */
public record NotificacionResponse(
    Long idNotificacion,
    String tipo,
    boolean leida,
    LocalDateTime fecha,
    int cantidad,
    Long idPublicacion,
    Long idRespuesta,
    String titulo,
    String actor,
    String resultadoReporte,
    boolean disponible,
    Long idProducto,
    String resultadoResena) {
}
