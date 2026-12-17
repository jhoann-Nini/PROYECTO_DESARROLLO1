package com.example.backend.service;

import com.example.backend.entity.AccionModeracionComunidad;
import com.example.backend.entity.Notificacion;
import com.example.backend.entity.PreferenciaNotificacion;
import com.example.backend.entity.PublicacionComunidad;
import com.example.backend.entity.ReporteComunidad;
import com.example.backend.entity.ResenaModeracionAuditoria;
import com.example.backend.entity.RespuestaComunidad;
import com.example.backend.entity.TipoNotificacion;
import com.example.backend.entity.Usuario;
import com.example.backend.repository.ModeracionComunidadAuditoriaRepository;
import com.example.backend.repository.NotificacionRepository;
import com.example.backend.repository.PreferenciaNotificacionRepository;
import com.example.backend.repository.PublicacionComunidadRepository;
import com.example.backend.repository.RespuestaComunidadRepository;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Notificaciones de la comunidad (fase 5, migración 032). Se registran en la
 * misma transacción que la acción que las causa: si la acción se revierte,
 * la notificación también (decisión 1 del plan).
 *
 * <p>Reglas (CA-16): nunca al actor; nunca por contenido que no sea visible
 * para todos; una sola notificación por respuesta y destinatario, la más
 * específica; las claves sin agrupar ({@code RESP:}, {@code REPORTE:}) una
 * sola vez aunque ya estén leídas; los «Me gusta» y la actividad del hilo se
 * agrupan en la fila sin leer; y se respetan las preferencias.
 *
 * <p>En PostgreSQL la inserción es un {@code INSERT … ON CONFLICT} sobre el
 * índice parcial de la 032. H2, usado en las pruebas, no tiene
 * {@code ON CONFLICT}; ahí se comprueba antes de insertar.
 */
@Service
public class NotificacionService {

  private final NotificacionRepository notificacionRepository;
  private final PreferenciaNotificacionRepository preferenciaRepository;
  private final RespuestaComunidadRepository respuestaRepository;
  private final PublicacionComunidadRepository publicacionRepository;
  private final ModeracionComunidadAuditoriaRepository auditoriaRepository;
  private final boolean postgres;

  public NotificacionService(NotificacionRepository notificacionRepository,
      PreferenciaNotificacionRepository preferenciaRepository, RespuestaComunidadRepository respuestaRepository,
      PublicacionComunidadRepository publicacionRepository, ModeracionComunidadAuditoriaRepository auditoriaRepository,
      @Value("${spring.datasource.url:}") String urlBaseDatos) {
    this.notificacionRepository = notificacionRepository;
    this.preferenciaRepository = preferenciaRepository;
    this.respuestaRepository = respuestaRepository;
    this.publicacionRepository = publicacionRepository;
    this.auditoriaRepository = auditoriaRepository;
    this.postgres = urlBaseDatos.startsWith("jdbc:postgresql");
  }

  // ---------- Registro (lo llaman los servicios del foro) ----------

