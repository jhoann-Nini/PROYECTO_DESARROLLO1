// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import InputContrasena from "./InputContrasena";

afterEach(() => {
  cleanup();
});

describe("InputContrasena", () => {
  it("inicia oculto y alterna entre password y text al pulsar el botón del ojo", () => {
    render(
      <div>
        <label htmlFor="clave">Contraseña</label>
        <InputContrasena id="clave" defaultValue="Secreto123" />
      </div>,
    );

    const campo = screen.getByLabelText("Contraseña") as HTMLInputElement;
    const boton = screen.getByRole("button", { name: "Mostrar contraseña" });

    expect(campo.type).toBe("password");
    expect(boton.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(boton);

    expect(campo.type).toBe("text");
    const botonOcultar = screen.getByRole("button", { name: "Ocultar contraseña" });
    expect(botonOcultar.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(botonOcultar);

    expect(campo.type).toBe("password");
  });

  it("permite etiquetas accesibles personalizadas", () => {
    render(
      <InputContrasena
        aria-label="Confirmar"
        etiquetaMostrar="Mostrar confirmación"
        etiquetaOcultar="Ocultar confirmación"
      />,
    );

    const boton = screen.getByRole("button", { name: "Mostrar confirmación" });
    fireEvent.click(boton);
    expect(screen.getByRole("button", { name: "Ocultar confirmación" })).toBeDefined();
  });
});
