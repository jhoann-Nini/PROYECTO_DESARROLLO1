"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CLASE_FOCO } from "@/components/ui/foco";

const ICONO_INICIO = (
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    d="M3 10.5 12 3l9 7.5M5.25 9.75V20.25h5.25v-5.25h3v5.25h5.25V9.75"
  />
);

const ICONO_CATALOGO = (
  <>
    <rect x="3.75" y="3.75" width="7" height="7" rx="1.5" />
    <rect x="13.25" y="3.75" width="7" height="7" rx="1.5" />
    <rect x="3.75" y="13.25" width="7" height="7" rx="1.5" />
    <rect x="13.25" y="13.25" width="7" height="7" rx="1.5" />
  </>
);

const ICONO_COMPARADOR = (
  <>
    <path strokeLinecap="round" d="M12 3.75v16.5" />
    <path strokeLinecap="round" d="M4.5 8.25h15" />
    <path strokeLinecap="round" d="M4.5 15.75h15" />
  </>
);

const ICONO_COMUNIDAD = (
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    d="M4.5 5.25h15a.75.75 0 0 1 .75.75v9a.75.75 0 0 1-.75.75H12l-4.5 4.5v-4.5h-3a.75.75 0 0 1-.75-.75V6a.75.75 0 0 1 .75-.75Z"
  />
);

const ICONO_MAS = <path strokeLinecap="round" d="M4.5 7h15M4.5 12h15M4.5 17h15" />;

interface ItemNavegacion {
  href: string;
  etiqueta: string;
  icono: React.ReactNode;
}

const ITEMS: ItemNavegacion[] = [
  { href: "/", etiqueta: "Inicio", icono: ICONO_INICIO },
  { href: "/productos", etiqueta: "Catálogo", icono: ICONO_CATALOGO },
  { href: "/comparador", etiqueta: "Comparador", icono: ICONO_COMPARADOR },
  { href: "/comunidad", etiqueta: "Comunidad", icono: ICONO_COMUNIDAD },
];

const ITEMS_MAS = [
  { href: "/resenas", etiqueta: "Reseñas" },
  { href: "/blog", etiqueta: "Blog" },
  { href: "/favoritos", etiqueta: "Favoritos" },
  { href: "/perfil", etiqueta: "Perfil" },
];

function Icono({ children }: { children: React.ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
      {children}
    </svg>
  );
}

function claseItem(activo: boolean): string {
  return `flex min-h-14 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-card py-2 text-center text-[11px] font-medium normal-case tracking-normal transition-colors ${CLASE_FOCO} ${
    activo ? "bg-surface-2 text-ink" : "text-subtle hover:bg-surface-muted hover:text-ink"
  }`;
}

export default function BottomNav() {
  const rutaActual = usePathname();
  const [masAbierto, setMasAbierto] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const botonMasRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!masAbierto) return;

    function manejarTecla(evento: KeyboardEvent) {
      if (evento.key !== "Escape") return;
      setMasAbierto(false);
      botonMasRef.current?.focus();
    }
    function manejarToque(evento: PointerEvent) {
      if (!navRef.current?.contains(evento.target as Node)) setMasAbierto(false);
    }

    window.addEventListener("keydown", manejarTecla);
    document.addEventListener("pointerdown", manejarToque);
    return () => {
      window.removeEventListener("keydown", manejarTecla);
      document.removeEventListener("pointerdown", manejarToque);
    };
  }, [masAbierto]);

  return (
    <nav
      ref={navRef}
      aria-label="Navegación principal móvil"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-dotted border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 items-stretch gap-1 px-2 py-2">
        {ITEMS.map((item) => (
          <li key={item.href} className="min-w-0">
            <Link
              href={item.href}
              aria-current={rutaActual === item.href ? "page" : undefined}
              onClick={() => setMasAbierto(false)}
              className={claseItem(rutaActual === item.href)}
            >
              <Icono>{item.icono}</Icono>
              {item.etiqueta}
            </Link>
          </li>
        ))}
        <li className="min-w-0">
          <button
            ref={botonMasRef}
            type="button"
            aria-expanded={masAbierto}
            aria-controls="menu-movil-mas"
            onClick={() => setMasAbierto((abierto) => !abierto)}
            className={claseItem(masAbierto || ITEMS_MAS.some((item) => item.href === rutaActual))}
          >
            <Icono>{ICONO_MAS}</Icono>
            Más
          </button>
          <ul
            id="menu-movil-mas"
            hidden={!masAbierto}
            className="absolute bottom-full right-2 mb-2 w-48 rounded-card border border-line bg-paper p-2"
          >
            {masAbierto &&
              ITEMS_MAS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={rutaActual === item.href ? "page" : undefined}
                    onClick={() => setMasAbierto(false)}
                    className={`flex min-h-11 items-center rounded-card px-3 text-sm font-medium ${CLASE_FOCO} ${
                      rutaActual === item.href ? "bg-surface-2 text-ink" : "text-ink hover:bg-surface-muted"
                    }`}
                  >
                    {item.etiqueta}
                  </Link>
                </li>
              ))}
          </ul>
        </li>
      </ul>
    </nav>
  );
}
