package com.example.backend.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.example.backend.entity.EstadoReporte;
import com.example.backend.entity.Notificacion;
import com.example.backend.entity.PublicacionComunidad;
import com.example.backend.entity.ReporteComunidad;
import com.example.backend.entity.RespuestaComunidad;
import com.example.backend.entity.TipoPublicacion;
import com.example.backend.entity.Usuario;
import com.example.backend.entity.PreferenciaNotificacion;
import com.example.backend.entity.Rol;
import com.example.backend.repository.NotificacionRepository;
import com.example.backend.repository.PreferenciaNotificacionRepository;
import com.example.backend.repository.PublicacionComunidadRepository;
import com.example.backend.repository.ReporteComunidadRepository;
import com.example.backend.repository.RespuestaComunidadRepository;
import com.example.backend.service.NotificacionService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * Notificaciones contra los CHECK, el índice parcial y el trigger reales de
 * la 032. Solo con -Dtecreview.postgres.real=true y ddl-auto=validate, contra
 * un PostgreSQL local con las migraciones; cada prueba se deshace.
 */
@EnabledIfSystemProperty(named = "tecreview.postgres.real", matches = "true")
@DisplayName("Comunidad: notificaciones con la 032 real (PostgreSQL)")
class NotificacionesPostgresTest extends ComunidadIntegrationTestBase {

  @Autowired private NotificacionService notificaciones;
  @Autowired private NotificacionRepository notificacionRepository;
  @Autowired private PublicacionComunidadRepository publicacionRepository;
  @Autowired private RespuestaComunidadRepository respuestaRepository;
  @Autowired private ReporteComunidadRepository reporteRepository;
  @Autowired private PreferenciaNotificacionRepository preferenciaRepository;
  @PersistenceContext private EntityManager entityManager;

  private PublicacionComunidad hilo;

  @BeforeEach
  void preparar() {
    PublicacionComunidad p = new PublicacionComunidad();
    p.setTipo(TipoPublicacion.GENERAL);
    p.setAutor(autor);
    p.setTitulo("Hilo de notificaciones");
    p.setContenido("Contenido");
    hilo = publicacionRepository.saveAndFlush(p);
  }

  @Test
  @DisplayName("Los participantes con actividad del hilo salen ordenados: dos aprobaciones simultáneas"
    + " registran en el mismo orden y no se interbloquean")
  void participantesConActividadOrdenados() {
    Rol registrado = rol("Usuario registrado");
    List<Usuario> u = List.of(usuario("P1", registrado), usuario("P2", registrado), usuario("P3", registrado));
    for (Usuario x : List.of(u.get(2), u.get(0), u.get(1))) {
      PreferenciaNotificacion pref = new PreferenciaNotificacion(x.getIdUsuario());
      pref.actualizar(true, true, true, true, true);
      preferenciaRepository.saveAndFlush(pref);
    }

    List<Long> ids = preferenciaRepository.conActividadHilo(u.stream().map(Usuario::getIdUsuario).toList());

    assertThat(ids).containsExactly(u.get(0).getIdUsuario(), u.get(1).getIdUsuario(), u.get(2).getIdUsuario());
  }

  @Test
  void registrarAgrupadaSumaConOnConflict() {
    Usuario carla = usuario("Carla notificaciones", rol("Usuario registrado"));

    notificaciones.meGusta(otro, hilo, null);
    notificaciones.meGusta(carla, hilo, null);

    List<Notificacion> deAutor = de(autor);
    assertThat(deAutor).hasSize(1);
    assertThat(deAutor.get(0).getCantidad()).isEqualTo(2);
    assertThat(deAutor.get(0).getIdActor()).isEqualTo(carla.getIdUsuario());
  }

  @Test
  void cadaTipoPasaLosCheckDeLaBase() {
    RespuestaComunidad madre = respuesta(autor, null);
    RespuestaComunidad hija = respuesta(otro, madre);
    ReporteComunidad reporte = new ReporteComunidad();
    reporte.setUsuario(otro);
    reporte.setPublicacion(hilo);
    reporte.setMotivo("spam");
    // La 030 exige que un reporte nuevo empiece en PENDIENTE; el aviso no depende del estado.
    reporte.setEstado(EstadoReporte.PENDIENTE);
    reporte = reporteRepository.saveAndFlush(reporte);

    notificaciones.respuestaVisible(hija);
    notificaciones.meGusta(otro, null, madre);
    notificaciones.reporteResuelto(reporte);
    entityManager.flush();

    assertThat(de(autor)).hasSize(2);
    assertThat(de(otro)).hasSize(1);
  }

  @Test
  void actorIgualAlDestinatarioLoRechazaLaBase() {
    assertThrows(Exception.class, () -> notificacionRepository.registrarSinAgrupar(autor.getIdUsuario(),
      "RESPUESTA_PUBLICACION", hilo.getIdPublicacion(), respuesta(otro, null).getIdRespuesta(), null,
      autor.getIdUsuario(), com.example.backend.entity.PublicacionComunidad.ahora(), "RESP:1"));
  }

  private List<Notificacion> de(Usuario u) {
    entityManager.clear();
    return notificacionRepository.findAll().stream()
      .filter(n -> n.getIdDestinatario().equals(u.getIdUsuario())).toList();
  }

  private RespuestaComunidad respuesta(Usuario u, RespuestaComunidad padre) {
    RespuestaComunidad r = new RespuestaComunidad();
    r.setPublicacion(hilo);
    r.setPadre(padre);
    r.setAutor(u);
    r.setContenido("Respuesta");
    r.setProfundidad((short) (padre == null ? 0 : padre.getProfundidad() + 1));
    return respuestaRepository.saveAndFlush(r);
  }
}