  /**
   * Una respuesta quedó visible (al crearla PUBLICADA o al aprobarla). La
   * contestada es la citada si existe («En respuesta a @usuario», P1) y, si
   * no, la madre.
   */
  @Transactional(propagation = Propagation.MANDATORY)
  public void respuestaVisible(RespuestaComunidad r) {
    PublicacionComunidad hilo = r.getPublicacion();
    if (!r.esVisiblePublicamente() || !hilo.esVisiblePublicamente()) {
      return;
    }
    long actor = r.getAutor().getIdUsuario();
    Map<Long, TipoNotificacion> destinatarios = new LinkedHashMap<>();
    RespuestaComunidad contestada = r.getCitada() != null ? r.getCitada() : r.getPadre();
    if (contestada != null) {
      proponer(destinatarios, contestada.getAutor().getIdUsuario(), actor, TipoNotificacion.RESPUESTA_RESPUESTA);
    }
    proponer(destinatarios, hilo.getAutor().getIdUsuario(), actor, TipoNotificacion.RESPUESTA_PUBLICACION);

    String clave = "RESP:" + r.getIdRespuesta();
    LocalDateTime ahora = PublicacionComunidad.ahora();
    for (Map.Entry<Long, TipoNotificacion> d : destinatarios.entrySet()) {
      registrarUnaVez(d.getKey(), d.getValue(), hilo.getIdPublicacion(), r.getIdRespuesta(), null, actor, clave, ahora);
    }

    // Actividad del hilo: solo la primera vez que la respuesta queda visible (reaprobarla tras una edición no
    // es una respuesta nueva), y solo a quien la activó y no recibió otra por esta respuesta, aunque sea el
    // autor del hilo o de la contestada con esas preferencias desactivadas («la más específica que acepta»).
    if (!primeraVezVisible(r)) {
      return;
    }
    Set<Long> participantes = new HashSet<>(respuestaRepository.autoresVisiblesDelHilo(hilo.getIdPublicacion(), actor));
    participantes.removeAll(destinatarios.keySet());
    if (participantes.isEmpty()) {
      return;
    }
    for (Long participante : preferenciaRepository.conActividadHilo(participantes)) {
      registrarAgrupada(participante, TipoNotificacion.ACTIVIDAD_HILO, hilo.getIdPublicacion(), null, actor,
        "HILO:" + hilo.getIdPublicacion(), ahora);
    }
  }

  /**
   * Un «Me gusta» nuevo (quien llama ya comprobó que se insertó). Solo uno de
   * {@code p} y {@code r} no es nulo. Una respuesta no lleva la publicación:
   * la 032 exige un solo destino en REACCION_AGRUPADA.
   */
  @Transactional(propagation = Propagation.MANDATORY)
  public void meGusta(Usuario actor, PublicacionComunidad p, RespuestaComunidad r) {
    boolean visible = p != null ? p.esVisiblePublicamente()
      : r.esVisiblePublicamente() && r.getPublicacion().esVisiblePublicamente();
    if (!visible) {
      return;
    }
    long autor = (p != null ? p.getAutor() : r.getAutor()).getIdUsuario();
    if (autor == actor.getIdUsuario() || !preferencias(autor).acepta(TipoNotificacion.REACCION_AGRUPADA)) {
      return;
    }
    String clave = p != null ? "MG_PUB:" + p.getIdPublicacion() : "MG_RESP:" + r.getIdRespuesta();
    registrarAgrupada(autor, TipoNotificacion.REACCION_AGRUPADA, p != null ? p.getIdPublicacion() : null,
      r != null ? r.getIdRespuesta() : null, actor.getIdUsuario(), clave, PublicacionComunidad.ahora());
  }

  /**
   * «Me gusta» nuevo sobre una publicación o respuesta, por id: la inserción
   * nativa del «Me gusta» vacía el contexto de persistencia, así que el
   * contenido se vuelve a leer aquí.
   */
  @Transactional(propagation = Propagation.MANDATORY)
  public void meGustaPublicacion(Usuario actor, Long idPublicacion) {
    publicacionRepository.findById(idPublicacion).ifPresent(p -> meGusta(actor, p, null));
  }

  @Transactional(propagation = Propagation.MANDATORY)
  public void meGustaRespuesta(Usuario actor, Long idRespuesta) {
    respuestaRepository.findById(idRespuesta).ifPresent(r -> meGusta(actor, null, r));
  }

  /** Un reporte del foro pasó a ACEPTADO o RECHAZADO. Sin actor: no se revela quién lo resolvió. */
  @Transactional(propagation = Propagation.MANDATORY)
  public void reporteResuelto(ReporteComunidad reporte) {
    long reportante = reporte.getUsuario().getIdUsuario();
    if (!preferencias(reportante).acepta(TipoNotificacion.REPORTE_RESUELTO)) {
      return;
    }
    registrarUnaVez(reportante, TipoNotificacion.REPORTE_RESUELTO, null, null, reporte.getIdReporte(), null,
      "REPORTE:" + reporte.getIdReporte(), PublicacionComunidad.ahora());
  }

