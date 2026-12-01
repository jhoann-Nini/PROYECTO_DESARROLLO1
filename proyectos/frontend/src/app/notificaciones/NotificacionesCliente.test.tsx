// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { NotificacionComunidad } from "@/types/notificaciones";
import type { UsuarioSesion } from "@/types/producto";

const navegacion = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => navegacion,
  usePathname: () => "/notificaciones",
  useSearchParams: () => new URLSearchParams(),
}));
const ANA = { id: "u1", nombre: "Ana", usuario: "ana", email: "ana@test.local" } as UsuarioSesion;
const sesion = vi.hoisted(() => ({
  usuario: null as UsuarioSesion | null,
  cargando: false, error: null, establecerUsuario: vi.fn(), limpiarError: vi.fn(), cerrarSesion: vi.fn(), reintentar: vi.fn(),
}));
vi.mock("@/hooks/useSesionTecReview", () => ({ useSesionTecReview: () => sesion }));
vi.mock("@/components/AuthModal", () => ({ default: () => null }));
const api = vi.hoisted(() => ({
  obtenerNotificaciones: vi.fn(),
  marcarNotificacionLeida: vi.fn(),
  marcarTodasNotificacionesLeidas: vi.fn(),
  obtenerPreferenciasNotificacion: vi.fn(),
  guardarPreferenciasNotificacion: vi.fn(),
  obtenerResumenNotificaciones: vi.fn(),
}));
vi.mock("@/services/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api")>()),
  ...api,
}));

import NotificacionesCliente from "./NotificacionesCliente";
import { ApiError } from "@/services/api";
import { EVENTO_NOTIFICACIONES_CAMBIARON } from "@/hooks/useResumenNotificaciones";

function n(id: number, extra: Partial<NotificacionComunidad> = {}): NotificacionComunidad {
  return {
    idNotificacion: id, tipo: "RESPUESTA_PUBLICACION", leida: false, fecha: "2026-11-29T10:00:00", cantidad: 1,
    idPublicacion: 4, idRespuesta: 9, titulo: "Qué portátil compro", actor: "Luis", resultadoReporte: null,
    disponible: true, ...extra,
  };
}
const PREFS = { respuestaPublicacion: true, respuestaRespuesta: true, reacciones: true, actividadHilo: false, reporteResuelto: true };

