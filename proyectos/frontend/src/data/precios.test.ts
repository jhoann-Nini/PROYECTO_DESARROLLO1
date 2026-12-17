import { describe, expect, it } from "vitest";
import {
  DIAS_PRECIO_DESACTUALIZADO,
  esPrecioDesactualizado,
  evaluarVigenciaPrecio,
  formatearFechaObservacionPrecio,
  sanearPrecioCOP,
} from "./precios";
import { formatearCOP } from "./specsHelper";

describe("sanearPrecioCOP", () => {
  it("no convierte moneda: la unidad del proyecto es COP", () => {
    // Guardrail de H-03: un precio legítimamente bajo no se multiplica.
    expect(sanearPrecioCOP(8_000)).toBe(8_000);
    expect(sanearPrecioCOP(316_000)).toBe(316_000);
  });

  it("conserva los precios en COP y los redondea", () => {
    expect(sanearPrecioCOP(289_900)).toBe(289_900);
    expect(sanearPrecioCOP(5_374_999)).toBe(5_374_999);
    expect(sanearPrecioCOP(1_749_000.4)).toBe(1_749_000);
  });

  it("devuelve 0 para valores ausentes o inválidos", () => {
    expect(sanearPrecioCOP(null)).toBe(0);
    expect(sanearPrecioCOP(undefined)).toBe(0);
    expect(sanearPrecioCOP(Number.NaN)).toBe(0);
    expect(sanearPrecioCOP(-10)).toBe(0);
    expect(sanearPrecioCOP(0)).toBe(0);
  });

  it("formatea en COP sin alterar el monto", () => {
    expect(formatearCOP(437.25)).toContain("437");
    expect(formatearCOP(1_749_000)).toContain("1.749.000");
    expect(formatearCOP(1_749_000)).toContain("COP");
    expect(formatearCOP(null)).toBe("Consultar disponibilidad");
  });
});

describe("vigencia y trazabilidad de precios (TEC-170)", () => {
  const ahora = new Date("2026-12-16T12:00:00Z");

  it("considera vigente una fecha dentro del umbral de 30 días", () => {
    expect(DIAS_PRECIO_DESACTUALIZADO).toBe(30);
    expect(esPrecioDesactualizado("2026-12-01T12:00:00Z", ahora)).toBe(false);
    expect(esPrecioDesactualizado("2026-11-16T12:00:00Z", ahora)).toBe(false);
    const vigencia = evaluarVigenciaPrecio("2026-12-01T12:00:00Z", ahora);
    expect(vigencia.estado).toBe("vigente");
    expect(vigencia.fechaFormateada).toMatch(/2026/);
  });

  it("marca como desactualizado un precio con más de 30 días", () => {
    expect(esPrecioDesactualizado("2026-11-10T12:00:00Z", ahora)).toBe(true);
    const vigencia = evaluarVigenciaPrecio("2026-11-10T12:00:00Z", ahora);
    expect(vigencia.estado).toBe("desactualizado");
    expect(vigencia.fechaFormateada).toMatch(/2026/);
  });

  it("trata fechas ausentes o inválidas como sin_fecha sin lanzar error", () => {
    expect(formatearFechaObservacionPrecio(null)).toBeNull();
    expect(formatearFechaObservacionPrecio("no-es-fecha")).toBeNull();
    expect(esPrecioDesactualizado(null, ahora)).toBe(false);
    expect(evaluarVigenciaPrecio(undefined, ahora)).toEqual({
      estado: "sin_fecha",
      fechaFormateada: null,
    });
  });
});
