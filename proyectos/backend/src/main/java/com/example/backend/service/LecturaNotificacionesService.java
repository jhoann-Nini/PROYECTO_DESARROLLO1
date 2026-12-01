package com.example.backend.service;

import com.example.backend.dto.notificaciones.MarcadasResponse;
import com.example.backend.dto.notificaciones.NotificacionResponse;
import com.example.backend.dto.notificaciones.PaginaNotificaciones;
import com.example.backend.dto.notificaciones.PreferenciasNotificacionDto;
import com.example.backend.dto.notificaciones.ResumenNotificacionesResponse;
import com.example.backend.entity.Notificacion;
import com.example.backend.entity.PreferenciaNotificacion;
import com.example.backend.entity.PublicacionComunidad;
import com.example.backend.entity.ReporteComunidad;
import com.example.backend.entity.RespuestaComunidad;
import com.example.backend.entity.TipoNotificacion;
import com.example.backend.entity.Usuario;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.repository.NotificacionRepository;
import com.example.backend.repository.PreferenciaNotificacionRepository;
import com.example.backend.repository.PublicacionComunidadRepository;
import com.example.backend.repository.ReporteComunidadRepository;
import com.example.backend.repository.UsuarioRepository;
import com.example.backend.repository.RespuestaComunidadRepository;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lectura de las notificaciones de la comunidad (fase 5) y sus preferencias.
 * Los textos se arman con lo que el destinatario puede ver ahora: si el
 * contenido se ocultó o eliminó, la notificación queda «no disponible» y no
 * revela título, autor ni identificadores. Los «Me gusta» no dicen quién los
 * dio y el reporte resuelto no dice qué moderador lo resolvió. Una cuenta
 * suspendida también puede leer.
 */
@Service
public class LecturaNotificacionesService {

  private static final String ORDEN = "notificaciones";

  private final NotificacionRepository notificacionRepository;
  private final PreferenciaNotificacionRepository preferenciaRepository;
  private final PublicacionComunidadRepository publicacionRepository;
  private final RespuestaComunidadRepository respuestaRepository;
  private final ReporteComunidadRepository reporteRepository;
  private final PublicacionComunidadService publicacionService;
  private final RespuestaComunidadService respuestaService;
  private final NotificacionService notificacionService;
  private final UsuarioService usuarioService;
  private final UsuarioRepository usuarioRepository;

  public LecturaNotificacionesService(NotificacionRepository notificacionRepository,
      PreferenciaNotificacionRepository preferenciaRepository, PublicacionComunidadRepository publicacionRepository,
      RespuestaComunidadRepository respuestaRepository, ReporteComunidadRepository reporteRepository,
      PublicacionComunidadService publicacionService, RespuestaComunidadService respuestaService,
      NotificacionService notificacionService, UsuarioService usuarioService, UsuarioRepository usuarioRepository) {
    this.notificacionRepository = notificacionRepository;
    this.preferenciaRepository = preferenciaRepository;
    this.publicacionRepository = publicacionRepository;
    this.respuestaRepository = respuestaRepository;
    this.reporteRepository = reporteRepository;
    this.publicacionService = publicacionService;
    this.respuestaService = respuestaService;
    this.notificacionService = notificacionService;
    this.usuarioService = usuarioService;
    this.usuarioRepository = usuarioRepository;
  }

  @Transactional(readOnly = true)
  public PaginaNotificaciones listar(Jwt jwt, String cursor, Integer limite) {
    Usuario usuario = usuarioService.obtenerUsuarioDesdeJwt(jwt);
    int tamano = PublicacionComunidadService.limite(limite);
    CursorComunidad.Posicion desde = cursor == null || cursor.isBlank()
      ? CursorComunidad.INICIO_DESCENDENTE : CursorComunidad.decodificar(cursor, ORDEN);
    List<Notificacion> pagina = notificacionRepository.pagina(usuario.getIdUsuario(), desde.instante(), desde.id(),
      PageRequest.of(0, tamano + 1));
    String siguiente = null;
    if (pagina.size() > tamano) {
      pagina = pagina.subList(0, tamano);
      Notificacion ultima = pagina.get(tamano - 1);
      siguiente = CursorComunidad.codificar(ORDEN, ultima.getFecha(), ultima.getIdNotificacion());
    }
    return new PaginaNotificaciones(pagina.stream().map(n -> vista(n, usuario)).toList(), siguiente);
  }

  @Transactional(readOnly = true)
  public ResumenNotificacionesResponse resumen(Jwt jwt) {
    Usuario usuario = usuarioService.obtenerUsuarioDesdeJwt(jwt);
    return new ResumenNotificacionesResponse(notificacionRepository.countByIdDestinatarioAndLeidaFalse(usuario.getIdUsuario()));
  }

