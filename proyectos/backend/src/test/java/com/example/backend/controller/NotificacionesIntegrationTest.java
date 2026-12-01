package com.example.backend.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.backend.entity.Notificacion;
import com.example.backend.entity.PublicacionComunidad;
import com.example.backend.entity.TipoNotificacion;
import com.example.backend.entity.Rol;
import com.example.backend.entity.Usuario;
import com.example.backend.repository.NotificacionRepository;
import com.jayway.jsonpath.JsonPath;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Comunidad, fase 5: API de notificaciones y preferencias. */
@DisplayName("Comunidad: API de notificaciones")
class NotificacionesIntegrationTest extends ComunidadIntegrationTestBase {

  private static final String BASE = "/api/notificaciones";

  @Autowired private NotificacionRepository notificacionRepository;

  private long hilo;

  @BeforeEach
  void preparar() throws Exception {
    hilo = idPublicacion(autor, "Hilo de Ana", "¿Qué opinan?");
  }

  // ---------- Acceso ----------

  @Test
  void sinSesion401() throws Exception {
    mockMvc.perform(get(BASE)).andExpect(status().isUnauthorized());
    mockMvc.perform(get(BASE + "/resumen")).andExpect(status().isUnauthorized());
    mockMvc.perform(put(BASE + "/1/leida")).andExpect(status().isUnauthorized());
    mockMvc.perform(put(BASE + "/leidas")).andExpect(status().isUnauthorized());
    mockMvc.perform(get(BASE + "/preferencias")).andExpect(status().isUnauthorized());
    mockMvc.perform(put(BASE + "/preferencias").contentType(MediaType.APPLICATION_JSON).content(preferencias(true)))
      .andExpect(status().isUnauthorized());
  }

  @Test
  void listaNoHaceConsultasPorNotificacion() throws Exception {
    idRespuesta(otro, hilo, "Primera respuesta");
    long conUna = consultasDe(get(BASE).with(como(autor)).param("limite", "25"));

    Rol registrado = rol("Usuario registrado");
    long otroHilo = idPublicacion(autor, "Otro hilo de Ana", "Más preguntas");
    for (int i = 0; i < 4; i++) {
      idRespuesta(usuario("Respondedor " + i, registrado), i % 2 == 0 ? hilo : otroHilo, "Respuesta " + i);
    }
    long conCinco = consultasDe(get(BASE).with(como(autor)).param("limite", "25"));

    assertThat(conCinco).isEqualTo(conUna);
  }

  @Test
  void soloVeLasPropias() throws Exception {
    long r = idRespuesta(otro, hilo, "Buena pregunta");

    listar(autor, null)
      .andExpect(jsonPath("$.items", hasSize(1)))
      .andExpect(jsonPath("$.items[0].tipo").value("RESPUESTA_PUBLICACION"))
      .andExpect(jsonPath("$.items[0].leida").value(false))
      .andExpect(jsonPath("$.items[0].cantidad").value(1))
      .andExpect(jsonPath("$.items[0].idPublicacion").value(hilo))
      .andExpect(jsonPath("$.items[0].idRespuesta").value(r))
      .andExpect(jsonPath("$.items[0].titulo").value("Hilo de Ana"))
      .andExpect(jsonPath("$.items[0].actor").value("Otro comunidad"))
      .andExpect(jsonPath("$.items[0].disponible").value(true))
      .andExpect(jsonPath("$.nextCursor").value(nullValue()));
    listar(otro, null).andExpect(jsonPath("$.items", hasSize(0)));
  }

  @Test
  void marcarAjena404() throws Exception {
    idRespuesta(otro, hilo, "Buena pregunta");
    long id = primeraDe(autor);

    mockMvc.perform(put(BASE + "/" + id + "/leida").with(como(otro))).andExpect(status().isNotFound());
    mockMvc.perform(put(BASE + "/999999/leida").with(como(autor))).andExpect(status().isNotFound());
  }

  // ---------- Lista ----------

  @Test
  void paginaPorCursorSinRepetir() throws Exception {
    LocalDateTime base = PublicacionComunidad.ahora().minusDays(1);
    for (int i = 0; i < 60; i++) {
      // Fechas repetidas de tres en tres: el cursor desempata por id. La clave es la válida para el tipo (la exige
      // el CHECK de la 032) y solo puede haber una sin leer por clave: se marcan leídas antes de crear la siguiente.
      notificacionRepository.marcarTodasLeidas(autor.getIdUsuario(), PublicacionComunidad.ahora());
      notificacionRepository.saveAndFlush(new Notificacion(autor.getIdUsuario(), TipoNotificacion.ACTIVIDAD_HILO, hilo,
        null, null, otro.getIdUsuario(), "HILO:" + hilo, base.plusMinutes(i / 3)));
    }
    Set<Integer> vistos = new HashSet<>();
    String cursor = null;
    int paginas = 0;
    do {
      String cuerpo = listar(autor, cursor).andReturn().getResponse().getContentAsString();
      List<Integer> ids = JsonPath.read(cuerpo, "$.items[*].idNotificacion");
      ids.forEach(id -> {
        if (!vistos.add(id)) throw new AssertionError("Repetida: " + id);
      });
      cursor = JsonPath.read(cuerpo, "$.nextCursor");
      paginas++;
    } while (cursor != null);

    if (vistos.size() != 60 || paginas != 3) {
      throw new AssertionError("Vistas " + vistos.size() + " en " + paginas + " páginas");
    }
  }