beforeEach(() => {
  sesion.usuario = ANA;
  api.obtenerPreferenciasNotificacion.mockResolvedValue(PREFS);
  api.marcarNotificacionLeida.mockResolvedValue(undefined);
  api.obtenerResumenNotificaciones.mockResolvedValue({ noLeidas: 0 });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("NotificacionesCliente", () => {
  it("paginaVaciaMuestraEstadoVacio", async () => {
    api.obtenerNotificaciones.mockResolvedValue({ items: [], nextCursor: null });
    render(<NotificacionesCliente />);
    expect(await screen.findByText("No tienes notificaciones")).toBeTruthy();
  });

  it("errorConReintentar", async () => {
    api.obtenerNotificaciones
      .mockRejectedValueOnce(new ApiError("El servidor no responde", 500))
      .mockResolvedValueOnce({ items: [n(1)], nextCursor: null });
    render(<NotificacionesCliente />);
    fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Luis respondió tu publicación «Qué portátil compro»")).toBeTruthy();
  });

  it("cargarMasUsaElCursor", async () => {
    api.obtenerNotificaciones
      .mockResolvedValueOnce({ items: [n(1)], nextCursor: "c1" })
      .mockResolvedValueOnce({ items: [n(2, { actor: "Marta" })], nextCursor: null });
    render(<NotificacionesCliente />);
    fireEvent.click(await screen.findByRole("button", { name: "Cargar más" }));
    expect(await screen.findByText("Marta respondió tu publicación «Qué portátil compro»")).toBeTruthy();
    expect(api.obtenerNotificaciones).toHaveBeenLastCalledWith("c1");
    expect(screen.queryByRole("button", { name: "Cargar más" })).toBeNull();
  });

  it("abrirMarcaLeidaYNavega", async () => {
    api.obtenerNotificaciones.mockResolvedValue({ items: [n(7)], nextCursor: null });
    render(<NotificacionesCliente />);
    const enlace = await screen.findByRole("link", { name: /Luis respondió tu publicación/ });
    expect(enlace.getAttribute("href")).toBe("/comunidad/publicacion/4");
    fireEvent.click(enlace);
    await waitFor(() => expect(navegacion.push).toHaveBeenCalledWith("/comunidad/publicacion/4"));
    expect(api.marcarNotificacionLeida).toHaveBeenCalledWith(7);
  });

  it("noDisponibleSinEnlace", async () => {
    api.obtenerNotificaciones.mockResolvedValue({
      items: [n(3, { disponible: false, titulo: null, actor: null, idPublicacion: null, idRespuesta: null })],
      nextCursor: null,
    });
    render(<NotificacionesCliente />);
    expect(await screen.findByText("Este contenido ya no está disponible.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /ya no está disponible/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Marcar como leída" }));
    await waitFor(() => expect(api.marcarNotificacionLeida).toHaveBeenCalledWith(3));
  });

  it("marcarTodasActualizaLaLista", async () => {
    api.obtenerNotificaciones.mockResolvedValue({ items: [n(1), n(2)], nextCursor: null });
    api.marcarTodasNotificacionesLeidas.mockResolvedValue({ marcadas: 2 });
    render(<NotificacionesCliente />);
    expect(await screen.findAllByText("Sin leer")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Marcar todas como leídas" }));
    await waitFor(() => expect(screen.queryAllByText("Sin leer")).toHaveLength(0));
    expect(screen.getByRole("button", { name: "Marcar todas como leídas" }).hasAttribute("disabled")).toBe(true);
  });

  it("marcarTodasSeActivaSiHayNoLeidasEnPaginasSinCargar", async () => {
    api.obtenerNotificaciones.mockResolvedValue({ items: [n(1, { leida: true })], nextCursor: "c1" });
    api.obtenerResumenNotificaciones.mockResolvedValue({ noLeidas: 3 });
    render(<NotificacionesCliente />);
    await screen.findByText("Cargar más");

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Marcar todas como leídas" }).hasAttribute("disabled")).toBe(false));
  });

  it("marcar avisa a la campana para que se actualice", async () => {
    api.obtenerNotificaciones.mockResolvedValue({ items: [n(1), n(2, { disponible: false, idPublicacion: null })], nextCursor: null });
    api.marcarTodasNotificacionesLeidas.mockResolvedValue({ marcadas: 2 });
    const avisos = vi.fn();
    window.addEventListener(EVENTO_NOTIFICACIONES_CAMBIARON, avisos);
    render(<NotificacionesCliente />);
    fireEvent.click(await screen.findByRole("button", { name: "Marcar como leída" }));
    await waitFor(() => expect(avisos).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole("button", { name: "Marcar todas como leídas" }));
    await waitFor(() => expect(avisos).toHaveBeenCalledTimes(2));
    window.removeEventListener(EVENTO_NOTIFICACIONES_CAMBIARON, avisos);
  });

  it("preferenciasGuardanYAnuncian", async () => {
    api.obtenerNotificaciones.mockResolvedValue({ items: [], nextCursor: null });
    api.guardarPreferenciasNotificacion.mockResolvedValue({ ...PREFS, actividadHilo: true });
    render(<NotificacionesCliente />);
    const casilla = await screen.findByRole("checkbox", { name: "Actividad en hilos donde participé" });
    expect((casilla as HTMLInputElement).checked).toBe(false);
    fireEvent.click(casilla);
    fireEvent.click(screen.getByRole("button", { name: "Guardar preferencias" }));
    await waitFor(() => expect(api.guardarPreferenciasNotificacion).toHaveBeenCalledWith({ ...PREFS, actividadHilo: true }));
    expect((await screen.findByText("Preferencias guardadas.")).getAttribute("role")).toBe("status");
  });

  it("sinSesionPideIniciarSesion", async () => {
    sesion.usuario = null;
    render(<NotificacionesCliente />);
    expect(await screen.findByRole("button", { name: "Iniciar sesión" })).toBeTruthy();
    expect(api.obtenerNotificaciones).not.toHaveBeenCalled();
  });
});
