"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  obtenerCategorias,
  obtenerMarcas,
  obtenerProductos,
} from "@/services/api";
import type {
  CategoriaResponse,
  MarcaResponse,
  Producto,
} from "@/types/producto";
import { aplicarResumenOfertasAVistas, construirCatalogo } from "@/data/catalogoApi";
import { coincideProductoConBusqueda } from "@/data/catalogo";
import type { ProductoViewModel } from "@/data/productoViewModel";
import {
  MAX_COMPARADOR,
  construirFilasComparacion,
  etiquetaVarianteFichaV3,
  generarInsignias,
  type FilaComparacion,
} from "@/data/comparador";
import { construirFilasExperiencia, generarInsigniasExperiencia } from "@/data/experienciaComparador";
import type { VarianteFichaV3 } from "@/types/fichaTecnicaV3";
import { useComparador } from "@/hooks/useComparador";
import { useResumenOfertas } from "@/hooks/useResumenOfertas";
import { useResumenExperiencia } from "@/hooks/useResumenExperiencia";
import { usePrioridadesComparador } from "@/hooks/usePrioridadesComparador";
import { useAspectosCategoria } from "@/hooks/useAspectosCategoria";
import { construirMatrizDecision } from "@/data/decisionComparador";
import PanelPrioridades from "./PanelPrioridades";
import ComentariosComparador from "./ComentariosComparador";
import { CLASE_FOCO } from "@/components/ui/foco";
import EstadoVacio from "@/components/ui/EstadoVacio";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Tag from "@/components/ui/Tag";

