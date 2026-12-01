package com.example.backend.controller;

import com.example.backend.dto.notificaciones.MarcadasResponse;
import com.example.backend.dto.notificaciones.PaginaNotificaciones;
import com.example.backend.dto.notificaciones.PreferenciasNotificacionDto;
import com.example.backend.dto.notificaciones.ResumenNotificacionesResponse;
import com.example.backend.service.LecturaNotificacionesService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Notificaciones de la comunidad (fase 5). Todo exige sesión (anyRequest().authenticated() en SecurityConfig). */
@RestController
@RequestMapping("/api/notificaciones")
public class NotificacionesController {

  private final LecturaNotificacionesService servicio;

  public NotificacionesController(LecturaNotificacionesService servicio) {
    this.servicio = servicio;
  }

  @GetMapping
  public PaginaNotificaciones listar(@AuthenticationPrincipal Jwt jwt, @RequestParam(required = false) String cursor,
      @RequestParam(required = false) Integer limite) {
    return servicio.listar(jwt, cursor, limite);
  }

  @GetMapping("/resumen")
  public ResumenNotificacionesResponse resumen(@AuthenticationPrincipal Jwt jwt) {
    return servicio.resumen(jwt);
  }

  @PutMapping("/{id}/leida")
  public ResponseEntity<Void> marcarLeida(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
    servicio.marcarLeida(jwt, id);
    return ResponseEntity.noContent().build();
  }

  @PutMapping("/leidas")
  public MarcadasResponse marcarTodas(@AuthenticationPrincipal Jwt jwt) {
    return servicio.marcarTodas(jwt);
  }

  @GetMapping("/preferencias")
  public PreferenciasNotificacionDto preferencias(@AuthenticationPrincipal Jwt jwt) {
    return servicio.preferencias(jwt);
  }

  @PutMapping("/preferencias")
  public PreferenciasNotificacionDto guardarPreferencias(@AuthenticationPrincipal Jwt jwt,
      @RequestBody PreferenciasNotificacionDto cambios) {
    return servicio.guardarPreferencias(jwt, cambios);
  }
}
