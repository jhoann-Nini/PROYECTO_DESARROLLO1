import { expect, test } from "@playwright/test";
import { firmarToken, generarClave, inyectarSesion } from "../soporte/sesion";
import { json, simularApi, type Manejador } from "../soporte/api-simulada";
import { API, SUPABASE, mod } from "../soporte/datos";
import type {
  ApelacionModeracion,
  ResenaEnRevisionResponse,
  ResumenPendientesModeracion,
} from "../../src/types/moderacion";

const SIN_FALTAS = {
  faltas: 0,
  nivel: "NINGUNO",
  ultimaFalta: null,
  revisionPreviaHasta: null,
  bloqueoHasta: null,
  proximaCaducidad: null,
};

const retenida: ResenaEnRevisionResponse = {
  idResena: 7,
  idProducto: 3,
  nombreProducto: "Galaxy Buds FE",
  idUsuario: 11,
  nombreUsuario: "Laura",
  comentario: "La reseña contiene una señal que requiere revisión humana.",
  puntuacion: 4,
  fechaCreacion: "2026-12-10T10:00:00",
  estadoModeracion: "PENDIENTE",
  ocultaPorModeracion: false,
  ocultaPorReportes: false,
  motivosDeteccion: ["Posible amenaza o acoso"],
  riesgo: "ALTO",
};

const apelacionBase: ApelacionModeracion = {
  idApelacion: 9,
  estado: "PENDIENTE",
  motivoApelacion: "Mi comentario era una crítica respetuosa.",
  respuesta: null,
  fechaSolicitud: "2026-12-11T10:00:00",
  fechaResolucion: null,
  idResena: 7,
  nombreProducto: "Galaxy Buds FE",
  comentarioRevisado: "La reseña contiene una señal que requiere revisión humana.",
  accion: "RECHAZAR",
  motivoDecision: "Contenido considerado ofensivo",
  fechaDecision: "2026-12-10T11:00:00",
  idAutor: 11,
  nombreAutor: "Laura",
  nombreModeradorOriginal: "Moderador Uno",
  nombreModeradorResolucion: null,
  puedeResolver: false,
};

function resumen(overrides: Partial<ResumenPendientesModeracion> = {}): ResumenPendientesModeracion {
  return {
    revisionAutomatica: 0,
    reportesResenas: 0,
    reportesOfertas: 0,
    apelaciones: 0,
    comunidadRevision: 0,
    comunidadReportes: 0,
    comunidadApelaciones: 0,
    total: 0,
    ...overrides,
  };
}

function rutasBase(): Record<string, Manejador> {
  return {
    "GET /api/resenas/mias": (r) => json(r, 200, []),
    "GET /api/usuarios/me/reincidencia": (r) => json(r, 200, SIN_FALTAS),
    "GET /api/apelaciones/mias": (r) => json(r, 200, []),
    "GET /api/comunidad/apelaciones/mias": (r) => json(r, 200, []),
    "GET /api/moderacion/resenas/reportadas": (r) => json(r, 200, []),
  };
}

test("una moderadora aprueba una reseña retenida y la publica desde Revisión automática", async ({ page }) => {
  const token = firmarToken(generarClave(), mod, `${SUPABASE}/auth/v1`);
  await inyectarSesion(page, SUPABASE, token, mod);
  const decisiones: unknown[] = [];
  const { noPrevistas } = await simularApi(page, API, {
    ...rutasBase(),
    "GET /api/moderacion/pendientes/resumen": (r) => json(r, 200, resumen({ revisionAutomatica: 1, total: 1 })),
    "GET /api/moderacion/resenas/en-revision": (r) => json(r, 200, [retenida]),
    "PUT /api/moderacion/resenas/7/revision/aprobar": (r, cuerpo) => {
      expect(r.request().headers().authorization).toBe(`Bearer ${token}`);
      decisiones.push(cuerpo);
      return json(r, 200, { ...retenida, estadoModeracion: "PUBLICADA" });
    },
  }, { idUsuario: 3, nombre: mod.nombre, correo: mod.email, roles: ["Moderador"] });

  await page.goto("/perfil");
  await page.getByRole("button", { name: /Panel de moderación/ }).click();
  await page.getByRole("tab", { name: "Revisión automática" }).click();

  const cola = page.getByRole("list", { name: "Reseñas en revisión" });
  await expect(cola.getByText("Galaxy Buds FE")).toBeVisible();
  await expect(cola.getByText("Prioridad alta")).toBeVisible();
  await expect(cola.getByText(/Motivo de la retención: Posible amenaza o acoso/)).toBeVisible();
  await cola.getByRole("button", { name: "Aprobar reseña de Laura" }).click();

  await expect(page.getByText("Reseña de Laura aprobada y publicada.")).toBeVisible();
  expect(decisiones).toEqual([{}]);
  expect(noPrevistas).toEqual([]);
});

