package com.example.backend.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.backend.entity.EstadoModeracion;
import com.example.backend.entity.EstadoReporte;
import com.example.backend.entity.Notificacion;
import com.example.backend.entity.PreferenciaNotificacion;
import com.example.backend.entity.PublicacionComunidad;
import com.example.backend.entity.ReporteComunidad;
import com.example.backend.entity.RespuestaComunidad;
import com.example.backend.entity.TipoNotificacion;
import com.example.backend.entity.TipoPublicacion;
import com.example.backend.entity.Usuario;
import com.example.backend.repository.NotificacionRepository;
import com.example.backend.repository.PreferenciaNotificacionRepository;
import com.example.backend.repository.PublicacionComunidadRepository;
import com.example.backend.repository.ReporteComunidadRepository;
import com.example.backend.repository.RespuestaComunidadRepository;
import com.example.backend.dto.comunidad.ResolverReporteComunidadRequest;
import com.example.backend.service.ModeracionComunidadService;
import com.example.backend.service.NotificacionService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.jwt.Jwt;

/** Comunidad, fase 5: registro de notificaciones, agrupación y preferencias (CA-16). */
@DisplayName("Comunidad: registro de notificaciones")
class NotificacionServiceIntegrationTest extends ComunidadIntegrationTestBase {

  @Autowired private NotificacionService notificaciones;
  @Autowired private NotificacionRepository notificacionRepository;
  @Autowired private PreferenciaNotificacionRepository preferenciaRepository;
  @Autowired private PublicacionComunidadRepository publicacionRepository;
  @Autowired private RespuestaComunidadRepository respuestaRepository;
  @Autowired private ReporteComunidadRepository reporteRepository;
  @Autowired private ModeracionComunidadService moderacionService;
  @PersistenceContext private EntityManager entityManager;

  private Usuario carla;
  private PublicacionComunidad hilo;

  @BeforeEach
  void preparar() {
    carla = usuario("Carla comunidad", rol("Usuario registrado"));
    hilo = publicacion(autor, EstadoModeracion.PUBLICADA);
  }

  // ---------- Respuestas ----------

  @Test
  void respuestaDirectaNotificaAlAutorDeLaPublicacion() {
    RespuestaComunidad r = respuesta(otro, null, null, EstadoModeracion.PUBLICADA);

    notificaciones.respuestaVisible(r);

    List<Notificacion> deAutor = de(autor);
    assertThat(deAutor).hasSize(1);
    Notificacion n = deAutor.get(0);
    assertThat(n.getTipo()).isEqualTo(TipoNotificacion.RESPUESTA_PUBLICACION);
    assertThat(n.getIdPublicacion()).isEqualTo(hilo.getIdPublicacion());
    assertThat(n.getIdRespuesta()).isEqualTo(r.getIdRespuesta());
    assertThat(n.getIdActor()).isEqualTo(otro.getIdUsuario());
    assertThat(n.getClaveDeduplicacion()).isEqualTo("RESP:" + r.getIdRespuesta());
    assertThat(de(otro)).isEmpty();
  }

  @Test
  void respuestaAUnaRespuestaNotificaSoloLaMasEspecifica() {
    RespuestaComunidad madre = respuesta(autor, null, null, EstadoModeracion.PUBLICADA);
    RespuestaComunidad hija = respuesta(otro, madre, null, EstadoModeracion.PUBLICADA);

    notificaciones.respuestaVisible(hija);

    assertThat(de(autor)).extracting(Notificacion::getTipo).containsExactly(TipoNotificacion.RESPUESTA_RESPUESTA);
  }

