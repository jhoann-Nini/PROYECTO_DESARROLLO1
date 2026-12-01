"use client";

import { useCallback, useEffect, useState } from "react";
import { obtenerResumenNotificaciones } from "@/services/api";
import type { ResumenNotificaciones } from "@/types/notificaciones";

/** Cada cuánto se actualiza la campana mientras hay sesión. */
export const INTERVALO_RESUMEN_NOTIFICACIONES_MS = 60_000;

/** Evento de `window` con el que una página avisa que marcó notificaciones; la campana se recarga. */
export const EVENTO_NOTIFICACIONES_CAMBIARON = "tecreview:notificaciones";

export function avisarCambioNotificaciones(): void {
  window.dispatchEvent(new Event(EVENTO_NOTIFICACIONES_CAMBIARON));
}

/**
 * Fase 5: contador de notificaciones sin leer, como el de pendientes de
 * moderación. Solo consulta con `habilitado` (hay sesión): al habilitarse,
 * cada minuto, al llamar a `recargar` y cuando una página dispara
 * EVENTO_NOTIFICACIONES_CAMBIARON (por ejemplo, tras marcar como leídas). Devuelve null mientras carga, si
 * falla o si está deshabilitado: el contador es una ayuda y su fallo no
 * bloquea nada.
 */
export function useResumenNotificaciones(habilitado: boolean): {
  resumen: ResumenNotificaciones | null;
  recargar: () => void;
} {
  const [resumen, setResumen] = useState<ResumenNotificaciones | null>(null);
  const [version, setVersion] = useState(0);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (!habilitado) return;
    let activo = true;
    obtenerResumenNotificaciones()
      .then((datos) => {
        if (activo) setResumen(datos);
      })
      .catch(() => {
        if (activo) setResumen(null);
      });
    return () => {
      activo = false;
    };
  }, [habilitado, version]);

  useEffect(() => {
    if (!habilitado) return;
    const id = setInterval(recargar, INTERVALO_RESUMEN_NOTIFICACIONES_MS);
    window.addEventListener(EVENTO_NOTIFICACIONES_CAMBIARON, recargar);
    return () => {
      clearInterval(id);
      window.removeEventListener(EVENTO_NOTIFICACIONES_CAMBIARON, recargar);
    };
  }, [habilitado, recargar]);

  return { resumen: habilitado ? resumen : null, recargar };
}
