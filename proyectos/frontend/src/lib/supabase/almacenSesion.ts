/**
 * Dónde guarda Supabase la sesión. Con «Recordar sesión» va a localStorage,
 * como siempre. Sin ella va a sessionStorage: dura lo que la pestaña, que es
 * lo que se espera en un computador compartido.
 */
export const CLAVE_SOLO_PESTANA = "tecreview:sesion-solo-pestana";

/** Se llama justo antes de iniciar sesión, con lo que marcó la persona. */
export function recordarSesion(recordar: boolean): void {
  try {
    if (recordar) sessionStorage.removeItem(CLAVE_SOLO_PESTANA);
    else sessionStorage.setItem(CLAVE_SOLO_PESTANA, "1");
  } catch {
    // Sin almacenamiento no hay nada que recordar.
  }
}

export const almacenSesion = {
  getItem(clave: string): string | null {
    return sessionStorage.getItem(clave) ?? localStorage.getItem(clave);
  },
  setItem(clave: string, valor: string): void {
    const soloPestana = sessionStorage.getItem(CLAVE_SOLO_PESTANA) !== null;
    // Solo queda una copia: la otra podría ser la sesión de otra persona.
    (soloPestana ? localStorage : sessionStorage).removeItem(clave);
    (soloPestana ? sessionStorage : localStorage).setItem(clave, valor);
  },
  removeItem(clave: string): void {
    sessionStorage.removeItem(clave);
    localStorage.removeItem(clave);
  },
};
