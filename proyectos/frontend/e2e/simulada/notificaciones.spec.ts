import { expect, test } from "@playwright/test";
import { firmarToken, generarClave, inyectarSesion } from "../soporte/sesion";
import { json, simularApi } from "../soporte/api-simulada";
import { API, SUPABASE, ana, detalle } from "../soporte/datos";
import type { NotificacionComunidad, PreferenciasNotificacion } from "../../src/types/notificaciones";

/** Comunidad, fase 5, capa A: campana, abrir una notificación y guardar preferencias. */

function notificacion(id: number, extra: Partial<NotificacionComunidad> = {}): NotificacionComunidad {
  return {
    idNotificacion: id, tipo: "RESPUESTA_PUBLICACION", leida: false, fecha: "2026-11-29T10:00:00", cantidad: 1,
    idPublicacion: 101, idRespuesta: 7, titulo: "¿Qué portátil compro?", actor: "Luis", resultadoReporte: null,
    disponible: true, ...extra,
  };
}

test("Ana abre una notificación desde la campana y guarda una preferencia", async ({ page }) => {
  await inyectarSesion(page, SUPABASE, firmarToken(generarClave(), ana, `${SUPABASE}/auth/v1`), ana);
  const leidas: number[] = [];
  const guardadas: unknown[] = [];
  let preferencias: PreferenciasNotificacion = {
    respuestaPublicacion: true, respuestaRespuesta: true, reacciones: true, actividadHilo: false, reporteResuelto: true,
  };
  const items = () => [
    notificacion(1, { leida: leidas.includes(1) }),
    notificacion(2, { tipo: "REACCION_AGRUPADA", cantidad: 3, idRespuesta: null, actor: null, leida: leidas.includes(2) }),
  ];
  const { noPrevistas } = await simularApi(page, API, {
    "GET /api/notificaciones/resumen": (r) => json(r, 200, { noLeidas: items().filter((n) => !n.leida).length }),
    "GET /api/notificaciones": (r) => json(r, 200, { items: items(), nextCursor: null }),
    "PUT /api/notificaciones/1/leida": (r) => {
      leidas.push(1);
      return r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*" } });
    },
    "GET /api/notificaciones/preferencias": (r) => json(r, 200, preferencias),
    "PUT /api/notificaciones/preferencias": (r, cuerpo) => {
      guardadas.push(cuerpo);
      preferencias = cuerpo as PreferenciasNotificacion;
      return json(r, 200, preferencias);
    },
    "GET /api/comunidad/publicaciones/101": (r) => json(r, 200, detalle()),
    "GET /api/comunidad/publicaciones/101/respuestas": (r) => json(r, 200, { items: [], nextCursor: null }),
  }, { idUsuario: 7, nombre: ana.nombre, correo: ana.email });

  await page.goto("/notificaciones");
  await expect(page.getByRole("link", { name: "Notificaciones, 2 sin leer" })).toBeVisible();
  await expect(page.getByText("A 3 personas les gustó tu publicación «¿Qué portátil compro?»")).toBeVisible();

  await page.getByRole("checkbox", { name: "Actividad en hilos donde participé" }).check();
  await page.getByRole("button", { name: "Guardar preferencias" }).click();
  await expect(page.getByText("Preferencias guardadas.")).toBeVisible();
  expect(guardadas).toEqual([{ ...preferencias, actividadHilo: true }]);

  await page.getByRole("link", { name: "Luis respondió tu publicación «¿Qué portátil compro?»" }).click();
  await expect(page).toHaveURL(/\/comunidad\/publicacion\/101$/);
  await expect(page.getByRole("heading", { name: "¿Qué portátil compro?" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Notificaciones, 1 sin leer" })).toBeVisible();
  expect(leidas).toEqual([1]);
  expect(noPrevistas).toEqual([]);
});