  @Test
  void contenidoOcultadoDespuesSeMuestraNoDisponible() throws Exception {
    long r = idRespuesta(otro, hilo, "Buena pregunta");
    mockMvc.perform(put("/api/moderacion/comunidad/respuestas/" + r + "/ocultar").with(como(moderador))
        .contentType(MediaType.APPLICATION_JSON).content("{\"motivo\":\"Spam\"}"))
      .andExpect(status().isOk());

    listar(autor, null)
      .andExpect(jsonPath("$.items[0].disponible").value(false))
      .andExpect(jsonPath("$.items[0].titulo").value(nullValue()))
      .andExpect(jsonPath("$.items[0].actor").value(nullValue()))
      .andExpect(jsonPath("$.items[0].idPublicacion").value(nullValue()))
      .andExpect(jsonPath("$.items[0].idRespuesta").value(nullValue()));
  }

  @Test
  void meGustaNoRevelaQuienLoDio() throws Exception {
    mockMvc.perform(put("/api/comunidad/publicaciones/" + hilo + "/me-gusta").with(como(otro)))
      .andExpect(status().is2xxSuccessful());

    listar(autor, null)
      .andExpect(jsonPath("$.items[0].tipo").value("REACCION_AGRUPADA"))
      .andExpect(jsonPath("$.items[0].actor").value(nullValue()))
      .andExpect(jsonPath("$.items[0].titulo").value("Hilo de Ana"));
  }

  @Test
  void reporteResueltoMuestraElResultadoSinModerador() throws Exception {
    String cuerpo = mockMvc.perform(post("/api/comunidad/publicaciones/" + hilo + "/reportes").with(como(otro))
        .contentType(MediaType.APPLICATION_JSON).content("{\"motivo\":\"spam\"}"))
      .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    long reporte = ((Number) JsonPath.read(cuerpo, "$.idReporte")).longValue();
    mockMvc.perform(put("/api/moderacion/comunidad/reportes/" + reporte + "/rechazar").with(como(moderador))
        .contentType(MediaType.APPLICATION_JSON).content("{\"justificacion\":\"No incumple\"}"))
      .andExpect(status().isOk());

    listar(otro, null)
      .andExpect(jsonPath("$.items[0].tipo").value("REPORTE_RESUELTO"))
      .andExpect(jsonPath("$.items[0].resultadoReporte").value("RECHAZADO"))
      .andExpect(jsonPath("$.items[0].titulo").value("Hilo de Ana"))
      .andExpect(jsonPath("$.items[0].idPublicacion").value(hilo))
      .andExpect(jsonPath("$.items[0].actor").value(nullValue()));
  }

  @Test
  void reporteAceptadoQueOcultaElContenidoConservaElResultado() throws Exception {
    String cuerpo = mockMvc.perform(post("/api/comunidad/publicaciones/" + hilo + "/reportes").with(como(otro))
        .contentType(MediaType.APPLICATION_JSON).content("{\"motivo\":\"spam\"}"))
      .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    long reporte = ((Number) JsonPath.read(cuerpo, "$.idReporte")).longValue();
    mockMvc.perform(put("/api/moderacion/comunidad/reportes/" + reporte + "/aceptar").with(como(moderador))
        .contentType(MediaType.APPLICATION_JSON).content("{\"justificacion\":\"Es spam\",\"accion\":\"OCULTAR\"}"))
      .andExpect(status().isOk());

    listar(otro, null)
      .andExpect(jsonPath("$.items[0].tipo").value("REPORTE_RESUELTO"))
      .andExpect(jsonPath("$.items[0].disponible").value(false))
      .andExpect(jsonPath("$.items[0].resultadoReporte").value("ACEPTADO"))
      .andExpect(jsonPath("$.items[0].titulo").value(nullValue()));
  }

  // ---------- Marcar ----------