  /** Idempotente: marcar otra vez una leída no cambia nada. La de otra persona, 404. */
  @Transactional
  public void marcarLeida(Jwt jwt, Long id) {
    Usuario usuario = usuarioService.obtenerUsuarioDesdeJwt(jwt);
    if (!notificacionRepository.existsByIdNotificacionAndIdDestinatario(id, usuario.getIdUsuario())) {
      throw new ResourceNotFoundException("Notificación no encontrada con id " + id);
    }
    notificacionRepository.marcarLeida(id, usuario.getIdUsuario(), PublicacionComunidad.ahora());
  }

  @Transactional
  public MarcadasResponse marcarTodas(Jwt jwt) {
    Usuario usuario = usuarioService.obtenerUsuarioDesdeJwt(jwt);
    return new MarcadasResponse(notificacionRepository.marcarTodasLeidas(usuario.getIdUsuario(),
      PublicacionComunidad.ahora()));
  }

  @Transactional(readOnly = true)
  public PreferenciasNotificacionDto preferencias(Jwt jwt) {
    Usuario usuario = usuarioService.obtenerUsuarioDesdeJwt(jwt);
    return dto(notificacionService.preferencias(usuario.getIdUsuario()));
  }

  @Transactional
  public PreferenciasNotificacionDto guardarPreferencias(Jwt jwt, PreferenciasNotificacionDto cambios) {
    Usuario usuario = usuarioService.obtenerUsuarioDesdeJwt(jwt);
    if (cambios == null || cambios.respuestaPublicacion() == null || cambios.respuestaRespuesta() == null
        || cambios.reacciones() == null || cambios.actividadHilo() == null || cambios.reporteResuelto() == null) {
      throw ModeracionComunidad.invalido("Indica las cinco preferencias de notificación.");
    }
    // La fila del usuario pone en fila los guardados simultáneos: el primero crea la preferencia y el
    // segundo la ve y la actualiza (sin el bloqueo, los dos la insertan y el segundo choca con la PK).
    usuarioRepository.findByIdForUpdate(usuario.getIdUsuario());
    PreferenciaNotificacion p = preferenciaRepository.findById(usuario.getIdUsuario())
      .orElseGet(() -> new PreferenciaNotificacion(usuario.getIdUsuario()));
    p.actualizar(cambios.respuestaPublicacion(), cambios.respuestaRespuesta(), cambios.reacciones(),
      cambios.actividadHilo(), cambios.reporteResuelto());
    return dto(preferenciaRepository.save(p));
  }

  // ---------- Vista ----------

  private NotificacionResponse vista(Notificacion n, Usuario usuario) {
    PublicacionComunidad hilo = null;
    RespuestaComunidad respuesta = null;
    String resultado = null;
    if (n.getTipo() == TipoNotificacion.REPORTE_RESUELTO) {
      ReporteComunidad reporte = reporteRepository.findById(n.getIdReporte()).orElse(null);
      if (reporte != null) {
        resultado = reporte.getEstado().name();
        respuesta = reporte.getRespuesta();
        hilo = reporte.getPublicacion() != null ? reporte.getPublicacion()
          : respuesta != null ? respuesta.getPublicacion() : null;
      }
    } else {
      respuesta = n.getIdRespuesta() == null ? null : respuestaRepository.findById(n.getIdRespuesta()).orElse(null);
      hilo = n.getIdPublicacion() != null ? publicacionRepository.findById(n.getIdPublicacion()).orElse(null)
        : respuesta != null ? respuesta.getPublicacion() : null;
    }
    boolean disponible = hilo != null && publicacionService.puedeVer(hilo, usuario)
      && (respuesta == null || respuestaService.puedeLeer(respuesta, usuario));
    if (!disponible) {
      return new NotificacionResponse(n.getIdNotificacion(), n.getTipo().name(), n.isLeida(), n.getFecha(),
        n.getCantidad(), null, null, null, null, resultado, false);
    }
    boolean conActor = n.getTipo() == TipoNotificacion.RESPUESTA_PUBLICACION
      || n.getTipo() == TipoNotificacion.RESPUESTA_RESPUESTA;
    return new NotificacionResponse(n.getIdNotificacion(), n.getTipo().name(), n.isLeida(), n.getFecha(),
      n.getCantidad(), hilo.getIdPublicacion(), respuesta != null ? respuesta.getIdRespuesta() : null,
      hilo.getTitulo(), conActor && respuesta != null ? respuesta.getAutor().getNombre() : null, resultado, true);
  }

  private static PreferenciasNotificacionDto dto(PreferenciaNotificacion p) {
    return new PreferenciasNotificacionDto(p.isRespuestaPublicacion(), p.isRespuestaRespuesta(), p.isReacciones(),
      p.isActividadHilo(), p.isReporteResuelto());
  }
}
