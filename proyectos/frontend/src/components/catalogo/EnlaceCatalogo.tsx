"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { urlUltimoCatalogo } from "@/data/filtrosUrl";

const sinSuscripcion = () => () => {};

/** Vuelve al catálogo con los filtros con los que se dejó en esta pestaña. */
export default function EnlaceCatalogo({ className, children }: { className?: string; children: ReactNode }) {
  const href = useSyncExternalStore(sinSuscripcion, urlUltimoCatalogo, () => "/productos");
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
