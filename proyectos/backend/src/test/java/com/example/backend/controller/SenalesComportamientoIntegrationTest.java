package com.example.backend.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.backend.entity.EstadoModeracion;
import com.example.backend.entity.PublicacionComunidad;
import com.example.backend.entity.RespuestaComunidad;
import com.example.backend.entity.TipoPublicacion;
import com.example.backend.entity.Usuario;
import com.example.backend.repository.PublicacionComunidadRepository;
import com.example.backend.repository.RespuestaComunidadRepository;
import com.example.backend.service.AnalizadorContenido;
import com.example.backend.service.ReincidenciaService;
import com.example.backend.service.SenalesComportamientoComunidad;
import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDateTime;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** Comunidad, fase 4: señales de comportamiento automatizado. */
@DisplayName("Comunidad: señales de comportamiento automatizado")
class SenalesComportamientoIntegrationTest extends ComunidadIntegrationTestBase {

  private static final String TEXTO_LARGO =
    "Les comparto mi experiencia con este equipo despues de seis meses de uso diario";

  @Autowired private PublicacionComunidadRepository publicacionRepository;
  @Autowired private RespuestaComunidadRepository respuestaRepository;
  @Autowired private ReincidenciaService reincidenciaService;
  @PersistenceContext private EntityManager entityManager;

  private PublicacionComunidad hiloA;
  private PublicacionComunidad hiloB;

  @BeforeEach
  void preparar() {
    // Cuenta antigua por defecto: así solo la prueba de cuenta nueva la activa.
    antiguedad(otro, 30 * 24);
    hiloA = publicacion("Primer hilo de prueba");
    hiloB = publicacion("Segundo hilo de prueba");
  }

  // ---------- Ráfaga ----------

  @Test
  void cuartaRespuestaEnUnMinutoQuedaPendiente() throws Exception {
    long r1 = idRespuesta(otro, hiloA, "Primera respuesta");
    long r2 = idRespuesta(otro, hiloA, "Segunda respuesta");
    long r3 = idRespuesta(otro, hiloA, "Tercera respuesta");
    long r4 = idRespuesta(otro, hiloA, "Cuarta respuesta");

    assertThat(estado(r1)).isEqualTo(EstadoModeracion.PUBLICADA);
    assertThat(estado(r2)).isEqualTo(EstadoModeracion.PUBLICADA);
    assertThat(estado(r3)).isEqualTo(EstadoModeracion.PUBLICADA);
    assertThat(estado(r4)).isEqualTo(EstadoModeracion.PENDIENTE);
  }

  @Test
  void cuartaRespuestaPasadoElMinutoSePublica() throws Exception {
    respuestaAnterior(otro, hiloA, "Primera respuesta", 61, EstadoModeracion.PUBLICADA);
    respuestaAnterior(otro, hiloA, "Segunda respuesta", 61, EstadoModeracion.PUBLICADA);
    respuestaAnterior(otro, hiloA, "Tercera respuesta", 61, EstadoModeracion.PUBLICADA);

    long r4 = idRespuesta(otro, hiloA, "Cuarta respuesta");

    assertThat(estado(r4)).isEqualTo(EstadoModeracion.PUBLICADA);
  }

  @Test
  void rafagaCuentaRespuestasEliminadas() throws Exception {
    for (String texto : new String[] {"Primera respuesta", "Segunda respuesta", "Tercera respuesta"}) {
      long id = idRespuesta(otro, hiloA, texto);
      mockMvc.perform(delete("/api/comunidad/respuestas/" + id).with(como(otro)))
        .andExpect(status().is2xxSuccessful());
    }

    long r4 = idRespuesta(otro, hiloA, "Cuarta respuesta");

    assertThat(estado(r4)).isEqualTo(EstadoModeracion.PENDIENTE);
  }

