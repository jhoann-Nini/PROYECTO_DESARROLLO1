// @vitest-environment happy-dom
import { describe, expect, it, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import FichaTecnicaModal from "./FichaTecnicaModal";
import { Producto, UsuarioSesion } from "@/types/producto";
import { DISPOSITIVOS_VENDIDOS } from "@/data/mockProductos";
import { convertirKimovilAViewModel } from "@/data/productoViewModel";

const mockObtenerMiValoracion = vi.fn();
const mockObtenerResenas = vi.fn().mockResolvedValue([]);
const mockCrearResena = vi.fn();
const mockObtenerValoracionStats = vi.fn().mockResolvedValue({
  idProducto: 101,
  promedioPuntuacion: null,
  cantidadValoraciones: 0,
});

vi.mock("@/services/api", () => ({
  obtenerMiValoracion: (...args: unknown[]) => mockObtenerMiValoracion(...args),
  obtenerResenas: (...args: unknown[]) => mockObtenerResenas(...args),
  crearResena: (...args: unknown[]) => mockCrearResena(...args),
  obtenerValoracionStats: (...args: unknown[]) => mockObtenerValoracionStats(...args),
}));


describe("Componente FichaTecnicaModal — Fase 4.2: Fichas técnicas dinámicas", () => {
  afterEach(() => {
    cleanup();
  });

  it("presenta una ficha V3 explícitamente en el modal", () => {
    const producto: Producto = {
      idProducto: 812, nombre: "Equipo V3", descripcion: null, idCategoria: 1, idMarca: 1,
      nombreCategoria: "Móviles", nombreMarca: "Marca", imagen: null, precioReferencia: null, estado: true,
      caracteristicas: { version_esquema: 3, categoria: "celulares", variantes: [], especificaciones: [], fuentes: [], evidencias: [], benchmarks: [] },
    };
    render(<FichaTecnicaModal producto={producto} onClose={vi.fn()} />);
    expect(screen.getByLabelText("Ficha técnica versión 3")).toBeDefined();
    expect(screen.getByText(/Celulares/)).toBeDefined();
    expect(screen.getByText(/No hay especificaciones registradas/)).toBeDefined();
  });

  it("muestra error V3 inválido en el modal sin degradarlo a legacy", () => {
    const producto: Producto = {
      idProducto: 813, nombre: "Equipo inválido", descripcion: null, idCategoria: 1, idMarca: 1,
      nombreCategoria: "Móviles", nombreMarca: "Marca", imagen: null, precioReferencia: null, estado: true,
      caracteristicas: { version_esquema: 3, categoria: "Smartwatch" },
    };
    render(<FichaTecnicaModal producto={producto} onClose={vi.fn()} />);
    expect(screen.getByRole("alert").textContent).toContain("No se pudo interpretar la ficha técnica V3");
    expect(screen.queryByText("Ficha técnica detallada")).toBeNull();
  });

  it("conserva la presentación de un producto V1", () => {
    const producto: Producto = {
      idProducto: 814, nombre: "Equipo V1", descripcion: null, idCategoria: 1, idMarca: 1,
      nombreCategoria: "Móviles", nombreMarca: "Marca", imagen: null, precioReferencia: null, estado: true,
      caracteristicas: { version_esquema: 1, categoria: "moviles", variante: null, metricasComparables: [], benchmarks: [], fuentes: [], estado_verificacion: "pendiente", ram: "8 GB" },
    };
    render(<FichaTecnicaModal producto={producto} onClose={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Equipo V1" })).toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("unos auriculares NO muestran especificaciones de pantalla, resolución ni frecuencia de actualización", () => {
    const auriculares: Producto = {
      idProducto: 401,
      nombre: "Sony WH-1000XM5 Wireless",
      descripcion: "Auriculares circumaurales inalámbricos con cancelación activa de ruido.",
      idCategoria: 4,
      idMarca: 1,
      nombreCategoria: "Auriculares",
      nombreMarca: "Sony",
      imagen: "https://example.com/sony-xm5.jpg",
      precioReferencia: 1499000,
      estado: true,
      caracteristicas: {
        transductores: "Drivers de 30mm con fibra de carbono",
        cancelacion_ruido: "Cancelación activa de ruido con procesador HD QN1",
        microfonos: "Matriz de 8 micrófonos con beamforming",
        bateria: "Hasta 30 horas con ANC",
        codecs: "Bluetooth 5.2 con soporte LDAC Hi-Res",
      },
    };

    render(<FichaTecnicaModal producto={auriculares} onClose={vi.fn()} />);

    // Verificar que se renderiza el título del producto
    expect(screen.getByText("Sony WH-1000XM5 Wireless")).toBeDefined();
    // La insignia de categoría debe ser Auriculares & Audio
    expect(screen.getAllByText(/Auriculares & Audio/i).length).toBeGreaterThan(0);

    // NO debe contener pestañas ni textos de pantalla o resolución
    expect(screen.queryByText(/Pantalla y diseño/i)).toBeNull();
    expect(screen.queryByText(/Nitidez certificada FHD\+/i)).toBeNull();
    expect(screen.queryByText(/Fluidez adaptativa \(hasta 120 Hz\)/i)).toBeNull();
    expect(screen.queryByText(/120 Hz/i)).toBeNull();

    // SÍ debe mostrar pestañas de acústica y cancelación de ruido
    expect(screen.getByRole("tab", { name: /ACÚSTICA & TRANSDUCTORES/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /CANCELACIÓN DE RUIDO/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /MICRÓFONOS & LLAMADAS/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /BATERÍA & AUTONOMÍA/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /CONECTIVIDAD & CÓDECS/i })).toBeDefined();
  });

  it("un móvil puede mostrar sus especificaciones de pantalla", () => {
    const movil: Producto = {
      idProducto: 101,
      nombre: "Samsung Galaxy S24 Ultra",
      descripcion: "Smartphone insignia con pantalla Dynamic AMOLED 2X.",
      idCategoria: 1,
      idMarca: 2,
      nombreCategoria: "Móviles",
      nombreMarca: "Samsung",
      imagen: "https://example.com/s24.jpg",
      precioReferencia: 5200000,
      estado: true,
      caracteristicas: {
        pantalla: "6.8'' Dynamic AMOLED 2X QHD+ · 120Hz LTPO · 2600 nits pico",
        procesador: "Snapdragon 8 Gen 3 for Galaxy (4nm)",
        ram_almacenamiento: "12GB RAM · 512GB UFS 4.0",
        camaras: "200MP OIS + 50MP Periscopio 5x + 10MP Telefoto + 12MP UW",
        bateria: "5000 mAh · Carga rápida 45W",
      },
    };

    render(<FichaTecnicaModal producto={movil} onClose={vi.fn()} />);

    expect(screen.getByText("Samsung Galaxy S24 Ultra")).toBeDefined();
    expect(screen.getByRole("tab", { name: /PANTALLA & RENDIMIENTO VISUAL/i })).toBeDefined();
    expect(screen.getAllByText(/6.8'' Dynamic AMOLED 2X QHD\+/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/120Hz LTPO/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("tab", { name: /SISTEMA DE CÁMARAS/i })).toBeDefined();
  });

  it("un portátil presenta características de hardware (CPU, GPU, RAM, Almacenamiento, Puertos)", () => {
    const laptop: Producto = {
      idProducto: 201,
      nombre: "ASUS ROG Zephyrus G16",
      descripcion: "Portátil gaming de alto rendimiento con panel OLED.",
      idCategoria: 3,
      idMarca: 3,
      nombreCategoria: "Laptops / PCs",
      nombreMarca: "ASUS",
      imagen: "https://example.com/zephyrus.jpg",
      precioReferencia: 7800000,
      estado: true,
      caracteristicas: {
        procesador: "Intel Core Ultra 9 185H con NPU IA",
        grafica: "NVIDIA GeForce RTX 4070 8GB GDDR6",
        ram: "32GB LPDDR5X 7467MHz Dual Channel",
        almacenamiento: "1TB SSD PCIe 4.0 NVMe M.2",
        puertos: "Thunderbolt 4, HDMI 2.1, USB-C 3.2",
      },
    };

    render(<FichaTecnicaModal producto={laptop} onClose={vi.fn()} />);

    expect(screen.getByText("ASUS ROG Zephyrus G16")).toBeDefined();
    expect(screen.getByRole("tab", { name: /PROCESADOR & RENDIMIENTO/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /GRÁFICOS DEDICADOS/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /MEMORIA RAM/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /ALMACENAMIENTO NVMe/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /PUERTOS & CONECTIVIDAD/i })).toBeDefined();
  });

  it("una tablet presenta las características disponibles", () => {
    const tablet: Producto = {
      idProducto: 301,
      nombre: "OnePlus Pad 2 Pro",
      descripcion: "Tablet de productividad con panel 3K a 144Hz.",
      idCategoria: 2,
      idMarca: 4,
      nombreCategoria: "Tablets",
      nombreMarca: "OnePlus",
      imagen: "https://example.com/pad2.jpg",
      precioReferencia: 2400000,
      estado: true,
      caracteristicas: {
        pantalla: "12.1'' LCD 3K (3000x2120) · 144Hz fluidez · 900 nits",
        procesador: "Qualcomm Snapdragon 8 Gen 3 Flagship",
        bateria: "9510 mAh · Carga rápida 67W SuperVOOC",
        productividad: "Compatible con Stylus Stylo 2 y teclado magnético",
      },
    };

    render(<FichaTecnicaModal producto={tablet} onClose={vi.fn()} />);

    expect(screen.getByText("OnePlus Pad 2 Pro")).toBeDefined();
    expect(screen.getByRole("tab", { name: /PANTALLA & RENDIMIENTO VISUAL/i })).toBeDefined();
    const tabProductividad = screen.getByRole("tab", { name: /PRODUCTIVIDAD & STYLUS/i });
    expect(tabProductividad).toBeDefined();
    fireEvent.click(tabProductividad);
    expect(screen.getByText(/Compatible con Stylus Stylo 2/i)).toBeDefined();
  });

  it("un producto sin características no provoca errores y muestra el estado vacío apropiado", () => {
    const prodSinSpecs: Producto = {
      idProducto: 999,
      nombre: "Dispositivo Básico Sin Datos",
      descripcion: null,
      idCategoria: 1,
      idMarca: 1,
      imagen: null,
      precioReferencia: 200000,
      estado: true,
      caracteristicas: null,
    };

    render(<FichaTecnicaModal producto={prodSinSpecs} onClose={vi.fn()} />);

    // El modal no se rompe y muestra el nombre y la marca
    expect(screen.getByText("Dispositivo Básico Sin Datos")).toBeDefined();
    // Muestra el estado vacío sin datos inventados
    expect(screen.getByText("Sin especificaciones técnicas registradas")).toBeDefined();
    expect(
      screen.getByText(/Este producto no dispone de características técnicas detalladas registradas/i)
    ).toBeDefined();

    // Puntuación indica pendiente y no 9.3 ficticio
    expect(screen.getByText("Pendiente de valoraciones")).toBeDefined();
    expect(screen.queryByText("9.3 / 10")).toBeNull();
    // No debe mostrar benchmark ficticio AnTuTu
    expect(screen.queryByText(/AnTuTu/i)).toBeNull();
  });

  it("los valores procedentes del backend se representan correctamente en las pestañas y tarjetas", () => {
    const productoBackend: Producto = {
      idProducto: 777,
      nombre: "Auriculares Estudio Hi-Fi",
      descripcion: "Auriculares abiertos para mezcla y masterización.",
      idCategoria: 4,
      idMarca: 6,
      nombreCategoria: "Auriculares",
      nombreMarca: "Sennheiser",
      imagen: "https://example.com/sennheiser.jpg",
      precioReferencia: 850000,
      estado: true,
      caracteristicas: {
        transductores: "Transductores angulados de 38mm · Impedancia de 300 ohmios · THD < 0.05%",
        conectividad: "Cable desmontable con conector jack 6.3mm y adaptador 3.5mm",
      },
    };

    render(<FichaTecnicaModal producto={productoBackend} onClose={vi.fn()} />);

    expect(screen.getByText("Auriculares Estudio Hi-Fi")).toBeDefined();
    expect(screen.getByRole("tab", { name: /ACÚSTICA & TRANSDUCTORES/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /CONECTIVIDAD & SISTEMA/i })).toBeDefined();

    // Verificamos el desglose de sub-especificaciones por ' · '
    expect(screen.getByText("Transductores angulados de 38mm")).toBeDefined();
    expect(screen.getByText("Impedancia de 300 ohmios")).toBeDefined();
    expect(screen.getByText("THD < 0.05%")).toBeDefined();
  });

  it("los productos antiguos de los rankings siguen siendo compatibles", () => {
    const demo = DISPOSITIVOS_VENDIDOS.find((producto) => Boolean(producto.detalleSpecs?.benchmarkEtiqueta))!;

    render(<FichaTecnicaModal producto={demo} onClose={vi.fn()} />);

    expect(screen.getByText(demo.nombre)).toBeDefined();
    expect(screen.getByText(new RegExp(`RANKING #${demo.ranking}`))).toBeDefined();
    expect(screen.getByText(`${demo.puntuacion.toFixed(1)} / 10`)).toBeDefined();
    expect(screen.getByText(demo.detalleSpecs!.benchmarkEtiqueta! + ":")).toBeDefined();
  });

  it("permite cambiar dinámicamente de pestaña al hacer clic", () => {
    const producto: Producto = {
      idProducto: 888,
      nombre: "Multi-Tab Tech Phone",
      descripcion: "Dispositivo con múltiples especificaciones.",
      idCategoria: 1,
      idMarca: 1,
      nombreCategoria: "Móviles",
      nombreMarca: "TechBrand",
      imagen: null,
      precioReferencia: 900000,
      estado: true,
      caracteristicas: {
        pantalla: "Panel AMOLED 120Hz",
        procesador: "Snapdragon 7s Gen 2",
        bateria: "5100 mAh con carga de 67W",
      },
    };

    render(<FichaTecnicaModal producto={producto} onClose={vi.fn()} />);

    // Por defecto la primera pestaña está activa
    const tabPantalla = screen.getByRole("tab", { name: /PANTALLA & RENDIMIENTO VISUAL/i });
    expect(tabPantalla.getAttribute("aria-selected")).toBe("true");

    // Hacemos clic en la pestaña de procesador
    const tabProcesador = screen.getByRole("tab", { name: /PROCESADOR & RENDIMIENTO/i });
    fireEvent.click(tabProcesador);

    expect(tabProcesador.getAttribute("aria-selected")).toBe("true");
    expect(tabPantalla.getAttribute("aria-selected")).toBe("false");
    expect(screen.getByText("Snapdragon 7s Gen 2")).toBeDefined();
  });

  it("el modal responde al evento de cierre y la tecla Escape", () => {
    const handleClose = vi.fn();
    const demo = DISPOSITIVOS_VENDIDOS[0];

    render(<FichaTecnicaModal producto={demo} onClose={handleClose} />);

    // Cerrar por botón
    const botonCerrar = screen.getByLabelText(/Cerrar ventana de especificaciones técnicas/i);
    fireEvent.click(botonCerrar);
    expect(handleClose).toHaveBeenCalledTimes(1);

    // Cerrar por Escape
    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});

describe("Componente FichaTecnicaModal — Fase 4.6: Sistema Real de Valoraciones", () => {
  const productoTest: Producto = {
    idProducto: 101,
    nombre: "Google Pixel 8 Pro",
    descripcion: "Smartphone de gama alta.",
    idCategoria: 1,
    idMarca: 3,
    nombreCategoria: "Móviles",
    nombreMarca: "Google",
    imagen: "https://example.com/pixel8.jpg",
    precioReferencia: 3800000,
    estado: true,
  };

  const usuarioTest: UsuarioSesion = {
    id: "usr-123",
    nombre: "Carlos Usuario",
    usuario: "carlos",
    email: "carlos@example.com",
    rol: "Usuario registrado",
    idUsuario: 3,
    activo: true,
    fechaRegistro: "2026-10-01",
  };

  beforeEach(() => {
    mockObtenerMiValoracion.mockReset();
    mockObtenerMiValoracion.mockResolvedValue(null);
    mockObtenerResenas.mockReset();
    mockObtenerResenas.mockResolvedValue([]);
    mockCrearResena.mockReset();
    mockObtenerValoracionStats.mockReset();
    mockObtenerValoracionStats.mockResolvedValue({
      idProducto: 101,
      promedioPuntuacion: null,
      cantidadValoraciones: 0,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("muestra mensaje para iniciar sesión cuando el usuario no está autenticado", async () => {
    const handlePedirLogin = vi.fn();
    render(
      <FichaTecnicaModal
        producto={productoTest}
        onClose={vi.fn()}
        usuarioSesion={null}
        onPedirLogin={handlePedirLogin}
      />
    );

    const tabOpiniones = await screen.findByRole("tab", { name: /Opiniones \(0\)/i });
    fireEvent.click(tabOpiniones);

    expect(screen.getByText(/Debes iniciar sesión para publicar una opinión en la comunidad/i)).toBeDefined();
    const btnLogin = screen.getByRole("button", { name: /Identificarse para valorar/i });
    expect(btnLogin).toBeDefined();

    fireEvent.click(btnLogin);
    expect(handlePedirLogin).toHaveBeenCalledTimes(1);
  });

  it("muestra el selector de 5 estrellas con etiquetas accesibles en el flujo unificado de opinión", async () => {
    render(
      <FichaTecnicaModal
        producto={productoTest}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    const tabOpiniones = await screen.findByRole("tab", { name: /Opiniones \(0\)/i });
    fireEvent.click(tabOpiniones);

    expect(screen.getByRole("group", { name: /Calificación de 1 a 5 estrellas/i })).toBeDefined();
    for (let i = 1; i <= 5; i++) {
      expect(
        screen.getByRole("button", {
          name: new RegExp(`Calificar con ${i} ${i === 1 ? "estrella" : "estrellas"}`, "i"),
        })
      ).toBeDefined();
    }

    const btnPublicar = screen.getByRole("button", { name: /Publicar opinión/i });
    expect(btnPublicar.hasAttribute("disabled")).toBe(true);
  });

  it("permite seleccionar una puntuación de 1 a 5 estrellas y actualiza el texto de selección", async () => {
    render(
      <FichaTecnicaModal
        producto={productoTest}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    const tabOpiniones = await screen.findByRole("tab", { name: /Opiniones \(0\)/i });
    fireEvent.click(tabOpiniones);

    const btn4Estrellas = screen.getByRole("button", { name: /Calificar con 4 estrellas/i });
    fireEvent.click(btn4Estrellas);

    expect(screen.getByText(/Puntuación seleccionada: 4 de 5 estrellas/i)).toBeDefined();
  });

  it("no publica una opinión sin estrellas y pide la calificación (fase 0)", async () => {
    render(
      <FichaTecnicaModal
        producto={productoTest}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    fireEvent.click(await screen.findByRole("tab", { name: /Opiniones \(0\)/i }));
    fireEvent.change(screen.getByPlaceholderText(/Comparte tu experiencia con Google Pixel 8 Pro/i), {
      target: { value: "Sin estrellas." },
    });
    fireEvent.click(screen.getByRole("button", { name: /Publicar opinión/i }));

    expect(await screen.findByText(/Selecciona una calificación de 1 a 5 estrellas\./)).toBeDefined();
    expect(mockCrearResena).not.toHaveBeenCalled();
  });

  it("envía puntuación y comentario juntos mediante crearResena (POST /api/resenas) y llama callbacks", async () => {
    const handleValoracionGuardada = vi.fn();
    const handleResenaGuardada = vi.fn();
    mockCrearResena.mockResolvedValueOnce({
      idResena: 1,
      idProducto: 101,
      nombreProducto: "Google Pixel 8 Pro",
      idUsuario: 3,
      nombreUsuario: "Carlos Usuario",
      comentario: "Excelente cámara y fluidez en Android puro.",
      puntuacion: 5,
      fechaCreacion: "2026-10-20T12:00:00",
      estado: true,
    });

    render(
      <FichaTecnicaModal
        producto={productoTest}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
        onValoracionGuardada={handleValoracionGuardada}
        onResenaGuardada={handleResenaGuardada}
      />
    );

    const tabOpiniones = await screen.findByRole("tab", { name: /Opiniones \(0\)/i });
    fireEvent.click(tabOpiniones);

    // Seleccionar 5 estrellas
    const btn5 = screen.getByRole("button", { name: /Calificar con 5 estrellas/i });
    fireEvent.click(btn5);

    // Escribir comentario
    const textarea = screen.getByPlaceholderText(/Comparte tu experiencia con Google Pixel 8 Pro/i);
    fireEvent.change(textarea, {
      target: { value: "Excelente cámara y fluidez en Android puro." },
    });

    // Publicar
    const btnPublicar = screen.getByRole("button", { name: /Publicar opinión/i });
    expect(btnPublicar.hasAttribute("disabled")).toBe(false);
    fireEvent.click(btnPublicar);

    await waitFor(() => {
      expect(mockCrearResena).toHaveBeenCalledWith({
        idProducto: 101,
        comentario: "Excelente cámara y fluidez en Android puro.",
        puntuacion: 5,
      });
    });

    await waitFor(() => {
      expect(
        screen.getByText(/¡Tu opinión ha sido publicada con éxito!/i)
      ).toBeDefined();
    });

    expect(handleResenaGuardada).toHaveBeenCalledTimes(1);
    expect(handleValoracionGuardada).toHaveBeenCalledTimes(1);
  });

  it("muestra estado de error si el servicio de la API falla al publicar reseña", async () => {
    mockCrearResena.mockRejectedValueOnce(
      new Error("Fallo de conexión con el servicio de opiniones.")
    );

    render(
      <FichaTecnicaModal
        producto={productoTest}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    const tabOpiniones = await screen.findByRole("tab", { name: /Opiniones \(0\)/i });
    fireEvent.click(tabOpiniones);

    const btn3 = screen.getByRole("button", { name: /Calificar con 3 estrellas/i });
    fireEvent.click(btn3);

    const textarea = screen.getByPlaceholderText(/Comparte tu experiencia con Google Pixel 8 Pro/i);
    fireEvent.change(textarea, {
      target: { value: "Buena pantalla pero calienta." },
    });

    const btnPublicar = screen.getByRole("button", { name: /Publicar opinión/i });
    fireEvent.click(btnPublicar);

    await waitFor(() => {
      expect(
        screen.getByText(/Fallo de conexión con el servicio de opiniones/i)
      ).toBeDefined();
    });
  });

  it("pre-carga la valoración previa del usuario si ya existe", async () => {
    mockObtenerMiValoracion.mockResolvedValueOnce({
      idValoracion: 9,
      idProducto: 101,
      nombreProducto: "Google Pixel 8 Pro",
      idUsuario: 3,
      nombreUsuario: "Carlos Usuario",
      puntuacion: 4,
      fechaCreacion: "2026-10-20T09:00:00",
      estado: true,
    });

    render(
      <FichaTecnicaModal
        producto={productoTest}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/★ 4 \/ 5/i)).toBeDefined();
    });
  });

  it("renderiza ProductImagePlaceholder cuando producto no tiene imagen (imagen: null)", () => {
    const prodSinImg: Producto = {
      ...productoTest,
      imagen: null,
    };

    render(<FichaTecnicaModal producto={prodSinImg} onClose={vi.fn()} />);

    expect(screen.queryByRole("img", { name: /Vista frontal/i })).toBeNull();
    const placeholder = screen.getByRole("img");
    expect(placeholder).toBeDefined();
    expect(placeholder.getAttribute("aria-label")).toContain("Imagen pendiente");
    expect(screen.getByText("Imagen pendiente")).toBeDefined();
  });

  it("conmuta a ProductImagePlaceholder cuando la imagen de la ficha técnica falla al cargar", () => {
    render(<FichaTecnicaModal producto={productoTest} onClose={vi.fn()} />);

    const img = screen.getByRole("img", { name: /Vista frontal de Google Pixel 8 Pro/i });
    expect(img).toBeDefined();

    fireEvent.error(img);

    expect(screen.queryByRole("img", { name: /Vista frontal de Google Pixel 8 Pro/i })).toBeNull();
    const placeholder = screen.getByRole("img");
    expect(placeholder).toBeDefined();
    expect(screen.getByText("Imagen pendiente")).toBeDefined();
  });
});

describe("Componente FichaTecnicaModal — Opiniones y reseñas de la comunidad en la ficha técnica", () => {
  const productoTablet: Producto = {
    idProducto: 25,
    nombre: "Samsung Galaxy Tab S10+",
    descripcion: "Tablet de alta gama con pantalla Dynamic AMOLED 2X.",
    idCategoria: 2,
    idMarca: 2,
    nombreCategoria: "Tablets",
    nombreMarca: "Samsung",
    imagen: "https://example.com/tab-s10.jpg",
    precioReferencia: 4200000,
    estado: true,
  };

  const usuarioSesionTest: UsuarioSesion = {
    id: "usr-999",
    nombre: "Nini Cambindo",
    usuario: "ninicambindo",
    email: "nini@example.com",
    rol: "Usuario registrado",
    idUsuario: 5,
    activo: true,
    fechaRegistro: "2026-10-01",
  };

  beforeEach(() => {
    mockObtenerResenas.mockReset();
    mockObtenerResenas.mockResolvedValue([]);
    mockCrearResena.mockReset();
    mockObtenerMiValoracion.mockReset();
    mockObtenerMiValoracion.mockResolvedValue(null);
  });

  afterEach(() => {
    cleanup();
  });

  it("recupera las reseñas llamando a obtenerResenas con el idProducto del dispositivo abierto", async () => {
    mockObtenerResenas.mockResolvedValueOnce([
      {
        idResena: 3,
        idProducto: 25,
        nombreProducto: "Samsung Galaxy Tab S10+",
        idUsuario: 5,
        nombreUsuario: "Nini Cambindo",
        comentario: "Excelente rendimiento y pantalla",
        fechaCreacion: "2026-10-22T23:14:00",
        estado: true,
      },
    ]);

    render(<FichaTecnicaModal producto={productoTablet} onClose={vi.fn()} />);

    await waitFor(() => {
      expect(mockObtenerResenas).toHaveBeenCalledWith(25);
    });

    // Pestaña de opiniones con contador
    const tabOpiniones = await screen.findByRole("tab", { name: /Opiniones \(1\)/i });
    expect(tabOpiniones).toBeDefined();

    // Botón de enlace rápido en la columna izquierda
    expect(screen.getByText(/1 reseña/i)).toBeDefined();
  });

  it("al seleccionar la pestaña de opiniones muestra el listado con autor, fecha y comentario", async () => {
    mockObtenerResenas.mockResolvedValueOnce([
      {
        idResena: 3,
        idProducto: 25,
        nombreProducto: "Samsung Galaxy Tab S10+",
        idUsuario: 5,
        nombreUsuario: "Nini Cambindo",
        comentario: "hola comunidad",
        fechaCreacion: "2026-10-22T23:14:00",
        estado: true,
      },
    ]);

    render(<FichaTecnicaModal producto={productoTablet} onClose={vi.fn()} />);

    const tabOpiniones = await screen.findByRole("tab", { name: /Opiniones \(1\)/i });
    fireEvent.click(tabOpiniones);

    // Debe mostrar el autor y el texto de la reseña
    expect(await screen.findByText("@Nini Cambindo")).toBeDefined();
    expect(screen.getByText("hola comunidad")).toBeDefined();
  });

  it("muestra estado amigable si el producto no tiene reseñas registradas", async () => {
    mockObtenerResenas.mockResolvedValueOnce([]);

    render(<FichaTecnicaModal producto={productoTablet} onClose={vi.fn()} />);

    const tabOpiniones = await screen.findByRole("tab", { name: /Opiniones \(0\)/i });
    fireEvent.click(tabOpiniones);

    expect(
      await screen.findByText(
        /Aún no hay opiniones de la comunidad para este dispositivo. ¡Sé el primero en compartir tu experiencia!/i
      )
    ).toBeDefined();
  });

  it("permite a un usuario autenticado publicar una nueva opinión directamente desde la ficha técnica", async () => {
    mockObtenerResenas.mockResolvedValueOnce([]);
    mockCrearResena.mockResolvedValueOnce({
      idResena: 10,
      idProducto: 25,
      nombreProducto: "Samsung Galaxy Tab S10+",
      idUsuario: 5,
      nombreUsuario: "Nini Cambindo",
      comentario: "Una tablet genial para diseño.",
      fechaCreacion: "2026-10-23T01:00:00",
      estado: true,
    });

    const mockOnResenaGuardada = vi.fn();

    render(
      <FichaTecnicaModal
        producto={productoTablet}
        onClose={vi.fn()}
        usuarioSesion={usuarioSesionTest}
        onResenaGuardada={mockOnResenaGuardada}
      />
    );

    const tabOpiniones = await screen.findByRole("tab", { name: /Opiniones \(0\)/i });
    fireEvent.click(tabOpiniones);

    const textarea = await screen.findByPlaceholderText(/Comparte tu experiencia con Samsung Galaxy Tab S10\+/i);
    fireEvent.change(textarea, { target: { value: "Una tablet genial para diseño." } });

    fireEvent.click(screen.getByRole("button", { name: /Calificar con 4 estrellas/i }));
    const btnPublicar = await screen.findByRole("button", { name: /Publicar opinión/i });
    fireEvent.click(btnPublicar);

    await waitFor(() => {
      expect(mockCrearResena).toHaveBeenCalledWith({
        idProducto: 25,
        comentario: "Una tablet genial para diseño.",
        puntuacion: 4,
      });
      expect(mockOnResenaGuardada).toHaveBeenCalled();
      expect(
        screen.getByText(/¡Tu opinión ha sido publicada con éxito!/i)
      ).toBeDefined();
      expect(screen.getByText("Una tablet genial para diseño.")).toBeDefined();
    });
  });

  it("diferencia claramente la puntuación técnica de laboratorio de las opiniones comunitarias", async () => {
    mockObtenerResenas.mockResolvedValueOnce([]);

    render(<FichaTecnicaModal producto={productoTablet} onClose={vi.fn()} />);

    // Evaluación técnica de laboratorio
    expect(
      screen.getByText("Sin evaluación técnica de laboratorio registrada aún.")
    ).toBeDefined();

    // Calificación por estrellas
    expect(screen.getByText("TU CALIFICACIÓN (1 A 5 ESTRELLAS)")).toBeDefined();

    // Reseñas comunitarias
    expect(screen.getByText(/Opiniones de la comunidad:/i)).toBeDefined();
  });

  it("envía un caso medio desde la ficha y respeta la respuesta pendiente del backend", async () => {
    mockObtenerResenas.mockResolvedValueOnce([]);
    mockCrearResena.mockResolvedValueOnce({
      idResena: 99,
      idProducto: productoTablet.idProducto,
      nombreProducto: productoTablet.nombre,
      idUsuario: usuarioSesionTest.idUsuario ?? 10,
      nombreUsuario: usuarioSesionTest.nombre,
      comentario: "esto es una mierda",
      fechaCreacion: "2026-11-29T12:00:00",
      estado: true,
      estadoModeracion: "PENDIENTE",
    });

    render(
      <FichaTecnicaModal
        producto={productoTablet}
        onClose={vi.fn()}
        usuarioSesion={usuarioSesionTest}
      />
    );

    const tabOpiniones = await screen.findByRole("tab", {
      name: /Opiniones \(0\)/i,
    });
    fireEvent.click(tabOpiniones);

    const textarea = (await screen.findByPlaceholderText(
      /Comparte tu experiencia con Samsung Galaxy Tab S10\+/i
    )) as HTMLTextAreaElement;

    fireEvent.change(textarea, { target: { value: "esto es una mierda" } });
    fireEvent.click(screen.getByRole("button", { name: /Calificar con 1 estrella$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Publicar opinión/i }));

    await waitFor(() => expect(mockCrearResena).toHaveBeenCalled());
    expect(screen.getByText(/Quedó en revisión y se publicará cuando un moderador la apruebe/)).toBeDefined();
  });
});


describe("Componente FichaTecnicaModal — Fase 3: ficha técnica ampliada", () => {
  afterEach(() => cleanup());

  it("muestra variante, métricas, benchmarks y fuentes sin mezclarlos con la puntuación editorial", () => {
    const producto: Producto = {
      idProducto: 990,
      nombre: "Equipo de prueba TecReview",
      descripcion: "Producto utilizado para validar la ficha ampliada.",
      idCategoria: 1,
      idMarca: 2,
      nombreCategoria: "Móviles",
      nombreMarca: "Marca de prueba",
      imagen: null,
      precioReferencia: 1000000,
      estado: true,
      caracteristicas: {
        pantalla: "Panel AMOLED",
        puntuacion: 8.7,
        variante: {
          modelo: "Modelo X",
          sku: "SKU-X-128",
          mercado: "Colombia",
          ram: "8 GB",
          almacenamiento: "128 GB",
        },
        metricasComparables: [
          {
            clave: "bateria_capacidad",
            nombre: "Capacidad de batería",
            grupo: "Batería",
            valor: 5000,
            unidad: "mAh",
            comparable: true,
          },
        ],
        benchmarks: [
          {
            nombre: "Geekbench 6",
            valor: 2100,
            unidad: "puntos",
            prueba: "Single-Core",
            version: "6.2",
            fecha: "2026-11-01",
          },
        ],
        fuentes: [
          {
            id: "fabricante-1",
            tipo: "fabricante",
            nombre: "Ficha oficial",
            url: "https://example.com/ficha",
            fecha_consulta: "2026-11-02",
          },
        ],
        estado_verificacion: "parcial",
      },
    };

    render(<FichaTecnicaModal producto={producto} onClose={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Ficha técnica detallada" })).toBeDefined();
    expect(screen.getByText("Verificación parcial")).toBeDefined();
    expect(screen.getByText("Modelo X")).toBeDefined();
    expect(screen.getByText("SKU-X-128")).toBeDefined();
    expect(screen.getByText("Colombia")).toBeDefined();
    expect(screen.getByText("Capacidad de batería")).toBeDefined();
    expect(screen.getByText("5000 mAh")).toBeDefined();
    expect(screen.getByText("Geekbench 6")).toBeDefined();
    expect(screen.getByText("2100 puntos")).toBeDefined();
    expect(screen.getByText("Ficha oficial")).toBeDefined();
    expect(screen.getByRole("link", { name: "Consultar fuente" }).getAttribute("href")).toBe("https://example.com/ficha");

    // La puntuación editorial sigue siendo una evaluación separada.
    expect(screen.getByText("8.7 / 10")).toBeDefined();
  });

  it("muestra un estado vacío cuando no hay variante, métricas, benchmarks ni fuentes", () => {
    const producto: Producto = {
      idProducto: 991,
      nombre: "Producto sin datos ampliados",
      descripcion: null,
      idCategoria: 1,
      idMarca: 1,
      nombreCategoria: "Móviles",
      nombreMarca: "Marca",
      imagen: null,
      precioReferencia: 0,
      estado: true,
      caracteristicas: {
        pantalla: "LCD",
        estado_verificacion: "pendiente",
      },
    };

    render(<FichaTecnicaModal producto={producto} onClose={vi.fn()} />);

    expect(screen.getByText("Pendiente de verificación")).toBeDefined();
    expect(
      screen.getByText("Aún no se han registrado variante, métricas, benchmarks ni fuentes para este producto.")
    ).toBeDefined();
  });
});

describe("Componente FichaTecnicaModal — HA-01: Protección de endpoints API contra identificadores mock o inválidos", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    mockObtenerMiValoracion.mockClear();
    mockObtenerResenas.mockClear();
    mockCrearResena.mockClear();
    mockObtenerValoracionStats.mockClear();
  });

  const usuarioTest: UsuarioSesion = {
    id: "1",
    nombre: "Usuario Test",
    usuario: "usuario_test",
    email: "test@tecreview.test",
  };

  it("no ejecuta peticiones al backend cuando el producto es un DispositivoKimovil de ranking o mock", async () => {
    const dispositivoMock = DISPOSITIVOS_VENDIDOS[0];

    render(
      <FichaTecnicaModal
        producto={dispositivoMock}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    await waitFor(() => {
      expect(mockObtenerResenas).not.toHaveBeenCalled();
      expect(mockObtenerValoracionStats).not.toHaveBeenCalled();
      expect(mockObtenerMiValoracion).not.toHaveBeenCalled();
    });
  });

  it("no ejecuta peticiones al backend cuando el producto tiene idProducto negativo o 0", async () => {
    const productoNegativo: Producto = {
      idProducto: -15,
      nombre: "Producto con ID negativo",
      descripcion: "Mock producto",
      idCategoria: 1,
      idMarca: 1,
      nombreCategoria: "Móviles",
      nombreMarca: "Marca Mock",
      imagen: null,
      precioReferencia: 500000,
      estado: true,
      caracteristicas: {},
    };

    render(
      <FichaTecnicaModal
        producto={productoNegativo}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    await waitFor(() => {
      expect(mockObtenerResenas).not.toHaveBeenCalled();
      expect(mockObtenerValoracionStats).not.toHaveBeenCalled();
      expect(mockObtenerMiValoracion).not.toHaveBeenCalled();
    });
  });

  it("no ejecuta peticiones al backend cuando es un ProductoViewModel con origen mock", async () => {
    const productoVmMock = convertirKimovilAViewModel(DISPOSITIVOS_VENDIDOS[0]);

    render(
      <FichaTecnicaModal
        producto={productoVmMock}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    await waitFor(() => {
      expect(mockObtenerResenas).not.toHaveBeenCalled();
      expect(mockObtenerValoracionStats).not.toHaveBeenCalled();
      expect(mockObtenerMiValoracion).not.toHaveBeenCalled();
    });
  });

  it("muestra mensaje informativo en pestaña de opiniones para productos mock y no renderiza formulario de envío", () => {
    const dispositivoMock = DISPOSITIVOS_VENDIDOS[0];

    render(
      <FichaTecnicaModal
        producto={dispositivoMock}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    const pestanaOpiniones = screen.getByRole("tab", { name: /opiniones/i });
    fireEvent.click(pestanaOpiniones);

    expect(
      screen.getByText("Las opiniones y valoraciones comunitarias están disponibles para dispositivos registrados en el catálogo.")
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: /publicar opinión/i })).toBeNull();
    expect(mockCrearResena).not.toHaveBeenCalled();
  });

  it("ejecuta las llamadas al backend correctamente cuando el producto es un Producto legítimo de API con id positivo", async () => {
    const productoApi: Producto = {
      idProducto: 305,
      nombre: "Producto Legítimo API",
      descripcion: "Registrado en BD",
      idCategoria: 1,
      idMarca: 1,
      nombreCategoria: "Móviles",
      nombreMarca: "Marca Real",
      imagen: null,
      precioReferencia: 1200000,
      estado: true,
      caracteristicas: {},
    };

    render(
      <FichaTecnicaModal
        producto={productoApi}
        onClose={vi.fn()}
        usuarioSesion={usuarioTest}
      />
    );

    await waitFor(() => {
      expect(mockObtenerResenas).toHaveBeenCalledWith(305);
      expect(mockObtenerValoracionStats).toHaveBeenCalledWith(305);
      expect(mockObtenerMiValoracion).toHaveBeenCalledWith(305);
    });
  });

  describe("HA-06: Reinicio dinámico de estado en FichaTecnicaModal ante cambio de producto", () => {
    it("reinicia estados y gestiona llamadas de red al cambiar dinámicamente de API a mock, mock a mock y mock a API", async () => {
      const productoApi1: Producto = {
        idProducto: 101,
        nombre: "Teléfono API 1",
        descripcion: "Desc",
        idCategoria: 1,
        idMarca: 1,
        nombreCategoria: "Móviles",
        nombreMarca: "Marca",
        imagen: null,
        precioReferencia: 1000000,
        estado: true,
        caracteristicas: {},
      };

      const mockDispositivo1 = DISPOSITIVOS_VENDIDOS[0];
      const mockDispositivo2 = DISPOSITIVOS_VENDIDOS[1];

      const productoApi2: Producto = {
        idProducto: 202,
        nombre: "Teléfono API 2",
        descripcion: "Desc",
        idCategoria: 1,
        idMarca: 1,
        nombreCategoria: "Móviles",
        nombreMarca: "Marca",
        imagen: null,
        precioReferencia: 2000000,
        estado: true,
        caracteristicas: {},
      };

      // 1. Montar inicialmente con producto API 1
      const { rerender } = render(
        <FichaTecnicaModal
          producto={productoApi1}
          onClose={vi.fn()}
          usuarioSesion={usuarioTest}
        />
      );

      await waitFor(() => {
        expect(mockObtenerResenas).toHaveBeenCalledWith(101);
        expect(mockObtenerValoracionStats).toHaveBeenCalledWith(101);
        expect(mockObtenerMiValoracion).toHaveBeenCalledWith(101);
      });

      mockObtenerResenas.mockClear();
      mockObtenerValoracionStats.mockClear();
      mockObtenerMiValoracion.mockClear();

      // 2. Transición de API a Mock 1
      rerender(
        <FichaTecnicaModal
          producto={mockDispositivo1}
          onClose={vi.fn()}
          usuarioSesion={usuarioTest}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(mockDispositivo1.nombre)).toBeDefined();
      });

      expect(mockObtenerResenas).not.toHaveBeenCalled();
      expect(mockObtenerValoracionStats).not.toHaveBeenCalled();
      expect(mockObtenerMiValoracion).not.toHaveBeenCalled();

      const pestanaOpiniones = screen.getByRole("tab", { name: /opiniones/i });
      fireEvent.click(pestanaOpiniones);
      expect(
        screen.getByText(
          "Las opiniones y valoraciones comunitarias están disponibles para dispositivos registrados en el catálogo."
        )
      ).toBeDefined();
      expect(screen.queryByRole("button", { name: /publicar opinión/i })).toBeNull();

      // 3. Transición de Mock 1 a Mock 2
      rerender(
        <FichaTecnicaModal
          producto={mockDispositivo2}
          onClose={vi.fn()}
          usuarioSesion={usuarioTest}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(mockDispositivo2.nombre)).toBeDefined();
      });

      expect(mockObtenerResenas).not.toHaveBeenCalled();
      expect(mockObtenerValoracionStats).not.toHaveBeenCalled();
      expect(mockObtenerMiValoracion).not.toHaveBeenCalled();

      // 4. Transición de Mock 2 a API 2
      rerender(
        <FichaTecnicaModal
          producto={productoApi2}
          onClose={vi.fn()}
          usuarioSesion={usuarioTest}
        />
      );

      await waitFor(() => {
        expect(screen.getByText("Teléfono API 2")).toBeDefined();
        expect(mockObtenerResenas).toHaveBeenCalledWith(202);
        expect(mockObtenerValoracionStats).toHaveBeenCalledWith(202);
        expect(mockObtenerMiValoracion).toHaveBeenCalledWith(202);
      });
    });
  });
});


describe("FichaTecnicaModal — integración del contrato FichaTecnicaV2", () => {
  afterEach(() => cleanup());

  it("presenta variantes, atributos, métricas, benchmarks y fuentes desde un JSON V2 válido", () => {
    const productoV2: Producto = {
      idProducto: 992,
      nombre: "Equipo V2 de prueba",
      descripcion: "Producto utilizado para comprobar la integración del esquema canónico.",
      idCategoria: 1,
      idMarca: 2,
      nombreCategoria: "Móviles",
      nombreMarca: "Marca de prueba",
      imagen: null,
      precioReferencia: 1000000,
      estado: true,
      caracteristicas: {
        version_esquema: 2,
        categoria: "moviles",
        estado_verificacion: "parcial",
        variantes: [{
          id: "8gb-256gb",
          modelo: "Modelo V2",
          sku: "SKU-V2-256",
          mercado: "Colombia",
          ram: "8 GB",
          almacenamiento: "256 GB",
        }],
        atributos: [{
          clave: "pantalla",
          nombre: "Diagonal de pantalla",
          grupo: "pantalla",
          valor: 6.8,
          unidad: "in",
          valorOriginal: "6.8 pulgadas",
          fuenteId: "fabricante-v2",
        }],
        metricasComparables: [{
          clave: "capacidad_bateria",
          nombre: "Capacidad de batería",
          grupo: "bateria",
          valor: 5000,
          unidad: "mAh",
          unidadOriginal: "5000 mAh",
          sistema_unidades: "internacional",
          comparable: true,
          metodo: "Ficha declarada del fabricante",
          version_metodo: "1",
          plataforma: "Modelo V2",
          fuenteId: "fabricante-v2",
        }],
        benchmarks: [{
          id: "benchmark-v2-1",
          nombre: "Geekbench 6",
          prueba: "Multi-Core",
          version: "6.2",
          valor: 4200,
          unidad: "puntos",
          metodo: "Prueba estándar Geekbench",
          plataforma: "Modelo V2",
          fecha: "2026-11-01",
          fuenteId: "benchmark-v2",
        }],
        fuentes: [
          {
            id: "fabricante-v2",
            tipo: "fabricante",
            nombre: "Ficha oficial del fabricante",
            url: "https://example.com/ficha-v2",
            fecha_consulta: "2026-11-02",
            varianteId: "8gb-256gb",
          },
          {
            id: "benchmark-v2",
            tipo: "benchmark",
            nombre: "Resultado Geekbench publicado",
            url: "https://example.com/benchmark-v2",
            fecha_consulta: "2026-11-03",
          },
        ],
      },
    };

    render(<FichaTecnicaModal producto={productoV2} onClose={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Ficha técnica detallada" })).toBeDefined();
    expect(screen.getByText("Verificación parcial")).toBeDefined();
    expect(screen.getAllByText("Modelo V2").length).toBeGreaterThan(0);
    expect(screen.getByText("SKU-V2-256")).toBeDefined();
    expect(screen.getByText("Colombia")).toBeDefined();
    expect(screen.getByText("Diagonal de pantalla")).toBeDefined();
    expect(screen.getByText("6.8 in", { selector: "span" })).toBeDefined();
    expect(screen.getByText("Capacidad de batería")).toBeDefined();
    expect(screen.getByText("Comparable automáticamente")).toBeDefined();
    expect(screen.getByText("Geekbench 6")).toBeDefined();
    expect(screen.getByText("4200 puntos")).toBeDefined();
    expect(screen.getByText("Ficha oficial del fabricante")).toBeDefined();
    expect(
      screen.getAllByRole("link", { name: "Consultar fuente" }).some(
        (link) => link.getAttribute("href") === "https://example.com/ficha-v2",
      ),
    ).toBe(true);
  });
});
