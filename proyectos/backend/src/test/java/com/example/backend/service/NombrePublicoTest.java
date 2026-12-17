package com.example.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class NombrePublicoTest {

  @Test
  void muestraElPrimerNombreYUnaInicial() {
    assertThat(NombrePublico.abreviar("Juan Pérez García")).isEqualTo("Juan P.");
    assertThat(NombrePublico.abreviar("  ana   ávila ")).isEqualTo("ana Á.");
  }

  @Test
  void conservaUnNombreDeUnaPalabraYLosVacios() {
    assertThat(NombrePublico.abreviar("laura")).isEqualTo("laura");
    assertThat(NombrePublico.abreviar("")).isEmpty();
    assertThat(NombrePublico.abreviar(null)).isNull();
  }
}
