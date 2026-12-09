import { describe, expect, it } from "vitest";
import type { EtiquetaExperienciaPublica } from "@/types/administracion";
import {
  agruparEtiquetasPorAspecto,
  alternarEtiqueta,
  etiquetaBloqueada,
  MAX_ETIQUETAS_RESENA,
  seleccionInicialDeResena,
} from "./etiquetasResena";

function etiqueta(
  idEtiqueta: number,
  aspecto: EtiquetaExperienciaPublica["aspecto"],
  polaridad: EtiquetaExperienciaPublica["polaridad"],
  orden: number,
): EtiquetaExperienciaPublica {
  return {
    idEtiqueta,
    clave: `${aspecto.toLowerCase()}-${polaridad === "POSITIVA" ? "positiva" : "negativa"}`,
    nombre: `${aspecto} ${polaridad}`,
    aspecto,
    etiquetaAspecto: aspecto.charAt(0) + aspecto.slice(1).toLowerCase(),
    polaridad,
    orden,
  };
}

const aspectos = ["BATERIA", "CAMARA", "RENDIMIENTO", "TEMPERATURA", "CARGA", "CONSTRUCCION"] as const;
const disponibles: EtiquetaExperienciaPublica[] = aspectos.flatMap((aspecto, i) => [
  etiqueta(i * 2 + 2, aspecto, "NEGATIVA", i),
  etiqueta(i * 2 + 1, aspecto, "POSITIVA", i),
]);
const porClave = (clave: string) => disponibles.find((e) => e.clave === clave)!;

describe("etiquetasResena (fase 3)", () => {
  it("agrupa por aspecto en el orden de la categoría, con la positiva primero", () => {
    const grupos = agruparEtiquetasPorAspecto([...disponibles].reverse());
    expect(grupos.map((g) => g.aspecto)).toEqual([...aspectos]);
    expect(grupos[0].etiquetas.map((e) => e.polaridad)).toEqual(["POSITIVA", "NEGATIVA"]);
  });

  it("marca y desmarca una etiqueta", () => {
    const marcada = alternarEtiqueta([], porClave("bateria-positiva"), disponibles);
    expect(marcada).toEqual(["bateria-positiva"]);
    expect(alternarEtiqueta(marcada, porClave("bateria-positiva"), disponibles)).toEqual([]);
  });

  it("elegir la otra polaridad del mismo aspecto reemplaza la anterior", () => {
    const seleccion = ["camara-positiva", "bateria-positiva"];
    expect(alternarEtiqueta(seleccion, porClave("bateria-negativa"), disponibles)).toEqual([
      "camara-positiva",
      "bateria-negativa",
    ]);
  });

  it(`no pasa de ${MAX_ETIQUETAS_RESENA}, pero deja cambiar la polaridad de un aspecto ya elegido`, () => {
    const cinco = aspectos.slice(0, 5).map((a) => `${a.toLowerCase()}-positiva`);
    const sexta = porClave("construccion-positiva");
    expect(alternarEtiqueta(cinco, sexta, disponibles)).toEqual(cinco);
    expect(etiquetaBloqueada(cinco, sexta, disponibles)).toBe(true);

    const cambio = porClave("bateria-negativa");
    expect(etiquetaBloqueada(cinco, cambio, disponibles)).toBe(false);
    expect(alternarEtiqueta(cinco, cambio, disponibles)).toContain("bateria-negativa");
    expect(alternarEtiqueta(cinco, cambio, disponibles)).toHaveLength(5);
    expect(etiquetaBloqueada(cinco.slice(0, 4), sexta, disponibles)).toBe(false);
  });

  it("al editar parte de las etiquetas de la reseña que siguen activas", () => {
    const resena = [
      { clave: "camara-positiva", nombre: "x", aspecto: "CAMARA", etiquetaAspecto: "Cámara", polaridad: "POSITIVA" },
      { clave: "pantalla-negativa", nombre: "y", aspecto: "PANTALLA", etiquetaAspecto: "Pantalla", polaridad: "NEGATIVA" },
    ] as const;
    expect(seleccionInicialDeResena([...resena], disponibles)).toEqual(["camara-positiva"]);
    expect(seleccionInicialDeResena(undefined, disponibles)).toEqual([]);
  });
});
