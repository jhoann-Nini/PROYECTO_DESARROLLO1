// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

vi.mock("@/services/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/api")>();
  return {
    ...actual,
    obtenerResenas: vi.fn(),
  };
});

import { obtenerResenas, type ResenaResponse } from "@/services/api";
import { construirCatalogo } from "@/data/catalogoApi";
import type { Producto } from "@/types/producto";
import ComentariosComparador from "./ComentariosComparador";

const mockObtenerResenas = vi.mocked(obtenerResenas);

function crearProductosVista(lista: Array<{ idProducto: number; nombre: string }>) {
  const productos: Producto[] = lista.map((item) => ({
    idProducto: item.idProducto,
    nombre: item.nombre,
    descripcion: null,
    idCategoria: 1,
    idMarca: 1,
    imagen: null,
    precioReferencia: 1_500_000,
    estado: true,
    caracteristicas: null,
  }));

  return construirCatalogo({
    productos,
    categorias: [{ idCategoria: 1, nombre: "Móviles", descripcion: null, estado: true }],
    marcas: [{ idMarca: 1, nombre: "Samsung", descripcion: null, estado: true }],
  });
}

function crearResena(
  idResena: number,
  idProducto: number,
  nombreUsuario: string,
  comentario: string,
  puntuacion = 5,
): ResenaResponse {
  return {
    idResena,
    idProducto,
    nombreProducto: `Producto ${idProducto}`,
    idUsuario: idResena + 100,
    nombreUsuario,
    comentario,
    puntuacion,
    fechaCreacion: "2026-12-10T14:30:00",
    estado: true,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockObtenerResenas.mockResolvedValue([]);
});

afterEach(() => {
  cleanup();
});

describe("ComentariosComparador", () => {
  it("no consulta obtenerResenas antes de pulsar el botón", () => {
    const productos = crearProductosVista([
      { idProducto: 1, nombre: "Alfa" },
      { idProducto: 2, nombre: "Beta" },
    ]);

    render(<ComentariosComparador productos={productos} />);

    expect(
      screen.getByRole("region", { name: "Comentarios de usuarios" }),
    ).toBeDefined();
    expect(mockObtenerResenas).not.toHaveBeenCalled();
  });

  it("muestra hasta 2 comentarios recientes por producto con autor, puntuación y enlace", async () => {
    const productos = crearProductosVista([
      { idProducto: 1, nombre: "Alfa" },
      { idProducto: 2, nombre: "Beta" },
    ]);

    mockObtenerResenas.mockImplementation(async (idProducto) => {
      if (idProducto === 1) {
        return [
          crearResena(10, 1, "Camila", "Excelente batería todo el día.", 5),
          crearResena(11, 1, "Mateo", "Buena pantalla bajo el sol.", 4),
          crearResena(12, 1, "Sofía", "Tercer comentario que no debe mostrarse.", 3),
        ];
      }
      return [crearResena(20, 2, "Lucas", "Muy rápido al abrir aplicaciones.", 5)];
    });

    render(<ComentariosComparador productos={productos} />);
    fireEvent.click(screen.getByRole("button", { name: "Ver comentarios recientes" }));

    await waitFor(() => {
      expect(mockObtenerResenas).toHaveBeenCalledWith(1);
      expect(mockObtenerResenas).toHaveBeenCalledWith(2);
    });

    expect(await screen.findByText("Excelente batería todo el día.")).toBeDefined();
    expect(screen.getByText("Buena pantalla bajo el sol.")).toBeDefined();
    expect(screen.queryByText("Tercer comentario que no debe mostrarse.")).toBeNull();
    expect(screen.getByText("Muy rápido al abrir aplicaciones.")).toBeDefined();

    const enlaces = screen.getAllByRole("link", { name: "Ver ficha y opiniones" });
    expect(enlaces.map((e) => e.getAttribute("href"))).toEqual([
      "/productos/1",
      "/productos/2",
    ]);
  });

  it("muestra estado vacío y error no bloqueante de forma independiente por producto", async () => {
    const productos = crearProductosVista([
      { idProducto: 1, nombre: "Alfa" },
      { idProducto: 2, nombre: "Beta" },
    ]);

    mockObtenerResenas.mockImplementation(async (idProducto) => {
      if (idProducto === 1) return [];
      throw new Error("Fallo de red");
    });

    render(<ComentariosComparador productos={productos} />);
    fireEvent.click(screen.getByRole("button", { name: "Ver comentarios recientes" }));

    expect(
      await screen.findByText("Aún no hay comentarios publicados para este producto."),
    ).toBeDefined();
    expect(
      await screen.findByText("No fue posible cargar los comentarios de este producto."),
    ).toBeDefined();
  });

  it("no renderiza enlace navegable para productos con ID no positivo", async () => {
    const productos = crearProductosVista([
      { idProducto: -5, nombre: "Mock Local" },
      { idProducto: 2, nombre: "Beta Real" },
    ]);
    mockObtenerResenas.mockResolvedValue([]);

    render(<ComentariosComparador productos={productos} />);
    fireEvent.click(screen.getByRole("button", { name: "Ver comentarios recientes" }));

    await waitFor(() => {
      expect(mockObtenerResenas).toHaveBeenCalledTimes(1);
      expect(mockObtenerResenas).toHaveBeenCalledWith(2);
    });

    const tarjetaMock = screen.getByText("Mock Local").closest("article") as HTMLElement;
    expect(within(tarjetaMock).queryByRole("link", { name: "Ver ficha y opiniones" })).toBeNull();
  });

  it("oculta los comentarios al pulsar Ocultar comentarios", async () => {
    const productos = crearProductosVista([
      { idProducto: 1, nombre: "Alfa" },
      { idProducto: 2, nombre: "Beta" },
    ]);
    mockObtenerResenas.mockResolvedValue([
      crearResena(10, 1, "Camila", "Muy buen sonido.", 5),
    ]);

    render(<ComentariosComparador productos={productos} />);
    fireEvent.click(screen.getByRole("button", { name: "Ver comentarios recientes" }));
    expect(await screen.findAllByText("Muy buen sonido.")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Ocultar comentarios" }));
    expect(screen.queryByText("Muy buen sonido.")).toBeNull();
  });
});
