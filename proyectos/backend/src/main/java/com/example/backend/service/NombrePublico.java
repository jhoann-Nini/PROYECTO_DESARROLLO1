package com.example.backend.service;

import com.example.backend.entity.Usuario;

/**
 * Nombre que ven los demás en reseñas, foro y notificaciones: el primer nombre
 * y la inicial del siguiente («Juan Pérez» → «Juan P.»). El nombre completo
 * queda para el propio perfil y para los paneles de moderación.
 */
final class NombrePublico {

  private NombrePublico() {
  }

  static String de(Usuario usuario) {
    return usuario == null ? null : abreviar(usuario.getNombre());
  }

  static String abreviar(String nombre) {
    if (nombre == null || nombre.isBlank()) {
      return nombre;
    }
    String[] partes = nombre.trim().split("\\s+");
    if (partes.length == 1) {
      return partes[0];
    }
    String inicial = partes[1].substring(0, partes[1].offsetByCodePoints(0, 1)).toUpperCase(java.util.Locale.ROOT);
    return partes[0] + " " + inicial + ".";
  }
}
