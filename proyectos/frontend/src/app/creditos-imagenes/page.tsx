import type { Metadata } from "next";
import { ATRIBUCIONES_IMAGENES } from "@/data/atribucionImagenes";

export const metadata: Metadata = {
  title: "Créditos de imágenes | TecReview",
  description: "Autoría y licencia de las fotografías de producto que usa TecReview.",
};

/** Atribución de las imágenes con licencia libre: se muestra aquí, no bajo cada foto. */
export default function CreditosImagenesPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <h1 className="text-2xl font-medium uppercase tracking-normal text-ink sm:text-3xl">
          Créditos de imágenes
        </h1>
        <p className="mt-3 text-sm text-subtle">
          Estas fotografías se publican con licencias que piden citar a su autor. Cada una enlaza a
          su página de origen y a su licencia.
        </p>
      </header>

      <ul className="mt-8 divide-y divide-line rounded-card border border-line bg-paper">
        {ATRIBUCIONES_IMAGENES.map((a) => (
          <li key={a.urlImagen} className="flex gap-4 p-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-card border border-line bg-foto p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.urlImagen} alt="" loading="lazy" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0 text-xs leading-relaxed text-ink">
              <p>
                <a
                  href={a.paginaOrigen}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  {a.autor} · {a.fuente}
                  {a.titulo ? ` · ${a.titulo}` : ""}
                </a>
              </p>
              <p className="text-subtle">
                Licencia{" "}
                <a
                  href={a.urlLicencia}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  {a.licencia}
                </a>
                . {a.cambios}
                {a.nota ? ` ${a.nota}` : ""}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
