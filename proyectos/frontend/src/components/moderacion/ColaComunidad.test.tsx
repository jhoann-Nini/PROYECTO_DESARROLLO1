// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ApelacionComunidadModeracion, ElementoRevisionComunidad, ReporteModeracionComunidad } from "@/types/comunidad";

const api = vi.hoisted(() => ({
  obtenerColaRevisionComunidad: vi.fn(),
  obtenerReportesComunidad: vi.fn(),
  decidirModeracionComunidad: vi.fn(),
  resolverReporteComunidad: vi.fn(),
  obtenerApelacionesComunidad: vi.fn(),
  resolverApelacionComunidad: vi.fn(),
}));
vi.mock("@/services/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api")>()),
  ...api,
}));

import ColaComunidad from "./ColaComunidad";
import { ApiError } from "@/services/api";

const elemento: ElementoRevisionComunidad = {
  tipo: "PUBLICACION", id: 4, idPublicacion: 4, titulo: "Mala atención", contenido: "el vendedor es un idiota",
  autor: "Ana", fechaCreacion: "2026-11-25T10:00:00", riesgo: "MEDIO", motivos: ["Contiene lenguaje no permitido"],
};
const reporte: ReporteModeracionComunidad = {
  idReporte: 9, tipo: "RESPUESTA", idContenido: 12, idPublicacion: 4, titulo: "Mala atención", contenido: "compra en www.spam.example",
  autorContenido: "Luis", reportante: "Bea", motivo: "spam", descripcion: null, estado: "PENDIENTE",
  fechaCreacion: "2026-11-25T11:00:00", reportesActivos: 2, ocultaPorReportes: false, ocultaPorModeracion: false, eliminada: false,
};

const apelacion: ApelacionComunidadModeracion = {
  idApelacion: 3, estado: "PENDIENTE", motivoApelacion: "No insulté a nadie", respuesta: null,
  fechaSolicitud: "2026-11-26T10:00:00", fechaResolucion: null, tipo: "PUBLICACION", idContenido: 4, idPublicacion: 4,
  titulo: "Mala atención", contenidoRevisado: "Mala atención\n\nel vendedor fue grosero", accion: "RECHAZAR",
  motivoDecision: "Lenguaje ofensivo", fechaDecision: "2026-11-25T10:00:00", idAutor: 2, nombreAutor: "Ana",
  nombreModeradorOriginal: "Mod Uno", nombreModeradorResolucion: null, contenidoEliminado: false,
  puedeResolver: true, contenidoRevertido: null,
};

