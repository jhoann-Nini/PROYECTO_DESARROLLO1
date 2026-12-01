"use client";

import Link from "next/link";
import { CLASE_FOCO } from "@/components/ui/foco";
import { useResumenNotificaciones } from "@/hooks/useResumenNotificaciones";
import { useIdSesion } from "@/hooks/useHaySesion";

interface PropsCampana {
  compacto?: boolean;
  /**
   * Si la página ya conoce la sesión (la portada), la pasa aquí y la campana
   * no se suscribe a Supabase por su cuenta.
   */
  haySesion?: boolean;
}

/**
 * Campana de la cabecera (fase 5): enlace a /notificaciones con el número
 * sin leer. Sin sesión no se muestra ni consulta nada.
 */
export default function CampanaNotificaciones({ compacto = false, haySesion }: PropsCampana) {
  return haySesion === undefined
    ? <CampanaConSesionPropia compacto={compacto} />
    : <Campana compacto={compacto} cuenta={haySesion ? CUENTA_DE_LA_PAGINA : null} />;
}

/** La página solo dice si hay sesión: al cerrarla, el contador se vacía y no reaparece el número anterior. */
const CUENTA_DE_LA_PAGINA = "pagina";

function CampanaConSesionPropia({ compacto }: { compacto: boolean }) {
  return <Campana compacto={compacto} cuenta={useIdSesion()} />;
}

function Campana({ compacto, cuenta }: { compacto: boolean; cuenta: string | null }) {
  const { resumen } = useResumenNotificaciones(cuenta);
  if (cuenta === null) return null;

  const noLeidas = resumen?.noLeidas ?? 0;
  const nombre = noLeidas > 0 ? `Notificaciones, ${noLeidas} sin leer` : "Notificaciones";
  return (
    <Link
      href="/notificaciones"
      aria-label={nombre}
      title={nombre}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full border bg-transparent text-ink transition-colors hover:bg-surface-muted ${compacto ? "h-10 w-10 border-line" : "h-11 w-11 border-ink"} ${CLASE_FOCO}`}
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9" />
        <path d="M10 20a2 2 0 0 0 4 0" />
      </svg>
      {noLeidas > 0 && (
        <span aria-hidden="true"
          className="absolute -right-1 -top-1 min-w-5 rounded-full bg-[var(--color-brand-solid)] px-1 text-center text-[11px] font-semibold leading-5 text-[var(--color-on-solid)]">
          {noLeidas > 99 ? "99+" : noLeidas}
        </span>
      )}
    </Link>
  );
}
