import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClassName } from "@/components/ui/Button";
import {
  ARTICULOS_BLOG,
  calcularMinutosLectura,
  obtenerArticuloPorSlug,
} from "@/data/blog";

interface ArticuloPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ARTICULOS_BLOG.map((articulo) => ({ slug: articulo.slug }));
}

export async function generateMetadata({
  params,
}: ArticuloPageProps): Promise<Metadata> {
  const { slug } = await params;
  const articulo = obtenerArticuloPorSlug(slug);

  if (!articulo) {
    return { title: "Guía no encontrada | TecReview" };
  }

  return {
    title: `${articulo.titulo} | Blog de TecReview`,
    description: articulo.extracto,
  };
}

function formatearFecha(valor: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "long",
  }).format(new Date(`${valor}T12:00:00`));
}

export default async function ArticuloBlogPage({ params }: ArticuloPageProps) {
  const { slug } = await params;
  const articulo = obtenerArticuloPorSlug(slug);

  if (!articulo) {
    notFound();
  }

  const relacionados = ARTICULOS_BLOG.filter(
    (item) => item.slug !== articulo.slug,
  ).slice(0, 2);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav
        aria-label="Migas de pan"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-subtle"
      >
        <Link
          href="/blog"
          className="transition-colors hover:text-brand-blue"
        >
          Blog
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-ink">
          {articulo.categoriaEtiqueta}
        </span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <article>
          <header>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-normal">
              <Link
                href={`/categorias/${articulo.categoriaSlug}`}
                className="rounded-full bg-brand-blue/10 px-2.5 py-1 text-brand-blue transition-colors hover:bg-brand-blue/15"
              >
                {articulo.categoriaEtiqueta}
              </Link>
              <span className="text-subtle">
                {calcularMinutosLectura(articulo)} min de lectura
              </span>
            </div>

            <h1 className="mt-4 max-w-3xl text-3xl font-medium uppercase leading-tight tracking-normal text-ink sm:text-4xl">
              {articulo.titulo}
            </h1>

            <p className="mt-3 max-w-2xl text-base leading-relaxed text-subtle">
              {articulo.extracto}
            </p>

            <p className="mt-4 text-xs text-subtle">
              Publicado el {formatearFecha(articulo.fecha)} · Contenido
              editorial de TecReview
            </p>
          </header>

          <aside className="mt-6 rounded-card border border-line bg-paper p-4">
            <h2 className="text-xs font-medium uppercase tracking-normal text-brand-blue">
              Puntos clave
            </h2>
            <ul className="mt-2 space-y-2">
              {articulo.puntosClave.map((punto) => (
                <li
                  key={punto}
                  className="flex gap-2 text-sm leading-relaxed text-ink"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-solid"
                  />
                  {punto}
                </li>
              ))}
            </ul>
          </aside>

          <div className="mt-8 space-y-8">
            {articulo.secciones.map((seccion) => (
              <section key={seccion.titulo}>
                <h2 className="text-xl font-medium uppercase tracking-normal text-ink">
                  {seccion.titulo}
                </h2>
                <div className="mt-3 space-y-3">
                  {seccion.parrafos.map((parrafo) => (
                    <p
                      key={parrafo}
                      className="text-sm leading-7 text-text-body"
                    >
                      {parrafo}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <section className="mt-10 rounded-card border border-brand-blue/30 bg-brand-blue/5 p-5">
            <p className="text-[11px] font-medium uppercase tracking-normal text-brand-blue">
              Ejemplo aplicado
            </p>
            <h2 className="mt-2 text-lg font-medium uppercase text-ink">
              {articulo.casoPractico.titulo}
            </h2>
            <p className="mt-2 text-sm leading-7 text-text-body">
              {articulo.casoPractico.descripcion}
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-medium uppercase tracking-normal text-ink">
              Errores que conviene evitar
            </h2>
            <ul className="mt-3 space-y-2">
              {articulo.erroresFrecuentes.map((error) => (
                <li
                  key={error}
                  className="flex gap-2 text-sm leading-7 text-text-body"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-solid"
                  />
                  {error}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 rounded-card border border-line bg-paper p-5">
            <h2 className="text-lg font-medium uppercase tracking-normal text-ink">
              Lista de comprobación
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-subtle">
              Antes de elegir, comprueba estos puntos con la ficha y la documentación del modelo.
            </p>
            <ul className="mt-4 space-y-3">
              {articulo.listaVerificacion.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-brand-blue/50 text-[10px] text-brand-blue"
                  >
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <footer className="mt-10 rounded-card border border-line bg-paper p-5">
            <h2 className="text-sm font-medium uppercase text-ink">
              Continúa en el catálogo
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-subtle">
              Revisa especificaciones, precio de referencia y disponibilidad de
              los productos registrados.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link
                href={`/categorias/${articulo.categoriaSlug}`}
                className={buttonClassName("primary", "text-sm")}
              >
                Ver {articulo.categoriaEtiqueta}
              </Link>
              <Link
                href="/comparador"
                className={buttonClassName("secondary", "text-sm")}
              >
                Abrir comparador
              </Link>
              <Link
                href="/resenas"
                className={buttonClassName("secondary", "text-sm")}
              >
                Ver reseñas de la comunidad
              </Link>
            </div>
          </footer>
        </article>

        <aside className="space-y-4">
          <section className="rounded-card border border-line bg-paper p-5">
            <h2 className="text-sm font-medium uppercase text-ink">
              Más guías
            </h2>
            <ul className="mt-3 space-y-3">
              {relacionados.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/blog/${item.slug}`}
                    className="block rounded-card p-1 transition-colors hover:bg-canvas"
                  >
                    <span className="text-sm font-medium uppercase leading-snug text-ink">
                      {item.titulo}
                    </span>
                    <span className="mt-1 block text-xs text-subtle">
                      {item.categoriaEtiqueta} ·{" "}
                      {calcularMinutosLectura(item)} min
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-card border border-line bg-canvas p-5">
            <h2 className="text-sm font-medium uppercase text-ink">
              Sobre estas guías
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-subtle">
              El contenido editorial explica conceptos y criterios. No sustituye
              la ficha del fabricante ni declara un ganador entre productos.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
