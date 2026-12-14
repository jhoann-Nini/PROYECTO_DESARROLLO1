"use client";

import { useEffect, useState } from "react";
import type {
  AspectoExperiencia,
  EtiquetaExperienciaAdmin,
  PolaridadEtiqueta,
} from "@/types/administracion";
import type { CategoriaResponse } from "@/types/producto";
import {
  ApiError,
  actualizarEtiquetaExperiencia,
  crearEtiquetaExperiencia,
  desactivarEtiquetaExperiencia,
  obtenerEtiquetasExperienciaAdmin,
} from "@/services/api";
import { CLASE_FOCO } from "@/components/ui/foco";

type FiltroEstado = "ACTIVAS" | "INACTIVAS" | "TODAS";

const ASPECTOS: { valor: AspectoExperiencia; etiqueta: string }[] = [
  { valor: "BATERIA", etiqueta: "Batería" },
  { valor: "CAMARA", etiqueta: "Cámara" },
  { valor: "RENDIMIENTO", etiqueta: "Rendimiento" },
  { valor: "PANTALLA", etiqueta: "Pantalla" },
  { valor: "TEMPERATURA", etiqueta: "Temperatura" },
  { valor: "CARGA", etiqueta: "Carga" },
  { valor: "SONIDO", etiqueta: "Sonido" },
  { valor: "CANCELACION_RUIDO", etiqueta: "Cancelación de ruido" },
  { valor: "COMODIDAD", etiqueta: "Comodidad" },
  { valor: "CONEXION", etiqueta: "Conexión" },
  { valor: "MICROFONO", etiqueta: "Micrófono" },
  { valor: "TECLADO", etiqueta: "Teclado" },
  { valor: "REFRIGERACION", etiqueta: "Refrigeración" },
  { valor: "RUIDO", etiqueta: "Ruido" },
  { valor: "CONSTRUCCION", etiqueta: "Construcción" },
];

const POLARIDADES: Record<PolaridadEtiqueta, string> = { POSITIVA: "Positiva", NEGATIVA: "Negativa" };

const FORMATO_FECHA = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", year: "numeric" });

function formatear(valor: string | null): string {
  if (!valor) return "";
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? valor : FORMATO_FECHA.format(fecha);
}

const CLASE_CAMPO = `mt-1 block w-full rounded-card border border-line bg-paper px-3 py-1.5 text-sm text-ink focus:border-brand-blue ${CLASE_FOCO}`;
const CLASE_BOTON = `cursor-pointer rounded-card border border-line px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand-blue hover:text-brand-blue disabled:cursor-not-allowed disabled:opacity-50 ${CLASE_FOCO}`;

interface Props {
  categorias: CategoriaResponse[];
}

/**
 * Fase 2 del comparador con experiencia de usuarios: etiquetas rápidas que
 * los autores podrán marcar en sus reseñas (un par positivo/negativo por
 * aspecto). No se renombran ni se borran: se desactivan.
 */
