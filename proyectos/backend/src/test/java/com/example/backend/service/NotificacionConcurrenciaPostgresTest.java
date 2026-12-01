package com.example.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.example.backend.entity.Notificacion;
import com.example.backend.entity.PublicacionComunidad;
import com.example.backend.entity.Rol;
import com.example.backend.entity.TipoPublicacion;
import com.example.backend.entity.Usuario;
import com.example.backend.entity.UsuarioRol;
import com.example.backend.repository.NotificacionRepository;
import com.example.backend.repository.PublicacionComunidadRepository;
import com.example.backend.repository.PreferenciaNotificacionRepository;
import com.example.backend.dto.notificaciones.PreferenciasNotificacionDto;
import org.springframework.security.oauth2.jwt.Jwt;
import com.example.backend.repository.RolRepository;
import com.example.backend.repository.UsuarioRepository;
import com.example.backend.repository.UsuarioRolRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Concurrencia real de las notificaciones: dos «Me gusta» a la vez, cada uno
 * en su transacción. Sin @Transactional (los datos quedan confirmados): solo
 * con -Dtecreview.postgres.real=true contra una base local desechable.
 */
@SpringBootTest
@EnabledIfSystemProperty(named = "tecreview.postgres.real", matches = "true")
@DisplayName("Comunidad: concurrencia de notificaciones (PostgreSQL)")
class NotificacionConcurrenciaPostgresTest {

  @Autowired NotificacionService notificaciones;
  @Autowired LecturaNotificacionesService lectura;
  @Autowired PreferenciaNotificacionRepository preferenciaRepository;
  @Autowired NotificacionRepository notificacionRepository;
  @Autowired PublicacionComunidadRepository publicacionRepository;
  @Autowired UsuarioRepository usuarioRepository;
  @Autowired RolRepository rolRepository;
  @Autowired UsuarioRolRepository usuarioRolRepository;
  @Autowired TransactionTemplate transacciones;

  @Test
  @DisplayName("Dos «Me gusta» simultáneos dejan una sola fila sin leer con cantidad 2")
  void dosMeGustaSimultaneosDejanUnaFila() throws Exception {
    Usuario autor = usuario("Autor");
    Long id = publicacion(autor);
    List<Usuario> actores = List.of(usuario("A"), usuario("B"));
    int[] siguiente = {0};

    List<Object> resultados = ComunidadPostgresIntegrationTest.simultaneos(2, () -> {
      Usuario actor;
      synchronized (siguiente) {
        actor = actores.get(siguiente[0]++);
      }
      return transacciones.execute(estado -> {
        notificaciones.meGusta(actor, publicacionRepository.findById(id).orElseThrow(), null);
        return null;
      });
    });

    resultados.forEach(r -> assertNull(r, "resultado inesperado: " + r));
    List<Notificacion> deAutor = notificacionRepository.findAll().stream()
      .filter(n -> n.getIdDestinatario().equals(autor.getIdUsuario())).toList();
    assertEquals(1, deAutor.size());
    assertEquals(2, deAutor.get(0).getCantidad());
  }

  @Test
  @DisplayName("Guardar las preferencias por primera vez desde dos pestañas a la vez no da 500")
  void primerasPreferenciasSimultaneas() throws Exception {
    for (int ronda = 0; ronda < 10; ronda++) {
      Usuario u = usuario("Preferencias");
      Jwt jwt = ComunidadPostgresIntegrationTest.jwt(u);

      List<Object> resultados = ComunidadPostgresIntegrationTest.simultaneos(2, () ->
        lectura.guardarPreferencias(jwt, new PreferenciasNotificacionDto(true, true, false, true, true)));

      resultados.forEach(r -> assertTrue(r instanceof PreferenciasNotificacionDto, "resultado inesperado: " + r));
      assertTrue(preferenciaRepository.findById(u.getIdUsuario()).isPresent());
    }
  }

  private Long publicacion(Usuario autor) {
    PublicacionComunidad p = new PublicacionComunidad();
    p.setTipo(TipoPublicacion.GENERAL);
    p.setAutor(autor);
    p.setTitulo("Notificaciones " + UUID.randomUUID().toString().substring(0, 8));
    p.setContenido("Contenido");
    return publicacionRepository.save(p).getIdPublicacion();
  }

  private Usuario usuario(String nombre) {
    Rol rol = rolRepository.findByNombre("Usuario registrado").orElseGet(() -> {
      Rol r = new Rol();
      r.setNombre("Usuario registrado");
      r.setDescripcion("Usuario registrado");
      return rolRepository.save(r);
    });
    Usuario u = new Usuario();
    u.setNombre(nombre);
    u.setCorreo("notif_" + UUID.randomUUID() + "@tecreview.test");
    u.setSupabaseUid(UUID.randomUUID().toString());
    u.setRol(rol);
    u.setEstado(true);
    u.setFechaRegistro(LocalDateTime.now());
    u = usuarioRepository.save(u);
    UsuarioRol ur = new UsuarioRol();
    ur.setUsuario(u);
    ur.setRol(rol);
    ur.setEstado(true);
    ur.setFechaAsignacion(LocalDateTime.now());
    usuarioRolRepository.save(ur);
    return u;
  }
}
