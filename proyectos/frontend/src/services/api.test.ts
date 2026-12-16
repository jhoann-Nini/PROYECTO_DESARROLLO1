// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockGetSession = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getSession: (...args: unknown[]) => mockGetSession(...args),
    },
  }),
}));

describe("api.ts - Cliente API del frontend", () => {
  const DEFAULT_API_URL = "http://localhost:8080";
  let originalEnv: string | undefined;
  const fetchMock = vi.fn();

  beforeEach(() => {
    originalEnv = process.env.NEXT_PUBLIC_API_URL;
    fetchMock.mockReset();
    mockGetSession.mockReset();
    mockGetSession.mockResolvedValue({ data: { session: null }, error: null });
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    if (originalEnv !== undefined) {
      process.env.NEXT_PUBLIC_API_URL = originalEnv;
    } else {
      delete process.env.NEXT_PUBLIC_API_URL;
    }
    vi.restoreAllMocks();
  });

  describe("TEC-171: versionado de opciones rápidas", () => {
    it("edita una opción con JWT y conserva el payload de categoría, atributo y escala", async () => {
      const { actualizarEtiquetaExperiencia } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({ data: { session: { access_token: "token-admin" } }, error: null });
      const respuesta = {
        idEtiqueta: 22, idCategoria: 1, nombreCategoria: "Móviles", clave: "bateria-positiva-2",
        nombre: "Batería de larga duración", aspecto: "BATERIA", etiquetaAspecto: "Batería",
        polaridad: "POSITIVA", orden: 0, activa: true, creadaPor: "Admin",
        fechaCreacion: "2026-12-14T10:00:00", desactivadaPor: null, fechaDesactivacion: null,
      };
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(respuesta), { status: 200 }));

      await expect(actualizarEtiquetaExperiencia(3, {
        idCategoria: 1, aspecto: "BATERIA", polaridad: "POSITIVA", nombre: " Batería de larga duración ",
      })).resolves.toEqual(respuesta);

      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe("http://localhost:8080/api/admin/etiquetas-experiencia/3");
      expect(init.method).toBe("PUT");
      expect(new Headers(init.headers).get("Authorization")).toBe("Bearer token-admin");
      expect(JSON.parse(init.body as string)).toEqual({
        idCategoria: 1, aspecto: "BATERIA", polaridad: "POSITIVA", nombre: "Batería de larga duración",
      });
    });
  });

  async function loadApi(apiUrl?: string) {
    vi.resetModules();
    if (apiUrl !== undefined) {
      process.env.NEXT_PUBLIC_API_URL = apiUrl;
    } else {
      delete process.env.NEXT_PUBLIC_API_URL;
    }
    return await import("@/services/api");
  }

  describe("Lecturas públicas compartidas", () => {
    const responder = () => fetchMock.mockImplementation(async () => new Response("[]", { status: 200 }));

    it("no repite la misma consulta al cambiar de página", async () => {
      const { obtenerCategorias, obtenerMarcas } = await loadApi(DEFAULT_API_URL);
      responder();
      await Promise.all([obtenerCategorias(), obtenerCategorias()]);
      await obtenerCategorias();
      await obtenerMarcas();
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("vuelve a consultar al pasar un minuto", async () => {
      vi.useFakeTimers();
      try {
        const { obtenerCategorias } = await loadApi(DEFAULT_API_URL);
        responder();
        await obtenerCategorias();
        vi.advanceTimersByTime(60_001);
        await obtenerCategorias();
        expect(fetchMock).toHaveBeenCalledTimes(2);
      } finally {
        vi.useRealTimers();
      }
    });

    it("no guarda los errores ni conserva datos después de una escritura", async () => {
      const { obtenerCategorias, eliminarResena } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({ data: { session: { access_token: "t" } }, error: null });
      fetchMock.mockResolvedValueOnce(new Response("{}", { status: 500 }));
      await expect(obtenerCategorias()).rejects.toThrow();
      responder();
      await obtenerCategorias();
      await eliminarResena(1);
      await obtenerCategorias();
      expect(fetchMock).toHaveBeenCalledTimes(4);
    });
  });

  describe("Reemplazo de una opinión", () => {
    it("pide solo crear, salvo que la persona confirme el reemplazo", async () => {
      const { crearResena } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({ data: { session: { access_token: "t" } }, error: null });
      fetchMock.mockImplementation(async () => new Response("{}", { status: 201 }));
      const datos = { idProducto: 1, comentario: "Bien", puntuacion: 5 };
      await crearResena(datos);
      await crearResena({ ...datos, reemplazar: true });
      const cuerpos = fetchMock.mock.calls.map(([, init]) => JSON.parse((init as RequestInit).body as string));
      expect(cuerpos).toEqual([{ ...datos, soloCrear: true }, datos]);
    });
  });

  describe("Construcción de la URL de productos", () => {
    it("debe construir la URL correctamente sin barra final en NEXT_PUBLIC_API_URL", async () => {
      const { obtenerProductos } = await loadApi("http://localhost:8080");
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as unknown as Response);

      await obtenerProductos();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/productos");
    });

    it("debe remover la barra final de NEXT_PUBLIC_API_URL para evitar doble barra", async () => {
      const { obtenerProductos } = await loadApi("http://localhost:8080/");
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as unknown as Response);

      await obtenerProductos();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/productos");
    });
  });

  describe("TEC-148: ofertas reportables", () => {
    it("consulta las tiendas reales del producto con sus identificadores", async () => {
      const { obtenerTiendasProducto } = await loadApi(DEFAULT_API_URL);
      const tiendas = [
        { idEstablecimiento: 17, nombre: "Tienda Norte", direccion: null, telefono: null, correo: null, latitud: null, longitud: null, precio: 250000, disponibilidad: true },
      ];
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(tiendas), { status: 200 }));

      await expect(obtenerTiendasProducto(204)).resolves.toEqual(tiendas);
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/productos/204/establecimientos");
    });

    it("no acepta una lista de tiendas sin identificadores válidos", async () => {
      const { obtenerTiendasProducto, ApiError } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify([{ nombre: "Sin ID", precio: 20 }]), { status: 200 }));

      await expect(obtenerTiendasProducto(204)).rejects.toBeInstanceOf(ApiError);
    });

    it("envía la pareja exacta de IDs y el motivo con el JWT de Supabase", async () => {
      const { crearReporteOferta } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({ data: { session: { access_token: "token-persona" } }, error: null });
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({
        idReporte: 91, idProducto: 204, idEstablecimiento: 17,
        motivo: "precio_incorrecto", descripcion: "El precio cambió", estado: "PENDIENTE", fechaCreacion: "2026-11-20T12:00:00",
      }), { status: 201 }));

      await crearReporteOferta({ idProducto: 204, idEstablecimiento: 17, motivo: "precio_incorrecto", descripcion: "El precio cambió" });

      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe("http://localhost:8080/api/reportes/ofertas");
      expect(init.method).toBe("POST");
      expect(new Headers(init.headers).get("Authorization")).toBe("Bearer token-persona");
      expect(JSON.parse(init.body as string)).toEqual({
        idProducto: 204, idEstablecimiento: 17, motivo: "precio_incorrecto", descripcion: "El precio cambió",
      });
    });

    it("impide enviar sin sesión y no realiza la petición", async () => {
      const { crearReporteOferta, ApiError } = await loadApi(DEFAULT_API_URL);

      await expect(crearReporteOferta({
        idProducto: 204, idEstablecimiento: 17, motivo: "enlace_incorrecto",
      })).rejects.toMatchObject({ status: 401, name: ApiError.name });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("conserva el mensaje y estado 404 devueltos por el backend", async () => {
      const { crearReporteOferta } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({ data: { session: { access_token: "token-persona" } }, error: null });
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({
        message: "No existe una oferta para el producto y establecimiento indicados.",
      }), { status: 404 }));

      await expect(crearReporteOferta({
        idProducto: 204, idEstablecimiento: 17, motivo: "enlace_incorrecto",
      })).rejects.toMatchObject({
        status: 404, message: "No existe una oferta para el producto y establecimiento indicados.",
      });
    });
  });

  describe("Lecturas públicas de la comunidad con la sesión caducada", () => {
    it("si el token caducó (401), repite la lectura sin token y la muestra como sin sesión", async () => {
      const { obtenerPublicacionComunidad } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({ data: { session: { access_token: "token-caducado" } }, error: null });
      const detalle = { idPublicacion: 7, titulo: "Hilo" };
      fetchMock
        .mockResolvedValueOnce(new Response(JSON.stringify({ message: "Token inválido" }), { status: 401 }))
        .mockResolvedValueOnce(new Response(JSON.stringify(detalle), { status: 200 }));

      await expect(obtenerPublicacionComunidad(7)).resolves.toEqual(detalle);

      expect(fetchMock).toHaveBeenCalledTimes(2);
      const cabecerasReintento = new Headers((fetchMock.mock.calls[1][1] as RequestInit).headers);
      expect(cabecerasReintento.has("Authorization")).toBe(false);
    });

    it("sin token, un 401 no se reintenta", async () => {
      const { obtenerPublicacionesComunidad } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ message: "No" }), { status: 401 }));

      await expect(obtenerPublicacionesComunidad()).rejects.toMatchObject({ status: 401 });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });

  describe("Respuesta HTTP exitosa", () => {
    it("acepta respuestas 201 sin cuerpo", async () => {
      const { asignarRolUsuario } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce(new Response(null, { status: 201 }));

      await expect(asignarRolUsuario(12, 3)).resolves.toBeUndefined();
    });

    it("debe retornar la lista de productos cuando la respuesta HTTP es 200 y es un arreglo", async () => {
      const { obtenerProductos } = await loadApi(DEFAULT_API_URL);
      const listaEsperada = [
        { id: 1, nombre: "Laptop Pro", precio: 1500 },
        { id: 2, nombre: "Mouse Óptico", precio: 25 },
      ];

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => listaEsperada,
      } as unknown as Response);

      const productos = await obtenerProductos();

      expect(productos).toEqual(listaEsperada);
      expect(Array.isArray(productos)).toBe(true);
      expect(productos).toHaveLength(2);
    });

    it("debe retornar un arreglo vacío cuando el servidor responde HTTP 200 con una lista vacía", async () => {
      const { obtenerProductos } = await loadApi(DEFAULT_API_URL);

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as unknown as Response);

      const productos = await obtenerProductos();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/productos");
      expect(productos).toEqual([]);
      expect(Array.isArray(productos)).toBe(true);
      expect(productos).toHaveLength(0);
    });
  });

  describe("Respuesta HTTP con error del servidor (500)", () => {
    it("debe lanzar ApiError con el mensaje y status 500 correspondiente", async () => {
      const { obtenerProductos, ApiError } = await loadApi(DEFAULT_API_URL);

      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 500,
      } as unknown as Response);

      let errorCapturado: unknown;
      try {
        await obtenerProductos();
      } catch (err) {
        errorCapturado = err;
      }

      expect(errorCapturado).toBeInstanceOf(ApiError);
      expect(errorCapturado).toBeInstanceOf(Error);
      const apiError = errorCapturado as InstanceType<typeof ApiError>;
      expect(apiError.name).toBe("ApiError");
      expect(apiError.status).toBe(500);
      expect(apiError.message).toBe(
        "El servidor respondió con un error (500). Inténtalo de nuevo más tarde.",
      );
    });
  });

  describe("Error de conexión", () => {
    it("debe lanzar ApiError cuando fetch falla por error de red o backend inactivo", async () => {
      const { obtenerProductos, ApiError } = await loadApi(DEFAULT_API_URL);

      fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

      let errorCapturado: unknown;
      try {
        await obtenerProductos();
      } catch (err) {
        errorCapturado = err;
      }

      expect(errorCapturado).toBeInstanceOf(ApiError);
      const apiError = errorCapturado as InstanceType<typeof ApiError>;
      expect(apiError.name).toBe("ApiError");
      expect(apiError.status).toBeUndefined();
      expect(apiError.message).toBe(
        "No fue posible conectarse con el servidor. Verifica que el backend esté activo e inténtalo de nuevo.",
      );
    });
  });

  describe("Respuesta JSON con estructura inesperada", () => {
    it("debe lanzar ApiError si el servidor responde con un objeto en lugar de un arreglo", async () => {
      const { obtenerProductos, ApiError } = await loadApi(DEFAULT_API_URL);

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ total: 0, items: [] }),
      } as unknown as Response);

      let errorCapturado: unknown;
      try {
        await obtenerProductos();
      } catch (err) {
        errorCapturado = err;
      }

      expect(errorCapturado).toBeInstanceOf(ApiError);
      const apiError = errorCapturado as InstanceType<typeof ApiError>;
      expect(apiError.name).toBe("ApiError");
      expect(apiError.status).toBeUndefined();
      expect(apiError.message).toBe(
        "La respuesta del servidor no tiene el formato esperado (lista de productos).",
      );
    });
  });

  describe("Respuesta con JSON malformado", () => {
    it("debe lanzar ApiError cuando el cuerpo de la respuesta no es JSON válido", async () => {
      const { obtenerProductos, ApiError } = await loadApi(DEFAULT_API_URL);

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError("Unexpected token < in JSON at position 0");
        },
      } as unknown as Response);

      let errorCapturado: unknown;
      try {
        await obtenerProductos();
      } catch (err) {
        errorCapturado = err;
      }

      expect(errorCapturado).toBeInstanceOf(ApiError);
      const apiError = errorCapturado as InstanceType<typeof ApiError>;
      expect(apiError.name).toBe("ApiError");
      expect(apiError.status).toBeUndefined();
      expect(apiError.message).toBe(
        "El servidor respondió, pero los datos recibidos no son JSON válido.",
      );
    });
  });

  describe("Variable NEXT_PUBLIC_API_URL ausente", () => {
    it("debe lanzar ApiError sin llamar a fetch cuando NEXT_PUBLIC_API_URL no está configurada", async () => {
      const { obtenerProductos, ApiError } = await loadApi(undefined);

      let errorCapturado: unknown;
      try {
        await obtenerProductos();
      } catch (err) {
        errorCapturado = err;
      }

      expect(errorCapturado).toBeInstanceOf(ApiError);
      const apiError = errorCapturado as InstanceType<typeof ApiError>;
      expect(apiError.name).toBe("ApiError");
      expect(apiError.status).toBeUndefined();
      expect(apiError.message).toBe("No se ha configurado la URL de la API.");
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("Aprovisionamiento JIT de Usuario (obtenerMiPerfil)", () => {
    it("debe enviar el token explícito en la cabecera Authorization: Bearer", async () => {
      const { obtenerMiPerfil } = await loadApi(DEFAULT_API_URL);
      const perfilMock = {
        idUsuario: 10,
        nombre: "Usuario Test",
        correo: "test@tecreview.com",
        rol: "Usuario registrado",
        activo: true,
        fechaRegistro: "2026-10-14T22:00:00",
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => perfilMock,
      } as unknown as Response);

      const respuesta = await obtenerMiPerfil("mi-access-token-es256");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("http://localhost:8080/api/usuarios/me");
      const headers = new Headers(init.headers);
      expect(headers.get("Authorization")).toBe("Bearer mi-access-token-es256");
      expect(respuesta).toEqual(perfilMock);
    });

    it("debe resolver el token desde la sesión activa de Supabase cuando se llama sin argumentos", async () => {
      const { obtenerMiPerfil } = await loadApi(DEFAULT_API_URL);
      const perfilMock = {
        idUsuario: 12,
        nombre: "Usuario Sesion",
        correo: "sesion@tecreview.com",
        rol: "Usuario registrado",
        activo: true,
        fechaRegistro: "2026-10-14T22:00:00",
      };

      mockGetSession.mockResolvedValueOnce({
        data: {
          session: {
            access_token: "token-desde-supabase-session",
          },
        },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => perfilMock,
      } as unknown as Response);

      const respuesta = await obtenerMiPerfil();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("http://localhost:8080/api/usuarios/me");
      const headers = new Headers(init.headers);
      expect(headers.get("Authorization")).toBe("Bearer token-desde-supabase-session");
      expect(respuesta).toEqual(perfilMock);
    });

    it("debe lanzar ApiError con status 401 si se llama sin argumentos y no existe sesión activa", async () => {
      const { obtenerMiPerfil, ApiError } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValueOnce({
        data: { session: null },
        error: null,
      });

      let errorCapturado: unknown;
      try {
        await obtenerMiPerfil();
      } catch (err) {
        errorCapturado = err;
      }

      expect(errorCapturado).toBeInstanceOf(ApiError);
      const apiError = errorCapturado as InstanceType<typeof ApiError>;
      expect(apiError.status).toBe(401);
      expect(apiError.message).toContain("No se encontró una sesión de autenticación activa");
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("debe deduplicar peticiones concurrentes en vuelo para el mismo token realizando una sola llamada fetch", async () => {
      const { obtenerMiPerfil } = await loadApi(DEFAULT_API_URL);
      const perfilMock = {
        idUsuario: 10,
        nombre: "Usuario Test",
        correo: "test@tecreview.com",
        rol: "Usuario registrado",
        activo: true,
        fechaRegistro: "2026-10-14T22:00:00",
      };

      let resolverFetch!: (val: unknown) => void;
      const promesaFetch = new Promise((resolve) => {
        resolverFetch = resolve;
      });

      fetchMock.mockReturnValueOnce(promesaFetch);

      const p1 = obtenerMiPerfil("token-concurrente");
      const p2 = obtenerMiPerfil("token-concurrente");

      // Ambas peticiones concurrentes deben disparar un único fetch
      expect(fetchMock).toHaveBeenCalledTimes(1);

      resolverFetch({
        ok: true,
        status: 200,
        json: async () => perfilMock,
      });

      const [res1, res2] = await Promise.all([p1, p2]);
      expect(res1).toEqual(perfilMock);
      expect(res2).toEqual(perfilMock);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      // Una vez concluida la promesa, la clave en memoria se elimina y una petición posterior hace fetch de nuevo
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => perfilMock,
      } as unknown as Response);

      await obtenerMiPerfil("token-concurrente");
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("debe capturar el mensaje de error específico del backend cuando responde 409 Conflict", async () => {
      const { obtenerMiPerfil, ApiError } = await loadApi(DEFAULT_API_URL);

      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({
          timestamp: "2026-10-14T22:00:00",
          status: 409,
          error: "Conflict",
          message: "Existe una cuenta previa registrada con el correo test@tecreview.com sin vinculación segura.",
        }),
      } as unknown as Response);

      let errorCapturado: unknown;
      try {
        await obtenerMiPerfil("token-conflicto");
      } catch (err) {
        errorCapturado = err;
      }

      expect(errorCapturado).toBeInstanceOf(ApiError);
      const apiError = errorCapturado as InstanceType<typeof ApiError>;
      expect(apiError.status).toBe(409);
      expect(apiError.message).toContain("Existe una cuenta previa registrada");
    });
  });

  describe("mapearPerfilABusinessSession", () => {
    it("debe construir UsuarioSesion priorizando los datos del backend sobre metadatos del cliente", async () => {
      const { mapearPerfilABusinessSession } = await loadApi(DEFAULT_API_URL);

      const perfilBackend = {
        idUsuario: 42,
        nombre: "Nombre Oficial Backend",
        correo: "oficial@tecreview.com",
        rol: "Usuario registrado",
        activo: true,
        fechaRegistro: "2026-10-14T20:00:00",
        roles: ["Usuario registrado", "Moderador"],
      };

      const userSupabase = {
        id: "uuid-supabase-1234",
        user_metadata: {
          role: "admin", // intento de elevación en metadatos cliente
          nombre: "Nombre Falso Cliente",
          user_name: "oficial_user",
        },
      };

      const sesion = mapearPerfilABusinessSession(perfilBackend, userSupabase);

      expect(sesion.id).toBe("uuid-supabase-1234");
      expect(sesion.nombre).toBe("Nombre Oficial Backend");
      expect(sesion.email).toBe("oficial@tecreview.com");
      expect(sesion.rol).toBe("Usuario registrado"); // Rol inmutable del backend
      expect(sesion.roles).toEqual(["Usuario registrado", "Moderador"]);
      expect(sesion.idUsuario).toBe(42);
      expect(sesion.activo).toBe(true);
      expect(sesion.usuario).toBe("oficial_user");
      expect(sesion.avatar).toBeUndefined();
    });

    it("conserva la foto de perfil cuando Supabase tiene avatar_url", async () => {
      const { mapearPerfilABusinessSession } = await loadApi(DEFAULT_API_URL);

      const perfilBackend = {
        idUsuario: 42,
        nombre: "Nombre Oficial Backend",
        correo: "oficial@tecreview.com",
        rol: "Usuario registrado",
        activo: true,
        fechaRegistro: "2026-10-14T20:00:00",
      };

      const sesion = mapearPerfilABusinessSession(perfilBackend, {
        id: "uuid-supabase-1234",
        user_metadata: {
          avatar_url: "https://example.com/avatar.png",
        },
      });

      expect(sesion.avatar).toBe("https://example.com/avatar.png");
    });
  });

  describe("obtenerResenas", () => {
    it("debe consultar /api/resenas sin parámetros cuando no se pasa idProducto", async () => {
      const { obtenerResenas } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [
          {
            idResena: 1,
            idProducto: 10,
            nombreProducto: "Galaxy S25",
            idUsuario: 2,
            nombreUsuario: "Juan",
            comentario: "Excelente producto",
            fechaCreacion: "2026-10-15T10:00:00",
            estado: true,
          },
        ],
      } as unknown as Response);

      const resenas = await obtenerResenas();

      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/resenas");
      expect(resenas).toHaveLength(1);
      expect(resenas[0].nombreProducto).toBe("Galaxy S25");
    });

    it("debe agregar query param ?idProducto=X cuando se proporciona idProducto", async () => {
      const { obtenerResenas } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as unknown as Response);

      await obtenerResenas(15);

      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/resenas?idProducto=15");
    });
  });

  describe("crearResena", () => {
    it("debe enviar POST /api/resenas con encabezado Authorization Bearer", async () => {
      const { crearResena } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-usuario-valido" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          idResena: 5,
          idProducto: 12,
          nombreProducto: "Nothing Phone (2a)",
          idUsuario: 3,
          nombreUsuario: "TechFan",
          comentario: "Gran diseño transparente",
          fechaCreacion: "2026-10-16T12:00:00",
          estado: true,
        }),
      } as unknown as Response);

      const resena = await crearResena({
        idProducto: 12,
        comentario: "Gran diseño transparente",
        puntuacion: 4,
      });

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/resenas",
        expect.objectContaining({
          method: "POST",
          headers: expect.any(Headers),
          body: JSON.stringify({ idProducto: 12, comentario: "Gran diseño transparente", puntuacion: 4, soloCrear: true }),
        }),
      );

      const headersEnviados = fetchMock.mock.calls[0][1]?.headers as Headers;
      expect(headersEnviados.get("Authorization")).toBe("Bearer token-usuario-valido");
      expect(headersEnviados.get("Content-Type")).toBe("application/json");
      expect(resena.idResena).toBe(5);
    });

    it("debe rechazar la llamada si no hay sesión activa", async () => {
      const { crearResena, ApiError } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      await expect(
        crearResena({ idProducto: 10, comentario: "Intento anónimo", puntuacion: 3 }),
      ).rejects.toThrow(ApiError);
    });

    it("debe enviar puntuacion y comentario en el payload JSON a POST /api/resenas", async () => {
      const { crearResena } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-usuario-valido" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          idResena: 6,
          idProducto: 12,
          nombreProducto: "Nothing Phone (2a)",
          idUsuario: 3,
          nombreUsuario: "TechFan",
          comentario: "Excelente producto",
          puntuacion: 5,
          fechaCreacion: "2026-10-16T12:00:00",
          estado: true,
        }),
      } as unknown as Response);

      const resena = await crearResena({
        idProducto: 12,
        comentario: "Excelente producto",
        puntuacion: 5,
      });

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/resenas",
        expect.objectContaining({
          method: "POST",
          headers: expect.any(Headers),
          body: JSON.stringify({
            idProducto: 12,
            comentario: "Excelente producto",
            puntuacion: 5,
            soloCrear: true,
          }),
        }),
      );
      expect(resena.puntuacion).toBe(5);
    });
  });

  describe("editarResena con etiquetas (fase 3)", () => {
    async function preparar() {
      const api = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-usuario-valido" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ idResena: 9, etiquetas: [] }),
      } as unknown as Response);
      return api;
    }

    it("sin el argumento de etiquetas no envía el campo (no cambian)", async () => {
      const { editarResena } = await preparar();
      await editarResena(9, " Texto ", 4);
      expect(JSON.parse(fetchMock.mock.calls[0][1]?.body as string)).toEqual({
        comentario: "Texto",
        puntuacion: 4,
      });
    });

    it("con una lista, incluso vacía, la envía para reemplazar el conjunto", async () => {
      const { editarResena } = await preparar();
      await editarResena(9, "Texto", 4, []);
      expect(JSON.parse(fetchMock.mock.calls[0][1]?.body as string)).toEqual({
        comentario: "Texto",
        puntuacion: 4,
        etiquetas: [],
      });
    });
  });

  describe("Servicios CRUD de Productos (Fase 3.1)", () => {
    it("obtenerProductoPorId debe consultar GET /api/productos/{id}", async () => {
      const { obtenerProductoPorId } = await loadApi(DEFAULT_API_URL);
      const mockProducto = {
        idProducto: 15,
        nombre: "Phone Pro",
        descripcion: "Flagship",
        idCategoria: 1,
        idMarca: 2,
        imagen: "https://example.com/phone.png",
        precioReferencia: 899,
        estado: true,
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockProducto,
      } as unknown as Response);

      const res = await obtenerProductoPorId(15);
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/productos/15");
      expect(res.idProducto).toBe(15);
      expect(res.nombre).toBe("Phone Pro");
    });

    it("crearProducto debe enviar POST /api/productos con token Bearer", async () => {
      const { crearProducto } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin-valido" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ idProducto: 20, nombre: "Nuevo Phone", estado: true }),
      } as unknown as Response);

      const requestData = {
        nombre: "Nuevo Phone",
        descripcion: "Gama alta",
        idCategoria: 1,
        idMarca: 2,
        imagen: null,
        precioReferencia: 999,
      };

      const res = await crearProducto(requestData);

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/productos",
        expect.objectContaining({
          method: "POST",
          headers: expect.any(Headers),
          body: JSON.stringify(requestData),
        }),
      );

      const headers = fetchMock.mock.calls[0][1]?.headers as Headers;
      expect(headers.get("Authorization")).toBe("Bearer token-admin-valido");
      expect(res.idProducto).toBe(20);
    });

    it("actualizarProducto debe enviar PUT /api/productos/{id} con token Bearer", async () => {
      const { actualizarProducto } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin-valido" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ idProducto: 20, nombre: "Phone Editado", estado: true }),
      } as unknown as Response);

      const requestData = {
        nombre: "Phone Editado",
        descripcion: "Gama alta v2",
        idCategoria: 1,
        idMarca: 2,
        imagen: null,
        precioReferencia: 1099,
      };

      const res = await actualizarProducto(20, requestData);

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/productos/20",
        expect.objectContaining({
          method: "PUT",
          headers: expect.any(Headers),
          body: JSON.stringify(requestData),
        }),
      );
      expect(res.nombre).toBe("Phone Editado");
    });

    it("crearProducto y actualizarProducto deben serializar el campo caracteristicas cuando se proporciona (Fase 4.3)", async () => {
      const { crearProducto, actualizarProducto } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin-valido" } },
        error: null,
      });

      const specsMock = {
        pantalla: "6.7'' LTPO OLED 120Hz",
        procesador: "Snapdragon 8 Gen 3",
        bateria: "5000 mAh · Carga 45W",
      };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ idProducto: 25, nombre: "Pro Phone", caracteristicas: specsMock }),
      } as unknown as Response);

      const reqCrear = {
        nombre: "Pro Phone",
        idCategoria: 1,
        idMarca: 2,
        caracteristicas: specsMock,
      };

      const resCrear = await crearProducto(reqCrear);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/productos",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify(reqCrear),
        }),
      );
      expect(resCrear.caracteristicas).toEqual(specsMock);

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ idProducto: 25, nombre: "Pro Phone v2", caracteristicas: specsMock }),
      } as unknown as Response);

      const reqActualizar = {
        nombre: "Pro Phone v2",
        idCategoria: 1,
        idMarca: 2,
        caracteristicas: specsMock,
      };

      const resActualizar = await actualizarProducto(25, reqActualizar);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/productos/25",
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify(reqActualizar),
        }),
      );
      expect(resActualizar.caracteristicas).toEqual(specsMock);
    });

    it("eliminarProducto debe enviar DELETE /api/productos/{id} y manejar HTTP 204 No Content", async () => {
      const { eliminarProducto } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin-valido" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 204,
      } as unknown as Response);

      await expect(eliminarProducto(20)).resolves.toBeUndefined();

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/productos/20",
        expect.objectContaining({
          method: "DELETE",
          headers: expect.any(Headers),
        }),
      );
    });

    it("obtenerFichaTecnicaProducto debe consultar GET /api/productos/{id}/ficha-tecnica", async () => {
      const { obtenerFichaTecnicaProducto } = await loadApi(DEFAULT_API_URL);
      const fichaV3Mock = { version_esquema: 3, categoria: "celulares", especificaciones: [] };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => fichaV3Mock,
      } as unknown as Response);

      const res = await obtenerFichaTecnicaProducto(42);

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/productos/42/ficha-tecnica",
      );
      expect(res).toEqual(fichaV3Mock);
    });

    it("actualizarFichaTecnicaProducto debe enviar PUT /api/productos/{id}/ficha-tecnica con autenticación", async () => {
      const { actualizarFichaTecnicaProducto } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin-valido" } },
        error: null,
      });

      const fichaActualizada = { version_esquema: 3, categoria: "celulares", especificaciones: [] };
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ idProducto: 42, nombre: "Móvil V3", caracteristicas: fichaActualizada }),
      } as unknown as Response);

      const res = await actualizarFichaTecnicaProducto(42, fichaActualizada);

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/productos/42/ficha-tecnica",
        expect.objectContaining({
          method: "PUT",
          headers: expect.any(Headers),
          body: JSON.stringify(fichaActualizada),
        }),
      );
      expect(res.caracteristicas).toEqual(fichaActualizada);
    });

    it("maneja error 403 Forbidden cuando el backend rechaza la operación administrativa", async () => {
      const { crearProducto } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-usuario-no-admin" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({ message: "Acceso denegado: se requiere rol Administrador." }),
      } as unknown as Response);

      await expect(
        crearProducto({ nombre: "Intento no autorizado", idCategoria: 1, idMarca: 1 }),
      ).rejects.toMatchObject({
        name: "ApiError",
        status: 403,
        message: "Acceso denegado: se requiere rol Administrador.",
      });
    });
  });

  describe("Servicios CRUD de Categorías y Marcas (Fase 3.1)", () => {
    it("obtenerCategorias debe consultar GET /api/categorias y validar formato de arreglo", async () => {
      const { obtenerCategorias } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [
          { idCategoria: 1, nombre: "Móviles", descripcion: "Teléfonos", estado: true },
        ],
      } as unknown as Response);

      const cats = await obtenerCategorias();
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/categorias");
      expect(cats).toHaveLength(1);
      expect(cats[0].nombre).toBe("Móviles");
    });

    it("crearCategoria debe enviar POST /api/categorias con token", async () => {
      const { crearCategoria } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ idCategoria: 5, nombre: "Smartwatches", estado: true }),
      } as unknown as Response);

      const cat = await crearCategoria({ nombre: "Smartwatches", descripcion: "Relojes inteligentes" });
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/categorias",
        expect.objectContaining({ method: "POST" }),
      );
      expect(cat.idCategoria).toBe(5);
    });

    it("eliminarCategoria debe enviar DELETE /api/categorias/{id}", async () => {
      const { eliminarCategoria } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 204,
      } as unknown as Response);

      await expect(eliminarCategoria(5)).resolves.toBeUndefined();
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/categorias/5",
        expect.objectContaining({ method: "DELETE" }),
      );
    });

    it("obtenerMarcas debe consultar GET /api/marcas", async () => {
      const { obtenerMarcas } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [
          { idMarca: 1, nombre: "Nothing", descripcion: "Industrial", estado: true },
        ],
      } as unknown as Response);

      const marcas = await obtenerMarcas();
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/marcas");
      expect(marcas).toHaveLength(1);
      expect(marcas[0].nombre).toBe("Nothing");
    });

    it("crearMarca debe enviar POST /api/marcas con token", async () => {
      const { crearMarca } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ idMarca: 8, nombre: "Google", estado: true }),
      } as unknown as Response);

      const marca = await crearMarca({ nombre: "Google", descripcion: "Pixel" });
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/marcas",
        expect.objectContaining({ method: "POST" }),
      );
      expect(marca.idMarca).toBe(8);
    });

    it("eliminarMarca debe enviar DELETE /api/marcas/{id}", async () => {
      const { eliminarMarca } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 204,
      } as unknown as Response);

      await expect(eliminarMarca(8)).resolves.toBeUndefined();
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/marcas/8",
        expect.objectContaining({ method: "DELETE" }),
      );
    });
  });

  describe("Servicios de Rankings (Fase 4.4 / 4.5)", () => {
    it("obtenerMejorValorados debe invocar GET /api/rankings/mejor-valorados sin parámetros por defecto", async () => {
      const { obtenerMejorValorados } = await loadApi(DEFAULT_API_URL);
      const rankingEsperado = [
        {
          idProducto: 1,
          nombre: "Sony WH-1000XM5",
          promedioPuntuacion: 4.85,
          cantidadValoraciones: 12,
          posicionRanking: 1,
        },
      ];

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => rankingEsperado,
      } as unknown as Response);

      const resultado = await obtenerMejorValorados();
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/rankings/mejor-valorados");
      expect(resultado).toEqual(rankingEsperado);
    });

    it("obtenerMejorValorados debe concatenar ?limit=5 cuando se especifica un límite válido", async () => {
      const { obtenerMejorValorados } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as unknown as Response);

      await obtenerMejorValorados(5);
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/rankings/mejor-valorados?limit=5");
    });

    it("debe rechazar límites menores a 1, mayores a 100 o decimales con ApiError", async () => {
      const { obtenerMejorValorados, ApiError } = await loadApi(DEFAULT_API_URL);

      await expect(obtenerMejorValorados(0)).rejects.toThrow(ApiError);
      await expect(obtenerMejorValorados(-5)).rejects.toThrow(ApiError);
      await expect(obtenerMejorValorados(101)).rejects.toThrow(ApiError);
      await expect(obtenerMejorValorados(3.5)).rejects.toThrow(ApiError);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("obtenerMasDeseados debe invocar GET /api/rankings/mas-deseados y retornar lista vacía", async () => {
      const { obtenerMasDeseados } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as unknown as Response);

      const resultado = await obtenerMasDeseados();
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/rankings/mas-deseados");
      expect(resultado).toEqual([]);
    });

    it("obtenerResumenExperiencia invoca GET /api/productos/resumen-experiencia", async () => {
      const { obtenerResumenExperiencia } = await loadApi(DEFAULT_API_URL);
      const resumen = [{
        idProducto: 3, cantidadResenas: 3, promedio: 4.67, puntuacionAjustada: 3.625, limiteInferior: 3.0232,
        distribucion: [0, 0, 0, 1, 2], fechaUltimaResena: "2026-11-05T10:00:00", versionFormula: "dirichlet-v1",
      }];
      fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => resumen } as unknown as Response);

      await expect(obtenerResumenExperiencia()).resolves.toEqual(resumen);
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/productos/resumen-experiencia");
    });

    it("obtenerResumenExperiencia rechaza una respuesta que no es una lista", async () => {
      const { obtenerResumenExperiencia } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({}) } as unknown as Response);

      await expect(obtenerResumenExperiencia()).rejects.toThrow(/formato esperado/);
    });

    it("obtenerOfertas debe invocar GET /api/rankings/ofertas y retornar ofertas con descuentos calculados", async () => {
      const { obtenerOfertas } = await loadApi(DEFAULT_API_URL);
      const ofertasEsperadas = [
        {
          idProducto: 10,
          nombre: "Laptop Gaming 144Hz",
          precioReferencia: 400,
          precioActual: 300,
          ahorroMonetario: 100,
          porcentajeDescuento: 25,
          idEstablecimiento: 2,
          nombreEstablecimiento: "Amazon",
          posicionRanking: 1,
        },
      ];

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ofertasEsperadas,
      } as unknown as Response);

      const resultado = await obtenerOfertas();
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/rankings/ofertas");
      expect(resultado).toEqual(ofertasEsperadas);
    });

    it("obtenerMasComentados debe invocar GET /api/rankings/mas-comentados y retornar la interacción real", async () => {
      const { obtenerMasComentados } = await loadApi(DEFAULT_API_URL);
      const comentadosEsperados = [
        {
          idProducto: 4,
          nombre: "MacBook Pro M3",
          cantidadResenas: 18,
          posicionRanking: 1,
        },
      ];

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => comentadosEsperados,
      } as unknown as Response);

      const resultado = await obtenerMasComentados(10);
      expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/rankings/mas-comentados?limit=10");
      expect(resultado).toEqual(comentadosEsperados);
    });
  });

  describe("Servicios de Valoraciones (Fase 4.6)", () => {
    it("obtenerMiValoracion debe consultar GET /api/valoraciones/mi-valoracion y retornar la valoración", async () => {
      const { obtenerMiValoracion } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-activo" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          idValoracion: 12,
          idProducto: 5,
          nombreProducto: "Apple iPad Pro",
          idUsuario: 3,
          nombreUsuario: "Tester",
          puntuacion: 4,
          fechaCreacion: "2026-10-20T11:00:00",
          estado: true,
        }),
      } as unknown as Response);

      const res = await obtenerMiValoracion(5);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/valoraciones/mi-valoracion?idProducto=5",
        expect.objectContaining({ method: "GET" }),
      );
      expect(res?.puntuacion).toBe(4);
    });

    it("obtenerMiValoracion debe retornar null si no hay sesión o si responde 204 No Content", async () => {
      const { obtenerMiValoracion } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      const resSinSesion = await obtenerMiValoracion(5);
      expect(resSinSesion).toBeNull();

      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-activo" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 204,
      } as unknown as Response);

      const resNoContent = await obtenerMiValoracion(5);
      expect(resNoContent).toBeNull();
    });
  });

  describe("descargarCatalogoCsv - Exportación CSV", () => {
    it("debe fallar si no hay sesión activa de Supabase", async () => {
      const { descargarCatalogoCsv, ApiError } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValueOnce({
        data: { session: null },
        error: null,
      });

      await expect(descargarCatalogoCsv()).rejects.toThrow(ApiError);
      await expect(descargarCatalogoCsv()).rejects.toThrow(
        "No se encontró una sesión de autenticación activa",
      );
    });

    it("debe enviar Authorization Bearer y descargar el Blob con nombre de Content-Disposition", async () => {
      const { descargarCatalogoCsv } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValueOnce({
        data: { session: { access_token: "token-admin-123" } },
        error: null,
      });

      const fakeBlob = new Blob(["id_producto,nombre\n1,Samsung"], { type: "text/csv" });
      const headers = new Headers();
      headers.set("Content-Disposition", 'attachment; filename="catalogo_productos_20261021.csv"');
      headers.set("Content-Type", "text/csv; charset=UTF-8");

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers,
        blob: async () => fakeBlob,
      } as unknown as Response);

      const resultado = await descargarCatalogoCsv();

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/productos/exportar-csv",
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({
            Authorization: "Bearer token-admin-123",
          }),
        }),
      );

      expect(resultado.nombreArchivo).toBe("catalogo_productos_20261021.csv");
      expect(resultado.blob).toBe(fakeBlob);
    });

    it("debe usar nombre por defecto si no hay cabecera Content-Disposition", async () => {
      const { descargarCatalogoCsv } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValueOnce({
        data: { session: { access_token: "token-admin-123" } },
        error: null,
      });

      const fakeBlob = new Blob(["id_producto,nombre\n1,Samsung"], { type: "text/csv" });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        blob: async () => fakeBlob,
      } as unknown as Response);

      const resultado = await descargarCatalogoCsv();
      expect(resultado.nombreArchivo).toBe("catalogo_productos.csv");
    });

    it("debe rechazar con mensaje adecuado si el servidor responde 403 Forbidden", async () => {
      const { descargarCatalogoCsv } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValueOnce({
        data: { session: { access_token: "token-no-admin" } },
        error: null,
      });

      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({ message: "Acceso denegado" }),
      } as unknown as Response);

      await expect(descargarCatalogoCsv()).rejects.toThrow(
        "No tienes permisos de administrador para exportar el catálogo",
      );
    });

    it("debe rechazar con mensaje adecuado si falla la red", async () => {
      const { descargarCatalogoCsv } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValueOnce({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });

      fetchMock.mockRejectedValueOnce(new Error("Network connection error"));

      await expect(descargarCatalogoCsv()).rejects.toThrow(
        "No fue posible conectarse con el servidor para exportar el catálogo",
      );
    });
  });

  describe("dispararDescargaArchivo", () => {
    it("crea un enlace temporal y simula el click para descargar el archivo", async () => {
      const { dispararDescargaArchivo } = await loadApi(DEFAULT_API_URL);
      const fakeBlob = new Blob(["test"], { type: "text/csv" });

      const createObjectURLMock = vi.fn().mockReturnValue("blob:http://localhost/test-uuid");
      const revokeObjectURLMock = vi.fn();
      vi.stubGlobal("URL", {
        createObjectURL: createObjectURLMock,
        revokeObjectURL: revokeObjectURLMock,
      });

      const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
      const appendChildSpy = vi.spyOn(document.body, "appendChild");
      const removeChildSpy = vi.spyOn(document.body, "removeChild");

      dispararDescargaArchivo(fakeBlob, "test.csv");

      expect(createObjectURLMock).toHaveBeenCalledWith(fakeBlob);
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
      expect(revokeObjectURLMock).toHaveBeenCalledWith("blob:http://localhost/test-uuid");
    });
  });

  describe("obtenerProductosPorCategoria", () => {
    it("debe consultar /api/productos?idCategoria=<id> con el identificador real", async () => {
      const { obtenerProductosPorCategoria } = await loadApi(DEFAULT_API_URL);
      const productos = [{ idProducto: 1, nombre: "Equipo" }];

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => productos,
      } as unknown as Response);

      const resultado = await obtenerProductosPorCategoria(17);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/productos?idCategoria=17",
      );
      expect(resultado).toEqual(productos);
    });

    it("debe rechazar identificadores inválidos sin llamar a la API", async () => {
      const { obtenerProductosPorCategoria, ApiError } = await loadApi(DEFAULT_API_URL);

      await expect(obtenerProductosPorCategoria(0)).rejects.toBeInstanceOf(ApiError);
      await expect(obtenerProductosPorCategoria(-4)).rejects.toBeInstanceOf(ApiError);
      await expect(obtenerProductosPorCategoria(1.5)).rejects.toBeInstanceOf(ApiError);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("debe lanzar ApiError cuando la respuesta no es una lista", async () => {
      const { obtenerProductosPorCategoria, ApiError } = await loadApi(DEFAULT_API_URL);

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ productos: [] }),
      } as unknown as Response);

      await expect(obtenerProductosPorCategoria(3)).rejects.toBeInstanceOf(ApiError);
    });
  });

  describe("Moderación de reseñas reportadas (TEC-108)", () => {
    // Contrato real de `ModeracionResenasController`: requiere rol Moderador o
    // Administrador activo y valida el JWT en el backend.
    const resenaReportada = {
      idResena: 15,
      idProducto: 10,
      nombreProducto: "Smartphone Pro",
      idAutor: 5,
      nombreAutor: "Usuario Autor",
      comentario: "Texto de la reseña reportada...",
      puntuacion: 1,
      fechaCreacion: "2026-11-10T20:00:00",
      estado: true,
      ocultaPorReportes: false,
      ocultaPorModeracion: false,
      totalReportes: 2,
      reportesPendientes: 2,
      reportes: [],
    };

    it("consulta la cola con filtros y token Bearer", async () => {
      const { obtenerResenasReportadas } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-moderador" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [resenaReportada],
      } as unknown as Response);

      const resultado = await obtenerResenasReportadas({
        estado: "PENDIENTE",
        oculta: false,
        idProducto: 10,
      });

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/moderacion/resenas/reportadas?estado=PENDIENTE&oculta=false&idProducto=10",
        expect.any(Object),
      );
      const headers = fetchMock.mock.calls[0][1]?.headers as Headers;
      expect(headers.get("Authorization")).toBe("Bearer token-moderador");
      expect(resultado).toEqual([resenaReportada]);
    });

    it("consulta la cola sin query cuando no hay filtros", async () => {
      const { obtenerResenasReportadas } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-moderador" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as unknown as Response);

      await obtenerResenasReportadas();

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/moderacion/resenas/reportadas",
        expect.any(Object),
      );
    });

    it("rechaza respuestas que no son una lista", async () => {
      const { obtenerResenasReportadas, ApiError } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-moderador" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ contenido: [] }),
      } as unknown as Response);

      await expect(obtenerResenasReportadas()).rejects.toBeInstanceOf(ApiError);
    });

    it("oculta una reseña con justificación", async () => {
      const { ocultarResenaReportada } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ ...resenaReportada, ocultaPorModeracion: true }),
      } as unknown as Response);

      const resultado = await ocultarResenaReportada(
        15,
        "Contenido ofensivo verificado",
      );

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/moderacion/resenas/15/ocultar",
        expect.objectContaining({
          method: "PUT",
          headers: expect.any(Headers),
          body: JSON.stringify({ motivo: "Contenido ofensivo verificado" }),
        }),
      );
      expect(resultado.ocultaPorModeracion).toBe(true);
    });

    it("publica una reseña sin enviar cuerpo si no hay motivo", async () => {
      const { publicarResenaReportada } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => resenaReportada,
      } as unknown as Response);

      await publicarResenaReportada(15);

      const init = fetchMock.mock.calls[0][1] as RequestInit;
      expect(init.method).toBe("PUT");
      expect(init.body).toBeUndefined();
    });

    it("rechaza los reportes en lote usando la ruta real de moderación", async () => {
      const { rechazarReportesResenaReportada } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          ...resenaReportada,
          reportesPendientes: 0,
        }),
      } as unknown as Response);

      await rechazarReportesResenaReportada(15);

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/moderacion/resenas/15/rechazar-reportes",
        expect.objectContaining({ method: "PUT" }),
      );
    });
  });

  describe("Establecimientos públicos y administrativos", () => {
    const establecimiento = {
      idEstablecimiento: 7,
      nombre: "Tienda Tecnológica",
      direccion: "Carrera 10 # 20-30",
      telefono: "3001234567",
      correo: "tienda@ejemplo.com",
      descripcion: "Tienda de tecnología",
      latitud: 4.08,
      longitud: -76.19,
      estado: true,
    };

    const request = {
      nombre: "Tienda Tecnológica",
      direccion: "Carrera 10 # 20-30",
      telefono: "3001234567",
      correo: "tienda@ejemplo.com",
      descripcion: "Tienda de tecnología",
      latitud: 4.08,
      longitud: -76.19,
    };

    it("lista los establecimientos activos sin autenticación", async () => {
      const { obtenerEstablecimientos } = await loadApi(DEFAULT_API_URL);
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [establecimiento],
      } as unknown as Response);

      const resultado = await obtenerEstablecimientos();

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/establecimientos",
      );
      expect(resultado).toEqual([establecimiento]);
    });

    it("consulta un establecimiento por id y valida la lista", async () => {
      const { obtenerEstablecimientoPorId, obtenerEstablecimientos, ApiError } =
        await loadApi(DEFAULT_API_URL);

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => establecimiento,
      } as unknown as Response);
      await expect(obtenerEstablecimientoPorId(7)).resolves.toEqual(
        establecimiento,
      );
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/establecimientos/7",
      );

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ contenido: [] }),
      } as unknown as Response);
      await expect(obtenerEstablecimientos()).rejects.toBeInstanceOf(ApiError);
    });

    it("crea un establecimiento con token Bearer y cuerpo JSON", async () => {
      const { crearEstablecimiento } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => establecimiento,
      } as unknown as Response);

      const resultado = await crearEstablecimiento(request);

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/establecimientos",
        expect.objectContaining({
          method: "POST",
          headers: expect.any(Headers),
          body: JSON.stringify(request),
        }),
      );
      expect(resultado.idEstablecimiento).toBe(7);
    });

    it("actualiza y desactiva un establecimiento con token Bearer", async () => {
      const { actualizarEstablecimiento, eliminarEstablecimiento } =
        await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ ...establecimiento, nombre: "Nuevo nombre" }),
      } as unknown as Response);

      await actualizarEstablecimiento(7, { ...request, nombre: "Nuevo nombre" });
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/establecimientos/7",
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({ ...request, nombre: "Nuevo nombre" }),
        }),
      );

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 204,
        json: async () => undefined,
      } as unknown as Response);
      await expect(eliminarEstablecimiento(7)).resolves.toBeUndefined();
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/establecimientos/7",
        expect.objectContaining({ method: "DELETE" }),
      );
    });

    it("lista y actualiza los establecimientos asignados al representante", async () => {
      const { obtenerMisEstablecimientos, actualizarMiEstablecimiento } =
        await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-representante" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [establecimiento],
      } as unknown as Response);

      await expect(obtenerMisEstablecimientos()).resolves.toEqual([
        establecimiento,
      ]);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/representante/establecimientos",
        expect.objectContaining({ method: "GET" }),
      );

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => establecimiento,
      } as unknown as Response);
      await actualizarMiEstablecimiento(7, request);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/representante/establecimientos/7",
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify(request),
        }),
      );
    });
  });

  describe("Consultas y asignaciones administrativas", () => {
    const usuario = {
      idUsuario: 12,
      nombre: "María López",
      correo: "maria@ejemplo.com",
      rol: "Usuario registrado",
      activo: true,
      fechaRegistro: "2026-11-13T10:15:00",
      roles: ["Usuario registrado"],
    };

    it("lista usuarios sin filtro y con correo codificado", async () => {
      const { obtenerUsuariosAdmin } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [usuario],
      } as unknown as Response);

      await obtenerUsuariosAdmin();
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/admin/usuarios",
        expect.objectContaining({ method: "GET" }),
      );

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [usuario],
      } as unknown as Response);
      await obtenerUsuariosAdmin("maria+lopez@ejemplo.com");
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/admin/usuarios?correo=maria%2Blopez%40ejemplo.com",
        expect.objectContaining({ method: "GET" }),
      );
    });

    it("lista el catálogo de roles", async () => {
      const { obtenerRolesAdmin } = await loadApi(DEFAULT_API_URL);
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [
          { idRol: 1, nombre: "Administrador", descripcion: "Global" },
        ],
      } as unknown as Response);

      await expect(obtenerRolesAdmin()).resolves.toEqual([
        { idRol: 1, nombre: "Administrador", descripcion: "Global" },
      ]);
    });

    it("asigna y revoca roles con motivo opcional", async () => {
      const { asignarRolUsuario, revocarRolUsuario } = await loadApi(
        DEFAULT_API_URL,
      );
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => undefined,
      } as unknown as Response);

      await asignarRolUsuario(12, 3, "Asignación autorizada");
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/admin/usuarios/12/roles/3",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ motivo: "Asignación autorizada" }),
        }),
      );

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 204,
        json: async () => undefined,
      } as unknown as Response);
      await revocarRolUsuario(12, 3, "Cambio de responsabilidades");
      const init = fetchMock.mock.calls[1][1] as RequestInit;
      expect(init.method).toBe("DELETE");
      expect(init.body).toBe(
        JSON.stringify({ motivo: "Cambio de responsabilidades" }),
      );
    });

    it("asigna y revoca representaciones con motivo opcional", async () => {
      const { asignarRepresentante, revocarRepresentante } = await loadApi(
        DEFAULT_API_URL,
      );
      mockGetSession.mockResolvedValue({
        data: { session: { access_token: "token-admin" } },
        error: null,
      });
      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => undefined,
      } as unknown as Response);

      await asignarRepresentante(12, 7, "Representante autorizado");
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/admin/usuarios/12/establecimientos/7/representacion",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ motivo: "Representante autorizado" }),
        }),
      );

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 204,
        json: async () => undefined,
      } as unknown as Response);
      await revocarRepresentante(12, 7, "Fin de la asignación");
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8080/api/admin/usuarios/12/establecimientos/7/representacion",
        expect.objectContaining({
          method: "DELETE",
          body: JSON.stringify({ motivo: "Fin de la asignación" }),
        }),
      );
    });
  });
});


