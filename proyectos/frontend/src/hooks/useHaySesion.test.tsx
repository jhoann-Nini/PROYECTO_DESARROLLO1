// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";

type Oyente = (evento: string, session: { access_token: string; user: { id: string } } | null) => void;
const supabase = vi.hoisted(() => ({
  oyente: null as Oyente | null,
  sesionInicial: null as { access_token: string; user: { id: string } } | null,
  cancelada: false,
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      onAuthStateChange: (oyente: Oyente) => {
        supabase.oyente = oyente;
        return { data: { subscription: { unsubscribe: () => { supabase.cancelada = true; } } } };
      },
      getSession: async () => ({ data: { session: supabase.sesionInicial } }),
    },
  }),
}));

import { useHaySesion, useIdSesion } from "./useHaySesion";

const SESION_ANA = { access_token: "token-ana", user: { id: "ana" } };

afterEach(() => {
  cleanup();
  supabase.oyente = null;
  supabase.sesionInicial = null;
  supabase.cancelada = false;
});

describe("useHaySesion / useIdSesion", () => {
  it("devuelve la cuenta de la sesión inicial", async () => {
    supabase.sesionInicial = SESION_ANA;
    const { result } = renderHook(() => useIdSesion());
    await waitFor(() => expect(result.current).toBe("ana"));
  });

  it("al cerrar sesión deja de haber sesión", async () => {
    supabase.sesionInicial = SESION_ANA;
    const { result } = renderHook(() => useHaySesion());
    await waitFor(() => expect(result.current).toBe(true));

    act(() => supabase.oyente?.("SIGNED_OUT", null));

    expect(result.current).toBe(false);
  });

  it("al cambiar de cuenta devuelve la nueva", async () => {
    supabase.sesionInicial = SESION_ANA;
    const { result } = renderHook(() => useIdSesion());
    await waitFor(() => expect(result.current).toBe("ana"));

    act(() => supabase.oyente?.("SIGNED_IN", { access_token: "token-bruno", user: { id: "bruno" } }));

    expect(result.current).toBe("bruno");
  });

  it("cancela la suscripción al desmontarse", async () => {
    const { unmount } = renderHook(() => useHaySesion());
    unmount();
    expect(supabase.cancelada).toBe(true);
  });
});
