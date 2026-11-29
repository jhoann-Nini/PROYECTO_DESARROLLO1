// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import AvisoTerminosResena from "./AvisoTerminosResena";

afterEach(() => {
  cleanup();
});

describe("AvisoTerminosResena", () => {
  it("anuncia el texto como status accesible y oculta el icono decorativo", () => {
    const { container } = render(<AvisoTerminosResena />);

    const aviso = screen.getByRole("status");
    expect(aviso.getAttribute("aria-live")).toBe("polite");
    expect(aviso.getAttribute("aria-atomic")).toBe("true");
    expect(
      screen.getByText(
        "El sistema revisará tu opinión. Si detecta señales que requieren criterio humano, quedará pendiente; una crítica legítima puede publicarse.",
      ),
    ).toBeDefined();

    const icono = container.querySelector("svg");
    expect(icono?.getAttribute("aria-hidden")).toBe("true");
  });

  // Caso 6: el aviso depende del nivel de riesgo.
  it("con riesgo bajo solo sugiere revisar el tono", () => {
    render(<AvisoTerminosResena riesgo="bajo" />);
    expect(screen.getByRole("status").textContent).toBe(
      "Algunas palabras pueden sonar ofensivas. Puedes publicar, pero revisa el tono.",
    );
  });

  it("con riesgo medio o alto informa que el backend puede retener el contenido", () => {
    render(<AvisoTerminosResena riesgo="alto" />);
    expect(screen.getByRole("status").textContent).toMatch(/quedará pendiente/);
  });

  it("sin riesgo no muestra nada", () => {
    render(<AvisoTerminosResena riesgo="ninguno" />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});