  @Test
  void colaMuestraSenalDeRafagaDespuesDelMinuto() throws Exception {
    // La ráfaga de hace dos minutos: la cuarta quedó retenida al publicarse.
    respuestaAnterior(otro, hiloA, "Primera respuesta", 123, EstadoModeracion.PUBLICADA);
    respuestaAnterior(otro, hiloA, "Segunda respuesta", 122, EstadoModeracion.PUBLICADA);
    respuestaAnterior(otro, hiloA, "Tercera respuesta", 121, EstadoModeracion.PUBLICADA);
    long r4 = respuestaAnterior(otro, hiloA, "Cuarta respuesta", 120, EstadoModeracion.PENDIENTE);

    String elemento = "$[?(@.tipo == 'RESPUESTA' && @.id == " + r4 + ")]";
    cola()
      .andExpect(jsonPath(elemento + ".motivos[*]", hasItem(SenalesComportamientoComunidad.MOTIVO_RAFAGA)))
      .andExpect(jsonPath(elemento + ".riesgo", hasItem("MEDIO")));
  }

  @Test
  void senalNoCuentaComoFalta() throws Exception {
    for (int i = 1; i <= 4; i++) {
      idRespuesta(otro, hiloA, "Respuesta numero " + i);
    }

    assertThat(reincidenciaService.contarFaltas(otro.getIdUsuario())).isZero();
  }

  // ---------- Cuenta nueva con enlace ----------

  @Test
  void cuentaNuevaConEnlaceMuestraMotivoEnLaCola() throws Exception {
    antiguedad(otro, 2);
    long id = idRespuesta(otro, hiloA, "Miren esta oferta en www.ofertas-falsas.com");

    assertThat(estado(id)).isEqualTo(EstadoModeracion.PENDIENTE);
    String elemento = "$[?(@.tipo == 'RESPUESTA' && @.id == " + id + ")]";
    cola()
      .andExpect(jsonPath(elemento + ".motivos[*]", hasItem(SenalesComportamientoComunidad.MOTIVO_CUENTA_NUEVA_ENLACE)))
      .andExpect(jsonPath(elemento + ".motivos[*]", hasItem(AnalizadorContenido.MOTIVO_ENLACE)));
  }

  @Test
  void cuentaAntiguaConEnlaceNoMuestraMotivoDeCuentaNueva() throws Exception {
    antiguedad(otro, 25);
    long id = idRespuesta(otro, hiloA, "Miren esta oferta en www.ofertas-falsas.com");

    assertThat(estado(id)).isEqualTo(EstadoModeracion.PENDIENTE);
    String elemento = "$[?(@.tipo == 'RESPUESTA' && @.id == " + id + ")]";
    cola()
      .andExpect(jsonPath(elemento + ".motivos[*]", hasItem(AnalizadorContenido.MOTIVO_ENLACE)))
      .andExpect(jsonPath(elemento + ".motivos[*]",
        not(hasItem(SenalesComportamientoComunidad.MOTIVO_CUENTA_NUEVA_ENLACE))));
  }

  // ---------- Mismo texto en varios hilos ----------

  @Test
  void mismoTextoEnOtroHiloQuedaPendiente() throws Exception {
    long primera = idRespuesta(otro, hiloA, TEXTO_LARGO);
    long segunda = idRespuesta(otro, hiloB, TEXTO_LARGO.toUpperCase() + "!!");

    assertThat(estado(primera)).isEqualTo(EstadoModeracion.PUBLICADA);
    assertThat(estado(segunda)).isEqualTo(EstadoModeracion.PENDIENTE);
    String elemento = "$[?(@.tipo == 'RESPUESTA' && @.id == " + segunda + ")]";
    cola().andExpect(jsonPath(elemento + ".motivos[*]",
      hasItem(SenalesComportamientoComunidad.MOTIVO_TEXTO_EN_VARIOS_HILOS)));
  }

  @Test
  void mismoTextoEnElMismoHiloNoEsSenal() throws Exception {
    idRespuesta(otro, hiloA, TEXTO_LARGO);
    long segunda = idRespuesta(otro, hiloA, TEXTO_LARGO);

    assertThat(estado(segunda)).isEqualTo(EstadoModeracion.PUBLICADA);
  }

  @Test
  void textoCortoRepetidoNoEsSenal() throws Exception {
    idRespuesta(otro, hiloA, "Gracias, me sirvió mucho");
    long segunda = idRespuesta(otro, hiloB, "Gracias, me sirvió mucho");

    assertThat(estado(segunda)).isEqualTo(EstadoModeracion.PUBLICADA);
  }

