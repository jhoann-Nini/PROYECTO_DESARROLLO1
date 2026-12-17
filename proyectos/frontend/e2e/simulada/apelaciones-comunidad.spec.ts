import { expect, test } from "@playwright/test";
import { firmarToken, generarClave, inyectarSesion } from "../soporte/sesion";
import { json, simularApi } from "../soporte/api-simulada";
import { API, SUPABASE, ana, mod } from "../soporte/datos";
import type { ApelacionComunidadModeracion, DecisionComunidadApelable } from "../../src/types/comunidad";
import type { Apelacion } from "../../src/types/moderacion";

/** Comunidad, fase 3 (CA-15), capa A: apelar desde el perfil y resolver desde el panel. */

const SIN_FALTAS = { faltas: 1, nivel: "NINGUNO", ultimaFalta: "2026-11-25T10:00:00",
  revisionPreviaHasta: null, bloqueoHasta: null, proximaCaducidad: "2027-02-23T10:00:00" };

const ocultada: DecisionComunidadApelable = {
  idAuditoria: 41, tipo: "RESPUESTA", idContenido: 12, idPublicacion: 4, titulo: "Mala atención",
  contenidoRevisado: "el vendedor fue grosero conmigo", accion: "OCULTAR", motivoDecision: "Lenguaje ofensivo",
  fechaDecision: "2026-11-25T10:00:00", plazoHasta: "2026-12-10T10:00:00", apelable: true,
  contenidoEliminado: false, publicacionDisponible: true, apelacion: null,
};

test("Ana ve en su perfil una respuesta ocultada y la apela", async ({ page }) => {
  const token = firmarToken(generarClave(), ana, `${SUPABASE}/auth/v1`);
  await inyectarSesion(page, SUPABASE, token, ana);
  const apelaciones: unknown[] = [];
  const { noPrevistas } = await simularApi(page, API, {
    "GET /api/resenas/mias": (r) => json(r, 200, []),
    "GET /api/usuarios/me/reincidencia": (r) => json(r, 200, SIN_FALTAS),
    "GET /api/apelaciones/mias": (r) => json(r, 200, []),
    "GET /api/comunidad/apelaciones/mias": (r) => json(r, 200, [ocultada]),
    "POST /api/comunidad/apelaciones": (r, cuerpo) => {
      expect(r.request().headers().authorization).toBe(`Bearer ${token}`);
      apelaciones.push(cuerpo);
      const creada: Apelacion = { idApelacion: 7, estado: "PENDIENTE", motivo: "No insulté a nadie", respuesta: null,
        fechaSolicitud: "2026-11-26T10:00:00", fechaResolucion: null };
      return json(r, 201, creada);
    },
  }, { idUsuario: 7, nombre: ana.nombre, correo: ana.email });

  await page.goto("/perfil");
  const seccion = page.getByRole("region", { name: "Decisiones del foro" });
  await expect(seccion.getByText("Respuesta en «Mala atención»")).toBeVisible();
  await expect(seccion.getByText(/Ocultada por moderación .*Lenguaje ofensivo/)).toBeVisible();
  await expect(seccion.getByRole("link", { name: "Ver la publicación" })).toHaveAttribute("href", "/comunidad/publicacion/4");

  await seccion.getByRole("button", { name: "Apelar la decisión sobre la respuesta en «Mala atención»" }).click();
  await expect(seccion.getByText(/Puedes apelar hasta el 10 de diciembre de 2026/)).toBeVisible();
  await seccion.getByLabel("Motivo de la apelación").fill("No insulté a nadie");
  await seccion.getByRole("button", { name: "Enviar apelación" }).click();

  await expect(seccion.getByText("En revisión")).toBeVisible();
  await expect(seccion.getByRole("button", { name: /Apelar la decisión/ })).toBeHidden();
  expect(apelaciones).toEqual([{ idAuditoria: 41, motivo: "No insulté a nadie" }]);
  expect(noPrevistas).toEqual([]);
});

