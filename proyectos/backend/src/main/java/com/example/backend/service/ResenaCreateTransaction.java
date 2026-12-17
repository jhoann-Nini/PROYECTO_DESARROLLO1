
package com.example.backend.service;

import com.example.backend.dto.ResenaRequest;
import com.example.backend.dto.ResenaResponse;
import com.example.backend.entity.EstadoModeracion;
import com.example.backend.entity.Producto;
import com.example.backend.entity.Resena;
import com.example.backend.entity.Usuario;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.exception.TooManyRequestsException;
import com.example.backend.repository.ProductoRepository;
import com.example.backend.repository.ResenaRepository;
import com.example.backend.repository.UsuarioRepository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ResenaCreateTransaction {

  private final ResenaRepository resenaRepository;
  private final ProductoRepository productoRepository;
  private final UsuarioService usuarioService;
  private final UsuarioRepository usuarioRepository;
  private final ResenaModerationService resenaModerationService;
  private final ReincidenciaService reincidenciaService;
  private final RegistroDecisionModeracionService registroDecisionModeracionService;
  private final ResenaEtiquetasService resenaEtiquetasService;

  public ResenaCreateTransaction(
    ResenaRepository resenaRepository,
    ProductoRepository productoRepository,
    UsuarioService usuarioService,
    UsuarioRepository usuarioRepository,
    ResenaModerationService resenaModerationService,
    ReincidenciaService reincidenciaService,
    RegistroDecisionModeracionService registroDecisionModeracionService,
    ResenaEtiquetasService resenaEtiquetasService) {
    this.reincidenciaService = reincidenciaService;
    this.resenaEtiquetasService = resenaEtiquetasService;

    this.resenaRepository = resenaRepository;
    this.productoRepository = productoRepository;
    this.usuarioService = usuarioService;
    this.usuarioRepository = usuarioRepository;
    this.resenaModerationService = resenaModerationService;
    this.registroDecisionModeracionService = registroDecisionModeracionService;
  }

  /**
   * Crea una reseña nueva o actualiza la existente (upsert).
   * Se ejecuta dentro de una transacción REQUIRED.
   * En caso de crear una reseña nueva, aplica el límite
   * de 5 reseñas por hora.
   */
  @Transactional
  public ResenaResponse crearOActualizar(ResenaRequest request, Jwt jwt) {

    // Obtener usuario a partir del JWT.
    Usuario usuario = usuarioService.obtenerUsuarioDesdeJwt(jwt);

    if (!Boolean.TRUE.equals(usuario.getEstado())) {
      throw new ResponseStatusException(
        HttpStatus.FORBIDDEN,
        "Usuario inactivo o suspendido."
      );
    }

    // Caso 6: con bloqueo por reincidencia no se crea ni se edita.
    reincidenciaService.verificarPuedePublicar(usuario.getIdUsuario());
    boolean revisionPrevia = reincidenciaService.requiereRevisionPrevia(usuario.getIdUsuario());

    // Obtener y validar producto.
    Producto producto = productoRepository.findById(request.idProducto())
      .filter(p -> Boolean.TRUE.equals(p.getEstado()))
      .orElseThrow(() -> new ResourceNotFoundException(
        "Producto no encontrado con id " + request.idProducto()
      ));

    // Buscar reseña activa existente.
    Optional<Resena> existenteOpt = resenaRepository
      .findByUsuarioIdUsuarioAndProductoIdProductoAndEstadoTrue(
        usuario.getIdUsuario(),
        producto.getIdProducto()
      );

    if (existenteOpt.isPresent() && Boolean.TRUE.equals(request.soloCrear())) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, ResenaService.MENSAJE_RESENA_EXISTENTE);
    }

    // Fase 3: las etiquetas se validan antes de tocar la reseña (null = sin cambios).
    ResenaEtiquetasService.EtiquetasValidadas etiquetas = resenaEtiquetasService.preparar(
      producto, existenteOpt.map(Resena::getIdResena).orElse(null), request.etiquetas());

    Resena resena;
    DecisionModeracionResena decision;

    if (existenteOpt.isPresent()) {

      // Actualización: no consume cupo ni altera fechaCreacion.
      resena = existenteOpt.get();

      String comentario = request.comentario().trim();

      resena.setComentario(comentario);
      resena.setPuntuacion(request.puntuacion());

      EstadoModeracion estadoAnterior = resena.getEstadoModeracion();
      decision = resenaModerationService.evaluarParaResena(
        comentario,
        resenaRepository.comentariosDeOtrasResenasDelAutor(
          usuario.getIdUsuario(), resena.getIdResena()));
      if (revisionPrevia) {
        decision = new DecisionModeracionResena(decision.riesgo(), EstadoModeracion.PENDIENTE,
          ("CONTENCION_CRITICA".equals(decision.etapa()) ? "CONTENCION_CRITICA" : "REVISION_PREVIA_REINCIDENCIA"),
          decision.motivos(), decision.segundaValidacionSuperada());
      } else if (estadoAnterior == EstadoModeracion.PENDIENTE || estadoAnterior == EstadoModeracion.RECHAZADA) {
        decision = new DecisionModeracionResena(decision.riesgo(), EstadoModeracion.PENDIENTE,
          ("CONTENCION_CRITICA".equals(decision.etapa()) ? "CONTENCION_CRITICA" : "REVISION_HUMANA"),
          decision.motivos(), decision.segundaValidacionSuperada());
      }
      resena.setEstadoModeracion(decision.estado());

    } else {

      // Creación: serializar por usuario para evitar
      // que la concurrencia supere el límite establecido.
      usuarioRepository.findByIdForUpdate(usuario.getIdUsuario());

      // Verificar cuota de 5 nuevas reseñas en los últimos 60 minutos.
      LocalDateTime ventanaInicio = LocalDateTime.now().minusMinutes(60);

      long nuevasEnVentana = resenaRepository.countNuevasResenasEnVentana(
        usuario.getIdUsuario(),
        ventanaInicio
      );

      if (nuevasEnVentana >= ResenaService.MAX_RESENAS_POR_HORA) {
        throw new TooManyRequestsException(
          ResenaService.MENSAJE_LIMITE_RESENAS
        );
      }

      resena = new Resena();
      resena.setUsuario(usuario);
      resena.setProducto(producto);
      resena.setEstado(true);
      resena.setFechaCreacion(LocalDateTime.now());

      String comentario = request.comentario().trim();

      resena.setComentario(comentario);
      resena.setPuntuacion(request.puntuacion());

      decision = resenaModerationService.evaluarParaResena(
        comentario,
        resenaRepository.comentariosDeOtrasResenasDelAutor(usuario.getIdUsuario(), null));
      if (revisionPrevia) {
        decision = new DecisionModeracionResena(decision.riesgo(), EstadoModeracion.PENDIENTE,
          "REVISION_PREVIA_REINCIDENCIA", decision.motivos(), decision.segundaValidacionSuperada());
      }
      resena.setEstadoModeracion(decision.estado());
    }

    // Guardar y forzar flush para detectar posibles conflictos de unicidad.
    Resena guardada = resenaRepository.saveAndFlush(resena);
    registroDecisionModeracionService.registrar(guardada, decision);
    resenaEtiquetasService.aplicar(guardada, etiquetas);

    return new ResenaResponse(
      guardada.getIdResena(),
      guardada.getProducto().getIdProducto(),
      guardada.getProducto().getNombre(),
      guardada.getUsuario().getIdUsuario(),
      NombrePublico.de(guardada.getUsuario()),
      guardada.getComentario(),
      guardada.getPuntuacion(),
      guardada.getFechaCreacion(),
      guardada.getEstado(),
      guardada.getEstadoModeracion(),
      resenaEtiquetasService.deResena(guardada.getIdResena())
    );
  }
}
