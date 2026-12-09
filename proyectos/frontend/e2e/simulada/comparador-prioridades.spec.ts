import { expect, test } from "@playwright/test";
import { json, simularApi } from "../soporte/api-simulada";
import { API } from "../soporte/datos";

/**
 * Fase 6 del comparador con experiencia de usuarios: decidir según
 * prioridades (capa A, sin sesión). Las prioridades se guardan en su propia
 * clave y la selección de productos no cambia.
 */
const producto = (idProducto: number, nombre: string, precioReferencia: number) => ({
  idProducto, nombre, descripcion: null, idCategoria: 1, idMarca: 1,
  imagen: null, precioReferencia, estado: true, caracteristicas: null,
});
const resumen = (idProducto: number, cantidadResenas: number, promedio: number, puntuacionAjustada: number, limiteInferior: number) => ({
  idProducto, cantidadResenas, promedio, puntuacionAjustada, limiteInferior,
  distribucion: [0, 0, 0, 0, cantidadResenas], fechaUltimaResena: "2026-12-01T10:00:00",
  versionFormula: "dirichlet-v1", aspectos: [],
});

test("elige prioridades, ve quién destaca en cada una y las recupera al volver", async ({ page }) => {
  await page.addInitScript(() => {
    if (!window.localStorage.getItem("tecreview:comparador")) {
      window.localStorage.setItem("tecreview:comparador", "[1,2]");
    }
  });
  const { noPrevistas } = await simularApi(page, API, {
    "GET /api/productos": (r) => json(r, 200, [producto(1, "Alfa E2E", 1_500_000), producto(2, "Beta E2E", 1_900_000)]),
    "GET /api/categorias": (r) => json(r, 200, [{ idCategoria: 1, nombre: "Móviles", descripcion: null, estado: true }]),
    "GET /api/marcas": (r) => json(r, 200, [{ idMarca: 1, nombre: "Samsung", estado: true }]),
    "GET /api/productos/resumen-ofertas": (r) => json(r, 200, []),
    "GET /api/productos/resumen-experiencia": (r) => json(r, 200, [
      resumen(1, 12, 3.4, 3.3, 2.9),
      resumen(2, 40, 4.7, 4.6, 4.4),
    ]),
    "GET /api/categorias/1/etiquetas-experiencia": (r) => json(r, 200, [
      { idEtiqueta: 1, clave: "bateria-positiva", nombre: "Buena duración de batería", aspecto: "BATERIA", etiquetaAspecto: "Batería", polaridad: "POSITIVA", orden: 0 },
    ]),
  });

  await page.goto("/comparador");
  const panel = page.getByRole("region", { name: "Decide según tus prioridades" });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Precio" }).click();
  await panel.getByRole("button", { name: "Experiencia general" }).click();
  await panel.getByRole("button", { name: "Construcción" }).click();

  const tabla = panel.getByRole("table", { name: "Comparación por prioridades" });
  const fila = (nombre: RegExp) => tabla.getByRole("row", { name: nombre }).getByRole("cell");
  await expect(fila(/^Precio/)).toHaveText([/^Destaca.*Menor precio de referencia/, "No destaca"]);
  await expect(fila(/^Experiencia general/)).toHaveText(["No destaca", /^Destaca.*Mejor valorado por los usuarios \(según usuarios\)/]);
  // La categoría no tiene etiquetas de construcción.
  await expect(fila(/^Construcción/)).toHaveText(["No aplica", "No aplica"]);
  await expect(panel.getByRole("list", { name: "Resumen por producto" }).getByRole("listitem"))
    .toHaveText(["Alfa E2E: Destaca en 1 de 3 prioridades", "Beta E2E: Destaca en 1 de 3 prioridades"]);
  await expect(panel.getByRole("button", { name: "Batería" })).toBeDisabled();

  await page.reload();
  await expect(panel.getByRole("button", { name: "Precio" })).toHaveAttribute("aria-pressed", "true");
  await expect(tabla.getByRole("row")).toHaveCount(4);
  expect(await page.evaluate(() => [
    window.localStorage.getItem("tecreview:comparador"),
    window.localStorage.getItem("tecreview:comparador:prioridades"),
  ])).toEqual(["[1,2]", JSON.stringify(["precio", "experiencia_general", "construccion"])]);
  expect(noPrevistas).toEqual([]);
});
