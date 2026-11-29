package com.example.backend.service;

import com.example.backend.entity.CategoriaTerminoModeracion;
import com.example.backend.entity.EstadoModeracion;
import java.util.Collection;
import java.util.List;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * Política híbrida de moderación de reseñas.
 *
 * El analizador común conserva la detección compartida con el foro. Esta clase
 * aplica una segunda validación contextual exclusiva para reseñas, de modo que
 * una excepción segura no cambie las reglas del foro.
 */
@Service
public class ResenaModerationService {

  public static final String MOTIVO_PALABRA_NO_PERMITIDA = AnalizadorContenido.MOTIVO_PALABRA_NO_PERMITIDA;
  public static final String MOTIVO_INSULTO_DIRIGIDO = AnalizadorContenido.MOTIVO_INSULTO_DIRIGIDO;
  public static final String MOTIVO_AMENAZA = AnalizadorContenido.MOTIVO_AMENAZA;
  public static final String MOTIVO_ENLACE = AnalizadorContenido.MOTIVO_ENLACE;
  public static final String MOTIVO_TEXTO_REPETIDO = AnalizadorContenido.MOTIVO_TEXTO_REPETIDO;
  public static final String MOTIVO_TELEFONO = AnalizadorContenido.MOTIVO_TELEFONO;
  public static final String MOTIVO_TEXTO_DUPLICADO = AnalizadorContenido.MOTIVO_TEXTO_DUPLICADO;

  private static final Pattern CONTEXTO_DATO_PERSONAL = Pattern.compile(
    "\\b(?:mi\\s+(?:numero|celular|telefono|whatsapp)|escribeme\\s+al|llamame\\s+al)\\b"
  );

  private static final Pattern EXPRESION_POSITIVA_CABRON = Pattern.compile(
    "\\b(?:esta|es|quedo|salio|va|funciona)\\s+(?:muy\\s+)?cabron(?:a)?\\s+de\\s+"
      + "(?:bueno|buena|buenisimo|buenisima|genial|excelente|increible)\\b"
  );

  private final AnalizadorContenido analizador;

  public ResenaModerationService() {
    this(new AnalizadorContenido());
  }

  public ResenaModerationService(FuenteTerminosModeracion terminosAgregados) {
    this(new AnalizadorContenido(terminosAgregados));
  }

  @Autowired
  public ResenaModerationService(AnalizadorContenido analizador) {
    this.analizador = analizador;
  }

  /** Resultado bruto del analizador compartido; no aplica excepciones de reseñas. */
  public ResultadoModeracion analizar(String comentario) {
    return analizador.analizar(comentario);
  }

  public ResultadoModeracion analizar(String comentario, Collection<String> otrosComentariosDelAutor) {
    return analizador.analizar(comentario, otrosComentariosDelAutor);
  }

  /**
   * Ejecuta la política híbrida de reseñas:
   * - NINGUNO/BAJO: publicación automática.
   * - MEDIO: segunda validación contextual; solo excepciones explícitas y
   *   comprobables se liberan. El resto se retiene para moderación humana.
   * - ALTO: revisión humana.
   * - CRITICO: contención prioritaria y revisión humana.
   */
  public DecisionModeracionResena evaluarParaResena(
      String comentario, Collection<String> otrosComentariosDelAutor) {
    ResultadoModeracion inicial = analizar(comentario, otrosComentariosDelAutor);

    // Un teléfono siempre se retiene. Solo se eleva a CRITICO cuando el
    // contexto lo identifica explícitamente como dato de contacto personal.
    if (inicial.motivos().contains(MOTIVO_TELEFONO)) {
      boolean datoPersonal = comentario != null
        && CONTEXTO_DATO_PERSONAL.matcher(AnalizadorContenido.normalizar(comentario)).find();
      return new DecisionModeracionResena(
        datoPersonal ? RiesgoModeracion.CRITICO : RiesgoModeracion.ALTO,
        EstadoModeracion.PENDIENTE,
        datoPersonal ? "CONTENCION_CRITICA" : "REVISION_HUMANA",
        inicial.motivos(),
        false
      );
    }

    if (inicial.riesgo() == RiesgoModeracion.MEDIO && segundaValidacionPositiva(comentario, inicial)) {
      return new DecisionModeracionResena(
        RiesgoModeracion.BAJO,
        EstadoModeracion.PUBLICADA,
        "SEGUNDA_VALIDACION_AUTOMATICA",
        List.of(),
        true
      );
    }

    EstadoModeracion estado = inicial.riesgo().requiereRevision()
      ? EstadoModeracion.PENDIENTE
      : EstadoModeracion.PUBLICADA;
    String etapa = estado == EstadoModeracion.PENDIENTE
      ? "REVISION_HUMANA"
      : "VALIDACION_AUTOMATICA_INICIAL";

    return new DecisionModeracionResena(
      inicial.riesgo(),
      estado,
      etapa,
      inicial.motivos(),
      false
    );
  }

