package com.example.backend.service;

import com.example.backend.entity.Usuario;
import com.example.backend.repository.PublicacionComunidadRepository;
import com.example.backend.repository.RespuestaComunidadRepository;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

/**
 * Señales de comportamiento automatizado de la comunidad (fase 4). Mandan a
 * revisión (PENDIENTE) lo que parece publicado por un bot; no son faltas ni
 * bloquean a nadie.
 *
 * <p>Se calculan con los datos de la base y un instante de referencia: al
 * crear o editar es «ahora»; en la cola de moderación es la fecha del
 * contenido, así que la cola muestra el mismo motivo sin guardar nada.
 */
@Component
public class SenalesComportamientoComunidad {

  public static final int MAX_RESPUESTAS_RAFAGA = 3;
  public static final int VENTANA_RAFAGA_SEGUNDOS = 60;
  public static final int HORAS_CUENTA_NUEVA = 24;
  public static final int DIAS_TEXTO_REPETIDO = 30;
  public static final int MAX_TEXTOS_COMPARADOS = 100;

  public static final String MOTIVO_RAFAGA = "Más de 3 respuestas en 60 segundos";
  public static final String MOTIVO_CUENTA_NUEVA_ENLACE = "Cuenta de menos de 24 horas que publica un enlace";
  public static final String MOTIVO_TEXTO_EN_VARIOS_HILOS = "Mismo texto que otro hilo del mismo autor";

  /** Id de publicación que no existe: «no excluir ningún hilo». */
  private static final long NINGUNA = -1L;

  private final PublicacionComunidadRepository publicacionRepository;
  private final RespuestaComunidadRepository respuestaRepository;

  public SenalesComportamientoComunidad(PublicacionComunidadRepository publicacionRepository,
      RespuestaComunidadRepository respuestaRepository) {
    this.publicacionRepository = publicacionRepository;
    this.respuestaRepository = respuestaRepository;
  }

  /**
   * Señales de una publicación. {@code idPublicacion} es {@code null} al
   * crear. El enlace se busca en el título y el contenido; el texto
   * repetido se compara solo con el contenido.
   */
  public List<String> paraPublicacion(Usuario autor, String titulo, String contenido, Long idPublicacion,
      LocalDateTime referencia) {
    List<String> motivos = new ArrayList<>();
    if (cuentaNuevaConEnlace(autor, titulo + "\n" + contenido, referencia)) {
      motivos.add(MOTIVO_CUENTA_NUEVA_ENLACE);
    }
    if (textoEnOtroHilo(autor, contenido, idPublicacion, referencia)) {
      motivos.add(MOTIVO_TEXTO_EN_VARIOS_HILOS);
    }
    return motivos;
  }

  /**
   * Señales de una respuesta. {@code idRespuesta} es {@code null} al crear.
   * La ráfaga se mide en los 60 segundos anteriores a {@code creacion} y
   * cuenta solo respuestas con un id menor; al editar no se aplica
   * ({@code contarRafaga = false}).
   */
  public List<String> paraRespuesta(Usuario autor, String contenido, Long idPublicacion, Long idRespuesta,
      LocalDateTime creacion, LocalDateTime referencia, boolean contarRafaga) {
    List<String> motivos = new ArrayList<>();
    if (contarRafaga) {
      long previas = respuestaRepository.contarDelAutorEntre(autor.getIdUsuario(),
        creacion.minusSeconds(VENTANA_RAFAGA_SEGUNDOS), creacion,
        idRespuesta == null ? Long.MAX_VALUE : idRespuesta);
      if (previas >= MAX_RESPUESTAS_RAFAGA) {
        motivos.add(MOTIVO_RAFAGA);
      }
    }
    if (cuentaNuevaConEnlace(autor, contenido, referencia)) {
      motivos.add(MOTIVO_CUENTA_NUEVA_ENLACE);
    }
    if (textoEnOtroHilo(autor, contenido, idPublicacion, referencia)) {
      motivos.add(MOTIVO_TEXTO_EN_VARIOS_HILOS);
    }
    return motivos;
  }

  private static boolean cuentaNuevaConEnlace(Usuario autor, String texto, LocalDateTime referencia) {
    LocalDateTime registro = autor.getFechaRegistro();
    return registro != null && registro.isAfter(referencia.minusHours(HORAS_CUENTA_NUEVA))
      && AnalizadorContenido.contieneEnlace(texto);
  }

  private boolean textoEnOtroHilo(Usuario autor, String contenido, Long idPublicacion, LocalDateTime referencia) {
    if (!AnalizadorContenido.comparableComoDuplicado(contenido)) {
      return false;
    }
    long excluida = idPublicacion == null ? NINGUNA : idPublicacion;
    LocalDateTime desde = referencia.minusDays(DIAS_TEXTO_REPETIDO);
    PageRequest pagina = PageRequest.of(0, MAX_TEXTOS_COMPARADOS);
    List<String> otros = new ArrayList<>(
      publicacionRepository.contenidosDelAutorFueraDe(autor.getIdUsuario(), excluida, desde, referencia, pagina));
    otros.addAll(respuestaRepository.contenidosDelAutorFueraDe(autor.getIdUsuario(), excluida, desde, referencia, pagina));
    return AnalizadorContenido.mismoTexto(contenido, otros);
  }
}
