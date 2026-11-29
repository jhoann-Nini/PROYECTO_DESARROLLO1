package com.example.backend.dto.comunidad;

/**
 * Estado del contenido tras una decisión de moderación. {@code cerrada} es
 * de las publicaciones (fase 4) y vale {@code null} en las respuestas.
 */
public record ContenidoModeradoResponse(
    String tipo,
    Long id,
    String estadoModeracion,
    boolean ocultaPorModeracion,
    boolean ocultaPorReportes,
    boolean eliminada,
    Boolean cerrada) {
}
