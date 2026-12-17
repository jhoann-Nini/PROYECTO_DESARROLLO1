package com.example.backend.dto;

import com.example.backend.entity.EstadoModeracion;
import java.time.LocalDateTime;
import java.util.List;

/** Reseña propia con su estado, aunque el público no la vea. */
public record MiResenaResponse(
        Long idResena,
        Long idProducto,
        String nombreProducto,
        String comentario,
        Integer puntuacion,
        LocalDateTime fechaCreacion,
        EstadoModeracion estadoModeracion,
        boolean ocultaPorModeracion,
        List<EtiquetaResenaResponse> etiquetas
) {
}
