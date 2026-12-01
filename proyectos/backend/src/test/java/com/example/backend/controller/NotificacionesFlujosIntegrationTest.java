package com.example.backend.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.backend.entity.ModeracionComunidadAuditoria;
import com.example.backend.entity.Notificacion;
import com.example.backend.entity.TipoNotificacion;
import com.example.backend.entity.Usuario;
import com.example.backend.repository.ModeracionComunidadAuditoriaRepository;
import com.example.backend.repository.NotificacionRepository;
import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Comunidad, fase 5: los flujos del foro generan las notificaciones (CA-16). */
@DisplayName("Comunidad: notificaciones desde los flujos del foro")
class NotificacionesFlujosIntegrationTest extends ComunidadIntegrationTestBase {

  private static final String OFENSIVA = "el vendedor es un idiota";

  @Autowired private NotificacionRepository notificacionRepository;
  @Autowired private ModeracionComunidadAuditoriaRepository auditoriaComunidadRepository;
  @PersistenceContext private EntityManager entityManager;

  private Usuario moderadora2;
  private long hilo;

  @BeforeEach
  void preparar() throws Exception {
    moderadora2 = usuario("Moderadora dos", rol("Moderador"));
    hilo = idPublicacion(autor, "Hilo de Ana", "¿Qué opinan?");
  }

  // ---------- Respuestas ----------

  @Test
  void responderPorLaApiNotifica() throws Exception {
    long r = idRespuesta(otro, hilo, "Buena pregunta");

    assertThat(de(autor)).singleElement().satisfies(n -> {
      assertThat(n.getTipo()).isEqualTo(TipoNotificacion.RESPUESTA_PUBLICACION);
      assertThat(n.getIdRespuesta()).isEqualTo(r);
    });
  }

  @Test
  void respuestaRetenidaNoNotificaHastaAprobarse() throws Exception {
    long r = idRespuesta(otro, hilo, OFENSIVA);
    assertThat(de(autor)).isEmpty();

    decidirRespuesta(moderador, r, "aprobar").andExpect(status().isOk());

    assertThat(de(autor)).singleElement().extracting(Notificacion::getIdRespuesta).isEqualTo(r);
  }

  @Test
  void aceptarApelacionDeUnRechazoNotificaLaRespuesta() throws Exception {
    long r = idRespuesta(otro, hilo, OFENSIVA);
    decidirRespuesta(moderador, r, "rechazar").andExpect(status().isOk());
    long decision = auditoriaComunidadRepository.findByRespuestaIdRespuestaOrderByFechaEventoDesc(r).stream()
      .mapToLong(ModeracionComunidadAuditoria::getIdAuditoria).max().orElseThrow();
    String cuerpo = mockMvc.perform(post("/api/comunidad/apelaciones").with(como(otro))
        .contentType(MediaType.APPLICATION_JSON)
        .content("{\"idAuditoria\":" + decision + ",\"motivo\":\"No insulté a nadie\"}"))
      .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    long apelacion = ((Number) JsonPath.read(cuerpo, "$.idApelacion")).longValue();
    assertThat(de(autor)).isEmpty();

    mockMvc.perform(put("/api/moderacion/comunidad/apelaciones/" + apelacion + "/aceptar").with(como(moderadora2)))
      .andExpect(status().isOk());

    assertThat(de(autor)).singleElement().extracting(Notificacion::getIdRespuesta).isEqualTo(r);
  }

  @Test
  void reaprobarUnaRespuestaNoVuelveAContarLaActividadDelHilo() throws Exception {
    // Carla participa en el hilo y activó la actividad del hilo.
    idRespuesta(usuarioConActividad(), hilo, "Yo también tengo esa duda");
    long r = idRespuesta(otro, hilo, "Buena pregunta");
    assertThat(deCarla()).singleElement().extracting(Notificacion::getCantidad).isEqualTo(1);

    // Editarla con un insulto la devuelve a revisión; aprobarla otra vez no es una respuesta nueva.
    mockMvc.perform(put("/api/comunidad/respuestas/" + r).with(como(otro)).contentType(MediaType.APPLICATION_JSON)
        .content("{\"contenido\":\"" + OFENSIVA + "\"}"))
      .andExpect(status().isOk());
    decidirRespuesta(moderador, r, "aprobar").andExpect(status().isOk());

    assertThat(deCarla()).singleElement().extracting(Notificacion::getCantidad).isEqualTo(1);
  }

  @Test
  void restaurarOcultoNoNotifica() throws Exception {
    long r = idRespuesta(otro, hilo, "Buena pregunta");
    decidirRespuesta(moderador, r, "ocultar").andExpect(status().isOk());

    decidirRespuesta(moderador, r, "restaurar").andExpect(status().isOk());

    assertThat(de(autor)).hasSize(1);
  }

  @Test
  void respuestaEnHiloCerradoNoLlegaANotificar() throws Exception {
    mockMvc.perform(put("/api/moderacion/comunidad/publicaciones/" + hilo + "/cerrar").with(como(moderador))
        .contentType(MediaType.APPLICATION_JSON).content("{\"motivo\":\"Tema resuelto\"}"))
      .andExpect(status().isOk());

    responder(otro, hilo, "Llego tarde").andExpect(status().isConflict());

    assertThat(de(autor)).isEmpty();
  }

  // ---------- «Me gusta» ----------

  @Test
  void darMeGustaDosVecesNoSuma() throws Exception {
    meGusta(otro, true);
    meGusta(otro, true);

    assertThat(de(autor)).singleElement().extracting(Notificacion::getCantidad).isEqualTo(1);
  }

