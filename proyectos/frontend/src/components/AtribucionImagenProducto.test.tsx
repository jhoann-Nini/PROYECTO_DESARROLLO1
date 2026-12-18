// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import AtribucionImagenProducto from "./AtribucionImagenProducto";

const S24 = "https://upload.wikimedia.org/wikipedia/commons/e/e7/SAMSUNG_Galaxy_S24_Ultra.jpg";

describe("AtribucionImagenProducto", () => {
  afterEach(cleanup);

  it("no pinta nada si la imagen no tiene atribución registrada", () => {
    const { container } = render(<AtribucionImagenProducto src="https://example.com/x.png" />);
    expect(container.innerHTML).toBe("");
  });

  it("oculta el crédito tras un botón discreto y lo muestra al abrirlo", () => {
    render(<AtribucionImagenProducto src={S24} />);

    const boton = screen.getByRole("button", { name: "Créditos de la imagen" });
    expect(boton.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText(/Dinkun Chen/)).toBeNull();

    fireEvent.click(boton);

    expect(boton.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: /Dinkun Chen/ }).getAttribute("href")).toBe(
      "https://commons.wikimedia.org/wiki/File:SAMSUNG_Galaxy_S24_Ultra.jpg",
    );
    expect(screen.getByRole("link", { name: "CC BY-SA 4.0" }).getAttribute("href")).toBe(
      "https://creativecommons.org/licenses/by-sa/4.0/",
    );

    fireEvent.keyDown(boton, { key: "Escape" });
    expect(boton.getAttribute("aria-expanded")).toBe("false");
  });
});