  public DecisionModeracionResena evaluarParaResena(String comentario) {
    return evaluarParaResena(comentario, List.of());
  }

  /**
   * Segunda validación acotada: «está cabrón de bueno» es una expresión
   * coloquial positiva sobre el producto, no un insulto dirigido. Solo se
   * libera cuando es la única señal detectada. No se aplica a términos
   * administrados, amenazas, enlaces, teléfonos, spam ni duplicados.
   */
  private boolean segundaValidacionPositiva(String comentario, ResultadoModeracion inicial) {
    if (comentario == null || comentario.isBlank()) {
      return false;
    }
    if (!inicial.motivos().equals(List.of(MOTIVO_PALABRA_NO_PERMITIDA))) {
      return false;
    }
    if (!analizador.obtenerPalabrasDetectadas(comentario).contains("cabron")) {
      return false;
    }
    return EXPRESION_POSITIVA_CABRON.matcher(AnalizadorContenido.normalizar(comentario)).find();
  }

  public EstadoModeracion determinarEstado(String comentario) {
    return determinarEstado(comentario, List.of());
  }

  public EstadoModeracion determinarEstado(String comentario, Collection<String> otrosComentariosDelAutor) {
    return evaluarParaResena(comentario, otrosComentariosDelAutor).estado();
  }

  /**
   * Cada edición o reenvío vuelve a pasar por la política completa. Las reseñas
   * que ya estaban PENDIENTE o RECHAZADA siguen PENDIENTE hasta una decisión
   * humana: la migración 020 exige auditoría humana para salir de ese estado.
   */
  public EstadoModeracion estadoTrasEdicion(EstadoModeracion actual, String comentario) {
    return estadoTrasEdicion(actual, comentario, List.of());
  }

  public EstadoModeracion estadoTrasEdicion(
      EstadoModeracion actual, String comentario, Collection<String> otrosComentariosDelAutor) {
    EstadoModeracion nuevoEstado = determinarEstado(comentario, otrosComentariosDelAutor);
    if (actual == EstadoModeracion.PENDIENTE || actual == EstadoModeracion.RECHAZADA) {
      return EstadoModeracion.PENDIENTE;
    }
    return nuevoEstado;
  }

  /** Motivos efectivos de retención después de aplicar la segunda validación. */
  public List<String> detectarMotivos(String comentario) {
    return evaluarParaResena(comentario).motivos();
  }

  List<String> obtenerPalabrasDetectadas(String texto) {
    return analizador.obtenerPalabrasDetectadas(texto);
  }

  static String normalizar(String texto) {
    return AnalizadorContenido.normalizar(texto);
  }

  public static RiesgoModeracion riesgoDe(CategoriaTerminoModeracion categoria) {
    return AnalizadorContenido.riesgoDe(categoria);
  }

  public static String normalizarTermino(String termino) {
    return AnalizadorContenido.normalizarTermino(termino);
  }

  public static TerminoCompilado compilarTermino(
      String termino, String normalizado, CategoriaTerminoModeracion categoria) {
    return AnalizadorContenido.compilarTermino(termino, normalizado, categoria);
  }

  public static boolean estaEnListaBase(String normalizado) {
    return AnalizadorContenido.estaEnListaBase(normalizado);
  }
}
