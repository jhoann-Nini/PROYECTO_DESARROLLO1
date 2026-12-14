// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { EtiquetaExperienciaAdmin } from "@/types/administracion";
import type { CategoriaResponse } from "@/types/producto";

vi.mock("@/services/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/api")>();
  return {
    ...actual,
    obtenerEtiquetasExperienciaAdmin: vi.fn(),
    crearEtiquetaExperiencia: vi.fn(),
    actualizarEtiquetaExperiencia: vi.fn(),
    desactivarEtiquetaExperiencia: vi.fn(),
  };
});

import {
  ApiError,
  actualizarEtiquetaExperiencia,
  crearEtiquetaExperiencia,
  desactivarEtiquetaExperiencia,
  obtenerEtiquetasExperienciaAdmin,
} from "@/services/api";
import AdminEtiquetasExperiencia from "./AdminEtiquetasExperiencia";

const mockListar = vi.mocked(obtenerEtiquetasExperienciaAdmin);
const mockCrear = vi.mocked(crearEtiquetaExperiencia);
const mockActualizar = vi.mocked(actualizarEtiquetaExperiencia);
const mockDesactivar = vi.mocked(desactivarEtiquetaExperiencia);

const CATEGORIAS: CategoriaResponse[] = [
  { idCategoria: 1, nombre: "Móviles", descripcion: null, estado: true },
  { idCategoria: 4, nombre: "Auriculares", descripcion: null, estado: true },
  { idCategoria: 7, nombre: "teclados", descripcion: null, estado: false },
];

const ETIQUETA: EtiquetaExperienciaAdmin = {
  idEtiqueta: 3,
  idCategoria: 1,
  nombreCategoria: "Móviles",
  clave: "bateria-positiva",
  nombre: "Buena duración de batería",
  aspecto: "BATERIA",
  etiquetaAspecto: "Batería",
  polaridad: "POSITIVA",
  orden: 0,
  activa: true,
  creadaPor: null,
  fechaCreacion: "2026-12-06T10:00:00",
  desactivadaPor: null,
  fechaDesactivacion: null,
};

