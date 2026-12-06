// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SelectorEstrellas from "./SelectorEstrellas";

describe("SelectorEstrellas", () => {
  afterEach(cleanup);

  it("muestra cinco estrellas sin ninguna marcada cuando no hay calificación", () => {
    render(<SelectorEstrellas valor={null} onCambiar={vi.fn()} />);

    const grupo = screen.getByRole("group", { name: "Calificación con estrellas" });
    const botones = grupo.querySelectorAll("button");
    expect(botones).toHaveLength(5);
    botones.forEach((boton) => expect(boton.getAttribute("aria-pressed")).toBe("false"));
    expect(screen.queryByText(/\/ 5/)).toBeNull();
  });

  it("avisa la estrella elegida y marca la calificación actual", () => {
    const onCambiar = vi.fn();
    render(<SelectorEstrellas valor={3} onCambiar={onCambiar} />);

    expect(screen.getByRole("button", { name: "Calificar con 3 estrellas" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("3 / 5")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Calificar con 1 estrella" }));
    expect(onCambiar).toHaveBeenCalledWith(1);
  });
});
