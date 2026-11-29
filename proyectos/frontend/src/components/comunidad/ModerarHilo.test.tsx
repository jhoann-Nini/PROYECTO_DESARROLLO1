// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const api = vi.hoisted(() => ({ cambiarCierreHilo: vi.fn() }));
vi.mock("@/services/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api")>()),
  ...api,
}));

import ModerarHilo from "./ModerarHilo";
import { ApiError } from "@/services/api";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function respuesta(cerrada: boolean) {
  return { tipo: "PUBLICACION", id: 7, estadoModeracion: "PUBLICADA", ocultaPorModeracion: false,
    ocultaPorReportes: false, eliminada: false, cerrada };
}

describe("ModerarHilo", () => {
  it("cerrarExigeMotivo", async () => {
    render(<ModerarHilo idPublicacion={7} cerrada={false} onCambio={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar hilo" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));

    expect((await screen.findByRole("alert")).textContent).toMatch(/escribe el motivo/i);
    expect(api.cambiarCierreHilo).not.toHaveBeenCalled();
  });

  it("cerrarLlamaALaApiYAvisa", async () => {
    api.cambiarCierreHilo.mockResolvedValue(respuesta(true));
    const onCambio = vi.fn();
    render(<ModerarHilo idPublicacion={7} cerrada={false} onCambio={onCambio} />);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar hilo" }));
    fireEvent.change(screen.getByLabelText(/motivo/i), { target: { value: "  Tema resuelto  " } });
    expect(screen.getByText("17/500")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));

    await waitFor(() => expect(onCambio).toHaveBeenCalledWith(true));
    expect(api.cambiarCierreHilo).toHaveBeenCalledWith(7, "cerrar", "Tema resuelto");
    expect(screen.getByRole("status").textContent).toBe("Hilo cerrado");
  });

  it("reabrir usa la acción reabrir", async () => {
    api.cambiarCierreHilo.mockResolvedValue(respuesta(false));
    const onCambio = vi.fn();
    render(<ModerarHilo idPublicacion={7} cerrada={true} onCambio={onCambio} />);
    fireEvent.click(screen.getByRole("button", { name: "Reabrir hilo" }));
    fireEvent.change(screen.getByLabelText(/motivo/i), { target: { value: "Hay novedades" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));

    await waitFor(() => expect(onCambio).toHaveBeenCalledWith(false));
    expect(api.cambiarCierreHilo).toHaveBeenCalledWith(7, "reabrir", "Hay novedades");
    expect(screen.getByRole("status").textContent).toBe("Hilo reabierto");
  });

  it("conflicto409MuestraElMensajeDelServidor", async () => {
    api.cambiarCierreHilo.mockRejectedValue(new ApiError("La acción no corresponde al estado actual del contenido.", 409));
    const onCambio = vi.fn();
    render(<ModerarHilo idPublicacion={7} cerrada={false} onCambio={onCambio} />);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar hilo" }));
    fireEvent.change(screen.getByLabelText(/motivo/i), { target: { value: "Tema resuelto" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));

    expect((await screen.findByRole("alert")).textContent).toContain("no corresponde al estado actual");
    expect(onCambio).not.toHaveBeenCalled();
  });

  it("escapeCancelaYDevuelveElFoco", async () => {
    render(<ModerarHilo idPublicacion={7} cerrada={false} onCambio={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar hilo" }));
    fireEvent.keyDown(screen.getByLabelText(/motivo/i), { key: "Escape" });

    expect(screen.queryByLabelText(/motivo/i)).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cerrar hilo" })));
  });
});
