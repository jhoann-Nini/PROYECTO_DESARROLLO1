import { describe, expect, it } from "vitest";
import { escribirEstadoCatalogo, leerEstadoCatalogo, type EstadoCatalogo } from "./filtrosUrl";

const SIN_TOPE = Number.MAX_SAFE_INTEGER;
const vacio: EstadoCatalogo = {
  filtros: { busqueda: "", categorias: [], marcas: [], precioMin: 0, precioMax: SIN_TOPE, caracteristicas: [], excluirMarcas: false },
  orden: "relevancia",
  pagina: 1,
};

describe("filtros del catálogo en la dirección", () => {
  it("sin filtros la dirección queda limpia", () => {
    expect(escribirEstadoCatalogo(vacio, SIN_TOPE)).toBe("");
    expect(leerEstadoCatalogo(new URLSearchParams(), SIN_TOPE)).toEqual(vacio);
  });

  it("recupera exactamente lo que se había elegido", () => {
    const estado: EstadoCatalogo = {
      filtros: {
        busqueda: "tab s10+", categorias: ["tablets", "moviles"], marcas: ["Samsung", "B & O"], precioMin: 500000,
        precioMax: 3000000, caracteristicas: ["5g"], excluirMarcas: true, soloMejorValorados: true,
      },
      orden: "menor-precio",
      pagina: 3,
    };
    expect(leerEstadoCatalogo(new URLSearchParams(escribirEstadoCatalogo(estado, SIN_TOPE)), SIN_TOPE)).toEqual(estado);
  });

  it("conserva el presupuesto de la portada y el cambio hecho después", () => {
    const sinLimite = escribirEstadoCatalogo(vacio, 2000000);
    expect(sinLimite).toBe("precioMax=2000000&max=sin-limite");
    expect(leerEstadoCatalogo(new URLSearchParams(sinLimite), 2000000).filtros.precioMax).toBe(SIN_TOPE);
  });

  it("ignora valores que no existen", () => {
    const params = new URLSearchParams("categoria=neveras&caracteristica=x&orden=raro&pagina=-2&min=abc&max=1e9&excluir=1");
    expect(leerEstadoCatalogo(params, SIN_TOPE)).toEqual(vacio);
  });
});
