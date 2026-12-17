import { notFound } from "next/navigation";
import type { ReactNode } from "react";

/** Herramientas de desarrollo: en producción no existen (404). */
export default function DebugLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