async function abrirApelaciones() {
  api.obtenerColaRevisionComunidad.mockResolvedValue([]);
  render(<ColaComunidad onCambio={vi.fn()} />);
  fireEvent.click(await screen.findByRole("button", { name: /^apelaciones/i }));
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ColaComunidad", () => {
  it("muestra lo retenido con su riesgo y motivos", async () => {
    api.obtenerColaRevisionComunidad.mockResolvedValue([elemento]);
    render(<ColaComunidad onCambio={vi.fn()} />);
    expect(await screen.findByText("el vendedor es un idiota")).toBeTruthy();
    expect(screen.getByText(/riesgo medio/i)).toBeTruthy();
    expect(screen.getByText("Contiene lenguaje no permitido")).toBeTruthy();
  });

  it("aprobar exige un motivo", async () => {
    api.obtenerColaRevisionComunidad.mockResolvedValue([elemento]);
    render(<ColaComunidad onCambio={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: /aprobar/i }));
    expect(screen.getByRole("alert").textContent).toMatch(/motivo/i);
    expect(api.decidirModeracionComunidad).not.toHaveBeenCalled();
  });

  it("rechazar con motivo lo quita de la cola y avisa al panel", async () => {
    api.obtenerColaRevisionComunidad.mockResolvedValue([elemento]);
    api.decidirModeracionComunidad.mockResolvedValue({ estadoModeracion: "RECHAZADA" });
    const onCambio = vi.fn();
    render(<ColaComunidad onCambio={onCambio} />);
    fireEvent.change(await screen.findByLabelText(/motivo de la decisión/i), { target: { value: "Insulto a una persona" } });
    fireEvent.click(screen.getByRole("button", { name: /rechazar/i }));

    await waitFor(() => expect(screen.queryByText("el vendedor es un idiota")).toBeNull());
    expect(api.decidirModeracionComunidad).toHaveBeenCalledWith("publicaciones", 4, "rechazar", "Insulto a una persona");
    expect(onCambio).toHaveBeenCalled();
  });

  it("un 409 explica qué pasó, recarga y actualiza el contador", async () => {
    api.obtenerColaRevisionComunidad.mockResolvedValueOnce([elemento]).mockResolvedValueOnce([]);
    api.decidirModeracionComunidad.mockRejectedValue(new ApiError("Otra decisión cambió el contenido mientras tanto. Recarga la cola.", 409));
    const onCambio = vi.fn();
    render(<ColaComunidad onCambio={onCambio} />);
    fireEvent.change(await screen.findByLabelText(/motivo de la decisión/i), { target: { value: "Correcto" } });
    fireEvent.click(screen.getByRole("button", { name: /aprobar/i }));

    expect((await screen.findByText(/otra decisión cambió el contenido/i)).textContent).toBeTruthy();
    expect(onCambio).toHaveBeenCalled();
  });

  it("al aceptar con una acción pide el motivo de esa decisión y lo envía", async () => {
    api.obtenerColaRevisionComunidad.mockResolvedValue([]);
    api.obtenerReportesComunidad.mockResolvedValue([reporte]);
    api.resolverReporteComunidad.mockResolvedValue({ idReporte: 9, estado: "ACEPTADO" });
    render(<ColaComunidad onCambio={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: /^reportes/i }));
    await screen.findByText("compra en www.spam.example");
    expect(screen.queryByLabelText(/motivo para el autor/i)).toBeNull();

    fireEvent.change(screen.getByLabelText(/justificación/i), { target: { value: "Larga justificación interna" } });
    fireEvent.change(screen.getByLabelText(/al aceptar/i), { target: { value: "OCULTAR" } });
    fireEvent.change(screen.getByLabelText(/motivo para el autor/i), { target: { value: "Publicidad" } });
    fireEvent.click(screen.getByRole("button", { name: /^aceptar/i }));

    await waitFor(() => expect(api.resolverReporteComunidad).toHaveBeenCalledWith(9, "aceptar",
      { justificacion: "Larga justificación interna", accion: "OCULTAR", motivo: "Publicidad" }));
  });

  it("eliminar exige confirmación y no ofrece ocultar lo ya oculto", async () => {
    api.obtenerColaRevisionComunidad.mockResolvedValue([]);
    api.obtenerReportesComunidad.mockResolvedValue([{ ...reporte, ocultaPorModeracion: true }]);
    render(<ColaComunidad onCambio={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: /^reportes/i }));
    await screen.findByText("compra en www.spam.example");

    expect((screen.getByRole("option", { name: /ocultar el contenido/i }) as HTMLOptionElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/justificación/i), { target: { value: "Spam" } });
    fireEvent.change(screen.getByLabelText(/al aceptar/i), { target: { value: "ELIMINAR" } });
    fireEvent.click(screen.getByRole("button", { name: /^aceptar/i }));
    expect(screen.getByRole("alert").textContent).toMatch(/confirma/i);
    expect(api.resolverReporteComunidad).not.toHaveBeenCalled();
  });

  it("un 409 recarga la cola", async () => {
    api.obtenerColaRevisionComunidad.mockResolvedValueOnce([elemento]).mockResolvedValueOnce([]);
    api.decidirModeracionComunidad.mockRejectedValue(new ApiError("La acción no corresponde al estado actual del contenido.", 409));
    render(<ColaComunidad onCambio={vi.fn()} />);
    fireEvent.change(await screen.findByLabelText(/motivo de la decisión/i), { target: { value: "Correcto" } });
    fireEvent.click(screen.getByRole("button", { name: /aprobar/i }));

    await waitFor(() => expect(api.obtenerColaRevisionComunidad).toHaveBeenCalledTimes(2));
  });

  it("acepta un reporte eligiendo «Ocultar»", async () => {
    api.obtenerColaRevisionComunidad.mockResolvedValue([]);
    api.obtenerReportesComunidad.mockResolvedValue([reporte]);
    api.resolverReporteComunidad.mockResolvedValue({ idReporte: 9, estado: "ACEPTADO" });
    render(<ColaComunidad onCambio={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: /^reportes/i }));
    expect(await screen.findByText("compra en www.spam.example")).toBeTruthy();
    expect(screen.getByText(/2 reportes activos/i)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/justificación/i), { target: { value: "Es spam" } });
    fireEvent.change(screen.getByLabelText(/al aceptar/i), { target: { value: "OCULTAR" } });
    fireEvent.click(screen.getByRole("button", { name: /^aceptar/i }));

    await waitFor(() => expect(api.resolverReporteComunidad).toHaveBeenCalledWith(9, "aceptar",
      { justificacion: "Es spam", accion: "OCULTAR" }));
  });

  describe("vista Apelaciones", () => {
    it("muestra el motivo del autor, la decisión original y el texto revisado", async () => {
      api.obtenerApelacionesComunidad.mockResolvedValue([apelacion]);
      await abrirApelaciones();

      expect(await screen.findByText("No insulté a nadie")).toBeTruthy();
      expect(screen.getByText(/el vendedor fue grosero/)).toBeTruthy();
      expect(screen.getByText(/Mod Uno/)).toBeTruthy();
      expect(screen.getByText(/Lenguaje ofensivo/)).toBeTruthy();
    });

    it("rechazarApelacionExigeRespuesta", async () => {
      api.obtenerApelacionesComunidad.mockResolvedValue([apelacion]);
      await abrirApelaciones();
      fireEvent.click(await screen.findByRole("button", { name: "Rechazar la apelación de Ana" }));

      expect(screen.getByRole("alert").textContent).toMatch(/escribe una respuesta/i);
      expect(api.resolverApelacionComunidad).not.toHaveBeenCalled();
    });

    it("aceptar sin respuesta revierte y avisa al panel", async () => {
      api.obtenerApelacionesComunidad.mockResolvedValue([apelacion]);
      api.resolverApelacionComunidad.mockResolvedValue({ ...apelacion, estado: "ACEPTADA", contenidoRevertido: true });
      const onCambio = vi.fn();
      api.obtenerColaRevisionComunidad.mockResolvedValue([]);
      render(<ColaComunidad onCambio={onCambio} />);
      fireEvent.click(await screen.findByRole("button", { name: /^apelaciones/i }));
      fireEvent.click(await screen.findByRole("button", { name: "Aceptar la apelación de Ana" }));

      await waitFor(() => expect(api.resolverApelacionComunidad).toHaveBeenCalledWith(3, "aceptar", undefined));
      expect((await screen.findByRole("status")).textContent).toMatch(/se publicó o se restauró/i);
      expect(screen.queryByText("No insulté a nadie")).toBeNull();
      expect(onCambio).toHaveBeenCalled();
    });

    it("aceptarEliminacionAvisaQueSigueEliminada", async () => {
      const eliminacion = { ...apelacion, accion: "ELIMINAR_MODERADOR" as const, contenidoEliminado: true };
      api.obtenerApelacionesComunidad.mockResolvedValue([eliminacion]);
      api.resolverApelacionComunidad.mockResolvedValue({ ...eliminacion, estado: "ACEPTADA", contenidoRevertido: false });
      await abrirApelaciones();

      expect(await screen.findByText(/aceptar solo anula la falta/i)).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Aceptar la apelación de Ana" }));

      expect((await screen.findByRole("status")).textContent).toMatch(/sigue eliminado/i);
    });

    it("quien tomó la decisión no puede resolverla", async () => {
      api.obtenerApelacionesComunidad.mockResolvedValue([{ ...apelacion, puedeResolver: false }]);
      await abrirApelaciones();

      expect((await screen.findByRole("button", { name: "Aceptar la apelación de Ana" }) as HTMLButtonElement).disabled).toBe(true);
      expect(screen.getByText(/debe resolverla otra persona/i)).toBeTruthy();
    });

    it("un 409 recarga y explica", async () => {
      api.obtenerApelacionesComunidad.mockResolvedValueOnce([apelacion]).mockResolvedValueOnce([]);
      api.resolverApelacionComunidad.mockRejectedValue(new ApiError("Esta apelación ya fue resuelta.", 409));
      await abrirApelaciones();
      fireEvent.click(await screen.findByRole("button", { name: "Aceptar la apelación de Ana" }));

      expect(await screen.findByText("Esta apelación ya fue resuelta.")).toBeTruthy();
      await waitFor(() => expect(api.obtenerApelacionesComunidad).toHaveBeenCalledTimes(2));
    });
  });

  it("TEC-173: muestra el resumen de métricas y conteos por subcola cuando recibe métricas", async () => {
    api.obtenerColaRevisionComunidad.mockResolvedValue([]);
    render(
      <ColaComunidad
        onCambio={vi.fn()}
        metricas={{ revision: 3, reportes: 5, apelaciones: 2 }}
      />,
    );

    const resumen = await screen.findByRole("region", {
      name: "Métricas de moderación de comunidad",
    });
    expect(resumen.textContent).toContain("10");
    expect(screen.getByRole("button", { name: "En revisión" }).textContent).toContain("(3)");
    expect(screen.getByRole("button", { name: "Reportes" }).textContent).toContain("(5)");
    expect(screen.getByRole("button", { name: "Apelaciones" }).textContent).toContain("(2)");
  });
});
