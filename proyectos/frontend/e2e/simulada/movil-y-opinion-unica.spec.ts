import { expect, test, type Page } from "@playwright/test";
import { firmarToken, generarClave, inyectarSesion } from "../soporte/sesion";
import { json, simularApi } from "../soporte/api-simulada";
import { API, SUPABASE, ana, detalle } from "../soporte/datos";

/** Revisión como usuario común: texto largo, menú móvil y opinión única (capa A). */
const LARGO = "a".repeat(900);
const producto = {
  idProducto: 42, nombre: "Galaxy E2E", descripcion: null, idCategoria: 1, idMarca: 1,
  imagen: null, precioReferencia: 2_000_000, estado: true, caracteristicas: null,
};
const resena = {
  idResena: 900, idProducto: 42, nombreProducto: "Galaxy E2E", idUsuario: 7, nombreUsuario: ana.nombre,
  comentario: LARGO, puntuacion: 5, fechaCreacion: "2026-12-09T10:00:00", estado: true,
  estadoModeracion: "PUBLICADA", etiquetas: [],
};
const base = {
  "GET /api/productos": (r: Parameters<typeof json>[0]) => json(r, 200, [producto]),
  "GET /api/categorias": (r: Parameters<typeof json>[0]) => json(r, 200, [{ idCategoria: 1, nombre: "Móviles", descripcion: null, estado: true }]),
  "GET /api/marcas": (r: Parameters<typeof json>[0]) => json(r, 200, [{ idMarca: 1, nombre: "Samsung", estado: true }]),
  "GET /api/rankings/mejor-valorados": (r: Parameters<typeof json>[0]) => json(r, 200, []),
  "GET /api/resenas": (r: Parameters<typeof json>[0]) => json(r, 200, [resena]),
};

async function anchoSobrante(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

test.describe("a 360 px de ancho", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("un texto largo sin espacios no ensancha la portada, las reseñas ni la comunidad", async ({ page }) => {
    await inyectarSesion(page, SUPABASE, firmarToken(generarClave(), ana, `${SUPABASE}/auth/v1`), ana);
    const larga = { ...detalle({ titulo: "b".repeat(140) }), extracto: LARGO };
    await simularApi(page, API, {
      ...base,
      "GET /api/comunidad/publicaciones": (r) => json(r, 200, { items: [larga], nextCursor: null, total: 1 }),
    }, { idUsuario: 7, nombre: ana.nombre, correo: ana.email });
    await page.goto("/");
    await expect(page.getByText(LARGO)).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver mi perfil" })).toBeVisible();
    expect(await anchoSobrante(page)).toBe(0);

    await page.goto("/resenas");
    await expect(page.getByText(LARGO)).toBeVisible();
    expect(await anchoSobrante(page)).toBe(0);

    await page.goto("/comunidad");
    await expect(page.getByRole("link", { name: "b".repeat(140) })).toBeVisible();
    expect(await anchoSobrante(page)).toBe(0);
  });

  test("el menú lleva a Comunidad y, desde «Más», a Reseñas y Blog", async ({ page }) => {
    await simularApi(page, API, {
      ...base,
      "GET /api/comunidad/publicaciones": (r) => json(r, 200, { items: [], nextCursor: null, total: 0 }),
    });
    await page.goto("/blog");
    const menu = page.getByRole("navigation", { name: "Navegación principal móvil" });
    await menu.getByRole("link", { name: "Comunidad" }).click();
    await expect(page).toHaveURL(/\/comunidad$/);

    await menu.getByRole("button", { name: "Más" }).click();
    await expect(menu.getByRole("link", { name: "Blog" })).toBeVisible();
    await menu.getByRole("link", { name: "Reseñas" }).click();
    await expect(page).toHaveURL(/\/resenas$/);
    await expect(menu.getByRole("link", { name: "Reseñas" })).toBeHidden();
  });
});

test("una segunda opinión del mismo producto pide confirmación antes de reemplazar", async ({ page }) => {
  await inyectarSesion(page, SUPABASE, firmarToken(generarClave(), ana, `${SUPABASE}/auth/v1`), ana);
  const enviadas: Array<{ soloCrear?: boolean }> = [];
  const { noPrevistas } = await simularApi(page, API, {
    ...base,
    "POST /api/resenas": (r, cuerpo) => {
      enviadas.push(cuerpo as { soloCrear?: boolean });
      return enviadas.at(-1)?.soloCrear
        ? json(r, 409, { message: "Ya tienes una opinión sobre este producto." })
        : json(r, 201, { ...resena, comentario: "Cambié de idea", puntuacion: 2 });
    },
  }, { idUsuario: 7, nombre: ana.nombre, correo: ana.email });

  await page.goto("/resenas");
  await page.getByLabel("Producto de la reseña").selectOption("42");
  await page.getByLabel("Tu reseña").fill("Cambié de idea");
  await page.getByRole("button", { name: "Calificar con 2 estrellas" }).first().click();
  await page.getByRole("button", { name: "Publicar reseña" }).click();

  await expect(page.getByText("Ya tienes una opinión sobre este producto.")).toBeVisible();
  await page.getByRole("button", { name: "Reemplazar mi opinión" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Tu reseña fue publicada." })).toBeVisible();
  await expect(page.getByText("Cambié de idea")).toBeVisible();
  expect(enviadas).toEqual([
    { idProducto: 42, comentario: "Cambié de idea", puntuacion: 2, soloCrear: true },
    { idProducto: 42, comentario: "Cambié de idea", puntuacion: 2 },
  ]);
  expect(noPrevistas).toEqual([]);
});