  /** Se aprobó o rechazó una reseña. Sin actor: no se revela quién decidió. */
  @Transactional(propagation = Propagation.MANDATORY)
  public void resenaRevisada(ResenaModeracionAuditoria decision) {
    long autor = decision.getResena().getUsuario().getIdUsuario();
    String clave = "RESENA:" + decision.getIdAuditoria();
    if (notificacionRepository.existsByIdDestinatarioAndClaveDeduplicacion(autor, clave)) {
      return;
    }
    LocalDateTime ahora = PublicacionComunidad.ahora();
    if (postgres) {
      notificacionRepository.registrarResenaRevisada(autor, decision.getIdAuditoria(), ahora, clave);
    } else {
      notificacionRepository.saveAndFlush(Notificacion.resenaRevisada(autor, decision.getIdAuditoria(), clave, ahora));
    }
  }

  // ---------- Preferencias ----------

  @Transactional(readOnly = true)
  public PreferenciaNotificacion preferencias(Long idUsuario) {
    return preferenciaRepository.findById(idUsuario).orElseGet(() -> new PreferenciaNotificacion(idUsuario));
  }

  // ---------- Ayudas ----------

  /**
   * La respuesta se acaba de crear publicada (ninguna aprobación) o es su
   * primera aprobación sin ediciones. Si se editó, pudo haber estado visible
   * antes: en la duda no se vuelve a contar la actividad (nunca duplicar).
   */
  private boolean primeraVezVisible(RespuestaComunidad r) {
    long aprobaciones = auditoriaRepository.countByRespuestaIdRespuestaAndAccion(r.getIdRespuesta(),
      AccionModeracionComunidad.APROBAR);
    return aprobaciones == 0 || (aprobaciones == 1 && r.getFechaEdicion() == null);
  }

  /** El destinatario recibe este tipo si no es el actor, si aún no tiene otro y si lo acepta. */
  private void proponer(Map<Long, TipoNotificacion> destinatarios, long destinatario, long actor,
      TipoNotificacion tipo) {
    if (destinatario != actor && !destinatarios.containsKey(destinatario) && preferencias(destinatario).acepta(tipo)) {
      destinatarios.put(destinatario, tipo);
    }
  }

  private void registrarUnaVez(long destinatario, TipoNotificacion tipo, Long pub, Long resp, Long rep, Long actor,
      String clave, LocalDateTime fecha) {
    if (notificacionRepository.existsByIdDestinatarioAndClaveDeduplicacion(destinatario, clave)) {
      return;
    }
    if (postgres) {
      notificacionRepository.registrarSinAgrupar(destinatario, tipo.name(), pub, resp, rep, actor, fecha, clave);
    } else {
      notificacionRepository.saveAndFlush(new Notificacion(destinatario, tipo, pub, resp, rep, actor, clave, fecha));
    }
  }

  private void registrarAgrupada(long destinatario, TipoNotificacion tipo, Long pub, Long resp, long actor,
      String clave, LocalDateTime fecha) {
    if (postgres) {
      notificacionRepository.registrarAgrupada(destinatario, tipo.name(), pub, resp, actor, fecha, clave);
      return;
    }
    notificacionRepository.findByIdDestinatarioAndClaveDeduplicacionAndLeidaFalse(destinatario, clave)
      .ifPresentOrElse(n -> {
        n.agrupar(actor);
        notificacionRepository.saveAndFlush(n);
      }, () -> notificacionRepository.saveAndFlush(
        new Notificacion(destinatario, tipo, pub, resp, null, actor, clave, fecha)));
  }
}
