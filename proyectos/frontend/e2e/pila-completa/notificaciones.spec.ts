import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { inyectarSesion, type UsuarioE2E } from "../soporte/sesion";
import { sql } from "./preparar";

/**
 * Pila completa, fase 5 (backend real y la 032): Gael responde el hilo de
 * Flor y a ella le aparece la notificación; dos «Me gusta» del mismo
 * usuario dejan una sola agrupada; una respuesta retenida no notifica hasta
 * que la moderadora la aprueba.
 */
const API = "http://127.0.0.1:8081";
const SUPABASE = "http://127.0.0.1:54399";
type Tokens = Record<string, { token: string; usuario: UsuarioE2E }>;
const tokens = (): Tokens => JSON.parse(readFileSync(path.join(__dirname, "..", ".auth", "tokens.json"), "utf8"));

async function como(browser: Browser, nombre: string): Promise<Page> {
  const { token, usuario } = tokens()[nombre];
  const page = await (await browser.newContext()).newPage();
  await inyectarSesion(page, SUPABASE, token, usuario);
  return page;
}

async function api(nombre: string, ruta: string, init: RequestInit = {}) {
  return fetch(`${API}${ruta}`, {
    ...init,
    headers: { authorization: `Bearer ${tokens()[nombre].token}`, "content-type": "application/json" },
  });
}

async function notificaciones(nombre: string) {
  const respuesta = await api(nombre, "/api/notificaciones?limite=50");
  expect(respuesta.status).toBe(200);
  return (await respuesta.json()).items as { tipo: string; cantidad: number; idRespuesta: number | null }[];
}

test.beforeAll(async () => {
  for (const nombre of ["flor", "gael", "mod"]) {
    expect((await api(nombre, "/api/usuarios/me")).status, `aprovisionar ${nombre}`).toBe(200);
  }
  sql(`INSERT INTO public.usuario_rol (id_usuario, id_rol, estado, fecha_asignacion)
       SELECT u.id_usuario, r.id_rol, TRUE, now() FROM public.usuario u, public.rol r
        WHERE u.correo = '${tokens().mod.usuario.email}' AND r.nombre = 'Moderador'
          AND NOT EXISTS (SELECT 1 FROM public.usuario_rol x WHERE x.id_usuario = u.id_usuario AND x.id_rol = r.id_rol)`);
});

test("respuestas, «Me gusta» agrupados y respuestas retenidas notifican como se espera", async ({ browser }) => {
  test.setTimeout(120_000);
  // En base 36: trece dígitos seguidos se detectarían como un número de teléfono.
  const sello = Date.now().toString(36);
  let idPublicacion = 0;

  await test.step("Gael responde el hilo de Flor y ella ve la notificación", async () => {
    const hilo = await api("flor", "/api/comunidad/publicaciones", {
      method: "POST",
      body: JSON.stringify({ tipo: "GENERAL", idProducto: null, titulo: `Hilo de Flor ${sello}`, contenido: "¿Qué opinan?" }),
    });
    expect(hilo.status).toBe(201);
    const creado = await hilo.json();
    expect(creado.estadoModeracion).toBe("PUBLICADA");
    idPublicacion = creado.idPublicacion;

    const respuesta = await api("gael", `/api/comunidad/publicaciones/${idPublicacion}/respuestas`,
      { method: "POST", body: JSON.stringify({ contenido: `Te recomiendo uno ${sello}` }) });
    expect(respuesta.status).toBe(201);

    const flor = await como(browser, "flor");
    await flor.goto("/notificaciones");
    await expect(flor.getByRole("link", { name: "Notificaciones, 1 sin leer" })).toBeVisible();
    // El backend aprovisiona el nombre desde el correo, así que no se compara el nombre del actor.
    await expect(flor.getByRole("link", { name: new RegExp(`respondió tu publicación «Hilo de Flor ${sello}»$`) })).toBeVisible();
  });

  await test.step("Dos «Me gusta» del mismo usuario dejan una sola notificación agrupada", async () => {
    for (let i = 0; i < 2; i++) {
      const meGusta = await api("gael", `/api/comunidad/publicaciones/${idPublicacion}/me-gusta`, { method: "PUT" });
      expect(meGusta.status).toBe(200);
    }
    const agrupadas = (await notificaciones("flor")).filter((n) => n.tipo === "REACCION_AGRUPADA");
    expect(agrupadas).toHaveLength(1);
    expect(agrupadas[0].cantidad).toBe(1);
  });

  await test.step("Una respuesta retenida no notifica hasta que la moderadora la aprueba", async () => {
    const retenida = await api("gael", `/api/comunidad/publicaciones/${idPublicacion}/respuestas`,
      { method: "POST", body: JSON.stringify({ contenido: "el vendedor es un idiota" }) });
    expect(retenida.status).toBe(201);
    const { idRespuesta, estadoModeracion } = await retenida.json();
    expect(estadoModeracion).toBe("PENDIENTE");
    expect((await notificaciones("flor")).some((n) => n.idRespuesta === idRespuesta)).toBe(false);

    const aprobar = await api("mod", `/api/moderacion/comunidad/respuestas/${idRespuesta}/aprobar`,
      { method: "PUT", body: JSON.stringify({ motivo: "Es una queja sobre la atención" }) });
    expect(aprobar.status).toBe(200);
    expect((await notificaciones("flor")).some((n) => n.idRespuesta === idRespuesta)).toBe(true);
  });
});
