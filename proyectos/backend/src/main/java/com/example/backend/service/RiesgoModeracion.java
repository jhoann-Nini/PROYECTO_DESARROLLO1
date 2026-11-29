package com.example.backend.service;

/**
 * Nivel de riesgo asignado por las reglas de moderación.
 * El orden es relevante para comparar severidad.
 */
public enum RiesgoModeracion {
  NINGUNO,
  BAJO,
  MEDIO,
  ALTO,
  CRITICO;

  public boolean requiereRevision() {
    return compareTo(MEDIO) >= 0;
  }
}
