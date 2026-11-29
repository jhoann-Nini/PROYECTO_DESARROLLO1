import type { Metadata } from "next";
import NotificacionesCliente from "./NotificacionesCliente";

export const metadata: Metadata = {
  title: "Notificaciones | TecReview",
  description: "Respuestas, «Me gusta» y avisos de la comunidad de TecReview.",
};

export default function NotificacionesPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">Notificaciones</h1>
        <p className="mt-2 text-sm text-[var(--color-subtle)]">Lo que pasa con tus publicaciones, respuestas y reportes en la comunidad.</p>
      </header>
      <NotificacionesCliente />
    </main>
  );
}