  @Test
  void marcarLeidaBajaElResumenYEsIdempotente() throws Exception {
    idRespuesta(otro, hilo, "Primera");
    idRespuesta(otro, hilo, "Segunda");
    resumen(autor).andExpect(jsonPath("$.noLeidas").value(2));
    long id = primeraDe(autor);

    mockMvc.perform(put(BASE + "/" + id + "/leida").with(como(autor))).andExpect(status().isNoContent());
    mockMvc.perform(put(BASE + "/" + id + "/leida").with(como(autor))).andExpect(status().isNoContent());

    resumen(autor).andExpect(jsonPath("$.noLeidas").value(1));
  }

  @Test
  void marcarTodas() throws Exception {
    idRespuesta(otro, hilo, "Primera");
    idRespuesta(otro, hilo, "Segunda");

    mockMvc.perform(put(BASE + "/leidas").with(como(autor)))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.marcadas").value(2));

    resumen(autor).andExpect(jsonPath("$.noLeidas").value(0));
    listar(autor, null).andExpect(jsonPath("$.items[0].leida").value(true));
  }

  @Test
  void cuentaSuspendidaPuedeLeer() throws Exception {
    idRespuesta(otro, hilo, "Buena pregunta");
    autor.setEstado(false);
    usuarioRepository.saveAndFlush(autor);

    resumen(autor).andExpect(jsonPath("$.noLeidas").value(1));
  }

  // ---------- Preferencias ----------

  @Test
  void preferenciasPorDefectoYGuardar() throws Exception {
    mockMvc.perform(get(BASE + "/preferencias").with(como(autor)))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.respuestaPublicacion").value(true))
      .andExpect(jsonPath("$.respuestaRespuesta").value(true))
      .andExpect(jsonPath("$.reacciones").value(true))
      .andExpect(jsonPath("$.actividadHilo").value(false))
      .andExpect(jsonPath("$.reporteResuelto").value(true));

    mockMvc.perform(put(BASE + "/preferencias").with(como(autor)).contentType(MediaType.APPLICATION_JSON)
        .content(preferencias(false)))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.respuestaPublicacion").value(false));

    mockMvc.perform(get(BASE + "/preferencias").with(como(autor)))
      .andExpect(jsonPath("$.reacciones").value(false))
      .andExpect(jsonPath("$.actividadHilo").value(false));
    idRespuesta(otro, hilo, "Ya no notifica");
    resumen(autor).andExpect(jsonPath("$.noLeidas").value(0));
  }

  @Test
  void preferenciasIncompletas400() throws Exception {
    mockMvc.perform(put(BASE + "/preferencias").with(como(autor)).contentType(MediaType.APPLICATION_JSON)
        .content("{\"respuestaPublicacion\":true}"))
      .andExpect(status().isBadRequest());
  }

  // ---------- Ayudas ----------

  private static String preferencias(boolean valor) {
    return "{\"respuestaPublicacion\":" + valor + ",\"respuestaRespuesta\":" + valor + ",\"reacciones\":" + valor
      + ",\"actividadHilo\":" + valor + ",\"reporteResuelto\":" + valor + "}";
  }

  private ResultActions listar(Usuario u, String cursor) throws Exception {
    var peticion = get(BASE).with(como(u)).param("limite", "25");
    if (cursor != null) peticion = peticion.param("cursor", cursor);
    return mockMvc.perform(peticion).andExpect(status().isOk());
  }

  /** Una notificación de {@code u}: la base puede tener de otras personas (PostgreSQL local). */
  private long primeraDe(Usuario u) {
    return notificacionRepository.findAll().stream().filter(n -> n.getIdDestinatario().equals(u.getIdUsuario()))
      .findFirst().orElseThrow().getIdNotificacion();
  }

  private ResultActions resumen(Usuario u) throws Exception {
    return mockMvc.perform(get(BASE + "/resumen").with(como(u))).andExpect(status().isOk());
  }

  private long idPublicacion(Usuario u, String titulo, String contenido) throws Exception {
    String cuerpo = mockMvc.perform(post("/api/comunidad/publicaciones").with(como(u))
        .contentType(MediaType.APPLICATION_JSON)
        .content("{\"tipo\":\"GENERAL\",\"titulo\":" + json(titulo) + ",\"contenido\":" + json(contenido) + "}"))
      .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    return ((Number) JsonPath.read(cuerpo, "$.idPublicacion")).longValue();
  }

  private long idRespuesta(Usuario u, long publicacion, String contenido) throws Exception {
    String cuerpo = mockMvc.perform(post("/api/comunidad/publicaciones/" + publicacion + "/respuestas").with(como(u))
        .contentType(MediaType.APPLICATION_JSON).content("{\"contenido\":" + json(contenido) + "}"))
      .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    return ((Number) JsonPath.read(cuerpo, "$.idRespuesta")).longValue();
  }
}
