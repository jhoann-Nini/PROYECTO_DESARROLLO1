// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import type { ResenaResponse } from "@/services/api";
import type { UsuarioSesion } from "@/types/producto";
import OpinionesProducto from "./OpinionesProducto";

vi.mock("@/services/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/api")>();
  return {
    ...actual,
    crearResena: vi.fn(),
    editarResena: vi.fn(),
    eliminarResena: vi.fn(),
    obtenerMisResenas: vi.fn().mockResolvedValue([]),
    obtenerEtiquetasExperienciaCategoria: vi.fn(),
  };
});

import {
  obtenerMisResenas,
  crearResena,
  editarResena,
  eliminarResena,
  obtenerEtiquetasExperienciaCategoria,
} from "@/services/api";
import type { EtiquetaExperienciaPublica } from "@/types/administracion";

const mockCrear = vi.mocked(crearResena);
const mockEditar = vi.mocked(editarResena);
const mockEliminar = vi.mocked(eliminarResena);
const mockEtiquetas = vi.mocked(obtenerEtiquetasExperienciaCategoria);

const usuarioAutor: UsuarioSesion = {
  id: "10",
  idUsuario: 10,
  nombre: "Ana Torres",
  usuario: "anatorres",
  email: "ana@example.com",
  rol: "Usuario registrado",
  activo: true,
};

const usuarioOtro: UsuarioSesion = {
  id: "20",
  idUsuario: 20,
  nombre: "Carlos Perez",
  usuario: "carlosp",
  email: "carlos@example.com",
  rol: "Usuario registrado",
  activo: true,
};

const usuarioAdmin: UsuarioSesion = {
  id: "99",
  idUsuario: 99,
  nombre: "Admin General",
  usuario: "admin",
  email: "admin@example.com",
  rol: "Administrador",
  activo: true,
};

const resenaAna: ResenaResponse = {
  idResena: 1,
  idProducto: 100,
  nombreProducto: "Galaxy S25",
  idUsuario: 10,
  nombreUsuario: "anatorres",
  comentario: "Excelente celular, muy rápido.",
  puntuacion: 5,
  fechaCreacion: "2026-10-20T12:00:00",
  estado: true,
};

const resenaCarlos: ResenaResponse = {
  idResena: 2,
  idProducto: 100,
  nombreProducto: "Galaxy S25",
  idUsuario: 20,
  nombreUsuario: "carlosp",
  comentario: "La pantalla es buena pero la batería dura poco.",
  puntuacion: 3,
  fechaCreacion: "2026-10-21T12:00:00",
  estado: true,
};

function renderComponente(
  props: {
    usuario?: UsuarioSesion | null;
    resenas?: ResenaResponse[];
    onResenaEditada?: (r: ResenaResponse) => void;
    onResenaEliminada?: (id: number) => void;
    onActualizarStats?: () => void;
    onPedirLogin?: () => void;
    idCategoria?: number;
  } = {},
) {
  return render(
    <OpinionesProducto
      idProducto={100}
      idCategoria={props.idCategoria}
      nombreProducto="Galaxy S25"
      usuario={props.usuario !== undefined ? props.usuario : usuarioAutor}
      resenas={props.resenas ?? [resenaAna, resenaCarlos]}
      cargando={false}
      error={null}
      onReintentar={vi.fn()}
      onResenaCreada={vi.fn()}
      onPedirLogin={props.onPedirLogin ?? vi.fn()}
      onResenaEditada={props.onResenaEditada}
      onResenaEliminada={props.onResenaEliminada}
      onActualizarStats={props.onActualizarStats}
    />,
  );
}

afterEach(() => {
  cleanup();
  mockCrear.mockReset();
  mockEditar.mockReset();
  mockEliminar.mockReset();
  mockEtiquetas.mockReset();
});