  @Test
  void retirarYVolverADarSumaUno() throws Exception {
    meGusta(otro, true);
    meGusta(otro, false);
    meGusta(otro, true);

    assertThat(de(autor)).singleElement().extracting(Notificacion::getCantidad).isEqualTo(2);
  }

  @Test
  void meGustaEnUnaRespuestaNotificaASuAutor() throws Exception {
    long r = idRespuesta(otro, hilo, "Buena pregunta");

    mockMvc.perform(put("/api/comunidad/respuestas/" + r + "/me-gusta").with(como(autor)))
      .andExpect(status().is2xxSuccessful());

    assertThat(de(otro)).singleElement().satisfies(n -> {
      assertThat(n.getTipo()).isEqualTo(TipoNotificacion.REACCION_AGRUPADA);
      assertThat(n.getIdRespuesta()).isEqualTo(r);
    });
  }

  // ---------- Reportes ----------

  @Test
  void aceptarYRechazarReporteNotificanAlReportante() throws Exception {
    long r1 = reportar(otro, hilo);
    long otroHilo = idPublicacion(autor, "Otro hilo de Ana", "Más preguntas");
    long r2 = reportar(otro, otroHilo);

    resolver(moderador, r1, "aceptar", "{\"justificacion\":\"Es spam\",\"accion\":\"NINGUNA\"}");
    resolver(moderador, r2, "rechazar", "{\"justificacion\":\"No incumple\"}");

    assertThat(de(otro)).extracting(Notificacion::getIdReporte).containsExactlyInAnyOrder(r1, r2);
    assertThat(de(otro)).allSatisfy(n -> {
      assertThat(n.getTipo()).isEqualTo(TipoNotificacion.REPORTE_RESUELTO);
      assertThat(n.getIdActor()).isNull();
    });
  }

  @Test
  void ponerReporteEnRevisionNoNotifica() throws Exception {
    long r = reportar(otro, hilo);

    resolver(moderador, r, "en-revision", "{\"justificacion\":\"Lo reviso\"}");

    assertThat(de(otro)).isEmpty();
  }

  // ---------- Ayudas ----------

  private Usuario carla;

  private Usuario usuarioConActividad() throws Exception {
    carla = usuario("Carla comunidad", rol("Usuario registrado"));
    mockMvc.perform(put("/api/notificaciones/preferencias").with(como(carla)).contentType(MediaType.APPLICATION_JSON)
        .content("{\"respuestaPublicacion\":true,\"respuestaRespuesta\":true,\"reacciones\":true,"
          + "\"actividadHilo\":true,\"reporteResuelto\":true}"))
      .andExpect(status().isOk());
    return carla;
  }

  private List<Notificacion> deCarla() {
    return de(carla);
  }

  private List<Notificacion> de(Usuario u) {
    entityManager.flush();
    entityManager.clear();
    return notificacionRepository.findAll().stream()
      .filter(n -> n.getIdDestinatario().equals(u.getIdUsuario())).toList();
  }

  private long idPublicacion(Usuario u, String titulo, String contenido) throws Exception {
    String cuerpo = mockMvc.perform(post("/api/comunidad/publicaciones").with(como(u))
        .contentType(MediaType.APPLICATION_JSON)
        .content("{\"tipo\":\"GENERAL\",\"titulo\":" + json(titulo) + ",\"contenido\":" + json(contenido) + "}"))
      .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    return ((Number) JsonPath.read(cuerpo, "$.idPublicacion")).longValue();
  }

  private ResultActions responder(Usuario u, long publicacion, String contenido) throws Exception {
    return mockMvc.perform(post("/api/comunidad/publicaciones/" + publicacion + "/respuestas").with(como(u))
      .contentType(MediaType.APPLICATION_JSON).content("{\"contenido\":" + json(contenido) + "}"));
  }

  private long idRespuesta(Usuario u, long publicacion, String contenido) throws Exception {
    String cuerpo = responder(u, publicacion, contenido).andExpect(status().isCreated())
      .andReturn().getResponse().getContentAsString();
    return ((Number) JsonPath.read(cuerpo, "$.idRespuesta")).longValue();
  }

  private ResultActions decidirRespuesta(Usuario u, long id, String accion) throws Exception {
    return mockMvc.perform(put("/api/moderacion/comunidad/respuestas/" + id + "/" + accion).with(como(u))
      .contentType(MediaType.APPLICATION_JSON).content("{\"motivo\":\"Revisado\"}"));
  }

  private void meGusta(Usuario u, boolean dar) throws Exception {
    String ruta = "/api/comunidad/publicaciones/" + hilo + "/me-gusta";
    mockMvc.perform((dar ? put(ruta) : delete(ruta)).with(como(u))).andExpect(status().is2xxSuccessful());
  }

  private long reportar(Usuario u, long publicacion) throws Exception {
    String cuerpo = mockMvc.perform(post("/api/comunidad/publicaciones/" + publicacion + "/reportes").with(como(u))
        .contentType(MediaType.APPLICATION_JSON).content("{\"motivo\":\"spam\"}"))
      .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    return ((Number) JsonPath.read(cuerpo, "$.idReporte")).longValue();
  }

  private void resolver(Usuario u, long idReporte, String accion, String cuerpo) throws Exception {
    mockMvc.perform(put("/api/moderacion/comunidad/reportes/" + idReporte + "/" + accion).with(como(u))
        .contentType(MediaType.APPLICATION_JSON).content(cuerpo))
      .andExpect(status().isOk());
  }
}
