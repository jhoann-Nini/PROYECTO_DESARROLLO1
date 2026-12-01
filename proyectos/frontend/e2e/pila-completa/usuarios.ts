import type { UsuarioE2E } from "../soporte/sesion";

/** Usuarios de la capa B. Los UUID cambian en cada corrida para empezar sin historial. */
const corrida = Date.now().toString(16).padStart(12, "0").slice(-12);
const uuid = (n: number) => `00000000-0000-4000-8000-${(parseInt(corrida, 16) + n).toString(16).padStart(12, "0").slice(-12)}`;

export const USUARIOS_PILA: Record<string, UsuarioE2E> = {
  ana: { sub: uuid(1), email: `ana.${corrida}@e2e.test`, nombre: "Ana E2E" },
  bea: { sub: uuid(2), email: `bea.${corrida}@e2e.test`, nombre: "Bea E2E" },
  carlos: { sub: uuid(3), email: `carlos.${corrida}@e2e.test`, nombre: "Carlos E2E" },
  dora: { sub: uuid(4), email: `dora.${corrida}@e2e.test`, nombre: "Dora E2E" },
  mod: { sub: uuid(5), email: `mod.${corrida}@e2e.test`, nombre: "Moderadora E2E" },
  // Fase 3 (reincidencia unificada y apelaciones): autora con faltas y una segunda moderadora.
  eva: { sub: uuid(6), email: `eva.${corrida}@e2e.test`, nombre: "Eva E2E" },
  mod2: { sub: uuid(7), email: `mod2.${corrida}@e2e.test`, nombre: "Segunda moderadora E2E" },
  // Fase 4 (señales de comportamiento y cierre de hilos): autor de la ráfaga de respuestas.
  bruno: { sub: uuid(8), email: `bruno.${corrida}@e2e.test`, nombre: "Bruno E2E" },
  // Fase 5 (notificaciones): autora del hilo y quien responde, sin historial de otras pruebas.
  flor: { sub: uuid(9), email: `flor.${corrida}@e2e.test`, nombre: "Flor E2E" },
  gael: { sub: uuid(10), email: `gael.${corrida}@e2e.test`, nombre: "Gael E2E" },
};
