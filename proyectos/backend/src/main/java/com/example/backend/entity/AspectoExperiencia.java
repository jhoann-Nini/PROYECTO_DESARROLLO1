package com.example.backend.entity;

/** Aspecto que valora una etiqueta de experiencia (migración 039, CHECK chk_etiqueta_experiencia_aspecto). */
public enum AspectoExperiencia {
    BATERIA("Batería"),
    CAMARA("Cámara"),
    RENDIMIENTO("Rendimiento"),
    PANTALLA("Pantalla"),
    TEMPERATURA("Temperatura"),
    CARGA("Carga"),
    SONIDO("Sonido"),
    CANCELACION_RUIDO("Cancelación de ruido"),
    COMODIDAD("Comodidad"),
    CONEXION("Conexión"),
    MICROFONO("Micrófono"),
    TECLADO("Teclado"),
    REFRIGERACION("Refrigeración"),
    RUIDO("Ruido"),
    CONSTRUCCION("Construcción");

    private final String etiqueta;

    AspectoExperiencia(String etiqueta) {
        this.etiqueta = etiqueta;
    }

    public String etiqueta() {
        return etiqueta;
    }

    /** Parte de la clave estable: CANCELACION_RUIDO → cancelacion-ruido. */
    public String slug() {
        return name().toLowerCase().replace('_', '-');
    }
}
