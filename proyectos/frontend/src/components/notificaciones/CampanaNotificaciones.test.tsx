// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import type { UsuarioSesion } from "@/types/producto";

const sesion = vi.hoisted(() => ({ usuario: null as UsuarioSesion | null }));
vi.mock("@/hooks/useHaySesion", () => ({ useHaySesion: () => sesion.usuario !== null }));
const api = vi.hoisted(() => ({ obtenerResumenNotificaciones: vi.fn() }));
vi.mock("@/services/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api")>()),
  ...api,
}));

import CampanaNotificaciones from "./CampanaNotificaciones";
import { avisarCambioNotificaciones, INTERVALO_RESUMEN_NOTIFICACIONES_MS } from "@/hooks/useResumenNotificaciones";

const ANA = { id: "u1", nombre: "Ana", usuario: "ana", email: "ana@test.local" } as UsuarioSesion;

beforeEach(() => {
  api.obtenerResumenNotificaciones.mockResolvedValue({ noLeidas: 3 });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
  sesion.usuario = null;
});

describe("CampanaNotificaciones", () => {
  it("campanaSinSesionNoConsulta", () => {
    const { container } = render(<CampanaNotificaciones />);
    expect(container.innerHTML).toBe("");
    expect(api.obtenerResumenNotificaciones).not.toHaveBeenCalled();
  });

  it("campanaMuestraElContadorYSuNombreAccesible", async () => {
    sesion.usuario = ANA;
    render(<CampanaNotificaciones />);
    const enlace = await screen.findByRole("link", { name: "Notificaciones, 3 sin leer" });
    expect(enlace.getAttribute("href")).toBe("/notificaciones");
    expect(enlace.textContent).toContain("3");
  });

  it("sin pendientes no muestra número", async () => {
    sesion.usuario = ANA;
    api.obtenerResumenNotificaciones.mockResolvedValue({ noLeidas: 0 });
    render(<CampanaNotificaciones />);
    const enlace = await screen.findByRole("link", { name: "Notificaciones" });
    await act(async () => {});
    expect(enlace.textContent).not.toMatch(/\d/);
  });

  it("consultaCada60Segundos", async () => {
    vi.useFakeTimers();
    sesion.usuario = ANA;
    render(<CampanaNotificaciones />);
    await act(async () => {});
    expect(api.obtenerResumenNotificaciones).toHaveBeenCalledTimes(1);

    await act(async () => { vi.advanceTimersByTime(INTERVALO_RESUMEN_NOTIFICACIONES_MS); });

    expect(api.obtenerResumenNotificaciones).toHaveBeenCalledTimes(2);
  });

  it("alCerrarSesionLaCampanaDejaDeConsultar", async () => {
    vi.useFakeTimers();
    sesion.usuario = ANA;
    const { rerender, container } = render(<CampanaNotificaciones />);
    await act(async () => {});
    sesion.usuario = null;
    rerender(<CampanaNotificaciones />);

    await act(async () => { vi.advanceTimersByTime(INTERVALO_RESUMEN_NOTIFICACIONES_MS * 2); });

    expect(api.obtenerResumenNotificaciones).toHaveBeenCalledTimes(1);
    expect(container.innerHTML).toBe("");
  });

  it("se recarga cuando la página avisa que cambiaron las notificaciones", async () => {
    sesion.usuario = ANA;
    render(<CampanaNotificaciones />);
    await screen.findByRole("link", { name: "Notificaciones, 3 sin leer" });
    api.obtenerResumenNotificaciones.mockResolvedValue({ noLeidas: 0 });

    act(() => { avisarCambioNotificaciones(); });

    expect(await screen.findByRole("link", { name: "Notificaciones" })).toBeTruthy();
  });

  it("con haySesion de la página no usa su propia suscripción", async () => {
    render(<CampanaNotificaciones haySesion={true} />);
    expect(await screen.findByRole("link", { name: "Notificaciones, 3 sin leer" })).toBeTruthy();
  });
});