  @Test
  void respuestaEnNivel2NotificaALaCitada() {
    RespuestaComunidad n0 = respuesta(autor, null, null, EstadoModeracion.PUBLICADA);
    RespuestaComunidad n1 = respuesta(otro, n0, null, EstadoModeracion.PUBLICADA);
    RespuestaComunidad n2 = respuesta(carla, n1, null, EstadoModeracion.PUBLICADA);
    // Responder en el nivel 2 crea una hermana con la misma madre que cita a la contestada (P1).
    RespuestaComunidad hermana = respuesta(moderador, n1, n2, EstadoModeracion.PUBLICADA);

    notificaciones.respuestaVisible(hermana);

    assertThat(de(carla)).extracting(Notificacion::getTipo).containsExactly(TipoNotificacion.RESPUESTA_RESPUESTA);
    assertThat(de(otro)).isEmpty();
    assertThat(de(autor)).extracting(Notificacion::getTipo).containsExactly(TipoNotificacion.RESPUESTA_PUBLICACION);
  }

  @Test
  void responderLoPropioNoNotifica() {
    RespuestaComunidad r = respuesta(autor, null, null, EstadoModeracion.PUBLICADA);

    notificaciones.respuestaVisible(r);

    assertThat(deLaPrueba()).isEmpty();
  }

  @Test
  void respuestaPendienteNoNotifica() {
    RespuestaComunidad r = respuesta(otro, null, null, EstadoModeracion.PENDIENTE);

    notificaciones.respuestaVisible(r);

    assertThat(deLaPrueba()).isEmpty();
  }

  @Test
  void respuestaEnHiloPendienteNoNotifica() {
    hilo = publicacion(autor, EstadoModeracion.PENDIENTE);
    RespuestaComunidad r = respuesta(moderador, null, null, EstadoModeracion.PUBLICADA);

    notificaciones.respuestaVisible(r);

    assertThat(deLaPrueba()).isEmpty();
  }

  @Test
  void aprobarDosVecesNoDuplica() {
    RespuestaComunidad r = respuesta(otro, null, null, EstadoModeracion.PUBLICADA);
    notificaciones.respuestaVisible(r);
    marcarLeidas(autor);

    notificaciones.respuestaVisible(r);

    assertThat(de(autor)).hasSize(1);
  }

  // ---------- Actividad del hilo ----------

  @Test
  void actividadDelHiloSoloConPreferenciaActivadaYAgrupa() {
    respuesta(carla, null, null, EstadoModeracion.PUBLICADA);
    respuesta(moderador, null, null, EstadoModeracion.PUBLICADA);
    preferencias(carla, true, true, true, true, true);

    notificaciones.respuestaVisible(respuesta(otro, null, null, EstadoModeracion.PUBLICADA));
    notificaciones.respuestaVisible(respuesta(otro, null, null, EstadoModeracion.PUBLICADA));

    List<Notificacion> deCarla = de(carla);
    assertThat(deCarla).hasSize(1);
    assertThat(deCarla.get(0).getTipo()).isEqualTo(TipoNotificacion.ACTIVIDAD_HILO);
    assertThat(deCarla.get(0).getCantidad()).isEqualTo(2);
    assertThat(deCarla.get(0).getClaveDeduplicacion()).isEqualTo("HILO:" + hilo.getIdPublicacion());
    // El moderador participó pero no activó la preferencia (desactivada por defecto).
    assertThat(de(moderador)).isEmpty();
  }

  // ---------- «Me gusta» ----------

  @Test
  void meGustaAgrupaYNoReordena() {
    notificaciones.meGusta(otro, hilo, null);
    Notificacion primera = de(autor).get(0);
    notificaciones.meGusta(carla, hilo, null);
    notificaciones.meGusta(moderador, hilo, null);
    // En PostgreSQL la agrupación es un INSERT … ON CONFLICT nativo: hay que releer de la base, no de la caché.
    entityManager.flush();
    entityManager.clear();

    List<Notificacion> deAutor = de(autor);
    assertThat(deAutor).hasSize(1);
    assertThat(deAutor.get(0).getTipo()).isEqualTo(TipoNotificacion.REACCION_AGRUPADA);
    assertThat(deAutor.get(0).getCantidad()).isEqualTo(3);
    assertThat(deAutor.get(0).getFecha()).isEqualTo(primera.getFecha());
    assertThat(deAutor.get(0).getIdActor()).isEqualTo(moderador.getIdUsuario());
    assertThat(deAutor.get(0).getClaveDeduplicacion()).isEqualTo("MG_PUB:" + hilo.getIdPublicacion());
  }

