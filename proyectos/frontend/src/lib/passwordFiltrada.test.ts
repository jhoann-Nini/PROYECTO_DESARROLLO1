// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { comprobarPasswordFiltrada } from "./passwordFiltrada";

describe("comprobarPasswordFiltrada", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("envía solo el prefijo SHA-1 y detecta una contraseña comprometida", async () => {
    const digest = new Uint8Array([
      0x5b, 0xaa, 0x61, 0xe4, 0xc9, 0xb9, 0x3f, 0x3f, 0x06, 0x82,
      0x25, 0x0b, 0x6c, 0xf8, 0x33, 0x1b, 0x7e, 0xe6, 0x8f, 0xd8,
    ]);
    vi.stubGlobal("crypto", {
      subtle: { digest: vi.fn().mockResolvedValue(digest.buffer) },
    });
    const fetcher = vi.fn().mockResolvedValue(
      new Response("1E4C9B93F3F0682250B6CF8331B7EE68FD8:10\n", { status: 200 }),
    );

    const resultado = await comprobarPasswordFiltrada("password", fetcher);

    expect(resultado).toEqual({ estado: "comprometida" });
    expect(fetcher).toHaveBeenCalledWith(
      "https://api.pwnedpasswords.com/range/5BAA6",
      expect.objectContaining({
        headers: { "Add-Padding": "true" },
        cache: "no-store",
        referrerPolicy: "no-referrer",
      }),
    );
    expect(fetcher.mock.calls[0][0]).not.toContain("5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8");
  });

  it("acepta una contraseña cuyo sufijo no aparece en la respuesta", async () => {
    const digest = new Uint8Array(20).fill(0xab);
    vi.stubGlobal("crypto", {
      subtle: { digest: vi.fn().mockResolvedValue(digest.buffer) },
    });
    const fetcher = vi.fn().mockResolvedValue(new Response("00000000000000000000000000000000000:2", { status: 200 }));

    await expect(comprobarPasswordFiltrada("una-clave-segura", fetcher)).resolves.toEqual({ estado: "segura" });
    expect(fetcher.mock.calls[0][0]).toBe("https://api.pwnedpasswords.com/range/ABABA");
  });

  it("falla de forma segura si el servicio responde con error", async () => {
    const digest = new Uint8Array(20).fill(0xab);
    vi.stubGlobal("crypto", {
      subtle: { digest: vi.fn().mockResolvedValue(digest.buffer) },
    });
    const fetcher = vi.fn().mockResolvedValue(new Response("", { status: 503 }));

    await expect(comprobarPasswordFiltrada("clave", fetcher)).resolves.toEqual({
      estado: "servicio-no-disponible",
    });
  });

  it("falla de forma segura si la consulta de red lanza una excepción", async () => {
    const digest = new Uint8Array(20).fill(0xab);
    vi.stubGlobal("crypto", {
      subtle: { digest: vi.fn().mockResolvedValue(digest.buffer) },
    });
    const fetcher = vi.fn().mockRejectedValue(new Error("network"));

    await expect(comprobarPasswordFiltrada("clave", fetcher)).resolves.toEqual({
      estado: "servicio-no-disponible",
    });
  });
});
