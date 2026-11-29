import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { inyectarSesion, type UsuarioE2E } from "../soporte/sesion";
import { sql } from "./preparar";

/**
 * Pila completa, fase 3 (CA-14 y CA-15 con los triggers reales de la 031):
 * tres rechazos del foro bloquean a Eva en el foro y en las reseñas; apela
 * uno, otra moderadora lo acepta, la publicación queda visible y Eva vuelve
 * a poder publicar en los dos espacios.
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

const publicar = (nombre: string, titulo: string, contenido: string) =>
  api(nombre, "/api/comunidad/publicaciones", {
    method: "POST", body: JSON.stringify({ tipo: "GENERAL", idProducto: null, titulo, contenido }),
  });

let idProducto = 0;

test.beforeAll(async () => {
  for (const nombre of ["eva", "bea", "mod", "mod2"]) {
    expect((await api(nombre, "/api/usuarios/me")).status, `aprovisionar ${nombre}`).toBe(200);
  }
  for (const nombre of ["mod", "mod2"]) {
    sql(`INSERT INTO public.usuario_rol (id_usuario, id_rol, estado, fecha_asignacion)
         SELECT u.id_usuario, r.id_rol, TRUE, now() FROM public.usuario u, public.rol r
          WHERE u.correo = '${tokens()[nombre].usuario.email}' AND r.nombre = 'Moderador'
            AND NOT EXISTS (SELECT 1 FROM public.usuario_rol x WHERE x.id_usuario = u.id_usuario AND x.id_rol = r.id_rol)`);
  }
  // Un producto activo para la reseña de Eva.
  const marca = Date.now();
  idProducto = Number(sql(`WITH c AS (INSERT INTO public.categoria (nombre, estado) VALUES ('Categoría E2E ${marca}', TRUE) RETURNING id_categoria),
       m AS (INSERT INTO public.marca (nombre, estado) VALUES ('Marca E2E ${marca}', TRUE) RETURNING id_marca)
     INSERT INTO public.producto (nombre, estado, id_categoria, id_marca)
     SELECT 'Producto E2E ${marca}', TRUE, c.id_categoria, m.id_marca FROM c, m RETURNING id_producto`));
  expect(idProducto).toBeGreaterThan(0);
});

test("tres rechazos del foro bloquean en los dos espacios y una apelación aceptada lo levanta", async ({ browser }) => {
  test.setTimeout(150_000);
  const sello = Date.now();
  const titulos = [1, 2, 3].map((n) => `Queja E2E ${sello} ${n}`);
  const ids: number[] = [];

  await test.step("Eva publica tres textos retenidos y la moderadora los rechaza", async () => {
    for (const titulo of titulos) {
      const respuesta = await publicar("eva", titulo, "El vendedor es un idiota");
      expect(respuesta.status, `publicar ${titulo}`).toBe(201);
      const cuerpo = await respuesta.json();
      expect(cuerpo.estadoModeracion).toBe("PENDIENTE");
      ids.push(cuerpo.idPublicacion);
    }
    for (const id of ids) {
      const respuesta = await api("mod", `/api/moderacion/comunidad/publicaciones/${id}/rechazar`,
        { method: "PUT", body: JSON.stringify({ motivo: "Insulto a una persona" }) });
      expect(respuesta.status, `rechazar ${id}`).toBe(200);
    }
  });

  await test.step("Eva no puede publicar en el foro ni crear una reseña (CA-14)", async () => {
    const foro = await publicar("eva", `Otra E2E ${sello}`, "Una pregunta normal");
    expect(foro.status).toBe(403);
    const resena = await api("eva", "/api/resenas", {
      method: "POST", body: JSON.stringify({ idProducto, comentario: "Buen producto, lo recomiendo", puntuacion: 5 }),
    });
    expect(resena.status).toBe(403);
    expect((await resena.json()).message).toMatch(/reincidencia/);
  });

  const eva = await como(browser, "eva");
  await test.step("Eva apela un rechazo desde su perfil", async () => {
    await eva.goto("/perfil");
    const seccion = eva.getByRole("region", { name: "Decisiones del foro" });
    const decision = seccion.getByRole("listitem").filter({ hasText: titulos[0] });
    await decision.getByRole("button", { name: `Apelar la decisión sobre la publicación «${titulos[0]}»` }).click();
    await decision.getByLabel("Motivo de la apelación").fill("Era una queja sobre la atención, no un insulto");
    await decision.getByRole("button", { name: "Enviar apelación" }).click();
    await expect(decision.getByText("En revisión")).toBeVisible();
  });

  const mod = await como(browser, "mod");
  await test.step("Quien rechazó no puede resolver la apelación", async () => {
    await mod.goto("/perfil");
    await mod.getByRole("button", { name: /Panel de moderación/ }).click();
    await mod.getByRole("tab", { name: /Comunidad/ }).click();
    await mod.getByRole("button", { name: "Apelaciones", exact: true }).click();
    const tarjeta = mod.getByRole("article").filter({ hasText: titulos[0] });
    await expect(tarjeta.getByRole("button", { name: /Aceptar la apelación/ })).toBeDisabled();
  });

  const mod2 = await como(browser, "mod2");
  await test.step("Otra moderadora la acepta (CA-15)", async () => {
    await mod2.goto("/perfil");
    await mod2.getByRole("button", { name: /Panel de moderación/ }).click();
    await mod2.getByRole("tab", { name: /Comunidad/ }).click();
    await mod2.getByRole("button", { name: "Apelaciones", exact: true }).click();
    const tarjeta = mod2.getByRole("article").filter({ hasText: titulos[0] });
    await expect(tarjeta.getByText("Era una queja sobre la atención, no un insulto")).toBeVisible();
    await tarjeta.getByRole("button", { name: /Aceptar la apelación/ }).click();
    await expect(mod2.getByRole("status").filter({ hasText: /se publicó o se restauró/ })).toBeVisible();
  });

  await test.step("La publicación queda visible para otras personas", async () => {
    const bea = await como(browser, "bea");
    await bea.goto(`/comunidad/publicacion/${ids[0]}`);
    await expect(bea.getByRole("heading", { name: titulos[0] })).toBeVisible();
  });

  await test.step("Eva vuelve a poder publicar en los dos espacios, con revisión previa", async () => {
    const reincidencia = await (await api("eva", "/api/usuarios/me/reincidencia")).json();
    expect(reincidencia.faltas).toBe(2);
    const foro = await publicar("eva", `De nuevo E2E ${sello}`, "Una pregunta normal");
    expect(foro.status).toBe(201);
    expect((await foro.json()).estadoModeracion).toBe("PENDIENTE");
    const resena = await api("eva", "/api/resenas", {
      method: "POST", body: JSON.stringify({ idProducto, comentario: "Buen producto, lo recomiendo", puntuacion: 5 }),
    });
    expect(resena.status).toBe(201);
    await eva.goto("/perfil");
    const decision = eva.getByRole("region", { name: "Decisiones del foro" })
      .getByRole("listitem").filter({ hasText: titulos[0] });
    await expect(decision.getByText("Aceptada", { exact: true })).toBeVisible();
    await expect(decision.getByText(/Apelación aceptada: la decisión se revirtió/)).toBeVisible();
  });
});
