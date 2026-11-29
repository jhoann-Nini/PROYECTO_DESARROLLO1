import { expect, test } from "@playwright/test";
import { firmarToken, generarClave, inyectarSesion } from "../soporte/sesion";
import { json, simularApi } from "../soporte/api-simulada";
import { API, SUPABASE, ana, detalle, mod } from "../soporte/datos";
import type { ContenidoModeradoComunidad } from "../../src/types/comunidad";

/** Comunidad, fase 4, capa A: una moderadora cierra un hilo y Ana ya no puede responder. */

const SIN_RESPUESTAS = { items: [], nextCursor: null };

test("la moderadora cierra el hilo de Ana con un motivo", async ({ page }) => {
  await inyectarSesion(page, SUPABASE, firmarToken(generarClave(), mod, `${SUPABASE}/auth/v1`), mod);
  const cierres: unknown[] = [];
  const { noPrevistas } = await simularApi(page, API, {
    "GET /api/comunidad/publicaciones/101": (r) => json(r, 200, detalle({ esAutor: false, cerrada: cierres.length > 0 })),
    "GET /api/comunidad/publicaciones/101/respuestas": (r) => json(r, 200, SIN_RESPUESTAS),
    "PUT /api/moderacion/comunidad/publicaciones/101/cerrar": (r, cuerpo) => {
      cierres.push(cuerpo);
      const resultado: ContenidoModeradoComunidad = { tipo: "PUBLICACION", id: 101, estadoModeracion: "PUBLICADA",
        ocultaPorModeracion: false, ocultaPorReportes: false, eliminada: false, cerrada: true };
      return json(r, 200, resultado);
    },
  }, { idUsuario: 3, nombre: mod.nombre, correo: mod.email, roles: ["Moderador"] });

  await page.goto("/comunidad/publicacion/101");
  await expect(page.getByLabel(/tu respuesta/i)).toBeVisible();
  await page.getByRole("button", { name: "Cerrar hilo" }).click();
  await page.getByLabel("Motivo").fill("La duda ya quedó resuelta");
  await page.getByRole("button", { name: "Confirmar" }).click();

  await expect(page.getByRole("status").filter({ hasText: "Hilo cerrado" })).toBeVisible();
  await expect(page.getByText("Esta publicación está cerrada y no admite respuestas nuevas.")).toBeVisible();
  await expect(page.getByLabel(/tu respuesta/i)).toBeHidden();
  await expect(page.getByRole("button", { name: "Reabrir hilo" })).toBeVisible();
  expect(cierres).toEqual([{ motivo: "La duda ya quedó resuelta" }]);
  expect(noPrevistas).toEqual([]);
});

test("Ana entra a su hilo cerrado y no ve el formulario de respuesta", async ({ page }) => {
  await inyectarSesion(page, SUPABASE, firmarToken(generarClave(), ana, `${SUPABASE}/auth/v1`), ana);
  const { noPrevistas } = await simularApi(page, API, {
    "GET /api/comunidad/publicaciones/101": (r) => json(r, 200, detalle({ cerrada: true })),
    "GET /api/comunidad/publicaciones/101/respuestas": (r) => json(r, 200, SIN_RESPUESTAS),
  }, { idUsuario: 7, nombre: ana.nombre, correo: ana.email });

  await page.goto("/comunidad/publicacion/101");

  await expect(page.getByText("Esta publicación está cerrada y no admite respuestas nuevas.")).toBeVisible();
  await expect(page.getByLabel(/tu respuesta/i)).toBeHidden();
  await expect(page.getByRole("button", { name: /hilo/ })).toBeHidden();
  expect(noPrevistas).toEqual([]);
});
