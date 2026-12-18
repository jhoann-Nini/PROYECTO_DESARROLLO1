/**
 * Comprueba contraseñas contra Pwned Passwords sin transmitir la contraseña
 * ni el hash completo. Solo se envían los primeros 5 caracteres del SHA-1
 * (modelo k-anonymity de Have I Been Pwned).
 */
export type ResultadoPasswordFiltrada =
  | { estado: "segura" }
  | { estado: "comprometida" }
  | { estado: "servicio-no-disponible" };

const HIBP_RANGE_URL = "https://api.pwnedpasswords.com/range/";

export async function comprobarPasswordFiltrada(
  password: string,
  fetcher: typeof fetch = fetch,
): Promise<ResultadoPasswordFiltrada> {
  try {
    const bytes = new TextEncoder().encode(password);
    const digest = await globalThis.crypto.subtle.digest("SHA-1", bytes);
    const hash = Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();

    const prefijo = hash.slice(0, 5);
    const sufijo = hash.slice(5);
    const response = await fetcher(`${HIBP_RANGE_URL}${prefijo}`, {
      method: "GET",
      headers: { "Add-Padding": "true" },
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });

    if (!response.ok) return { estado: "servicio-no-disponible" };

    const contenido = await response.text();
    const coincidencia = contenido.split(/\r?\n/).some((linea) => {
      const separador = linea.indexOf(":");
      if (separador <= 0) return false;
      return linea.slice(0, separador).trim().toUpperCase() === sufijo;
    });

    return { estado: coincidencia ? "comprometida" : "segura" };
  } catch {
    // Fallar de forma segura: si el servicio no responde, no se permite
    // continuar con el registro/cambio sin completar la comprobación.
    return { estado: "servicio-no-disponible" };
  }
}

export const MENSAJE_PASSWORD_COMPROMETIDA =
  "Esta contraseña aparece en filtraciones conocidas. Elige una contraseña diferente.";

export const MENSAJE_SERVICIO_PASSWORD_NO_DISPONIBLE =
  "No fue posible comprobar la contraseña en este momento. Inténtalo nuevamente más tarde.";
