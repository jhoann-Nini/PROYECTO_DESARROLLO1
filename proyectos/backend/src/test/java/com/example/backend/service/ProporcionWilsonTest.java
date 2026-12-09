package com.example.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Límite inferior de Wilson al 90 % (fase 4)")
class ProporcionWilsonTest {

    @Test
    @DisplayName("Valores de referencia")
    void valores() {
        assertThat(ProporcionWilson.limiteInferior(8, 10)).isCloseTo(0.5408, within(0.0001));
        assertThat(ProporcionWilson.limiteInferior(45, 50)).isCloseTo(0.8085, within(0.0001));
        assertThat(ProporcionWilson.limiteInferior(1, 2)).isCloseTo(0.1209, within(0.0001));
    }

    @Test
    @DisplayName("Un 100 % con 3 menciones queda por debajo de un 90 % con 50")
    void pocasMencionesPesanMenos() {
        assertThat(ProporcionWilson.limiteInferior(3, 3)).isCloseTo(0.5258, within(0.0001));
        assertThat(ProporcionWilson.limiteInferior(3, 3)).isLessThan(ProporcionWilson.limiteInferior(45, 50));
    }

    @Test
    @DisplayName("Sin menciones o sin positivas el límite es 0")
    void extremos() {
        assertThat(ProporcionWilson.limiteInferior(0, 0)).isZero();
        assertThat(ProporcionWilson.limiteInferior(0, 8)).isCloseTo(0.0, within(1e-12));
    }
}
