package com.example.backend.controller;

import com.example.backend.dto.EtiquetaExperienciaPublicaResponse;
import com.example.backend.service.EtiquetaExperienciaService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Etiquetas activas de una categoría para el formulario de reseñas (fase 2).
 * Público: lo cubre la regla {@code GET /api/categorias/**} de SecurityConfig.
 */
@RestController
@RequestMapping("/api/categorias")
public class EtiquetasCategoriaController {

  private final EtiquetaExperienciaService service;

  public EtiquetasCategoriaController(EtiquetaExperienciaService service) {
    this.service = service;
  }

  @GetMapping("/{idCategoria}/etiquetas-experiencia")
  public List<EtiquetaExperienciaPublicaResponse> listar(@PathVariable Long idCategoria) {
    return service.listarActivasDeCategoria(idCategoria);
  }
}
