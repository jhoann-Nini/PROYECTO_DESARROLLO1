package com.example.backend.service;

import com.example.backend.dto.comunidad.AuditoriaModeracionComunidadResponse;
import com.example.backend.dto.comunidad.ContenidoModeradoResponse;
import com.example.backend.dto.comunidad.ElementoRevisionComunidadResponse;
import com.example.backend.dto.comunidad.ReporteModeracionComunidadResponse;
import com.example.backend.dto.comunidad.ReporteResueltoComunidadResponse;
import com.example.backend.dto.comunidad.ResolverReporteComunidadRequest;
import com.example.backend.entity.AccionModeracionComunidad;
import com.example.backend.entity.EstadoModeracion;
import com.example.backend.entity.EstadoReporte;
import com.example.backend.entity.ModeracionComunidadAuditoria;
import com.example.backend.entity.PublicacionComunidad;
import com.example.backend.entity.ReporteComunidad;
import com.example.backend.entity.ReporteComunidadHistorial;
import com.example.backend.entity.RespuestaComunidad;
import com.example.backend.entity.Usuario;
import com.example.backend.exception.ConflictException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.repository.ModeracionComunidadAuditoriaRepository;
import com.example.backend.repository.PublicacionComunidadRepository;
import com.example.backend.repository.ReporteComunidadHistorialRepository;
import com.example.backend.repository.ReporteComunidadRepository;
import com.example.backend.repository.RespuestaComunidadRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Moderación de la comunidad (fase 2): cola de lo retenido por el filtro,
 * decisiones con motivo y auditoría (RN-11), y resolución de reportes con su
 * historial. Nadie decide sobre lo propio ni sobre un reporte que creó
 * (RN-16). Las mismas reglas las hacen cumplir los triggers de la 030; aquí
 * se comprueban antes para responder 403 o 409 en lugar de un error de base
 * de datos. La auditoría se guarda antes de cambiar el contenido, porque su
 * trigger valida el estado previo.
 */
@Service
public class ModeracionComunidadService {

  static final int MOTIVO_MAX = 500;
  static final int JUSTIFICACION_MAX = 2000;
  private static final List<EstadoReporte> ABIERTOS = List.of(EstadoReporte.PENDIENTE, EstadoReporte.EN_REVISION);

  private final PublicacionComunidadRepository publicacionRepository;
  private final RespuestaComunidadRepository respuestaRepository;
  private final ModeracionComunidadAuditoriaRepository auditoriaRepository;
  private final ReporteComunidadRepository reporteRepository;
  private final ReporteComunidadHistorialRepository historialRepository;
  private final UsuarioService usuarioService;
  private final PermisosComunidad permisos;
  private final AnalizadorContenido analizador;
  private final SenalesComportamientoComunidad senales;
  private final NotificacionService notificaciones;

  @PersistenceContext
  private EntityManager entityManager;

  public ModeracionComunidadService(PublicacionComunidadRepository publicacionRepository,
      RespuestaComunidadRepository respuestaRepository, ModeracionComunidadAuditoriaRepository auditoriaRepository,
      ReporteComunidadRepository reporteRepository, ReporteComunidadHistorialRepository historialRepository,
      UsuarioService usuarioService, PermisosComunidad permisos, AnalizadorContenido analizador,
      SenalesComportamientoComunidad senales, NotificacionService notificaciones) {
    this.publicacionRepository = publicacionRepository;
    this.respuestaRepository = respuestaRepository;
    this.auditoriaRepository = auditoriaRepository;
    this.reporteRepository = reporteRepository;
    this.historialRepository = historialRepository;
    this.usuarioService = usuarioService;
    this.permisos = permisos;
    this.analizador = analizador;
    this.senales = senales;
    this.notificaciones = notificaciones;
  }

  // ---------- Cola de revisión ----------

  /** Retenido sin que el recálculo encuentre hoy un motivo (texto original editado, revisión previa del autor). */
  public static final String MOTIVO_SIN_SENAL_ACTUAL =
    "Retenido para revisión; hoy no se detecta un motivo (el autor está en revisión previa o se editó el texto original)";

