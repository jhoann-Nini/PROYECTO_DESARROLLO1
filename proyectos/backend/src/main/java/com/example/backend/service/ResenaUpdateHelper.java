
package com.example.backend.service;

import com.example.backend.dto.ResenaRequest;
import com.example.backend.entity.EstadoModeracion;
import com.example.backend.entity.Resena;
import com.example.backend.entity.Usuario;
import com.example.backend.entity.Producto;
import com.example.backend.repository.ResenaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ResenaUpdateHelper {

  private final ResenaRepository resenaRepository;
  private final ResenaModerationService resenaModerationService;
  private final ReincidenciaService reincidenciaService;
  private final RegistroDecisionModeracionService registroDecisionModeracionService;
  private final ResenaEtiquetasService resenaEtiquetasService;

  public ResenaUpdateHelper(
    ResenaRepository resenaRepository,
    ResenaModerationService resenaModerationService,
    ReincidenciaService reincidenciaService,
    RegistroDecisionModeracionService registroDecisionModeracionService,
    ResenaEtiquetasService resenaEtiquetasService) {
    this.reincidenciaService = reincidenciaService;
    this.resenaEtiquetasService = resenaEtiquetasService;

    this.resenaRepository = resenaRepository;
    this.resenaModerationService = resenaModerationService;
    this.registroDecisionModeracionService = registroDecisionModeracionService;
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public Resena actualizarResenaExistente(
    ResenaRequest request,
    Usuario usuario,
    Producto producto,
    String comentarioLimpio) {

    // Recuperar la reseña activa que provocó el conflicto de unicidad.
    Resena existente = resenaRepository
      .findByUsuarioIdUsuarioAndProductoIdProductoAndEstadoTrue(
        usuario.getIdUsuario(),
        producto.getIdProducto())
      .orElseThrow(() -> new IllegalStateException(
        "Reseña activa no encontrada tras violación de unicidad"));

    ResenaEtiquetasService.EtiquetasValidadas etiquetas = resenaEtiquetasService.preparar(
      producto, existente.getIdResena(), request.etiquetas());

    existente.setComentario(comentarioLimpio);
    existente.setPuntuacion(request.puntuacion());

    EstadoModeracion estadoAnterior = existente.getEstadoModeracion();
    DecisionModeracionResena decision = resenaModerationService.evaluarParaResena(
      comentarioLimpio,
      resenaRepository.comentariosDeOtrasResenasDelAutor(
        usuario.getIdUsuario(), existente.getIdResena()));
    if (reincidenciaService.requiereRevisionPrevia(usuario.getIdUsuario())) {
      decision = new DecisionModeracionResena(decision.riesgo(), EstadoModeracion.PENDIENTE,
        ("CONTENCION_CRITICA".equals(decision.etapa()) ? "CONTENCION_CRITICA" : "REVISION_PREVIA_REINCIDENCIA"),
          decision.motivos(), decision.segundaValidacionSuperada());
    } else if (estadoAnterior == EstadoModeracion.PENDIENTE || estadoAnterior == EstadoModeracion.RECHAZADA) {
      decision = new DecisionModeracionResena(decision.riesgo(), EstadoModeracion.PENDIENTE,
        ("CONTENCION_CRITICA".equals(decision.etapa()) ? "CONTENCION_CRITICA" : "REVISION_HUMANA"),
          decision.motivos(), decision.segundaValidacionSuperada());
    }
    existente.setEstadoModeracion(decision.estado());

    Resena guardada = resenaRepository.saveAndFlush(existente);
    registroDecisionModeracionService.registrar(guardada, decision);
    resenaEtiquetasService.aplicar(guardada, etiquetas);
    return guardada;
  }
}
