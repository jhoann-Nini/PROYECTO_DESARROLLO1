package com.example.backend.service;

import com.example.backend.entity.EstadoModeracion;
import java.util.List;

/** Decisión explícita de la política híbrida aplicada a una reseña. */
public record DecisionModeracionResena(
    RiesgoModeracion riesgo,
    EstadoModeracion estado,
    String etapa,
    List<String> motivos,
    boolean segundaValidacionSuperada) {
  public DecisionModeracionResena {
    motivos = motivos == null ? List.of() : List.copyOf(motivos);
  }
}