  @Transactional(readOnly = true)
  public List<ElementoRevisionComunidadResponse> colaEnRevision(Jwt jwt) {
    moderador(jwt);
    List<ElementoRevisionComunidadResponse> cola = new ArrayList<>();
    for (PublicacionComunidad p : publicacionRepository.pendientesDeRevision()) {
      ResultadoModeracion analisis = conSenales(analizador.analizar(p.getTitulo() + "\n" + p.getContenido()),
        senales.paraPublicacion(p.getAutor(), p.getTitulo(), p.getContenido(), p.getIdPublicacion(),
          referencia(p.getFechaCreacion(), p.getFechaEdicion())));
      cola.add(new ElementoRevisionComunidadResponse("PUBLICACION", p.getIdPublicacion(), p.getIdPublicacion(),
        p.getTitulo(), p.getContenido(), p.getAutor().getNombre(), p.getFechaCreacion(),
        analisis.riesgo().name(), analisis.motivos()));
    }
    for (RespuestaComunidad r : respuestaRepository.pendientesDeRevision()) {
      ResultadoModeracion analisis = conSenales(analizador.analizar(r.getContenido()),
        senales.paraRespuesta(r.getAutor(), r.getContenido(), r.getPublicacion().getIdPublicacion(),
          r.getIdRespuesta(), r.getFechaCreacion(), referencia(r.getFechaCreacion(), r.getFechaEdicion()), true));
      cola.add(new ElementoRevisionComunidadResponse("RESPUESTA", r.getIdRespuesta(),
        r.getPublicacion().getIdPublicacion(), r.getPublicacion().getTitulo(), r.getContenido(),
        r.getAutor().getNombre(), r.getFechaCreacion(), analisis.riesgo().name(), analisis.motivos()));
    }
    // Lo más grave primero (ALTO, MEDIO…); a igual riesgo, lo más antiguo.
    cola.sort(Comparator.comparing((ElementoRevisionComunidadResponse e) -> RiesgoModeracion.valueOf(e.riesgo()))
      .reversed().thenComparing(ElementoRevisionComunidadResponse::fechaCreacion));
    return cola;
  }

  /** Las señales de comportamiento (fase 4) se suman a los motivos y elevan el riesgo a MEDIO como mínimo. */
  private static ResultadoModeracion conSenales(ResultadoModeracion analisis, List<String> senalesDetectadas) {
    if (senalesDetectadas.isEmpty()) {
      // Sigue retenido: la cola no debe mostrarlo sin explicación.
      return analisis.motivos().isEmpty()
        ? new ResultadoModeracion(analisis.riesgo(), List.of(MOTIVO_SIN_SENAL_ACTUAL)) : analisis;
    }
    LinkedHashSet<String> motivos = new LinkedHashSet<>(analisis.motivos());
    motivos.addAll(senalesDetectadas);
    RiesgoModeracion riesgo = analisis.riesgo().compareTo(RiesgoModeracion.MEDIO) >= 0
      ? analisis.riesgo() : RiesgoModeracion.MEDIO;
    return new ResultadoModeracion(riesgo, List.copyOf(motivos));
  }

  /** Instante en que se evaluó el texto: la última edición o, si no hubo, la creación. */
  private static LocalDateTime referencia(LocalDateTime creacion, LocalDateTime edicion) {
    return edicion != null ? edicion : creacion;
  }

  // ---------- Decisiones sobre el contenido ----------

  @Transactional
  public ContenidoModeradoResponse decidirPublicacion(Jwt jwt, Long id, AccionModeracionComunidad accion, String motivo) {
    Usuario moderador = moderador(jwt);
    PublicacionComunidad p = publicacionRepository.findById(id)
      .orElseThrow(() -> new ResourceNotFoundException("Publicación no encontrada con id " + id));
    aplicar(moderador, p, null, accion, texto(motivo, MOTIVO_MAX, "El motivo"));
    return estado(p);
  }

  @Transactional
  public ContenidoModeradoResponse decidirRespuesta(Jwt jwt, Long id, AccionModeracionComunidad accion, String motivo) {
    Usuario moderador = moderador(jwt);
    RespuestaComunidad r = respuestaRepository.findById(id)
      .orElseThrow(() -> new ResourceNotFoundException("Respuesta no encontrada con id " + id));
    aplicar(moderador, null, r, accion, texto(motivo, MOTIVO_MAX, "El motivo"));
    return estado(r);
  }

