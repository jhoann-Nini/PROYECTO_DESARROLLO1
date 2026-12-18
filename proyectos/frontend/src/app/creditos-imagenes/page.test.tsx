// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import CreditosImagenesPage from "./page";
import { ATRIBUCIONES_IMAGENES } from "@/data/atribucionImagenes";

describe("Página de créditos de imágenes", () => {
  afterEach(cleanup);

  it("lista cada imagen con su autor, su fuente y su licencia enlazada", () => {
    render(<CreditosImagenesPage />);

    expect(screen.getByRole("heading", { level: 1, name: /Créditos de imágenes/i })).toBeDefined();
    const filas = screen.getAllByRole("listitem");
    expect(filas).toHaveLength(ATRIBUCIONES_IMAGENES.length);
    for (const a of ATRIBUCIONES_IMAGENES) {
      expect(screen.getAllByRole("link", { name: new RegExp(a.autor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).length).toBeGreaterThan(0);
    }
    expect(screen.getAllByRole("link", { name: "CC BY-SA 4.0" })[0].getAttribute("href")).toBe(
      "https://creativecommons.org/licenses/by-sa/4.0/",
    );
  });
});
