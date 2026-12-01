// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { DecisionComunidadApelable } from "@/types/comunidad";

vi.mock("@/services/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/api")>();
  return { ...actual, obtenerMisDecisionesComunidad: vi.fn(), crearApelacionComunidad: vi.fn() };
});

import { ApiError, crearApelacionComunidad, obtenerMisDecisionesComunidad } from "@/services/api";
import DecisionesComunidad from "./DecisionesComunidad";

const mockDecisiones = vi.mocked(obtenerMisDecisionesComunidad);
const mockCrear = vi.mocked(crearApelacionComunidad);

const APELABLE: DecisionComunidadApelable = {
  idAuditoria: 41,
  tipo: "RESPUESTA",
  idContenido: 12,
  idPublicacion: 4,
  titulo: "¿Qué portátil compro?",
  contenidoRevisado: "Texto de la respuesta revisada",
  accion: "OCULTAR",
  motivoDecision: "Lenguaje ofensivo",
  fechaDecision: "2026-11-20T10:00:00",
  plazoHasta: "2026-12-05T10:00:00",
  apelable: true,
  contenidoEliminado: false,
  publicacionDisponible: true,
  apelacion: null,
};

describe("DecisionesComunidad", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => cleanup());

  it("no muestra nada sin decisiones", async () => {
    mockDecisiones.mockResolvedValue([]);
    const { container } = render(<DecisionesComunidad idUsuario={1} />);
    await waitFor(() => expect(mockDecisiones).toHaveBeenCalled());
    expect(container.textContent).toBe("");
  });

  it("decisionApelableMuestraElFormulario: muestra la decisión, el hilo y envía la apelación", async () => {
    mockDecisiones.mockResolvedValue([APELABLE]);
    mockCrear.mockResolvedValue({
      idApelacion: 7, estado: "PENDIENTE", motivo: "No insulté a nadie", respuesta: null,
      fechaSolicitud: "2026-11-22T10:00:00", fechaResolucion: null,
    });
    render(<DecisionesComunidad idUsuario={1} />);

    expect(await screen.findByText(/Respuesta en «¿Qué portátil compro\?»/)).toBeDefined();
    expect(screen.getByText(/Ocultada por moderación/)).toBeDefined();
    expect(screen.getByText("Texto de la respuesta revisada")).toBeDefined();
    expect(screen.getByRole("link", { name: /ver la publicación/i }).getAttribute("href")).toBe("/comunidad/publicacion/4");

    fireEvent.click(screen.getByRole("button", { name: /apelar la decisión sobre la respuesta en «¿Qué portátil compro\?»/i }));
    expect(screen.getByText(/Puedes apelar hasta el 5 de diciembre de 2026/)).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Enviar apelación" }));
    expect(screen.getByRole("alert").textContent).toMatch(/explica por qué/i);
    expect(mockCrear).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Motivo de la apelación"), { target: { value: "No insulté a nadie" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar apelación" }));

    await waitFor(() => expect(mockCrear).toHaveBeenCalledWith(41, "No insulté a nadie"));
    expect(await screen.findByText("En revisión")).toBeDefined();
    expect(screen.queryByRole("button", { name: /apelar la decisión/i })).toBeNull();
  });

  it("fueraDePlazoNoSePuedeApelar", async () => {
    mockDecisiones.mockResolvedValue([{ ...APELABLE, apelable: false, plazoHasta: "2026-11-01T10:00:00" }]);
    render(<DecisionesComunidad idUsuario={1} />);

    await screen.findByText("Texto de la respuesta revisada");
    expect(screen.queryByRole("button", { name: /apelar/i })).toBeNull();
    expect(screen.getByText(/ya no se puede apelar/i)).toBeDefined();
  });

  it("apelacionPendienteMuestraSuEstado y la respuesta de moderación", async () => {
    mockDecisiones.mockResolvedValue([
      { ...APELABLE, apelable: false, apelacion: {
        idApelacion: 7, estado: "PENDIENTE", motivo: "x", respuesta: null,
        fechaSolicitud: "2026-11-22T10:00:00", fechaResolucion: null } },
      { ...APELABLE, idAuditoria: 42, apelable: false, apelacion: {
        idApelacion: 8, estado: "RECHAZADA", motivo: "x", respuesta: "El texto incumple las normas",
        fechaSolicitud: "2026-11-22T10:00:00", fechaResolucion: "2026-11-23T10:00:00" } },
    ]);
    render(<DecisionesComunidad idUsuario={1} />);

    expect(await screen.findByText("En revisión")).toBeDefined();
    expect(screen.getByText("Rechazada")).toBeDefined();
    expect(screen.getByText(/El texto incumple las normas/)).toBeDefined();
  });

  it("un 409 muestra el mensaje del servidor y recarga la lista", async () => {
    mockDecisiones.mockResolvedValueOnce([APELABLE]).mockResolvedValueOnce([{ ...APELABLE, apelable: false }]);
    mockCrear.mockRejectedValue(new ApiError("El contenido ya fue restaurado; esta decisión ya no cuenta como falta.", 409));
    render(<DecisionesComunidad idUsuario={1} />);
    fireEvent.click(await screen.findByRole("button", { name: /apelar la decisión/i }));
    fireEvent.change(screen.getByLabelText("Motivo de la apelación"), { target: { value: "Motivo" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar apelación" }));

    expect((await screen.findByRole("alert")).textContent).toMatch(/ya fue restaurado/);
    await waitFor(() => expect(mockDecisiones).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryByRole("button", { name: /apelar la decisión/i })).toBeNull());
    expect(screen.getByRole("alert").textContent).toMatch(/ya fue restaurado/);
  });

  it("lo eliminado que ya no se apela no promete anular la falta", async () => {
    mockDecisiones.mockResolvedValue([
      { ...APELABLE, accion: "ELIMINAR_MODERADOR", contenidoEliminado: true, apelable: false },
    ]);
    render(<DecisionesComunidad idUsuario={1} />);

    expect(await screen.findByText(/el contenido eliminado no se puede recuperar/i)).toBeDefined();
    expect(screen.queryByText(/si apelas/i)).toBeNull();
  });

  it("una eliminación dice que el contenido no se recupera y no ofrece «Ver publicación»", async () => {
    // Punto de atención 5 del plan.
    mockDecisiones.mockResolvedValue([
      { ...APELABLE, tipo: "PUBLICACION", idContenido: 4, accion: "ELIMINAR_MODERADOR", contenidoEliminado: true },
    ]);
    render(<DecisionesComunidad idUsuario={1} />);

    expect(await screen.findByText(/Eliminada por moderación/)).toBeDefined();
    expect(screen.getByText(/el contenido eliminado no se puede recuperar/i)).toBeDefined();
    expect(screen.queryByRole("link", { name: /ver la publicación/i })).toBeNull();
  });

  it("si el hilo ya no está disponible, no ofrece un enlace que lleve a «no disponible»", async () => {
    mockDecisiones.mockResolvedValue([{ ...APELABLE, publicacionDisponible: false }]);
    render(<DecisionesComunidad idUsuario={1} />);

    expect(await screen.findByText(/la publicación de esta respuesta ya no está disponible/i)).toBeDefined();
    expect(screen.queryByRole("link", { name: /ver la publicación/i })).toBeNull();
  });
});