  @Test
  void publicacionConElTextoDeOtraPublicacionQuedaPendiente() throws Exception {
    long primera = idPublicacion(otro, "Mi experiencia con el equipo", TEXTO_LARGO);
    long segunda = idPublicacion(otro, "Opinión sobre el equipo", TEXTO_LARGO);

    assertThat(publicacionRepository.findById(primera).orElseThrow().getEstadoModeracion())
      .isEqualTo(EstadoModeracion.PUBLICADA);
    assertThat(publicacionRepository.findById(segunda).orElseThrow().getEstadoModeracion())
      .isEqualTo(EstadoModeracion.PENDIENTE);
  }

  @Test
  void editarParaCopiarOtroHiloVuelveAPendiente() throws Exception {
    idRespuesta(otro, hiloA, TEXTO_LARGO);
    long segunda = idRespuesta(otro, hiloB, "Una opinión distinta y breve");
    assertThat(estado(segunda)).isEqualTo(EstadoModeracion.PUBLICADA);

    mockMvc.perform(put("/api/comunidad/respuestas/" + segunda).with(como(otro))
        .contentType(MediaType.APPLICATION_JSON).content("{\"contenido\":" + json(TEXTO_LARGO) + "}"))
      .andExpect(status().isOk());

    assertThat(estado(segunda)).isEqualTo(EstadoModeracion.PENDIENTE);
  }

  // ---------- Ayudas ----------

  private PublicacionComunidad publicacion(String titulo) {
    PublicacionComunidad nueva = new PublicacionComunidad();
    nueva.setTipo(TipoPublicacion.GENERAL);
    nueva.setAutor(autor);
    nueva.setTitulo(titulo);
    nueva.setContenido("Contenido del hilo");
    return publicacionRepository.saveAndFlush(nueva);
  }

  private void antiguedad(Usuario usuario, long horas) {
    usuario.setFechaRegistro(LocalDateTime.now().minusHours(horas));
    usuarioRepository.saveAndFlush(usuario);
  }

  /**
   * Una respuesta creada hace {@code segundos}. La fecha se pone al insertar: el trigger de la 029 impide cambiar
   * fecha_creacion después, así que no se puede atrasar una respuesta ya creada.
   */
  private long respuestaAnterior(Usuario u, PublicacionComunidad p, String contenido, long segundos,
      EstadoModeracion estado) {
    RespuestaComunidad r = new RespuestaComunidad();
    r.setPublicacion(p);
    r.setAutor(u);
    r.setContenido(contenido);
    r.setProfundidad((short) 0);
    r.setEstadoModeracion(estado);
    r.setFechaCreacion(PublicacionComunidad.ahora().minusSeconds(segundos));
    return respuestaRepository.saveAndFlush(r).getIdRespuesta();
  }

  private EstadoModeracion estado(long idRespuesta) {
    entityManager.clear();
    return respuestaRepository.findById(idRespuesta).orElseThrow().getEstadoModeracion();
  }

  private ResultActions cola() throws Exception {
    return mockMvc.perform(get("/api/moderacion/comunidad/en-revision").with(como(moderador)))
      .andExpect(status().isOk());
  }

  private long idRespuesta(Usuario u, PublicacionComunidad p, String contenido) throws Exception {
    String cuerpo = mockMvc.perform(post("/api/comunidad/publicaciones/" + p.getIdPublicacion() + "/respuestas")
        .with(como(u)).contentType(MediaType.APPLICATION_JSON).content("{\"contenido\":" + json(contenido) + "}"))
      .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    return ((Number) JsonPath.read(cuerpo, "$.idRespuesta")).longValue();
  }

  private long idPublicacion(Usuario u, String titulo, String contenido) throws Exception {
    String cuerpo = mockMvc.perform(post("/api/comunidad/publicaciones").with(como(u))
        .contentType(MediaType.APPLICATION_JSON)
        .content("{\"tipo\":\"GENERAL\",\"titulo\":" + json(titulo) + ",\"contenido\":" + json(contenido) + "}"))
      .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    return ((Number) JsonPath.read(cuerpo, "$.idPublicacion")).longValue();
  }
}
