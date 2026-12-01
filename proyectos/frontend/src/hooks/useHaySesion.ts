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
  const [haySesion, setHaySesion] = useState(false);

  useEffect(() => {
    let montado = true;
    let suscripcion: { unsubscribe: () => void } | null = null;
    try {
      const supabase = createClient();
      const { data } = supabase.auth.onAuthStateChange((_evento, session) => {
        if (montado) setHaySesion(Boolean(session?.access_token));
      });
      suscripcion = data.subscription;
      supabase.auth
        .getSession()
        .then(({ data: { session } }) => {
          if (montado) setHaySesion(Boolean(session?.access_token));
        })
        .catch(() => {
          if (montado) setHaySesion(false);
        });
    } catch {
      // Sin cliente de Supabase no hay sesión: se queda en false.
    }
    return () => {
      montado = false;
      suscripcion?.unsubscribe();
    };
  }, []);

  return haySesion;
}