test("una moderadora acepta la apelación desde la pestaña «Comunidad»", async ({ page }) => {
  await inyectarSesion(page, SUPABASE, firmarToken(generarClave(), mod, `${SUPABASE}/auth/v1`), mod);
  const pendiente: ApelacionComunidadModeracion = {
    idApelacion: 7, estado: "PENDIENTE", motivoApelacion: "No insulté a nadie", respuesta: null,
    fechaSolicitud: "2026-11-26T10:00:00", fechaResolucion: null, tipo: "RESPUESTA", idContenido: 12, idPublicacion: 4,
    titulo: "Mala atención", contenidoRevisado: "el vendedor fue grosero conmigo", accion: "OCULTAR",
    motivoDecision: "Lenguaje ofensivo", fechaDecision: "2026-11-25T10:00:00", idAutor: 7, nombreAutor: "Ana",
    nombreModeradorOriginal: "Mod Uno", nombreModeradorResolucion: null, contenidoEliminado: false,
    puedeResolver: true, contenidoRevertido: null,
  };
  const resueltas: unknown[] = [];
  const { noPrevistas } = await simularApi(page, API, {
    "GET /api/resenas/mias": (r) => json(r, 200, []),
    "GET /api/usuarios/me/reincidencia": (r) => json(r, 200, { ...SIN_FALTAS, faltas: 0, ultimaFalta: null, proximaCaducidad: null }),
    "GET /api/apelaciones/mias": (r) => json(r, 200, []),
    "GET /api/comunidad/apelaciones/mias": (r) => json(r, 200, []),
    "GET /api/moderacion/resenas/reportadas": (r) => json(r, 200, []),
    "GET /api/moderacion/pendientes/resumen": (r) => json(r, 200, {
      revisionAutomatica: 0, reportesResenas: 0, reportesOfertas: 0, apelaciones: 0,
      comunidadRevision: 0, comunidadReportes: 0, comunidadApelaciones: resueltas.length ? 0 : 1,
      total: resueltas.length ? 0 : 1 }),
    "GET /api/moderacion/comunidad/en-revision": (r) => json(r, 200, []),
    "GET /api/moderacion/comunidad/apelaciones": (r) => json(r, 200, resueltas.length ? [] : [pendiente]),
    "PUT /api/moderacion/comunidad/apelaciones/7/aceptar": (r, cuerpo) => {
      resueltas.push(cuerpo);
      return json(r, 200, { ...pendiente, estado: "ACEPTADA", respuesta: "Revisado: no incumple",
        fechaResolucion: "2026-11-26T11:00:00", nombreModeradorResolucion: mod.nombre, puedeResolver: false,
        contenidoRevertido: true });
    },
  }, { idUsuario: 3, nombre: mod.nombre, correo: mod.email, roles: ["Moderador"] });

  await page.goto("/perfil");
  await page.getByRole("button", { name: /Panel de moderación/ }).click();
  await page.getByRole("tab", { name: "Comunidad (1 pendiente)" }).click();
  await page.getByRole("button", { name: "Apelaciones", exact: true }).click();

  await expect(page.getByText("No insulté a nadie")).toBeVisible();
  await expect(page.getByText(/Decisión de Mod Uno .*Lenguaje ofensivo/)).toBeVisible();
  await page.getByLabel(/Respuesta para el autor/).fill("Revisado: no incumple");
  await page.getByRole("button", { name: "Aceptar la apelación de Ana" }).click();

  await expect(page.getByRole("status").filter({ hasText: /se publicó o se restauró/ })).toBeVisible();
  await expect(page.getByText("No insulté a nadie")).toBeHidden();
  await expect(page.getByRole("tab", { name: "Comunidad", exact: true })).toBeVisible();
  expect(resueltas).toEqual([{ respuesta: "Revisado: no incumple" }]);
  expect(noPrevistas).toEqual([]);
});