export default function AdminEtiquetasExperiencia({ categorias }: Props) {
  const activas = categorias.filter((c) => c.estado);
  const [idCategoria, setIdCategoria] = useState<number | null>(activas[0]?.idCategoria ?? null);
  const [filtro, setFiltro] = useState<FiltroEstado>("ACTIVAS");
  const [etiquetas, setEtiquetas] = useState<EtiquetaExperienciaAdmin[] | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  const [aspecto, setAspecto] = useState<AspectoExperiencia>("BATERIA");
  const [polaridad, setPolaridad] = useState<PolaridadEtiqueta>("POSITIVA");
  const [nombre, setNombre] = useState("");
  const [idEtiquetaEditando, setIdEtiquetaEditando] = useState<number | null>(null);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const [confirmando, setConfirmando] = useState<number | null>(null);
  const [desactivando, setDesactivando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  // Si la lista de categorías llega después del primer render, elige la primera activa.
  const idCategoriaEfectiva = idCategoria ?? activas[0]?.idCategoria ?? null;

  useEffect(() => {
    if (idCategoriaEfectiva === null) return;
    let activo = true;
    obtenerEtiquetasExperienciaAdmin(idCategoriaEfectiva, filtro)
      .then((datos) => {
        if (!activo) return;
        setEtiquetas(datos);
        setErrorCarga(null);
      })
      .catch((err: unknown) => {
        if (!activo) return;
        setErrorCarga(err instanceof Error ? err.message : "No fue posible cargar las etiquetas.");
      });
    return () => {
      activo = false;
    };
  }, [idCategoriaEfectiva, filtro, intento]);

  if (idCategoriaEfectiva === null) {
    return <p className="text-xs text-subtle">No hay categorías activas.</p>;
  }

  async function crear(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (guardando || idCategoriaEfectiva === null) return;
    const texto = nombre.trim();
    if (texto.length < 2 || texto.length > 60) {
      setErrorFormulario("Escribe el texto de la etiqueta (2 a 60 caracteres).");
      return;
    }
    setGuardando(true);
    setErrorFormulario(null);
    setMensaje(null);
    try {
      const datos = { idCategoria: idCategoriaEfectiva, aspecto, polaridad, nombre: texto };
      if (idEtiquetaEditando !== null) {
        const actualizada = await actualizarEtiquetaExperiencia(idEtiquetaEditando, datos);
        setEtiquetas(null);
        setIntento((v) => v + 1);
        setIdEtiquetaEditando(null);
        setMensaje(`«${actualizada.nombre}» quedó actualizada. La versión anterior se conserva en las reseñas existentes.`);
      } else {
        const creada = await crearEtiquetaExperiencia(datos);
        if (filtro !== "INACTIVAS") {
          setEtiquetas((previas) => [...(previas ?? []), creada]);
        }
        setMensaje(`«${creada.nombre}» creada. Aparecerá en el formulario de reseñas de esta categoría.`);
      }
      setNombre("");
      setAspecto("BATERIA");
      setPolaridad("POSITIVA");
    } catch (err) {
      setErrorFormulario(err instanceof ApiError ? err.message : "No fue posible guardar la etiqueta.");
    } finally {
      setGuardando(false);
    }
  }

  function editar(etiqueta: EtiquetaExperienciaAdmin) {
    setIdEtiquetaEditando(etiqueta.idEtiqueta);
    setAspecto(etiqueta.aspecto);
    setPolaridad(etiqueta.polaridad);
    setNombre(etiqueta.nombre);
    setErrorFormulario(null);
    setMensaje(null);
    document.getElementById("etiqueta-nombre")?.focus();
  }

  function cancelarEdicion() {
    setIdEtiquetaEditando(null);
    setNombre("");
    setAspecto("BATERIA");
    setPolaridad("POSITIVA");
    setErrorFormulario(null);
  }

  async function desactivar(etiqueta: EtiquetaExperienciaAdmin) {
    if (desactivando) return;
    setDesactivando(true);
    setErrorAccion(null);
    setMensaje(null);
    try {
      const actualizada = await desactivarEtiquetaExperiencia(etiqueta.idEtiqueta);
      setEtiquetas((previas) =>
        filtro === "ACTIVAS"
          ? (previas ?? []).filter((e) => e.idEtiqueta !== etiqueta.idEtiqueta)
          : (previas ?? []).map((e) => (e.idEtiqueta === etiqueta.idEtiqueta ? actualizada : e)),
      );
      setConfirmando(null);
      setMensaje(`«${etiqueta.nombre}» desactivada.`);
    } catch (err) {
      setErrorAccion(err instanceof ApiError ? err.message : "No fue posible desactivar la etiqueta.");
    } finally {
      setDesactivando(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="rounded-card border border-line bg-canvas p-3 text-xs text-subtle">
        Configura las opciones rápidas por categoría. Al editar una opción se crea una versión nueva y se desactiva
        la anterior, así las reseñas existentes conservan exactamente la respuesta que eligió cada persona.
      </p>

      <div className="flex flex-wrap gap-3">
        <label htmlFor="etiquetas-categoria" className="min-w-48 text-xs font-medium text-subtle">
          Categoría
          <select
            id="etiquetas-categoria"
            value={idCategoriaEfectiva}
            onChange={(evento) => {
              setIdCategoria(Number(evento.target.value));
              setEtiquetas(null);
              setConfirmando(null);
              cancelarEdicion();
            }}
            className={CLASE_CAMPO}
          >
            {activas.map((c) => (
              <option key={c.idCategoria} value={c.idCategoria}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="etiquetas-filtro" className="min-w-40 text-xs font-medium text-subtle">
          Mostrar
          <select
            id="etiquetas-filtro"
            value={filtro}
            onChange={(evento) => {
              setFiltro(evento.target.value as FiltroEstado);
              setEtiquetas(null);
              setConfirmando(null);
            }}
            className={CLASE_CAMPO}
          >
            <option value="ACTIVAS">Activas</option>
            <option value="INACTIVAS">Desactivadas</option>
            <option value="TODAS">Todas</option>
          </select>
        </label>
      </div>

      <form onSubmit={crear} className="flex flex-wrap items-end gap-3 rounded-card border border-line p-3" noValidate>
        <p className="w-full text-xs font-medium text-ink">{idEtiquetaEditando === null ? "Nueva opción" : "Editar opción"}</p>
        <label htmlFor="etiqueta-aspecto" className="text-xs font-medium text-subtle">
          Aspecto
          <select
            id="etiqueta-aspecto"
            value={aspecto}
            onChange={(evento) => setAspecto(evento.target.value as AspectoExperiencia)}
            className={CLASE_CAMPO}
          >
            {ASPECTOS.map((a) => (
              <option key={a.valor} value={a.valor}>
                {a.etiqueta}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="etiqueta-polaridad" className="text-xs font-medium text-subtle">
          Polaridad
          <select
            id="etiqueta-polaridad"
            value={polaridad}
            onChange={(evento) => setPolaridad(evento.target.value as PolaridadEtiqueta)}
            className={CLASE_CAMPO}
          >
            <option value="POSITIVA">Positiva</option>
            <option value="NEGATIVA">Negativa</option>
          </select>
        </label>
        <label htmlFor="etiqueta-nombre" className="min-w-48 flex-1 text-xs font-medium text-subtle">
          Texto visible
          <input
            id="etiqueta-nombre"
            type="text"
            value={nombre}
            onChange={(evento) => {
              setNombre(evento.target.value);
              if (evento.target.value.trim().length >= 2) setErrorFormulario(null);
            }}
            maxLength={60}
            placeholder="Por ejemplo: Buena duración de batería"
            aria-describedby={errorFormulario ? "etiqueta-error" : undefined}
            className={CLASE_CAMPO}
          />
        </label>
        <button type="submit" disabled={guardando} className={CLASE_BOTON}>
          {guardando ? "Guardando…" : idEtiquetaEditando === null ? "Crear etiqueta" : "Guardar cambios"}
        </button>
        {idEtiquetaEditando !== null && (
          <button type="button" onClick={cancelarEdicion} disabled={guardando} className={CLASE_BOTON}>
            Cancelar edición
          </button>
        )}
      </form>
      {errorFormulario && (
        <p id="etiqueta-error" role="alert" className="text-xs text-status-error">
          {errorFormulario}
        </p>
      )}
      {mensaje && (
        <p role="status" className="rounded-card border border-surface-border-strong bg-surface-2 p-3 text-xs text-ink">
          {mensaje}
        </p>
      )}
      {errorAccion && (
        <p role="alert" className="rounded-card border border-status-error bg-paper p-3 text-xs text-status-error">
          {errorAccion}
        </p>
      )}

      {errorCarga ? (
        <div role="alert" className="rounded-card border border-status-error bg-paper p-3 text-xs text-status-error">
          <p>{errorCarga}</p>
          <button type="button" onClick={() => setIntento((v) => v + 1)} className={`mt-2 ${CLASE_BOTON}`}>
            Reintentar
          </button>
        </div>
      ) : etiquetas === null ? (
        <p role="status" aria-busy="true" className="text-xs text-subtle">
          Cargando etiquetas…
        </p>
      ) : etiquetas.length === 0 ? (
        <p className="text-xs text-subtle">No hay etiquetas para este filtro.</p>
      ) : (
        <ul className="space-y-2" aria-label="Etiquetas de experiencia">
          {etiquetas.map((e) => (
            <li key={e.idEtiqueta} className="rounded-card border border-line bg-paper p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-ink">{e.nombre}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-subtle">
                    <span className="rounded-full bg-canvas px-2 py-0.5 font-medium text-ink">{e.etiquetaAspecto}</span>
                    <span className="rounded-full bg-canvas px-2 py-0.5 font-medium text-ink">{POLARIDADES[e.polaridad]}</span>
                    <span>
                      {e.creadaPor
                        ? `Creada por ${e.creadaPor} el ${formatear(e.fechaCreacion)}`
                        : `Carga inicial del ${formatear(e.fechaCreacion)}`}
                    </span>
                  </p>
                  {!e.activa && (
                    <p className="mt-0.5 text-xs text-subtle">
                      {`Desactivada por ${e.desactivadaPor ?? "un administrador"} el ${formatear(e.fechaDesactivacion)}`}
                    </p>
                  )}
                </div>
                {e.activa && confirmando !== e.idEtiqueta && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => editar(e)} aria-label={`Editar ${e.nombre}`} className={CLASE_BOTON}>
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmando(e.idEtiqueta)}
                      aria-label={`Desactivar ${e.nombre}`}
                      className={CLASE_BOTON}
                    >
                      Desactivar
                    </button>
                  </div>
                )}
              </div>
              {confirmando === e.idEtiqueta && (
                <div className="mt-2 rounded-card border border-surface-border-strong bg-surface-2 p-2 text-xs text-star">
                  <p>{`¿Desactivar «${e.nombre}»? Dejará de ofrecerse en el formulario y de contar en las comparaciones; las reseñas que ya la tienen no cambian.`}</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => desactivar(e)} disabled={desactivando} className={CLASE_BOTON}>
                      Sí, desactivar
                    </button>
                    <button type="button" onClick={() => setConfirmando(null)} className={CLASE_BOTON}>
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

