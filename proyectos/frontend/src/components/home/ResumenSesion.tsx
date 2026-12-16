"use client";

import Link from "next/link";
import { CLASE_FOCO } from "@/components/ui/foco";
import type { UsuarioSesion } from "@/types/producto";

interface ResumenSesionProps {
  cargando: boolean;
  usuario: UsuarioSesion | null;
  error: string | null;
  esAdmin: boolean;
  esRepresentante: boolean;
  onAbrirAuth: () => void;
  onCerrarSesion: () => void;
  onReintentar: () => void;
  onAbrirAdmin: () => void;
}

export default function ResumenSesion({
  cargando,
  usuario,
  error,
  esAdmin,
  esRepresentante,
  onAbrirAuth,
  onCerrarSesion,
  onReintentar,
  onAbrirAdmin,
}: ResumenSesionProps) {
  const colorPunto = esAdmin
    ? "bg-[var(--color-star)]"
    : esRepresentante
      ? "bg-[var(--color-brand-solid)]"
      : "bg-[var(--color-positive)]";

  return (
    <div className="flex min-w-0 items-center gap-2">
      {error && (
        <span
          role="alert"
          className="inline-flex items-center gap-1.5 rounded-card border border-line bg-surface-2 px-2 py-1 text-[11px] font-medium text-ink"
        >
          <span className="sr-only lg:not-sr-only lg:max-w-[16rem] lg:truncate">
            ⚠️ {error}
          </span>
          <span aria-hidden="true" className="lg:hidden">
            ⚠️
          </span>
          <button
            type="button"
            onClick={onReintentar}
            title="Reintentar verificación con el servidor"
            className="cursor-pointer font-medium text-brand-blue underline hover:no-underline"
          >
            Reintentar
          </button>
        </span>
      )}

      {esAdmin && (
        <a
          href="#administracion"
          onClick={(evento) => {
            evento.preventDefault();
            onAbrirAdmin();
          }}
          aria-label="Panel de administración"
          title="Panel de administración (Rol verificado en servidor)"
          className="hidden cursor-pointer items-center gap-1.5 sm:inline-flex rounded-card border border-line bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
        >
          <span
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-star"
            aria-hidden="true"
          />
          Administración
        </a>
      )}

      {cargando ? (
        <span
          aria-live="polite"
          className="animate-pulse px-2 py-1 text-xs text-subtle"
        >
          Verificando...
        </span>
      ) : usuario ? (
        <div className="flex min-w-0 items-center gap-2">
          {/* En el móvil no caben el nombre ni «Cerrar sesión»: están en el perfil. */}
          <Link
            href="/perfil"
            aria-label="Ver mi perfil"
            title="Ver mi perfil"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-sm font-medium uppercase text-ink sm:hidden ${CLASE_FOCO}`}
          >
            <span aria-hidden="true">{usuario.nombre.trim().charAt(0) || "?"}</span>
          </Link>
          <span className="hidden min-w-0 items-center gap-1.5 rounded-full border border-hairline bg-canvas px-2.5 py-1 text-xs font-medium text-ink sm:flex">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${colorPunto}`}
              aria-hidden="true"
            />
            <span className="max-w-[8rem] truncate">{usuario.nombre}</span>
            {usuario.rol && (
              <span className="hidden text-[10px] font-normal text-subtle md:inline">
                • {usuario.rol}
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={onCerrarSesion}
            title="Cerrar sesión"
            className="hidden cursor-pointer text-xs text-subtle transition-colors hover:text-ink sm:inline"
          >
            Cerrar sesión
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onAbrirAuth}
          aria-label="Iniciar sesión"
          title="Iniciar sesión"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-transparent text-ink transition-colors hover:border-ink"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20a7 7 0 0 1 14 0" />
          </svg>
        </button>
      )}
    </div>
  );
}