test("la moderadora que tomó la decisión original no puede resolver la apelación de una reseña", async ({ page }) => {
  await inyectarSesion(page, SUPABASE, firmarToken(generarClave(), mod, `${SUPABASE}/auth/v1`), mod);
  const { noPrevistas } = await simularApi(page, API, {
    ...rutasBase(),
    "GET /api/moderacion/pendientes/resumen": (r) => json(r, 200, resumen({ apelaciones: 1, total: 1 })),
    "GET /api/moderacion/apelaciones": (r) => json(r, 200, [apelacionBase]),
  }, { idUsuario: 3, nombre: mod.nombre, correo: mod.email, roles: ["Moderador"] });

  await page.goto("/perfil");
  await page.getByRole("button", { name: /Panel de moderación/ }).click();
  await page.getByRole("tab", { name: "Apelaciones" }).click();

  const cola = page.getByRole("list", { name: "Apelaciones pendientes" });
  await expect(cola.getByText("Mi comentario era una crítica respetuosa.")).toBeVisible();
  await expect(cola.getByText(/Tú tomaste la decisión original; debe resolverla otra persona/)).toBeVisible();
  await expect(cola.getByRole("button", { name: "Aceptar la apelación de Laura" })).toBeDisabled();
  await expect(cola.getByRole("button", { name: "Rechazar la apelación de Laura" })).toBeDisabled();
  expect(noPrevistas).toEqual([]);
});

test("otra moderadora puede aceptar la apelación y revertir la decisión", async ({ page }) => {
  const moderadoraDos = {
    sub: "6c6c6c6c-1111-4444-8888-222222222222",
    email: "mod2@e2e.test",
    nombre: "Moderadora Dos",
  };
  await inyectarSesion(page, SUPABASE, firmarToken(generarClave(), moderadoraDos, `${SUPABASE}/auth/v1`), moderadoraDos);
  const decisiones: unknown[] = [];
  const { noPrevistas } = await simularApi(page, API, {
    ...rutasBase(),
    "GET /api/moderacion/pendientes/resumen": (r) => json(r, 200, resumen({ apelaciones: decisiones.length ? 0 : 1, total: decisiones.length ? 0 : 1 })),
    "GET /api/moderacion/apelaciones": (r) => json(r, 200, decisiones.length ? [] : [{ ...apelacionBase, puedeResolver: true }]),
    "PUT /api/moderacion/apelaciones/9/aceptar": (r, cuerpo) => {
      expect(r.request().headers().authorization).toBeTruthy();
      decisiones.push(cuerpo);
      return json(r, 200, {
        ...apelacionBase,
        estado: "ACEPTADA",
        respuesta: null,
        fechaResolucion: "2026-12-11T11:00:00",
        nombreModeradorResolucion: moderadoraDos.nombre,
        puedeResolver: false,
      });
    },
  }, { idUsuario: 4, nombre: moderadoraDos.nombre, correo: moderadoraDos.email, roles: ["Moderador"] });

  await page.goto("/perfil");
  await page.getByRole("button", { name: /Panel de moderación/ }).click();
  await page.getByRole("tab", { name: "Apelaciones" }).click();

  const cola = page.getByRole("list", { name: "Apelaciones pendientes" });
  await expect(cola.getByText("Mi comentario era una crítica respetuosa.")).toBeVisible();
  await cola.getByRole("button", { name: "Aceptar la apelación de Laura" }).click();

  await expect(page.getByText("Apelación de Laura aceptada: la decisión se revirtió y la falta ya no cuenta.")).toBeVisible();
  expect(decisiones).toEqual([{}]);
  expect(noPrevistas).toEqual([]);
});