  @Test
  void meGustaDeRespuestaNoLlevaPublicacion() {
    RespuestaComunidad r = respuesta(otro, null, null, EstadoModeracion.PUBLICADA);

    notificaciones.meGusta(carla, null, r);

    Notificacion n = de(otro).get(0);
    assertThat(n.getIdRespuesta()).isEqualTo(r.getIdRespuesta());
    assertThat(n.getIdPublicacion()).isNull();
    assertThat(n.getClaveDeduplicacion()).isEqualTo("MG_RESP:" + r.getIdRespuesta());
  }

  @Test
  void meGustaDespuesDeLeerCreaUnaFilaNueva() {
    notificaciones.meGusta(otro, hilo, null);
    marcarLeidas(autor);

    notificaciones.meGusta(carla, hilo, null);

    assertThat(de(autor)).hasSize(2);
    assertThat(de(autor)).filteredOn(n -> !n.isLeida()).singleElement()
      .extracting(Notificacion::getCantidad).isEqualTo(1);
  }

  @Test
  void meGustaDelAutorNoNotifica() {
    notificaciones.meGusta(autor, hilo, null);

    assertThat(deLaPrueba()).isEmpty();
  }

  @Test
  void meGustaSobrePendienteNoNotifica() {
    PublicacionComunidad pendiente = publicacion(autor, EstadoModeracion.PENDIENTE);

    notificaciones.meGusta(moderador, pendiente, null);

    assertThat(deLaPrueba()).isEmpty();
  }

  // ---------- Reportes ----------

  @Test
  void reporteResueltoNotificaAlReportanteSinActor() {
    ReporteComunidad reporte = reporte(carla, EstadoReporte.ACEPTADO);

    notificaciones.reporteResuelto(reporte);
    notificaciones.reporteResuelto(reporte);

    List<Notificacion> deCarla = de(carla);
    assertThat(deCarla).hasSize(1);
    assertThat(deCarla.get(0).getTipo()).isEqualTo(TipoNotificacion.REPORTE_RESUELTO);
    assertThat(deCarla.get(0).getIdActor()).isNull();
    assertThat(deCarla.get(0).getIdPublicacion()).isNull();
    assertThat(deCarla.get(0).getClaveDeduplicacion()).isEqualTo("REPORTE:" + reporte.getIdReporte());
  }

  // ---------- Preferencias ----------

  @Test
  void preferenciasPorDefecto() {
    PreferenciaNotificacion p = notificaciones.preferencias(carla.getIdUsuario());

    assertThat(p.isRespuestaPublicacion()).isTrue();
    assertThat(p.isRespuestaRespuesta()).isTrue();
    assertThat(p.isReacciones()).isTrue();
    assertThat(p.isActividadHilo()).isFalse();
    assertThat(p.isReporteResuelto()).isTrue();
  }

  @Test
  void preferenciaDesactivadaNoNotifica() {
    preferencias(autor, false, false, false, false, false);
    preferencias(carla, true, true, true, true, false);

    RespuestaComunidad madre = respuesta(autor, null, null, EstadoModeracion.PUBLICADA);
    notificaciones.respuestaVisible(respuesta(otro, null, null, EstadoModeracion.PUBLICADA));
    notificaciones.respuestaVisible(respuesta(otro, madre, null, EstadoModeracion.PUBLICADA));
    notificaciones.meGusta(otro, hilo, null);
    notificaciones.reporteResuelto(reporte(carla, EstadoReporte.RECHAZADO));

    assertThat(de(autor)).isEmpty();
    assertThat(de(carla)).isEmpty();
  }

  @Test
  void conRespuestaPublicacionDesactivadaRecibeLaActividadDelHilo() {
    // La autora del hilo participó, desactivó las respuestas a su publicación y activó la actividad del hilo.
    respuesta(autor, null, null, EstadoModeracion.PUBLICADA);
    preferencias(autor, false, true, true, true, true);

    notificaciones.respuestaVisible(respuesta(otro, null, null, EstadoModeracion.PUBLICADA));

    assertThat(de(autor)).extracting(Notificacion::getTipo).containsExactly(TipoNotificacion.ACTIVIDAD_HILO);
  }

