import { expect, test } from "@playwright/test";
import { json, simularApi } from "../soporte/api-simulada";
import { API } from "../soporte/datos";

/** Los filtros del catálogo siguen puestos al volver, y la portada y el buscador usan datos reales (capa A). */
const producto = (idProducto: number, nombre: string, idMarca: number) => ({
  idProducto, nombre, descripcion: null, idCategoria: 1, idMarca, imagen: null,
  precioReferencia: 2_000_000, estado: true, caracteristicas: null,
});
const productos = [producto(42, "Galaxy E2E", 1), producto(43, "iPhone E2E", 2)];

test.beforeEach(async ({ page }) => {
  await simularApi(page, API, {
    "GET /api/productos": (r) => json(r, 200, productos),
    "GET /api/productos/42": (r) => json(r, 200, productos[0]),
    "GET /api/categorias": (r) => json(r, 200, [{ idCategoria: 1, nombre: "Móviles", descripcion: null, estado: true }]),
    "GET /api/marcas": (r) => json(r, 200, [{ idMarca: 1, nombre: "Samsung", estado: true }, { idMarca: 2, nombre: "Apple", estado: true }]),
    "GET /api/productos/resumen-experiencia": (r) => json(r, 200, [
      { idProducto: 42, cantidadResenas: 3, promedio: 4.7, puntuacionAjustada: 4.2, limiteInferior: 3.9, confianza: "BAJA", distribucion: {}, aspectos: [], ultimaResena: null },
    ]),
  });
});

test("al volver de un producto, el catálogo conserva la búsqueda", async ({ page }) => {
  await page.goto("/productos");
  await page.getByRole("searchbox", { name: /Buscar dispositivos tecnológicos/ }).fill("galaxy");
  await expect(page).toHaveURL(/\?q=galaxy$/);
  await page.getByRole("button", { name: "Ver detalle", exact: true }).click();
  await expect(page).toHaveURL(/\/productos\/42$/);

  await page.goBack();
  await expect(page.getByRole("searchbox", { name: /Buscar dispositivos tecnológicos/ })).toHaveValue("galaxy");
  await expect(page.getByText("Galaxy E2E").first()).toBeVisible();
  await expect(page.getByText("iPhone E2E")).toHaveCount(0);
});

test("la miga «Productos» vuelve con los filtros y el buscador rápido dice la marca", async ({ page }) => {
  await page.goto("/productos?q=galaxy");
  await page.getByRole("button", { name: "Ver detalle", exact: true }).click();
  await page.getByRole("main").getByRole("link", { name: "Productos", exact: true }).click();
  await expect(page).toHaveURL(/\/productos\?q=galaxy$/);

  await page.keyboard.press("Control+k");
  const panel = page.getByRole("dialog");
  await expect(panel.getByText(/Samsung/).first()).toBeVisible();
  await expect(panel.getByText(/Marca #/)).toHaveCount(0);
});

test("pulsar «Productos» en el menú quita los filtros, y volver atrás los recupera", async ({ page }) => {
  const buscador = page.getByRole("searchbox", { name: /Buscar dispositivos tecnológicos/ });
  await page.goto("/productos");
  await buscador.pressSequentially("galaxy");
  await expect(page).toHaveURL(/\?q=galaxy$/);
  await expect(buscador).toHaveValue("galaxy");

  await page.getByRole("banner").getByRole("link", { name: "Productos", exact: true }).click();
  await expect(page).toHaveURL(/\/productos$/);
  await expect(buscador).toHaveValue("");
  await expect(page.getByText("iPhone E2E").first()).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\?q=galaxy$/);
  await expect(buscador).toHaveValue("galaxy");
  await expect(page.getByText("iPhone E2E")).toHaveCount(0);
});

test("la portada muestra la nota real de un producto con opiniones", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: "Valoración 4,7 de 5, 3 opiniones" }).first()).toBeVisible();
});

test("el inspector de desarrollo no existe en la versión publicada", async ({ page }) => {
  const respuesta = await page.goto("/debug/productos");
  expect(respuesta?.status()).toBe(404);
  await expect(page.getByText("Inspector de API")).toHaveCount(0);
});