  @Transactional(readOnly = true)
  public List<AuditoriaModeracionComunidadResponse> historialPublicacion(Jwt jwt, Long id) {
    moderador(jwt);
    return auditoriaRepository.findByPublicacionIdPublicacionOrderByFechaEventoDesc(id).stream().map(this::auditoria).toList();
  }

  @Transactional(readOnly = true)
  public List<AuditoriaModeracionComunidadResponse> historialRespuesta(Jwt jwt, Long id) {
    moderador(jwt);
    return auditoriaRepository.findByRespuestaIdRespuestaOrderByFechaEventoDesc(id).stream().map(this::auditoria).toList();
  }

  /**
   * Revierte una decisión al aceptar su apelación (fase 3, 031): APROBAR para
   * un rechazo y RESTAURAR para un ocultamiento. Debe llamarse en la misma
   * transacción en que se aceptó la apelación y después de guardarla: el
   * trigger de la 031 solo admite APROBAR sobre RECHAZADA en ese caso. Firma
   * quien resuelve la apelación.
   */
  @Transactional
  public void revertirPorApelacion(Usuario moderador, PublicacionComunidad p, RespuestaComunidad r,
      AccionModeracionComunidad accion) {
    if (accion != AccionModeracionComunidad.APROBAR && accion != AccionModeracionComunidad.RESTAURAR) {
      throw new IllegalArgumentException("Una apelación solo se revierte con APROBAR o RESTAURAR: " + accion);
    }
    aplicar(moderador, p, r, accion, ApelacionComunidadService.MOTIVO_REVERSION, true);
  }

  private void aplicar(Usuario moderador, PublicacionComunidad p, RespuestaComunidad r,
      AccionModeracionComunidad accion, String motivo) {
    aplicar(moderador, p, r, accion, motivo, false);
  }

  /**
   * Aplica una decisión sobre una publicación o una respuesta (solo una no
   * nula). Comprueba lo mismo que el trigger de la 030 y guarda la auditoría
   * antes del cambio. {@code porApelacion} admite APROBAR sobre RECHAZADA
   * (031); el trigger exige además la apelación aceptada en esta transacción.
   */
  private void aplicar(Usuario moderador, PublicacionComunidad p, RespuestaComunidad r,
      AccionModeracionComunidad accion, String motivo, boolean porApelacion) {
    // Releer con bloqueo: si otra decisión llegó antes, se valida contra su resultado (409, no 500).
    entityManager.refresh(p != null ? p : r, LockModeType.PESSIMISTIC_WRITE);
    Usuario autor = p != null ? p.getAutor() : r.getAutor();
    if (autor.getIdUsuario().equals(moderador.getIdUsuario())) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No puedes moderar tu propio contenido.");
    }
    EstadoModeracion estado = p != null ? p.getEstadoModeracion() : r.getEstadoModeracion();
    boolean oculta = p != null ? p.isOcultaPorModeracion() : r.isOcultaPorModeracion();
    boolean eliminada = p != null ? p.isEliminada() : r.isEliminada();
    boolean valida = switch (accion) {
      case APROBAR -> !eliminada && (estado == EstadoModeracion.PENDIENTE
        || (porApelacion && estado == EstadoModeracion.RECHAZADA));
      case RECHAZAR -> estado == EstadoModeracion.PENDIENTE && !eliminada;
      case OCULTAR -> !oculta && !eliminada;
      case RESTAURAR -> oculta && !eliminada;
      case ELIMINAR_MODERADOR -> !eliminada;
      // Fase 4: solo las publicaciones se cierran (las mismas reglas que el trigger de la 030).
      case CERRAR -> p != null && !p.isCerrada() && !eliminada;
      case REABRIR -> p != null && p.isCerrada() && !eliminada;
    };
    if (!valida) {
      throw new ConflictException("La acción no corresponde al estado actual del contenido.");
    }

