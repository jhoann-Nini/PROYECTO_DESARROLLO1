package com.example.backend.dto.notificaciones;

import java.util.List;

/** Página por cursor; {@code nextCursor} es nulo en la última. */
public record PaginaNotificaciones(List<NotificacionResponse> items, String nextCursor) {
}
