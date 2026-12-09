package com.example.backend.dto;

import com.example.backend.entity.EstadoModeracion;
import java.time.LocalDateTime;
import java.util.List;

public record ResenaResponse(
  Long idResena,
  Long idProducto,
  String nombreProducto,
  Long idUsuario,
  String nombreUsuario,
  String comentario,
  Integer puntuacion,
  LocalDateTime fechaCreacion,
  Boolean estado,
  EstadoModeracion estadoModeracion,
  /* Fase 3: etiquetas de experiencia de la reseña; nunca null. */
  List<EtiquetaResenaResponse> etiquetas
) {
  public ResenaResponse {
    etiquetas = etiquetas == null ? List.of() : List.copyOf(etiquetas);
  }

  /** Reseña sin etiquetas (compatibilidad con el código anterior a la fase 3). */
  public ResenaResponse(Long idResena, Long idProducto, String nombreProducto, Long idUsuario,
      String nombreUsuario, String comentario, Integer puntuacion, LocalDateTime fechaCreacion,
      Boolean estado, EstadoModeracion estadoModeracion) {
    this(idResena, idProducto, nombreProducto, idUsuario, nombreUsuario, comentario, puntuacion,
      fechaCreacion, estado, estadoModeracion, List.of());
  }
}