export default function ComparadorCliente() {
  const [catalogo, setCatalogo] = useState<Producto[] | null>(null);
  const { ids, recientes, hidratado, validado, idCategoria, seleccionDepurada, agregar, quitar, limpiar } =
    useComparador(catalogo);
  const [productos, setProductos] = useState<ProductoViewModel[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [soloDiferencias, setSoloDiferencias] = useState(false);
  const [variantesSeleccionadas, setVariantesSeleccionadas] = useState<Record<number, string>>({});
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let activo = true;

    Promise.all([
      obtenerProductos<Producto>(),
      obtenerCategorias(),
      obtenerMarcas(),
    ])
      .then(
        ([productosApi, categorias, marcas]: [
          Producto[],
          CategoriaResponse[],
          MarcaResponse[],
        ]) => {
          if (!activo) return;
          const nombresCategoria = new Map(
            categorias.map((categoria) => [categoria.idCategoria, categoria.nombre]),
          );
          setCatalogo(productosApi.map((producto) => ({
            ...producto,
            nombreCategoria: nombresCategoria.get(producto.idCategoria) ?? producto.nombreCategoria,
          })));
          setProductos(
            construirCatalogo({
              productos: productosApi,
              categorias,
              marcas,
            }),
          );
        },
      )
      .catch((err) => {
        if (!activo) return;
        setError(
          err instanceof Error
            ? err.message
            : "No fue posible cargar el catálogo para el comparador.",
        );
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [intento]);

  // Fase 4 (H-04): disponibilidad y precio en tiendas desde las ofertas del backend.
  const resumenOfertas = useResumenOfertas();
  const productosConOfertas = useMemo(
    () => aplicarResumenOfertasAVistas(productos, resumenOfertas),
    [productos, resumenOfertas],
  );

  const seleccionados = useMemo(() => {
    const porId = new Map(
      productosConOfertas.map((producto) => [producto.idProducto, producto]),
    );

    return ids
      .map((id) => porId.get(id))
      .filter((producto): producto is ProductoViewModel => Boolean(producto));
  }, [ids, productosConOfertas]);

  const productosRecientes = useMemo(() => {
    const porId = new Map(
      productosConOfertas.map((producto) => [producto.idProducto, producto]),
    );

    return recientes
      .map((id) => porId.get(id))
      .filter((producto): producto is ProductoViewModel => Boolean(producto));
  }, [recientes, productosConOfertas]);

  const filas = useMemo(
    () => construirFilasComparacion(seleccionados, catalogo ?? [], variantesSeleccionadas),
    [seleccionados, catalogo, variantesSeleccionadas],
  );
  const filasVisibles = soloDiferencias
    ? filas.filter((fila) => fila.difiere)
    : filas;
  const insignias = useMemo(
    () => generarInsignias(seleccionados, filas),
    [seleccionados, filas],
  );
  const resumenExperiencia = useResumenExperiencia();
  const filasExperiencia = useMemo(
    () => (resumenExperiencia === undefined ? [] : construirFilasExperiencia(seleccionados, resumenExperiencia)),
    [seleccionados, resumenExperiencia],
  );
  const filasExperienciaVisibles = soloDiferencias
    ? filasExperiencia.filter((fila) => fila.difiere)
    : filasExperiencia;
  const insigniasExperiencia = useMemo(
    () => (resumenExperiencia === undefined ? null : generarInsigniasExperiencia(seleccionados, resumenExperiencia)),
    [seleccionados, resumenExperiencia],
  );
  // Fase 6: decisión por prioridades, a partir de las mismas evaluaciones.
  const { prioridades, alternar: alternarPrioridad, limpiar: limpiarPrioridades } = usePrioridadesComparador();
  const aspectosCategoria = useAspectosCategoria(seleccionados.length >= 2 ? idCategoria : null);
  const matrizDecision = useMemo(
    () => construirMatrizDecision(
      seleccionados,
      prioridades,
      [...insignias.evaluaciones, ...(insigniasExperiencia?.evaluaciones ?? [])],
      aspectosCategoria,
    ),
    [seleccionados, prioridades, insignias, insigniasExperiencia, aspectosCategoria],
  );

  const renderFila = (fila: FilaComparacion) => (
                    <tr
                      key={fila.clave}
                      className={`border-b border-dotted border-line last:border-b-0 ${
                        fila.difiere ? "bg-surface-muted" : ""
                      }`}
                    >
                      <th
                        scope="row"
                        className="p-3 align-top text-xs font-medium text-ink"
                      >
                        <span className="block">{fila.etiqueta}</span>
                        {fila.comparabilidad && <span className="mt-1 block text-[10px] font-normal text-subtle">{fila.comparabilidad}</span>}
                        {fila.difiere && (
                          <Tag variant="neutral" className="mt-1 text-[10px]">
                            Distinto
                          </Tag>
                        )}
                        {fila.incompleta && (
                          <Tag variant="missing" className="mt-1 text-[10px]">
                            Datos incompletos
                          </Tag>
                        )}
                      </th>
                      {seleccionados.map((producto, indice) => {
                        const valor = fila.valores[indice];
                        return (
                          <td
                            key={producto.idProducto}
                            className="border-l border-dotted border-line p-3 align-top text-ink"
                          >
                            {valor ?? (
                              <span className="italic text-subtle">
                                Sin dato
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
  );

  const resultadosSelector = useMemo(() => {
    const compatibles = new Set(
      (catalogo ?? [])
        .filter((producto) =>
          Number.isInteger(producto.idCategoria) && producto.idCategoria > 0 &&
          (idCategoria === null || producto.idCategoria === idCategoria),
        )
        .map((producto) => producto.idProducto),
    );
    const filtrados = productosConOfertas.filter((producto) =>
      compatibles.has(producto.idProducto) &&
      coincideProductoConBusqueda(producto, busqueda),
    );

    return filtrados.slice(0, 8);
  }, [productosConOfertas, busqueda, catalogo, idCategoria]);

  function agregarProducto(producto: ProductoViewModel) {
    const categoriaActual = seleccionados[0]?.categoria;
    if (categoriaActual && categoriaActual !== producto.categoria) {
      setAviso("Solo puedes comparar productos de la misma categoría. Quita los productos actuales para cambiar de categoría.");
      return;
    }
    const resultado = agregar(producto.idProducto);

    if (resultado.motivo === "categoria-incompatible") {
      setAviso("Solo puedes comparar productos de la misma categoría. Vacía el comparador para cambiarla.");
      return;
    }

    if (resultado.motivo === "lleno") {
      setAviso(
        `El comparador admite hasta ${MAX_COMPARADOR} productos. Quita uno para agregar otro.`,
      );
      return;
    }

    if (resultado.motivo === "duplicado") {
      setAviso("Este producto ya está en el comparador.");
      return;
    }

    if (resultado.agregado) {
      setAviso(`${producto.nombre} se agregó al comparador.`);
    }
  }

  function quitarProducto(producto: ProductoViewModel) {
    quitar(producto.idProducto);
    setAviso(`${producto.nombre} se quitó del comparador.`);
  }

  function vaciarComparador() {
    limpiar();
    setAviso("Se vació el comparador.");
  }

  if (cargando) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div
          role="status"
          aria-busy="true"
          className="flex flex-col items-center justify-center rounded-card border border-line bg-paper p-12 text-center"
        >
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-line border-t-brand-blue" />
          <p className="mt-4 text-sm text-subtle">
            Cargando catálogo para el comparador…
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <EstadoVacio
          tipo="error"
          titulo="No pudimos cargar el catálogo"
          descripcion={error}
          accion={{
            etiqueta: "Reintentar",
            onClick: () => {
              setCargando(true);
              setError(null);
              setIntento((valor) => valor + 1);
            },
          }}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <p className="text-[11px] font-medium uppercase tracking-normal text-subtle">
          Compara · Analiza · Decide
        </p>
        <h1 className="mt-2 text-2xl font-medium uppercase tracking-normal text-ink sm:text-3xl">
          Comparador de productos
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-subtle">
          Revisa hasta {MAX_COMPARADOR} productos de la misma categoría lado a lado. Las diferencias se
          calculan solo con los datos registrados en el catálogo.
        </p>
      </header>

      <section
        aria-labelledby="titulo-selector"
        className="rounded-card border border-line bg-paper p-5"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="titulo-selector"
              className="text-lg font-medium uppercase tracking-normal text-ink"
            >
              Agregar productos
            </h2>
            <p className="mt-1 text-sm text-subtle">
              El primer producto fija la categoría. Busca y suma productos de
              esa misma categoría; vacía la selección para cambiarla.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-canvas px-3 py-1 text-xs font-medium text-subtle">
            {ids.length} de {MAX_COMPARADOR} seleccionados
          </span>
        </div>

        {idCategoria !== null && (
          <p role="status" className="mt-3 text-sm text-subtle">
            Categoría de la comparación: {catalogo?.find(
              (producto) => producto.idProducto === ids[0],
            )?.nombreCategoria || `Categoría #${idCategoria}`}.
            Solo se muestran productos compatibles.
          </p>
        )}
        {seleccionDepurada && (
          <p role="status" className="mt-3 text-sm text-subtle">
            Se depuró la selección guardada: se conservaron el primer producto válido y los de su misma categoría.
          </p>
        )}

        <label
          htmlFor="buscar-comparador"
          className="mt-4 block text-xs font-medium uppercase tracking-normal text-subtle"
        >
          Buscar productos para comparar
        </label>
        <Input
          id="buscar-comparador"
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Ej. Galaxy S25, Lenovo, laptops…"
          className="mt-1.5 text-sm"
        />

        {ids.length >= MAX_COMPARADOR && (
          <p
            role="status"
            className="mt-3 rounded-card border border-surface-border-strong bg-paper px-3 py-2 text-sm font-medium text-ink"
          >
            El comparador admite hasta {MAX_COMPARADOR} productos. Quita uno
            para agregar otro.
          </p>
        )}

        <p
          role="status"
          aria-live="polite"
          className="mt-3 min-h-4 text-xs text-subtle"
        >
          {aviso}
        </p>

        {resultadosSelector.length > 0 ? (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {resultadosSelector.map((producto) => {
              const seleccionado = ids.includes(producto.idProducto);
              const lleno = ids.length >= MAX_COMPARADOR && !seleccionado;
              const categoriaIncompatible = Boolean(
                seleccionados[0] && seleccionados[0].categoria !== producto.categoria && !seleccionado,
              );

              return (
                <li
                  key={producto.idProducto}
                  className="flex flex-col justify-between gap-3 rounded-card border border-line bg-paper p-3"
                >
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-medium uppercase text-ink">
                      {producto.nombre}
                    </p>
                    <p className="mt-1 text-xs text-subtle">
                      {producto.marca} · {producto.categoriaEtiqueta}
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase text-ink">
                      {producto.precioCOP > 0
                        ? producto.precioFormateado
                        : "Precio no registrado"}
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => agregarProducto(producto)}
                    disabled={!validado || seleccionado || lleno}
                    aria-label={
                      seleccionado
                        ? `${producto.nombre} ya está en el comparador`
                        : `Agregar ${producto.nombre} al comparador`
                    }
                    className="text-xs disabled:text-subtle"
                  >
                    {seleccionado
                      ? "En el comparador"
                      : lleno
                        ? "Límite alcanzado"
                        : categoriaIncompatible
                          ? "Otra categoría"
                          : "Agregar"}
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p
            role="status"
            className="mt-3 rounded-card border border-dashed border-line p-4 text-center text-sm text-subtle"
          >
            {productos.length === 0
              ? "No hay productos registrados en el catálogo."
              : "No encontramos productos que coincidan con la búsqueda."}
          </p>
        )}
      </section>

      <section aria-labelledby="titulo-comparacion" className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="titulo-comparacion"
              className="text-lg font-medium uppercase tracking-normal text-ink"
            >
              Comparación
            </h2>
            <p className="mt-1 text-sm text-subtle">
              {seleccionados.length === 0
                ? "Tu comparación está vacía."
                : `${seleccionados.length} ${
                    seleccionados.length === 1 ? "producto" : "productos"
                  } en la comparación.`}
            </p>
          </div>

          {seleccionados.length > 0 && (
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={soloDiferencias}
                  onChange={(evento) =>
                    setSoloDiferencias(evento.target.checked)
                  }
                  className={`h-4 w-4 rounded border-line accent-brand-blue ${CLASE_FOCO}`}
                />
                Solo diferencias
              </label>
              <Button
                variant="danger"
                type="button"
                onClick={vaciarComparador}
                className="text-xs"
              >
                Vaciar comparador
              </Button>
            </div>
          )}
        </div>

        {!hidratado ? (
          <p role="status" className="mt-4 text-sm text-subtle">
            Cargando tu comparador…
          </p>
        ) : seleccionados.length === 0 ? (
          <EstadoVacio
            className="mt-4"
            titulo="Aún no has agregado productos al comparador."
            descripcion={`Usa el selector de arriba para elegir hasta ${MAX_COMPARADOR} productos.`}
          />
        ) : (
          <>
            {seleccionados.some((producto) => producto.fichaTecnica?.estado === "invalida") && <p role="alert" className="mt-4 rounded-card border border-status-error bg-paper p-3 text-sm text-status-error">Una o más fichas tienen una versión o estructura inválida. No se usarán como V1/V2 ni participarán en la comparación V3.</p>}
            {seleccionados.some((producto) => producto.fichaTecnica?.version === "v3" && producto.fichaTecnica.estado === "valida" && producto.fichaTecnica.advertenciaCategoria) && <p role="alert" className="mt-4 rounded-card border border-surface-border-strong bg-paper p-3 text-sm text-text-secondary">Una categoría V3 no coincide o no pudo contrastarse con la categoría del catálogo. Esa ficha no participará en la comparación V3.</p>}
            {!filas.some((fila) => fila.clave.startsWith("tecnica:")) && (
              <p role="status" className="mt-4 text-sm text-subtle">
                No hay características técnicas registradas para esta selección.
              </p>
            )}
            <div className="mt-4 overflow-x-auto rounded-card border border-line bg-paper">
              <table
                aria-label="Comparación de productos"
                className="w-full min-w-[640px] border-collapse text-left text-sm"
              >
                <caption className="sr-only">
                  Comparación de {seleccionados.length} productos por precio,
                  disponibilidad, marca, categoría y especificaciones.
                </caption>
                <thead>
                  <tr className="border-b border-dotted border-line bg-paper">
                    <th
                      scope="col"
                      className="w-40 p-3 text-xs font-medium uppercase tracking-normal text-subtle"
                    >
                      Característica
                    </th>
                    {seleccionados.map((producto) => (
                      <th
                        key={producto.idProducto}
                        scope="col"
                        className="min-w-44 border-l border-dotted border-line p-3 align-top"
                      >
                        {producto.idProducto > 0 ? (
                          <Link
                            href={`/productos/${producto.idProducto}`}
                            className={`line-clamp-2 font-medium uppercase text-ink transition-colors hover:text-brand-blue ${CLASE_FOCO}`}
                          >
                            {producto.nombre}
                          </Link>
                        ) : (
                          <span className="line-clamp-2 font-medium uppercase text-ink">
                            {producto.nombre}
                          </span>
                        )}
                        <p className="mt-1 text-xs font-normal text-subtle">
                          {producto.marca}
                        </p>
                        {producto.fichaTecnica?.version === "v3" && producto.fichaTecnica.estado === "valida" && producto.fichaTecnica.ficha.variantes.length > 1 && <label className="mt-2 block text-xs">Variante<select aria-label={`Variante de ${producto.nombre}`} className="mt-1 block min-h-11 w-full rounded-input border-0 border-b border-ink bg-transparent px-0 py-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-brand-blue" value={variantesSeleccionadas[producto.idProducto] ?? ""} onChange={(event) => setVariantesSeleccionadas((actual) => ({ ...actual, [producto.idProducto]: event.target.value }))}><option value="">Selecciona una variante</option>{producto.fichaTecnica.ficha.variantes.map((variante: VarianteFichaV3, _indice: number, todas: readonly VarianteFichaV3[]) => <option key={variante.id} value={variante.id}>{etiquetaVarianteFichaV3(variante, todas)}</option>)}</select></label>}
                        <Button
                          variant="danger"
                          type="button"
                          onClick={() => quitarProducto(producto)}
                          aria-label={`Quitar ${producto.nombre} del comparador`}
                          className="mt-2 text-xs"
                        >
                          Quitar
                        </Button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filasVisibles.map(renderFila)}
                  {filasExperienciaVisibles.length > 0 && (
                    <tr className="border-b border-dotted border-line">
                      <th
                        scope="row"
                        colSpan={seleccionados.length + 1}
                        className="bg-paper p-3 pt-5 text-left text-xs font-medium uppercase tracking-normal text-ink"
                      >
                        Experiencia de usuarios
                      </th>
                    </tr>
                  )}
                  {filasExperienciaVisibles.map(renderFila)}
                </tbody>
              </table>
            </div>

            {filasVisibles.length === 0 && filasExperienciaVisibles.length === 0 && (
              <p
                role="status"
                className="mt-3 rounded-card border border-dashed border-line p-4 text-center text-sm text-subtle"
              >
                No hay diferencias registradas entre estos productos.
              </p>
            )}

            {seleccionados.length >= 2 && (
              <section
                aria-labelledby="titulo-recomendacion"
                className="mt-6 rounded-card border border-line bg-paper p-5"
              >
                <h2
                  id="titulo-recomendacion"
                  className="text-lg font-medium uppercase tracking-normal text-ink"
                >
                  En qué destaca cada producto
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-ink">
                  {insignias.mensaje}
                </p>

                {insignias.insignias.length > 0 && (
                  <ul className="mt-3 space-y-2" aria-label="Insignias por criterio">
                    {insignias.insignias.map((item) => (
                      <li
                        key={`${item.criterio}-${item.idsProductos.join("-")}`}
                        className="rounded-card border border-line bg-paper p-3 text-sm"
                      >
                        <p className="font-medium uppercase text-ink">
                          {item.criterio}: {item.nombres.join(", ")}
                        </p>
                        <p className="mt-0.5 text-ink">{item.dato}</p>
                        <p className="mt-0.5 text-xs text-subtle">Fuente: {item.fuente}</p>
                      </li>
                    ))}
                  </ul>
                )}

                {insignias.notas.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-subtle">
                    {insignias.notas.map((nota) => (
                      <li key={nota}>{nota}</li>
                    ))}
                  </ul>
                )}

                {insigniasExperiencia && (
                  <div className="mt-5 border-t border-dotted border-line pt-4">
                    <h3 className="text-sm font-medium uppercase tracking-normal text-ink">
                      Experiencia de usuarios
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink">{insigniasExperiencia.mensaje}</p>
                    {insigniasExperiencia.insignias.length > 0 && (
                      <ul className="mt-3 space-y-2" aria-label="Insignias de experiencia de usuarios">
                        {insigniasExperiencia.insignias.map((item) => (
                          <li
                            key={`${item.criterio}-${item.idsProductos.join("-")}`}
                            className="rounded-card border border-line bg-paper p-3 text-sm"
                          >
                            <p className="font-medium uppercase text-ink">
                              {item.criterio}: {item.nombres.join(", ")}
                            </p>
                            <p className="mt-0.5 text-ink">{item.dato}</p>
                            <p className="mt-0.5 text-xs text-subtle">Fuente: {item.fuente}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                    {insigniasExperiencia.notas.length > 0 && (
                      <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-subtle">
                        {insigniasExperiencia.notas.map((nota) => (
                          <li key={nota}>{nota}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <p className="mt-3 text-xs leading-relaxed text-subtle">
                  Cada insignia se basa en un único criterio con datos registrados. No es una
                  calificación editorial y no declara un ganador global: revisa la tabla y decide
                  según lo que te importa.
                </p>
              </section>
            )}

            {seleccionados.length >= 2 && insignias.evaluaciones.length > 0 && (
              <PanelPrioridades
                productos={seleccionados}
                prioridades={prioridades}
                matriz={matrizDecision}
                onAlternar={alternarPrioridad}
                onLimpiar={limpiarPrioridades}
              />
            )}

            {seleccionados.length >= 2 && (
              <ComentariosComparador productos={seleccionados} />
            )}
          </>
        )}
      </section>

      {hidratado && productosRecientes.length > 0 && (
        <section
          aria-labelledby="titulo-recientes"
          className="mt-8 rounded-card border border-line bg-paper p-5"
        >
          <h2
            id="titulo-recientes"
            className="text-lg font-medium uppercase tracking-normal text-ink"
          >
            Comparados recientemente
          </h2>
          <p className="mt-1 text-sm text-subtle">
            Retoma la comparación desde los últimos productos que agregaste.
          </p>

          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {productosRecientes.map((producto) => (
              <li key={producto.idProducto}>
                {producto.idProducto > 0 ? (
                  <Link
                    href={`/productos/${producto.idProducto}`}
                    className={`block rounded-card border border-line bg-paper p-3 transition-colors hover:border-brand-blue ${CLASE_FOCO}`}
                  >
                    <span className="line-clamp-2 text-sm font-medium uppercase text-ink">
                      {producto.nombre}
                    </span>
                    <span className="mt-1 block text-xs text-subtle">
                      {producto.marca} · {producto.categoriaEtiqueta}
                    </span>
                  </Link>
                ) : (
                  <div
                    className="block rounded-card border border-line bg-paper p-3"
                  >
                    <span className="line-clamp-2 text-sm font-medium uppercase text-ink">
                      {producto.nombre}
                    </span>
                    <span className="mt-1 block text-xs text-subtle">
                      {producto.marca} · {producto.categoriaEtiqueta}
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
