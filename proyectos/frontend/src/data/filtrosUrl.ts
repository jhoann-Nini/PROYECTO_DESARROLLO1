import {
  ETIQUETAS_CARACTERISTICA,
  ORDENES_CATALOGO,
  type FiltrosCatalogo,
  type OrdenCatalogo,
} from "./catalogo";
import { ETIQUETAS_CATEGORIA, type CaracteristicaClave } from "./productoViewModel";
import type { CategoriaDispositivo } from "@/types/producto";

/**
 * Filtros del catálogo en la dirección de la página: al abrir un producto y
 * volver atrás, o al compartir el enlace, se conservan. `precioMax` es el
 * presupuesto con el que se llegó desde la portada y no se toca; `max` es el
 * máximo elegido después en el catálogo.
 */
export interface EstadoCatalogo {
  filtros: FiltrosCatalogo;
  orden: OrdenCatalogo;
  pagina: number;
}

export const CLAVE_ULTIMO_CATALOGO = "tecreview:catalogo:consulta";
const SIN_LIMITE = "sin-limite";

function entero(valor: string | null): number | null {
  return valor && /^\d{1,12}$/.test(valor) ? Number(valor) : null;
}

export function leerEstadoCatalogo(params: URLSearchParams, precioMaxInicial: number): EstadoCatalogo {
  const marcas = params.getAll("marca");
  const max = params.get("max");
  const orden = params.get("orden");
  return {
    filtros: {
      busqueda: params.get("q") ?? "",
      categorias: params.getAll("categoria").filter((valor): valor is CategoriaDispositivo => Object.hasOwn(ETIQUETAS_CATEGORIA, valor)),
      marcas,
      precioMin: entero(params.get("min")) ?? 0,
      precioMax: max === SIN_LIMITE ? Number.MAX_SAFE_INTEGER : entero(max) ?? precioMaxInicial,
      caracteristicas: params.getAll("caracteristica").filter((valor): valor is CaracteristicaClave => Object.hasOwn(ETIQUETAS_CARACTERISTICA, valor)),
      excluirMarcas: marcas.length > 0 && params.get("excluir") === "1",
      ...(params.get("valorados") === "1" ? { soloMejorValorados: true } : {}),
    },
    orden: ORDENES_CATALOGO.find((opcion) => opcion.valor === orden)?.valor ?? "relevancia",
    pagina: Math.max(1, entero(params.get("pagina")) ?? 1),
  };
}

export function escribirEstadoCatalogo({ filtros, orden, pagina }: EstadoCatalogo, precioMaxInicial: number): string {
  const params = new URLSearchParams();
  if (precioMaxInicial !== Number.MAX_SAFE_INTEGER) params.set("precioMax", String(precioMaxInicial));
  if (filtros.busqueda.trim()) params.set("q", filtros.busqueda);
  filtros.categorias.forEach((categoria) => params.append("categoria", categoria));
  filtros.marcas.forEach((marca) => params.append("marca", marca));
  if (filtros.excluirMarcas && filtros.marcas.length > 0) params.set("excluir", "1");
  if (filtros.precioMin > 0) params.set("min", String(filtros.precioMin));
  if (filtros.precioMax !== precioMaxInicial) {
    params.set("max", filtros.precioMax === Number.MAX_SAFE_INTEGER ? SIN_LIMITE : String(filtros.precioMax));
  }
  filtros.caracteristicas.forEach((valor) => params.append("caracteristica", valor));
  if (filtros.soloMejorValorados) params.set("valorados", "1");
  if (orden !== "relevancia") params.set("orden", orden);
  if (pagina > 1) params.set("pagina", String(pagina));
  return params.toString();
}

/** Dirección del catálogo tal como se dejó en esta pestaña. */
export function urlUltimoCatalogo(): string {
  try {
    const consulta = sessionStorage.getItem(CLAVE_ULTIMO_CATALOGO);
    return consulta ? `/productos?${consulta}` : "/productos";
  } catch {
    return "/productos";
  }
}
