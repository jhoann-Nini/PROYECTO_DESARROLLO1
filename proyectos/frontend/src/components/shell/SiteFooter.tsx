import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-dotted border-line bg-paper px-4 py-8 text-center text-label font-normal text-text-secondary">
      <p className="font-medium uppercase tracking-normal text-ink">TecReview</p>
      <p className="mt-1">© 2026 TecReview — Compara · Analiza · Decide.</p>
      <p className="mt-2">
        <Link href="/creditos-imagenes" className="underline underline-offset-2 hover:text-ink">
          Créditos de imágenes
        </Link>
      </p>
    </footer>
  );
}