describe("OpinionesProducto — Permisos y Operaciones de Edición y Eliminación", () => {
  // 1. El autor puede ver el botón "Editar" en su propia reseña
  it("permite al autor ver el botón de editar en su propia reseña", () => {
    renderComponente({ usuario: usuarioAutor });

    const botonEditar = screen.getByRole("button", { name: "Editar reseña" });
    expect(botonEditar).toBeDefined();
  });

  // 2. Un usuario que no es autor no puede ver "Editar" en la reseña de otro usuario
  it("no permite a un usuario no autor ver el botón de editar en reseñas ajenas", () => {
    renderComponente({
      usuario: usuarioOtro,
      resenas: [resenaAna],
    });

    expect(screen.queryByRole("button", { name: "Editar reseña" })).toBeNull();
  });

  // 3. El autor puede ver el botón "Eliminar" en su propia reseña
  it("permite al autor ver el botón de eliminar en su propia reseña", () => {
    renderComponente({ usuario: usuarioAutor, resenas: [resenaAna] });

    const botonEliminar = screen.getByRole("button", {
      name: "Eliminar reseña",
    });
    expect(botonEliminar).toBeDefined();
  });

  // 4. El Administrador puede ver el botón "Eliminar" en la reseña de cualquier usuario
  it("permite al administrador ver el botón de eliminar en reseñas de otros usuarios", () => {
    renderComponente({ usuario: usuarioAdmin, resenas: [resenaAna] });

    const botonEliminar = screen.getByRole("button", {
      name: "Eliminar reseña",
    });
    expect(botonEliminar).toBeDefined();
    // Pero el administrador no puede editar la reseña ajena
    expect(screen.queryByRole("button", { name: "Editar reseña" })).toBeNull();
  });

  it("no permite al administrador con cuenta inactiva ver el botón de eliminar en reseñas ajenas", () => {
    renderComponente({
      usuario: { ...usuarioAdmin, activo: false },
      resenas: [resenaAna],
    });

    expect(
      screen.queryByRole("button", { name: "Eliminar reseña" }),
    ).toBeNull();
  });

  // 5. Un usuario normal no puede ver "Eliminar" en la reseña de otro usuario
  it("no permite a un usuario normal ver el botón de eliminar en reseñas ajenas", () => {
    renderComponente({ usuario: usuarioOtro, resenas: [resenaAna] });

    expect(
      screen.queryByRole("button", { name: "Eliminar reseña" }),
    ).toBeNull();
  });

  // 6. Cancelar el modal de eliminación no ejecuta eliminarResena ni borra el elemento
  it("no llama a la API de eliminación al cancelar el modal de confirmación", () => {
    renderComponente({ usuario: usuarioAutor, resenas: [resenaAna] });

    fireEvent.click(screen.getByRole("button", { name: "Eliminar reseña" }));

    const modal = screen.getByRole("dialog", {
      name: "Confirmar eliminación de reseña",
    });
    expect(modal).toBeDefined();

    const botonCancelar = within(modal).getByRole("button", {
      name: "Cancelar",
    });
    fireEvent.click(botonCancelar);

    expect(
      screen.queryByRole("dialog", {
        name: "Confirmar eliminación de reseña",
      }),
    ).toBeNull();
    expect(mockEliminar).not.toHaveBeenCalled();
    expect(screen.getByText("Excelente celular, muy rápido.")).toBeDefined();
  });

  // 7. Guardar edición llama a editarResena con nuevo texto y estrellas y actualiza la UI
  it("envía la edición a la API y actualiza la interfaz sin recargar", async () => {
    const onResenaEditada = vi.fn();
    const onActualizarStats = vi.fn();

    const resenaActualizada: ResenaResponse = {
      ...resenaAna,
      comentario: "Excelente celular, la cámara es impresionante.",
      puntuacion: 4,
    };
    mockEditar.mockResolvedValueOnce(resenaActualizada);

    renderComponente({
      usuario: usuarioAutor,
      resenas: [resenaAna],
      onResenaEditada,
      onActualizarStats,
    });

    fireEvent.click(screen.getByRole("button", { name: "Editar reseña" }));

    const formEdicion = screen.getByText("Editando tu opinión").closest("form")!;
    const textarea = within(formEdicion).getByLabelText("Editar comentario");
    fireEvent.change(textarea, {
      target: { value: "Excelente celular, la cámara es impresionante." },
    });

    const botonEstrella4 = within(formEdicion).getByRole("button", {
      name: "Calificar con 4 estrellas",
    });
    fireEvent.click(botonEstrella4);

    const botonGuardar = within(formEdicion).getByRole("button", { name: "Guardar" });
    fireEvent.click(botonGuardar);

    await waitFor(() => {
      expect(mockEditar).toHaveBeenCalledWith(
        1,
        "Excelente celular, la cámara es impresionante.",
        4,
      );
    });

    await waitFor(() => {
      expect(
        screen.getByText("Excelente celular, la cámara es impresionante."),
      ).toBeDefined();
    });

    expect(onResenaEditada).toHaveBeenCalledWith(resenaActualizada);
    expect(onActualizarStats).toHaveBeenCalled();
  });

  // 8. Confirmar eliminación llama a eliminarResena, quita la reseña de la lista y actualiza stats
  it("muestra a su autor la opinión que está en revisión, aunque no esté en la lista pública", async () => {
    vi.mocked(obtenerMisResenas).mockResolvedValueOnce([
      { idResena: 5, idProducto: resenaAna.idProducto, nombreProducto: "Galaxy", comentario: "Texto retenido", puntuacion: 2,
        fechaCreacion: "2026-12-10T10:00:00", estadoModeracion: "PENDIENTE", ocultaPorModeracion: false },
    ]);
    renderComponente({ usuario: usuarioAutor, resenas: [] });
    const mia = await screen.findByRole("region", { name: "Tu opinión" });
    expect(mia.textContent).toContain("Tu opinión: en revisión");
    expect(mia.textContent).toContain("Texto retenido");
  });

  it("no repite la opinión propia que ya es pública", async () => {
    vi.mocked(obtenerMisResenas).mockResolvedValueOnce([
      { idResena: 1, idProducto: resenaAna.idProducto, nombreProducto: "Galaxy", comentario: resenaAna.comentario, puntuacion: 5,
        fechaCreacion: "2026-12-10T10:00:00", estadoModeracion: "PUBLICADA", ocultaPorModeracion: false },
    ]);
    renderComponente({ usuario: usuarioAutor, resenas: [resenaAna] });
    await waitFor(() => expect(obtenerMisResenas).toHaveBeenCalled());
    expect(screen.queryByRole("region", { name: "Tu opinión" })).toBeNull();
  });

  it("avisa antes de reemplazar una opinión anterior y solo la reemplaza al confirmar", async () => {
    mockCrear.mockRejectedValueOnce(Object.assign(new Error("Ya tienes una opinión sobre este producto."), { status: 409 }));
    mockCrear.mockResolvedValueOnce({ ...resenaAna, comentario: "Cambié de idea", puntuacion: 2 });
    renderComponente({ usuario: usuarioAutor, resenas: [resenaAna] });

    const texto = screen.getByLabelText(/Escribe tu opinión sobre/) as HTMLTextAreaElement;
    fireEvent.change(texto, { target: { value: "Cambié de idea" } });
    fireEvent.click(screen.getByRole("button", { name: "Calificar con 2 estrellas" }));
    fireEvent.submit(texto.closest("form")!);

    const reemplazar = await screen.findByRole("button", { name: "Reemplazar mi opinión" });
    expect(mockCrear).toHaveBeenCalledTimes(1);
    expect(mockCrear.mock.calls[0][0]).not.toHaveProperty("reemplazar");
    expect(texto.value).toBe("Cambié de idea");

    fireEvent.click(reemplazar);
    await waitFor(() => expect(mockCrear).toHaveBeenCalledTimes(2));
    expect(mockCrear.mock.calls[1][0]).toMatchObject({ comentario: "Cambié de idea", puntuacion: 2, reemplazar: true });
    expect(await screen.findByText("Tu opinión fue publicada.")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Reemplazar mi opinión" })).toBeNull();
  });

  it("elimina la reseña de la lista y actualiza estadísticas al confirmar en el modal", async () => {
    const onResenaEliminada = vi.fn();
    const onActualizarStats = vi.fn();
    mockEliminar.mockResolvedValueOnce();

    renderComponente({
      usuario: usuarioAutor,
      resenas: [resenaAna],
      onResenaEliminada,
      onActualizarStats,
    });

    fireEvent.click(screen.getByRole("button", { name: "Eliminar reseña" }));

    const modal = screen.getByRole("dialog", {
      name: "Confirmar eliminación de reseña",
    });
    const botonConfirmar = within(modal).getByRole("button", {
      name: "Eliminar",
    });
    fireEvent.click(botonConfirmar);

    await waitFor(() => {
      expect(mockEliminar).toHaveBeenCalledWith(1);
    });

    await waitFor(() => {
      expect(
        screen.queryByText("Excelente celular, muy rápido."),
      ).toBeNull();
    });

    expect(onResenaEliminada).toHaveBeenCalledWith(1);
    expect(onActualizarStats).toHaveBeenCalled();
  });

  // 9. Los errores del backend en edición y eliminación se muestran en la UI de forma accesible
  it("muestra mensajes de error cuando el backend rechaza la edición o la eliminación", async () => {
    mockEditar.mockRejectedValueOnce(
      new Error("Error al modificar reseña en el servidor"),
    );
    mockEliminar.mockRejectedValueOnce(
      new Error("No fue posible eliminar la reseña por permisos"),
    );

    renderComponente({ usuario: usuarioAutor, resenas: [resenaAna] });

    // Intento de edición que falla
    fireEvent.click(screen.getByRole("button", { name: "Editar reseña" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => {
      expect(
        screen.getByText("Error al modificar reseña en el servidor"),
      ).toBeDefined();
    });

    // Cancelar edición
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    // Intento de eliminación que falla
    fireEvent.click(screen.getByRole("button", { name: "Eliminar reseña" }));
    const modal = screen.getByRole("dialog", {
      name: "Confirmar eliminación de reseña",
    });
    const botonConfirmar = within(modal).getByRole("button", {
      name: "Eliminar",
    });
    fireEvent.click(botonConfirmar);

    await waitFor(() => {
      expect(
        screen.getByText("No fue posible eliminar la reseña por permisos"),
      ).toBeDefined();
    });
  });

  // 10. Un usuario anónimo no ve botones de edición ni de eliminación
  it("no muestra opciones de editar ni eliminar a usuarios no autenticados", () => {
    renderComponente({ usuario: null, resenas: [resenaAna, resenaCarlos] });

    expect(screen.queryByRole("button", { name: "Editar reseña" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Eliminar reseña" }),
    ).toBeNull();
  });

  it("muestra el aviso preventivo mientras se escribe y lo quita con texto limpio", () => {
    renderComponente({ usuario: usuarioAutor });

    const area = screen.getByLabelText(
      /Escribe tu opinión sobre/i,
    ) as HTMLTextAreaElement;

    fireEvent.change(area, { target: { value: "esto es una mierda" } });

    expect(
      screen.getByText(
        "El sistema revisará tu opinión. Si detecta señales que requieren criterio humano, quedará pendiente; una crítica legítima puede publicarse.",
      ),
    ).toBeDefined();

    fireEvent.change(area, {
      target: { value: "la computadora y el último pedido" },
    });

    expect(
      screen.queryByText(/Tu opinión tiene lenguaje que no se permite/),
    ).toBeNull();
  });

  it("no publica una opinión sin estrellas y pide la calificación (fase 0)", async () => {
    renderComponente({ usuario: usuarioAutor });

    fireEvent.change(screen.getByLabelText(/Escribe tu opinión sobre/i), { target: { value: "Sin estrellas." } });
    fireEvent.click(screen.getByRole("button", { name: "Publicar opinión" }));

    expect(await screen.findByText(/Selecciona una calificación de 1 a 5 estrellas\./)).toBeDefined();
    expect(mockCrear).not.toHaveBeenCalled();
  });

  it("envía una reseña de riesgo medio al backend y respeta el estado pendiente", async () => {
    mockCrear.mockResolvedValueOnce({
      ...resenaAna,
      idResena: 51,
      comentario: "esto es una mierda",
      estadoModeracion: "PENDIENTE",
    });
    renderComponente({ usuario: usuarioAutor });

    const area = screen.getByLabelText(
      /Escribe tu opinión sobre/i,
    ) as HTMLTextAreaElement;

    fireEvent.change(area, { target: { value: "esto es una mierda" } });
    fireEvent.click(screen.getByRole("button", { name: "Calificar con 2 estrellas" }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar opinión" }));

    await waitFor(() => expect(mockCrear).toHaveBeenCalled());
    expect(screen.getByText(/Quedó en revisión y se publicará cuando un moderador la apruebe/)).toBeDefined();
  });

  // Caso 6: una palabra ambigua sobre el producto solo genera un aviso suave.
  it("con riesgo bajo avisa revisar el tono pero permite publicar", async () => {
    mockCrear.mockResolvedValueOnce({
      ...resenaAna,
      idResena: 51,
      comentario: "odio que la batería dure tan poco",
      estadoModeracion: "PUBLICADA",
    });
    renderComponente({ usuario: usuarioAutor, resenas: [resenaCarlos] });

    fireEvent.change(screen.getByLabelText(/Escribe tu opinión sobre/i), {
      target: { value: "odio que la batería dure tan poco" },
    });
    expect(screen.getByText(/Puedes publicar, pero revisa el tono/)).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Calificar con 2 estrellas" }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar opinión" }));
    await waitFor(() => expect(mockCrear).toHaveBeenCalled());
    expect(screen.queryByText(/No pudimos publicar tu opinión/)).toBeNull();
  });
});

describe("OpinionesProducto — Reportes y revisión (Fase 1)", () => {
  it("muestra «Reportar» en reseñas ajenas y no en la propia", () => {
    renderComponente({ usuario: usuarioAutor, resenas: [resenaAna, resenaCarlos] });

    const botones = screen.getAllByRole("button", { name: "Reportar reseña" });
    expect(botones).toHaveLength(1);
    expect(botones[0].closest("li")?.textContent).toContain("La pantalla es buena");
  });

  // Fase 5 (H-16): la autoría se decide solo por id, nunca por el nombre visible.
  it("no trata como propia la reseña de otra persona con el mismo nombre", () => {
    const homonimo: UsuarioSesion = { ...usuarioOtro, id: "", idUsuario: undefined, usuario: "anatorres", nombre: "anatorres" };
    renderComponente({ usuario: homonimo, resenas: [resenaAna] });

    expect(screen.queryByRole("button", { name: /Editar/i })).toBeNull();
    expect(screen.getByRole("button", { name: /Reportar/i })).toBeDefined();
  });

  it("reconoce la reseña propia por id aunque el nombre visible sea distinto", () => {
    const renombrado: UsuarioSesion = { ...usuarioAutor, usuario: "ana.nueva", nombre: "Ana Nueva" };
    renderComponente({ usuario: renombrado, resenas: [resenaAna] });

    expect(screen.getByRole("button", { name: /Editar/i })).toBeDefined();
    expect(screen.queryByRole("button", { name: /Reportar/i })).toBeNull();
  });

  it("pide iniciar sesión al reportar sin cuenta", () => {
    const onPedirLogin = vi.fn();
    renderComponente({ usuario: null, resenas: [resenaCarlos], onPedirLogin });

    fireEvent.click(screen.getByRole("button", { name: "Reportar reseña" }));

    expect(onPedirLogin).toHaveBeenCalled();
    expect(screen.queryByRole("dialog", { name: "Reportar reseña" })).toBeNull();
  });

  it("abre el formulario de reporte para un usuario autenticado", () => {
    renderComponente({ usuario: usuarioOtro, resenas: [resenaAna] });

    fireEvent.click(screen.getByRole("button", { name: "Reportar reseña" }));

    expect(screen.getByRole("dialog", { name: "Reportar reseña" })).toBeDefined();
  });

  it("si la reseña nueva queda en revisión, avisa y no la muestra como publicada", async () => {
    mockCrear.mockResolvedValueOnce({
      ...resenaAna,
      idResena: 50,
      comentario: "Más barato en www.otra-tienda.com",
      estadoModeracion: "PENDIENTE",
    });
    renderComponente({ usuario: usuarioAutor, resenas: [resenaCarlos] });

    fireEvent.change(screen.getByLabelText(/Escribe tu opinión sobre/i), {
      target: { value: "Más barato en www.otra-tienda.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Calificar con 2 estrellas" }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar opinión" }));

    await waitFor(() => {
      expect(screen.getByText(/Quedó en revisión y se publicará cuando un moderador la apruebe/)).toBeDefined();
    });
    expect(screen.queryByText("Más barato en www.otra-tienda.com")).toBeNull();
    expect(screen.queryByText("Tu opinión fue publicada.")).toBeNull();
  });

  it("si una edición vuelve a revisión, la retira de la lista y avisa al autor", async () => {
    const onResenaEliminada = vi.fn();
    const onResenaEditada = vi.fn();
    mockEditar.mockResolvedValueOnce({
      ...resenaAna,
      comentario: "Ver www.ejemplo.com",
      estadoModeracion: "PENDIENTE",
    });
    renderComponente({ usuario: usuarioAutor, resenas: [resenaAna], onResenaEliminada, onResenaEditada });

    fireEvent.click(screen.getByRole("button", { name: "Editar reseña" }));
    const form = screen.getByText("Editando tu opinión").closest("form")!;
    fireEvent.change(within(form).getByLabelText("Editar comentario"), {
      target: { value: "Ver www.ejemplo.com" },
    });
    fireEvent.click(within(form).getByRole("button", { name: "Guardar" }));

    await waitFor(() => {
      expect(screen.getByText(/Tu opinión quedó en revisión/)).toBeDefined();
    });
    expect(screen.queryByText("Excelente celular, muy rápido.")).toBeNull();
    expect(onResenaEliminada).toHaveBeenCalledWith(1);
    expect(onResenaEditada).not.toHaveBeenCalled();
  });
});


describe("OpinionesProducto — Etiquetas de experiencia (fase 3)", () => {
  const etiquetas: EtiquetaExperienciaPublica[] = [
    { idEtiqueta: 1, clave: "bateria-positiva", nombre: "Buena duración de batería", aspecto: "BATERIA", etiquetaAspecto: "Batería", polaridad: "POSITIVA", orden: 0 },
    { idEtiqueta: 2, clave: "bateria-negativa", nombre: "La batería dura poco", aspecto: "BATERIA", etiquetaAspecto: "Batería", polaridad: "NEGATIVA", orden: 0 },
    { idEtiqueta: 3, clave: "camara-positiva", nombre: "Buena cámara", aspecto: "CAMARA", etiquetaAspecto: "Cámara", polaridad: "POSITIVA", orden: 1 },
  ];

  function nuevaResena(extra: Partial<ResenaResponse> = {}): ResenaResponse {
    return { ...resenaAna, idResena: 50, comentario: "Me gusta", ...extra };
  }

  it("ofrece las etiquetas de la categoría y las envía con la reseña", async () => {
    mockEtiquetas.mockResolvedValue(etiquetas);
    mockCrear.mockResolvedValue(nuevaResena({ estadoModeracion: "PUBLICADA" }));
    renderComponente({ idCategoria: 7, resenas: [] });

    const positiva = await screen.findByRole("button", { name: /Buena duración de batería/ });
    expect(mockEtiquetas).toHaveBeenCalledWith(7);
    fireEvent.click(positiva);
    fireEvent.click(screen.getByRole("button", { name: /Buena cámara/ }));
    // Elegir la negativa del mismo aspecto reemplaza la positiva.
    fireEvent.click(screen.getByRole("button", { name: /La batería dura poco/ }));
    expect(positiva.getAttribute("aria-pressed")).toBe("false");

    fireEvent.change(screen.getByLabelText(/Escribe tu opinión/), { target: { value: "Me gusta" } });
    fireEvent.click(screen.getByRole("button", { name: "Calificar con 4 estrellas" }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar opinión" }));

    await waitFor(() => expect(mockCrear).toHaveBeenCalled());
    expect(mockCrear.mock.calls[0][0]).toEqual({
      idProducto: 100,
      comentario: "Me gusta",
      puntuacion: 4,
      etiquetas: ["camara-positiva", "bateria-negativa"],
    });
    // Tras publicar, la selección se limpia.
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Buena cámara/ }).getAttribute("aria-pressed")).toBe("false"),
    );
  });

  it("si las etiquetas no cargan, publica sin ellas y no envía el campo", async () => {
    mockEtiquetas.mockRejectedValue(new Error("caído"));
    mockCrear.mockResolvedValue(nuevaResena({ estadoModeracion: "PUBLICADA" }));
    renderComponente({ idCategoria: 7, resenas: [] });

    await waitFor(() => expect(mockEtiquetas).toHaveBeenCalled());
    expect(screen.queryByRole("group", { name: "Batería" })).toBeNull();
    fireEvent.change(screen.getByLabelText(/Escribe tu opinión/), { target: { value: "Me gusta" } });
    fireEvent.click(screen.getByRole("button", { name: "Calificar con 5 estrellas" }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar opinión" }));

    await waitFor(() => expect(mockCrear).toHaveBeenCalled());
    expect(mockCrear.mock.calls[0][0]).not.toHaveProperty("etiquetas");
  });

  it("muestra las etiquetas de una reseña publicada con su polaridad en texto", () => {
    renderComponente({
      resenas: [
        nuevaResena({
          etiquetas: [
            { clave: "camara-positiva", nombre: "Buena cámara", aspecto: "CAMARA", etiquetaAspecto: "Cámara", polaridad: "POSITIVA" },
            { clave: "bateria-negativa", nombre: "La batería dura poco", aspecto: "BATERIA", etiquetaAspecto: "Batería", polaridad: "NEGATIVA" },
          ],
        }),
      ],
    });
    const lista = screen.getByRole("list", { name: "Etiquetas de experiencia" });
    const items = within(lista).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain("A favor: Buena cámara");
    expect(items[1].textContent).toContain("En contra: La batería dura poco");
  });

  it("filtra opiniones por el atributo seleccionado", async () => {
    renderComponente({
      resenas: [
        nuevaResena({ idResena: 31, comentario: "Reseña con cámara", etiquetas: [
          { clave: "camara-positiva", nombre: "Buena cámara", aspecto: "CAMARA", etiquetaAspecto: "Cámara", polaridad: "POSITIVA" },
        ] }),
        nuevaResena({ idResena: 32, comentario: "Reseña con batería", etiquetas: [
          { clave: "bateria-negativa", nombre: "Batería corta", aspecto: "BATERIA", etiquetaAspecto: "Batería", polaridad: "NEGATIVA" },
        ] }),
      ],
    });

    fireEvent.change(screen.getByLabelText("Filtrar por atributo"), { target: { value: "CAMARA" } });
    expect(screen.getByText("Reseña con cámara")).toBeDefined();
    expect(screen.queryByText("Reseña con batería")).toBeNull();
  });

  it("al editar parte de las etiquetas actuales y envía el conjunto nuevo", async () => {
    mockEtiquetas.mockResolvedValue(etiquetas);
    const propia = nuevaResena({
      etiquetas: [
        { clave: "camara-positiva", nombre: "Buena cámara", aspecto: "CAMARA", etiquetaAspecto: "Cámara", polaridad: "POSITIVA" },
      ],
    });
    mockEditar.mockResolvedValue({ ...propia, etiquetas: [] , estadoModeracion: "PUBLICADA" });
    renderComponente({ idCategoria: 7, resenas: [propia] });
    await waitFor(() => expect(mockEtiquetas).toHaveBeenCalled());
    await screen.findAllByRole("button", { name: /Buena cámara/ });

    fireEvent.click(screen.getByRole("button", { name: "Editar reseña" }));
    const formulario = screen.getByText("Editando tu opinión").closest("form")!;
    const camara = within(formulario).getByRole("button", { name: /Buena cámara/ });
    expect(camara.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(camara);
    fireEvent.click(within(formulario).getByRole("button", { name: "Guardar" }));

    await waitFor(() => expect(mockEditar).toHaveBeenCalled());
    expect(mockEditar.mock.calls[0][3]).toEqual([]);
  });
});

