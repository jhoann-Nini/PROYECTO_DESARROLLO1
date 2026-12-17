import { expect, test } from "@playwright/test";
import { firmarToken, generarClave, inyectarSesion } from "../soporte/sesion";
import { json, simularApi } from "../soporte/api-simulada";
import { API, SUPABASE, ana } from "../soporte/datos";

/**
 * Fase 3 del comparador con experiencia de usuarios: etiquetas de
 * experiencia en el formulario de reseñas del detalle de producto (capa A).
 */
const producto = {
  idProducto: 42, nombre: "Galaxy E2E", descripcion: null, idCategoria: 1, idMarca: 1,
  imagen: null, precioReferencia: 2_000_000, estado: true, caracteristicas: null,
};
const etiquetas = [
  { idEtiqueta: 1, clave: "bateria-positiva", nombre: "Buena duración de batería", aspecto: "BATERIA", etiquetaAspecto: "Batería", polaridad: "POSITIVA", orden: 0 },
  { idEtiqueta: 2, clave: "bateria-negativa", nombre: "La batería dura poco", aspecto: "BATERIA", etiquetaAspecto: "Batería", polaridad: "NEGATIVA", orden: 0 },
  { idEtiqueta: 3, clave: "camara-positiva", nombre: "Buena cámara", aspecto: "CAMARA", etiquetaAspecto: "Cámara", polaridad: "POSITIVA", orden: 1 },
  { idEtiqueta: 4, clave: "camara-negativa", nombre: "Cámara decepcionante", aspecto: "CAMARA", etiquetaAspecto: "Cámara", polaridad: "NEGATIVA", orden: 1 },
];

test("publica una reseña con estrellas y etiquetas, y las muestra en la reseña", async ({ page }) => {
  await inyectarSesion(page, SUPABASE, firmarToken(generarClave(), ana, `${SUPABASE}/auth/v1`), ana);
  const enviadas: unknown[] = [];
  const { noPrevistas } = await simularApi(page, API, {
    "GET /api/productos/42": (r) => json(r, 200, producto),
    "GET /api/categorias": (r) => json(r, 200, [{ idCategoria: 1, nombre: "Móviles", descripcion: null, estado: true }]),
    "GET /api/marcas": (r) => json(r, 200, [{ idMarca: 1, nombre: "Samsung", estado: true }]),
    "GET /api/productos/42/valoracion-stats": (r) => json(r, 200, { idProducto: 42, promedioPuntuacion: null, cantidadValoraciones: 0 }),
    "GET /api/resenas": (r) => json(r, 200, []),
    "GET /api/resenas/mias": (r) => json(r, 200, []),
    "GET /api/productos": (r) => json(r, 200, []),
    "GET /api/productos/42/establecimientos": (r) => json(r, 200, []),
    "GET /api/productos/42/comunidad/publicaciones": (r) => json(r, 200, { items: [], nextCursor: null, total: 0 }),
    "GET /api/categorias/1/etiquetas-experiencia": (r) => json(r, 200, etiquetas),
    "POST /api/resenas": (r, cuerpo) => {
      enviadas.push(cuerpo);
      return json(r, 201, {
        idResena: 900, idProducto: 42, nombreProducto: "Galaxy E2E", idUsuario: 7, nombreUsuario: ana.nombre,
        comentario: "Muy buen teléfono", puntuacion: 4, fechaCreacion: "2026-12-09T10:00:00", estado: true,
        estadoModeracion: "PUBLICADA",
        etiquetas: [
          { clave: "bateria-negativa", nombre: "La batería dura poco", aspecto: "BATERIA", etiquetaAspecto: "Batería", polaridad: "NEGATIVA" },
          { clave: "camara-positiva", nombre: "Buena cámara", aspecto: "CAMARA", etiquetaAspecto: "Cámara", polaridad: "POSITIVA" },
        ],
      });
    },
  }, { idUsuario: 7, nombre: ana.nombre, correo: ana.email });

  await page.goto("/productos/42");
  await expect(page.getByRole("heading", { name: "Galaxy E2E" }).first()).toBeVisible();
  await page.getByRole("tab", { name: /Opiniones/ }).click();

  const bateria = page.getByRole("group", { name: "Batería" });
  await bateria.getByRole("button", { name: /Buena duración de batería/ }).click();
  await page.getByRole("group", { name: "Cámara" }).getByRole("button", { name: /Buena cámara/ }).click();
  // La otra polaridad del mismo aspecto reemplaza la anterior.
  await bateria.getByRole("button", { name: /La batería dura poco/ }).click();
  await expect(bateria.getByRole("button", { name: /Buena duración de batería/ })).toHaveAttribute("aria-pressed", "false");

  await page.getByLabel(/Escribe tu opinión/).fill("Muy buen teléfono");
  await page.getByRole("button", { name: "Calificar con 4 estrellas" }).first().click();
  await page.getByRole("button", { name: "Publicar opinión" }).click();

  await expect(page.getByRole("status").filter({ hasText: "Tu opinión fue publicada." })).toBeVisible();
  const lista = page.getByRole("list", { name: "Etiquetas de experiencia" });
  await expect(lista.getByRole("listitem")).toHaveText([/La batería dura poco/, /Buena cámara/]);
  expect(enviadas).toEqual([{
    idProducto: 42, comentario: "Muy buen teléfono", puntuacion: 4,
    etiquetas: ["camara-positiva", "bateria-negativa"], soloCrear: true,
  }]);
  expect(noPrevistas).toEqual([]);
});
