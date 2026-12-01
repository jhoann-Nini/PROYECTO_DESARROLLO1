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
 * moderación. `cuenta` identifica la sesión (null sin sesión). Solo consulta
 * con sesión: al empezar, cada minuto, al llamar a `recargar` y cuando una
 * página dispara EVENTO_NOTIFICACIONES_CAMBIARON (por ejemplo, tras marcar
 * como leídas). Devuelve null mientras carga, si falla o sin sesión: el
 * contador es una ayuda y su fallo no bloquea nada. El número se guarda con
 * su cuenta, así que al cambiar de cuenta, o al cerrar y abrir sesión, no se
 * muestra el de antes.
 */
export function useResumenNotificaciones(cuenta: string | null): {
  resumen: ResumenNotificaciones | null;
  recargar: () => void;
} {
  const [estado, setEstado] = useState<{ cuenta: string; resumen: ResumenNotificaciones } | null>(null);
  const [version, setVersion] = useState(0);
  const habilitado = cuenta !== null;

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  // Al cerrar sesión se olvida el número (ajuste durante el render, como recomienda React, no en un efecto):
  // si después vuelve la misma cuenta de la página, no reaparece el de antes.
  const [cuentaAnterior, setCuentaAnterior] = useState(cuenta);
  if (cuenta !== cuentaAnterior) {
    setCuentaAnterior(cuenta);
    if (cuenta === null) setEstado(null);
  }

  useEffect(() => {
    if (cuenta === null) return;
    let activo = true;
    obtenerResumenNotificaciones()
      .then((datos) => {
        if (activo) setEstado({ cuenta, resumen: datos });
      })
      .catch(() => {
        if (activo) setEstado(null);
      });
    return () => {
      activo = false;
    };
  }, [cuenta, version]);

  useEffect(() => {
    if (!habilitado) return;
    const id = setInterval(recargar, INTERVALO_RESUMEN_NOTIFICACIONES_MS);
    window.addEventListener(EVENTO_NOTIFICACIONES_CAMBIARON, recargar);
    return () => {
      clearInterval(id);
      window.removeEventListener(EVENTO_NOTIFICACIONES_CAMBIARON, recargar);
    };
  }, [habilitado, recargar]);

  return { resumen: estado !== null && estado.cuenta === cuenta ? estado.resumen : null, recargar };
}
