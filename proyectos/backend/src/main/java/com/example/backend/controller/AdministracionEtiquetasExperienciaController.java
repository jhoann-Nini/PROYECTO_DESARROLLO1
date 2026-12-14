package com.example.backend.controller;

import com.example.backend.dto.CrearEtiquetaExperienciaRequest;
import com.example.backend.dto.EtiquetaExperienciaResponse;
import com.example.backend.service.EtiquetaExperienciaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Etiquetas de experiencia (fase 2 del comparador). Bajo /api/admin/**:
 * SecurityConfig la restringe a administradores y el servicio lo revalida.
 */
@RestController
@RequestMapping("/api/admin/etiquetas-experiencia")
public class AdministracionEtiquetasExperienciaController {

  private final EtiquetaExperienciaService service;

  public AdministracionEtiquetasExperienciaController(EtiquetaExperienciaService service) {
    this.service = service;
  }

  @GetMapping
  public List<EtiquetaExperienciaResponse> listar(
      @RequestParam(required = false) Long idCategoria,
      @RequestParam(required = false) String estado,
      @AuthenticationPrincipal Jwt jwt) {
    return service.listar(idCategoria, estado, jwt);
  }

  @PostMapping
  public ResponseEntity<EtiquetaExperienciaResponse> crear(
      @Valid @RequestBody CrearEtiquetaExperienciaRequest request, @AuthenticationPrincipal Jwt jwt) {
    return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(request, jwt));
  }

  @PutMapping("/{idEtiqueta}")
  public EtiquetaExperienciaResponse actualizar(
      @PathVariable Long idEtiqueta,
      @Valid @RequestBody CrearEtiquetaExperienciaRequest request,
      @AuthenticationPrincipal Jwt jwt) {
    return service.actualizar(idEtiqueta, request, jwt);
  }

  @PutMapping("/{idEtiqueta}/desactivar")
  public EtiquetaExperienciaResponse desactivar(@PathVariable Long idEtiqueta, @AuthenticationPrincipal Jwt jwt) {
    return service.desactivar(idEtiqueta, jwt);
  }
}