    String revisado = p != null ? p.getTitulo() + "\n\n" + p.getContenido() : r.getContenido();
    try {
      auditoriaRepository.saveAndFlush(new ModeracionComunidadAuditoria(p, r, moderador, accion, motivo, revisado));
    } catch (DataAccessException ex) {
      if (!esRechazoDeTrigger(ex)) throw ex;
      throw new ConflictException("Otra decisión cambió el contenido mientras tanto. Recarga la cola.");
    }

    switch (accion) {
      case APROBAR -> cambiarEstado(p, r, EstadoModeracion.PUBLICADA);
      case RECHAZAR -> cambiarEstado(p, r, EstadoModeracion.RECHAZADA);
      case OCULTAR, RESTAURAR -> {
        boolean ocultar = accion == AccionModeracionComunidad.OCULTAR;
        if (p != null) p.setOcultaPorModeracion(ocultar); else r.setOcultaPorModeracion(ocultar);
      }
      case ELIMINAR_MODERADOR -> {
        if (p != null) {
          p.setEliminada(true);
          p.setFechaEliminacion(PublicacionComunidad.ahora());
          p.setEliminadaPor(moderador);
        } else {
          r.setEliminada(true);
          r.setFechaEliminacion(PublicacionComunidad.ahora());
          r.setEliminadaPor(moderador);
        }
      }
      case CERRAR, REABRIR -> p.setCerrada(accion == AccionModeracionComunidad.CERRAR);
    }
    if (p != null) publicacionRepository.flush(); else respuestaRepository.flush();
    // Una respuesta aprobada (también al aceptar una apelación) notifica ahora, como si se acabara de publicar.
    if (accion == AccionModeracionComunidad.APROBAR && r != null) {
      notificaciones.respuestaVisible(r);
    }
  }

  private static void cambiarEstado(PublicacionComunidad p, RespuestaComunidad r, EstadoModeracion nuevo) {
    if (p != null) p.setEstadoModeracion(nuevo); else r.setEstadoModeracion(nuevo);
  }

  // ---------- Reportes ----------

  @Transactional(readOnly = true)
  public List<ReporteModeracionComunidadResponse> reportes(Jwt jwt, String estado) {
    moderador(jwt);
    List<EstadoReporte> estados;
    if (estado == null || estado.isBlank()) {
      estados = ABIERTOS;
    } else {
      try {
        estados = List.of(EstadoReporte.valueOf(estado.trim()));
      } catch (IllegalArgumentException e) {
        throw ModeracionComunidad.invalido("Estado de reporte desconocido.");
      }
    }
    List<ReporteComunidad> reportes = reporteRepository.paraPanel(estados, !ABIERTOS.containsAll(estados));
    // Los conteos de reportes activos, en dos consultas para toda la lista (no una por reporte).
    Map<Long, Long> activosPorPublicacion = conteos(reporteRepository.contarActivosDePublicaciones(
      reportes.stream().filter(r -> r.getPublicacion() != null).map(r -> r.getPublicacion().getIdPublicacion()).toList()));
    Map<Long, Long> activosPorRespuesta = conteos(reporteRepository.contarActivosDeRespuestas(
      reportes.stream().filter(r -> r.getRespuesta() != null).map(r -> r.getRespuesta().getIdRespuesta()).toList()));
    return reportes.stream().map(r -> reporte(r, r.getPublicacion() != null
      ? activosPorPublicacion.getOrDefault(r.getPublicacion().getIdPublicacion(), 0L)
      : activosPorRespuesta.getOrDefault(r.getRespuesta().getIdRespuesta(), 0L))).toList();
  }

  private static Map<Long, Long> conteos(List<Object[]> filas) {
    Map<Long, Long> conteos = new HashMap<>();
    for (Object[] fila : filas) {
      conteos.put(((Number) fila[0]).longValue(), ((Number) fila[1]).longValue());
    }
    return conteos;
  }

  @Transactional
  public ReporteResueltoComunidadResponse ponerEnRevision(Jwt jwt, Long idReporte, ResolverReporteComunidadRequest request) {
    Usuario moderador = moderador(jwt);
    ReporteComunidad reporte = reporteResoluble(idReporte, moderador);
    String justificacion = texto(request.justificacion(), JUSTIFICACION_MAX, "La justificación");
    if (reporte.getEstado() != EstadoReporte.PENDIENTE) {
      throw new ConflictException("El reporte no está pendiente.");
    }
    mover(reporte, moderador, EstadoReporte.EN_REVISION, justificacion);
    return new ReporteResueltoComunidadResponse(reporte.getIdReporte(), reporte.getEstado().name());
  }

  @Transactional
  public ReporteResueltoComunidadResponse rechazar(Jwt jwt, Long idReporte, ResolverReporteComunidadRequest request) {
    return resolver(jwt, idReporte, request, EstadoReporte.RECHAZADO);
  }

  @Transactional
  public ReporteResueltoComunidadResponse aceptar(Jwt jwt, Long idReporte, ResolverReporteComunidadRequest request) {
    return resolver(jwt, idReporte, request, EstadoReporte.ACEPTADO);
  }

  private ReporteResueltoComunidadResponse resolver(Jwt jwt, Long idReporte, ResolverReporteComunidadRequest request,
      EstadoReporte destino) {
    Usuario moderador = moderador(jwt);
    ReporteComunidad reporte = reporteResoluble(idReporte, moderador);
    String justificacion = texto(request.justificacion(), JUSTIFICACION_MAX, "La justificación");
    AccionModeracionComunidad accion = accionAlAceptar(destino, request.accion());
    if (reporte.getEstado() != EstadoReporte.PENDIENTE && reporte.getEstado() != EstadoReporte.EN_REVISION) {
      throw new ConflictException("El reporte ya está resuelto.");
    }
    if (reporte.getEstado() == EstadoReporte.PENDIENTE) {
      mover(reporte, moderador, EstadoReporte.EN_REVISION, justificacion);
    }
    mover(reporte, moderador, destino, justificacion);
    notificaciones.reporteResuelto(reporte);
    if (accion != null) {
      // Sin motivo propio se usa la justificación, recortada al máximo de la auditoría (500).
      String motivo = request.motivo() == null || request.motivo().isBlank()
        ? recortar(justificacion, MOTIVO_MAX) : request.motivo();
      aplicar(moderador, reporte.getPublicacion(), reporte.getRespuesta(), accion,
        texto(motivo, MOTIVO_MAX, "El motivo"));
    }
    return new ReporteResueltoComunidadResponse(reporte.getIdReporte(), reporte.getEstado().name());
  }

  private static AccionModeracionComunidad accionAlAceptar(EstadoReporte destino, String accion) {
    if (destino != EstadoReporte.ACEPTADO || accion == null || accion.isBlank() || "NINGUNA".equals(accion)) {
      return null;
    }
    return switch (accion) {
      case "OCULTAR" -> AccionModeracionComunidad.OCULTAR;
      case "ELIMINAR" -> AccionModeracionComunidad.ELIMINAR_MODERADOR;
      default -> throw ModeracionComunidad.invalido("La acción debe ser NINGUNA, OCULTAR o ELIMINAR.");
    };
  }

  /** Cada paso guarda su historial y se escribe antes del siguiente: el trigger valida el estado anterior. */
  private void mover(ReporteComunidad reporte, Usuario moderador, EstadoReporte nuevo, String justificacion) {
    try {
      historialRepository.saveAndFlush(new ReporteComunidadHistorial(reporte, moderador, nuevo, justificacion));
    } catch (DataAccessException ex) {
      if (!esRechazoDeTrigger(ex)) throw ex;
      throw new ConflictException("Otra persona resolvió el reporte mientras tanto. Recarga la cola.");
    }
    reporte.setEstado(nuevo);
    reporteRepository.saveAndFlush(reporte);
  }

  private ReporteComunidad reporteResoluble(Long idReporte, Usuario moderador) {
    ReporteComunidad reporte = reporteRepository.findById(idReporte)
      .orElseThrow(() -> new ResourceNotFoundException("Reporte no encontrado con id " + idReporte));
    // Releer con bloqueo: dos moderadores a la vez sobre el mismo reporte se ponen en fila.
    entityManager.refresh(reporte, LockModeType.PESSIMISTIC_WRITE);
    if (reporte.getUsuario().getIdUsuario().equals(moderador.getIdUsuario())
        || reporte.autorDelContenido().getIdUsuario().equals(moderador.getIdUsuario())) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN,
        "No puedes resolver un reporte que creaste ni uno sobre tu propio contenido.");
    }
    return reporte;
  }

  private ReporteModeracionComunidadResponse reporte(ReporteComunidad r, long activos) {
    PublicacionComunidad p = r.getPublicacion();
    RespuestaComunidad rc = r.getRespuesta();
    boolean esPublicacion = p != null;
    PublicacionComunidad publicacionDeContexto = esPublicacion ? p : rc.getPublicacion();
    return new ReporteModeracionComunidadResponse(r.getIdReporte(),
      esPublicacion ? "PUBLICACION" : "RESPUESTA",
      esPublicacion ? p.getIdPublicacion() : rc.getIdRespuesta(),
      publicacionDeContexto.getIdPublicacion(), publicacionDeContexto.getTitulo(),
      esPublicacion ? p.getContenido() : rc.getContenido(),
      r.autorDelContenido().getNombre(), r.getUsuario().getNombre(), r.getMotivo(), r.getDescripcion(),
      r.getEstado().name(), r.getFechaCreacion(), activos,
      esPublicacion ? p.isOcultaPorReportes() : rc.isOcultaPorReportes(),
      esPublicacion ? p.isOcultaPorModeracion() : rc.isOcultaPorModeracion(),
      esPublicacion ? p.isEliminada() : rc.isEliminada());
  }

  // ---------- Contador del panel ----------

  @Transactional(readOnly = true)
  public long contarEnRevision() {
    return publicacionRepository.contarPendientesDeRevision() + respuestaRepository.contarPendientesDeRevision();
  }

  @Transactional(readOnly = true)
  public long contarReportesAbiertos() {
    return reporteRepository.contarAbiertosVigentes();
  }

  // ---------- Ayudas ----------

  /** Moderador o administrador con cuenta activa (también lo exige SecurityConfig). */
  private Usuario moderador(Jwt jwt) {
    Usuario usuario = usuarioService.obtenerUsuarioDesdeJwt(jwt);
    permisos.verificarPuedeEscribir(usuario);
    if (!permisos.esModerador(usuario)) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Se requiere rol de moderación.");
    }
    return usuario;
  }

  /**
   * Un RAISE EXCEPTION de los triggers de la 030 llega con SQLSTATE P0001.
   * Otros errores (pool agotado, lock_timeout) no son un conflicto y se relanzan.
   */
  static boolean esRechazoDeTrigger(DataAccessException ex) {
    Throwable causa = ex.getMostSpecificCause();
    return causa instanceof java.sql.SQLException sql && "P0001".equals(sql.getSQLState());
  }

  private static String recortar(String texto, int maximo) {
    return texto.codePointCount(0, texto.length()) <= maximo
      ? texto : texto.substring(0, texto.offsetByCodePoints(0, maximo));
  }

  private static String texto(String valor, int maximo, String campo) {
    try {
      return ModeracionComunidad.texto(valor, maximo);
    } catch (ResponseStatusException e) {
      throw ModeracionComunidad.invalido(campo + " es obligatorio y tiene hasta " + maximo + " caracteres.");
    }
  }

  private ContenidoModeradoResponse estado(PublicacionComunidad p) {
    return new ContenidoModeradoResponse("PUBLICACION", p.getIdPublicacion(), p.getEstadoModeracion().name(),
      p.isOcultaPorModeracion(), p.isOcultaPorReportes(), p.isEliminada(), p.isCerrada());
  }

  private ContenidoModeradoResponse estado(RespuestaComunidad r) {
    return new ContenidoModeradoResponse("RESPUESTA", r.getIdRespuesta(), r.getEstadoModeracion().name(),
      r.isOcultaPorModeracion(), r.isOcultaPorReportes(), r.isEliminada(), null);
  }

  private AuditoriaModeracionComunidadResponse auditoria(ModeracionComunidadAuditoria a) {
    return new AuditoriaModeracionComunidadResponse(a.getIdAuditoria(), a.getAccion().name(), a.getMotivo(),
      a.getContenidoRevisado(), a.getModerador().getNombre(), a.getFechaEvento());
  }
}