describe("AdminEtiquetasExperiencia", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => cleanup());

  it("lista las etiquetas activas de la primera categoría activa, con aspecto y polaridad", async () => {
    mockListar.mockResolvedValue([ETIQUETA]);
    render(<AdminEtiquetasExperiencia categorias={CATEGORIAS} />);

    const lista = await screen.findByRole("list", { name: "Etiquetas de experiencia" });
    expect(within(lista).getByText("Buena duración de batería")).toBeDefined();
    expect(within(lista).getByText("Batería")).toBeDefined();
    expect(within(lista).getByText("Positiva")).toBeDefined();
    expect(within(lista).getByText(/Carga inicial/)).toBeDefined();
    expect(mockListar).toHaveBeenCalledWith(1, "ACTIVAS");
    const categorias = screen.getByLabelText("Categoría") as HTMLSelectElement;
    expect(Array.from(categorias.options).map((o) => o.textContent)).toEqual(["Móviles", "Auriculares"]);
  });

  it("cambia de categoría y de estado", async () => {
    mockListar.mockResolvedValue([]);
    render(<AdminEtiquetasExperiencia categorias={CATEGORIAS} />);
    expect(await screen.findByText("No hay etiquetas para este filtro.")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "4" } });
    await waitFor(() => expect(mockListar).toHaveBeenLastCalledWith(4, "ACTIVAS"));
    fireEvent.change(screen.getByLabelText("Mostrar"), { target: { value: "INACTIVAS" } });
    await waitFor(() => expect(mockListar).toHaveBeenLastCalledWith(4, "INACTIVAS"));
  });

  it("crea una etiqueta y valida el texto antes de enviar", async () => {
    mockListar.mockResolvedValue([]);
    mockCrear.mockResolvedValue({ ...ETIQUETA, idEtiqueta: 9, clave: "pantalla-negativa", nombre: "Pantalla tenue", aspecto: "PANTALLA", etiquetaAspecto: "Pantalla", polaridad: "NEGATIVA", creadaPor: "Admin" });
    render(<AdminEtiquetasExperiencia categorias={CATEGORIAS} />);
    await screen.findByText("No hay etiquetas para este filtro.");

    fireEvent.click(screen.getByRole("button", { name: "Crear etiqueta" }));
    expect(await screen.findByText("Escribe el texto de la etiqueta (2 a 60 caracteres).")).toBeDefined();
    expect(mockCrear).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Aspecto"), { target: { value: "PANTALLA" } });
    fireEvent.change(screen.getByLabelText("Polaridad"), { target: { value: "NEGATIVA" } });
    fireEvent.change(screen.getByLabelText("Texto visible"), { target: { value: "  Pantalla tenue " } });
    fireEvent.click(screen.getByRole("button", { name: "Crear etiqueta" }));

    await waitFor(() => expect(mockCrear).toHaveBeenCalledWith({
      idCategoria: 1, aspecto: "PANTALLA", polaridad: "NEGATIVA", nombre: "Pantalla tenue",
    }));
    expect(await screen.findByText("Pantalla tenue")).toBeDefined();
    expect(screen.getByRole("status").textContent).toContain("creada");
  });

  it("muestra el error del servidor al crear", async () => {
    mockListar.mockResolvedValue([]);
    mockCrear.mockRejectedValue(new ApiError("Ya hay una etiqueta activa con ese aspecto y polaridad en la categoría.", 409));
    render(<AdminEtiquetasExperiencia categorias={CATEGORIAS} />);
    await screen.findByText("No hay etiquetas para este filtro.");

    fireEvent.change(screen.getByLabelText("Texto visible"), { target: { value: "Buena batería" } });
    fireEvent.click(screen.getByRole("button", { name: "Crear etiqueta" }));

    expect(await screen.findByText(/Ya hay una etiqueta activa/)).toBeDefined();
  });

  it("edita una etiqueta creando una versión nueva y vuelve a cargar las activas", async () => {
    const nuevaVersion = { ...ETIQUETA, idEtiqueta: 10, clave: "bateria-positiva-2", nombre: "Batería de larga duración", creadaPor: "Admin" };
    mockListar.mockResolvedValueOnce([ETIQUETA]).mockResolvedValueOnce([nuevaVersion]);
    mockActualizar.mockResolvedValue(nuevaVersion);
    render(<AdminEtiquetasExperiencia categorias={CATEGORIAS} />);

    fireEvent.click(await screen.findByRole("button", { name: "Editar Buena duración de batería" }));
    fireEvent.change(screen.getByLabelText("Texto visible"), { target: { value: "Batería de larga duración" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(mockActualizar).toHaveBeenCalledWith(3, {
      idCategoria: 1, aspecto: "BATERIA", polaridad: "POSITIVA", nombre: "Batería de larga duración",
    }));
    expect(await screen.findByText("Batería de larga duración")).toBeDefined();
    expect(await screen.findByText(/versión anterior se conserva/)).toBeDefined();
    expect(mockListar).toHaveBeenLastCalledWith(1, "ACTIVAS");
  });

  it("desactivar pide confirmación, explica el efecto y quita la etiqueta", async () => {
    mockListar.mockResolvedValue([ETIQUETA]);
    mockDesactivar.mockResolvedValue({ ...ETIQUETA, activa: false, desactivadaPor: "Admin" });
    render(<AdminEtiquetasExperiencia categorias={CATEGORIAS} />);

    fireEvent.click(await screen.findByRole("button", { name: "Desactivar Buena duración de batería" }));
    expect(screen.getByText(/Dejará de ofrecerse en el formulario y de contar/)).toBeDefined();
    expect(mockDesactivar).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Sí, desactivar" }));
    await waitFor(() => expect(mockDesactivar).toHaveBeenCalledWith(3));
    await waitFor(() => expect(screen.queryByText("Buena duración de batería")).toBeNull());
  });

  it("sin categorías activas lo explica y no consulta", () => {
    render(<AdminEtiquetasExperiencia categorias={[CATEGORIAS[2]]} />);
    expect(screen.getByText("No hay categorías activas.")).toBeDefined();
    expect(mockListar).not.toHaveBeenCalled();
  });
});

