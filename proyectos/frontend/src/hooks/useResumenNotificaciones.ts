"use client";

import { useCallback, useEffect, useState } from "react";
import { obtenerResumenNotificaciones } from "@/services/api";
import type { ResumenNotificaciones } from "@/types/notificaciones";

/** Cada cuánto se actualiza la campana mientras hay sesión. */
export const INTERVALO_RESUMEN_NOTIFICACIONES_MS = 60_000;

/**
 * Fase 5: contador de notificaciones sin leer, como el de pendientes de
 * moderación. Solo consulta con `habilitado` (hay sesión): al habilitarse,
 * cada minuto y al llamar a `recargar`. Devuelve null mientras carga, si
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
    return () => clearInterval(id);
  }, [habilitado, recargar]);

  return { resumen: habilitado ? resumen : null, recargar };
}
