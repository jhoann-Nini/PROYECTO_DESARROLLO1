import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { inyectarSesion, type UsuarioE2E } from "../soporte/sesion";
import { sql } from "./preparar";

/**
 * Pila completa, fase 4 (backend y triggers reales): la cuarta respuesta de
 * Bruno en su hilo en menos de un minuto queda en revisión y la moderadora la ve en la
 * cola con su motivo; después cierra el hilo desde la página de la
 * publicación y una respuesta nueva de Bruno recibe 409.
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

const responder = (nombre: string, idPublicacion: number, contenido: string) =>
  api(nombre, `/api/comunidad/publicaciones/${idPublicacion}/respuestas`,
    { method: "POST", body: JSON.stringify({ contenido }) });

test.beforeAll(async () => {
  for (const nombre of ["bruno", "mod"]) {
    expect((await api(nombre, "/api/usuarios/me")).status, `aprovisionar ${nombre}`).toBe(200);
  }
  sql(`INSERT INTO public.usuario_rol (id_usuario, id_rol, estado, fecha_asignacion)
       SELECT u.id_usuario, r.id_rol, TRUE, now() FROM public.usuario u, public.rol r
        WHERE u.correo = '${tokens().mod.usuario.email}' AND r.nombre = 'Moderador'
          AND NOT EXISTS (SELECT 1 FROM public.usuario_rol x WHERE x.id_usuario = u.id_usuario AND x.id_rol = r.id_rol)`);
});

test("una ráfaga de respuestas queda en revisión y un hilo cerrado no admite respuestas", async ({ browser }) => {
  test.setTimeout(120_000);
  // En base 36: trece dígitos seguidos se detectarían como un número de teléfono.
  const sello = Date.now().toString(36);
  let idPublicacion = 0;
  let idCuarta = 0;

  // Bruno abre su propio hilo: otras pruebas de la corrida pueden dejar a Ana en revisión previa.
  await test.step("Bruno abre un hilo y envía cuatro respuestas seguidas", async () => {
    const hilo = await api("bruno", "/api/comunidad/publicaciones", {
      method: "POST",
      body: JSON.stringify({ tipo: "GENERAL", idProducto: null, titulo: `Hilo E2E ${sello}`, contenido: "¿Qué opinan?" }),
    });
    expect(hilo.status).toBe(201);
    const creado = await hilo.json();
    expect(creado.estadoModeracion).toBe("PUBLICADA");
    idPublicacion = creado.idPublicacion;

    for (let n = 1; n <= 4; n++) {
      const respuesta = await responder("bruno", idPublicacion, `Respuesta ${n} de Bruno ${sello}`);
      expect(respuesta.status, `respuesta ${n}`).toBe(201);
      const cuerpo = await respuesta.json();
      expect(cuerpo.estadoModeracion, `estado de la respuesta ${n}`).toBe(n < 4 ? "PUBLICADA" : "PENDIENTE");
      if (n === 4) idCuarta = cuerpo.idRespuesta;
    }
    expect(idCuarta).toBeGreaterThan(0);
  });

  const mod = await como(browser, "mod");
  await test.step("La moderadora ve la cuarta respuesta en la cola con el motivo de ráfaga", async () => {
    await mod.goto("/perfil");
    await mod.getByRole("button", { name: /Panel de moderación/ }).click();
    await mod.getByRole("tab", { name: /Comunidad/ }).click();
    const tarjeta = mod.getByRole("article").filter({ hasText: `Respuesta 4 de Bruno ${sello}` });
    await expect(tarjeta.getByText("Más de 3 respuestas en 60 segundos")).toBeVisible();
  });

  await test.step("La moderadora cierra el hilo y Bruno ya no puede responder", async () => {
    await mod.goto(`/comunidad/publicacion/${idPublicacion}`);
    await mod.getByRole("button", { name: "Cerrar hilo" }).click();
    await mod.getByLabel("Motivo").fill("Conversación terminada");
    await mod.getByRole("button", { name: "Confirmar" }).click();
    await expect(mod.getByText("Esta publicación está cerrada y no admite respuestas nuevas.")).toBeVisible();

    const tarde = await responder("bruno", idPublicacion, `Una más de Bruno ${sello}`);
    expect(tarde.status).toBe(409);
  });
});