  @Test
  void conRespuestaRespuestaDesactivadaRecibeLaDePublicacion() {
    preferencias(autor, true, false, true, false, true);
    RespuestaComunidad madre = respuesta(autor, null, null, EstadoModeracion.PUBLICADA);

    notificaciones.respuestaVisible(respuesta(otro, madre, null, EstadoModeracion.PUBLICADA));

    assertThat(de(autor)).extracting(Notificacion::getTipo).containsExactly(TipoNotificacion.RESPUESTA_PUBLICACION);
  }

  // ---------- Ayudas ----------

  private List<Notificacion> de(Usuario u) {
    return notificacionRepository.findAll().stream()
      .filter(n -> n.getIdDestinatario().equals(u.getIdUsuario())).toList();
  }

  private void marcarLeidas(Usuario u) {
    notificacionRepository.marcarTodasLeidas(u.getIdUsuario(), PublicacionComunidad.ahora());
  }

  private void preferencias(Usuario u, boolean rp, boolean rr, boolean mg, boolean hilo, boolean rep) {
    PreferenciaNotificacion p = new PreferenciaNotificacion(u.getIdUsuario());
    p.actualizar(rp, rr, mg, hilo, rep);
    preferenciaRepository.saveAndFlush(p);
  }

  private PublicacionComunidad publicacion(Usuario u, EstadoModeracion estado) {
    PublicacionComunidad p = new PublicacionComunidad();
    p.setTipo(TipoPublicacion.GENERAL);
    p.setAutor(u);
    p.setTitulo("Hilo de prueba");
    p.setContenido("Contenido");
    p.setEstadoModeracion(estado);
    return publicacionRepository.saveAndFlush(p);
  }

  private RespuestaComunidad respuesta(Usuario u, RespuestaComunidad padre, RespuestaComunidad citada,
      EstadoModeracion estado) {
    RespuestaComunidad r = new RespuestaComunidad();
    r.setPublicacion(hilo);
    r.setPadre(padre);
    r.setCitada(citada);
    r.setAutor(u);
    r.setContenido("Respuesta");
    r.setProfundidad((short) (padre == null ? 0 : padre.getProfundidad() + 1));
    r.setEstadoModeracion(estado);
    return respuestaRepository.saveAndFlush(r);
  }

  /**
   * Un reporte resuelto por el camino real: nace PENDIENTE (lo exige el trigger de la 030) y lo resuelve el
   * servicio, que deja el historial y, como en producción, ya notifica a quien reportó.
   */
  private ReporteComunidad reporte(Usuario u, EstadoReporte estado) {
    ReporteComunidad r = new ReporteComunidad();
    r.setUsuario(u);
    r.setPublicacion(hilo);
    r.setMotivo("spam");
    r.setEstado(EstadoReporte.PENDIENTE);
    r = reporteRepository.saveAndFlush(r);
    Jwt jwtModerador = Jwt.withTokenValue("prueba").header("alg", "none")
      .subject(moderador.getSupabaseUid()).claim("email", moderador.getCorreo()).build();
    if (estado == EstadoReporte.ACEPTADO) {
      moderacionService.aceptar(jwtModerador, r.getIdReporte(),
        new ResolverReporteComunidadRequest("Es spam", "NINGUNA", null));
    } else {
      moderacionService.rechazar(jwtModerador, r.getIdReporte(),
        new ResolverReporteComunidadRequest("No incumple", null, null));
    }
    return reporteRepository.findById(r.getIdReporte()).orElseThrow();
  }

  /** Las notificaciones de los usuarios de esta prueba (la base puede tener otras, de corridas anteriores). */
  private List<Notificacion> deLaPrueba() {
    List<Long> usuarios = List.of(autor.getIdUsuario(), otro.getIdUsuario(), moderador.getIdUsuario(),
      carla.getIdUsuario());
    return notificacionRepository.findAll().stream().filter(n -> usuarios.contains(n.getIdDestinatario())).toList();
  }
}
