"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Indica si hay una sesión de Supabase, sin consultar el perfil de negocio.
 * Lo usa la campana de la cabecera: `useSesionTecReview` sincroniza el
 * perfil con el backend en cada instancia, y la cabecera está en todas las
 * páginas junto a otros componentes que ya lo usan.
 */
export function useHaySesion(): boolean {
  return useIdSesion() !== null;
}

/** La cuenta de la sesión (id de Supabase), o null sin sesión: cambia al cambiar de cuenta. */
export function useIdSesion(): string | null {
  const [idSesion, setIdSesion] = useState<string | null>(null);

  useEffect(() => {
    let montado = true;
    let suscripcion: { unsubscribe: () => void } | null = null;
    try {
      const supabase = createClient();
      const { data } = supabase.auth.onAuthStateChange((_evento, session) => {
        if (montado) setIdSesion(cuenta(session));
      });
      suscripcion = data.subscription;
      supabase.auth
        .getSession()
        .then(({ data: { session } }) => {
          if (montado) setIdSesion(cuenta(session));
        })
        .catch(() => {
          if (montado) setIdSesion(null);
        });
    } catch {
      // Sin cliente de Supabase no hay sesión: se queda en false.
    }
    return () => {
      montado = false;
      suscripcion?.unsubscribe();
    };
  }, []);

  return idSesion;
}

function cuenta(session: { access_token?: string; user?: { id?: string } } | null): string | null {
  if (!session?.access_token) return null;
  return session.user?.id ?? "sesion";
}
