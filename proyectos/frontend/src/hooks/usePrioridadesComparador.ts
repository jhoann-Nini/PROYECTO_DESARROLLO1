"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  CLAVE_PRIORIDADES,
  alternarPrioridad,
  normalizarPrioridades,
  type IdPrioridad,
} from "@/data/decisionComparador";

/**
 * Fase 6: prioridades del comprador en localStorage, en su propia clave
 * (`tecreview:comparador:prioridades`); la selección de productos no cambia.
 * Se sincroniza entre pestañas con el evento «storage».
 */
const EVENTO_LOCAL = "tecreview:prioridades-comparador";
const SIN_PRIORIDADES: IdPrioridad[] = [];

let ultimoTexto: string | null = null;
let ultimaLista: IdPrioridad[] = SIN_PRIORIDADES;

function leerTexto(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_PRIORIDADES);
  } catch {
    return null;
  }
}

function obtenerInstantanea(): IdPrioridad[] {
  const texto = leerTexto();
  if (texto === ultimoTexto) return ultimaLista;
  ultimoTexto = texto;
  try {
    ultimaLista = texto === null ? SIN_PRIORIDADES : normalizarPrioridades(JSON.parse(texto));
  } catch {
    ultimaLista = SIN_PRIORIDADES; // contenido corrupto: se ignora
  }
  return ultimaLista;
}

function obtenerInstantaneaServidor(): IdPrioridad[] {
  return SIN_PRIORIDADES;
}

function suscribir(alCambiar: () => void) {
  const alAlmacenar = (evento: StorageEvent) => {
    if (evento.key === null || evento.key === CLAVE_PRIORIDADES) alCambiar();
  };
  window.addEventListener("storage", alAlmacenar);
  window.addEventListener(EVENTO_LOCAL, alCambiar);
  return () => {
    window.removeEventListener("storage", alAlmacenar);
    window.removeEventListener(EVENTO_LOCAL, alCambiar);
  };
}

export function usePrioridadesComparador() {
  const prioridades = useSyncExternalStore(suscribir, obtenerInstantanea, obtenerInstantaneaServidor);

  const guardar = useCallback((siguiente: IdPrioridad[]) => {
    try {
      window.localStorage.setItem(CLAVE_PRIORIDADES, JSON.stringify(siguiente));
    } catch {
      // Sin almacenamiento (modo privado estricto): la elección no se recuerda.
    }
    window.dispatchEvent(new Event(EVENTO_LOCAL));
  }, []);

  const alternar = useCallback(
    (id: IdPrioridad) => guardar(alternarPrioridad(obtenerInstantanea(), id)),
    [guardar],
  );
  const limpiar = useCallback(() => guardar([]), [guardar]);

  return { prioridades, alternar, limpiar };
}
