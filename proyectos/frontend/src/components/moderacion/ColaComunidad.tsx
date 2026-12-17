"use client";

import { useEffect, useState } from "react";
import {
  ApiError,
  decidirModeracionComunidad,
  obtenerColaRevisionComunidad,
  obtenerApelacionesComunidad,
  obtenerReportesComunidad,
  resolverApelacionComunidad,
  resolverReporteComunidad,
} from "@/services/api";
import type {
  AccionAlAceptarReporte,
  ApelacionComunidadModeracion,
  DecisionModeracionComunidad,
  ElementoRevisionComunidad,
  ReporteModeracionComunidad,
} from "@/types/comunidad";
import TextoPlano from "@/components/comunidad/TextoPlano";
import { CLASE_ALERTA, CLASE_BOTON, CLASE_CAMPO } from "@/components/comunidad/estilos";
import { formatearFecha, mensajeError } from "@/components/comunidad/errores";

type Vista = "revision" | "reportes" | "apelaciones";

const ETIQUETA_RIESGO: Record<ElementoRevisionComunidad["riesgo"], string> = {
  NINGUNO: "Riesgo bajo (revisión previa del autor)",
  BAJO: "Riesgo bajo",
  MEDIO: "Riesgo medio",
  ALTO: "Riesgo alto",
};

const rutaDe = (tipo: "PUBLICACION" | "RESPUESTA") => (tipo === "PUBLICACION" ? "publicaciones" : "respuestas");

export interface MetricasModeracionComunidad {
  revision: number;
  reportes: number;
  apelaciones: number;
}

/**
 * Pestaña «Comunidad» del panel de moderación: lo retenido por el filtro
 * (aprobar o rechazar), los reportes (aceptar, con ocultar o eliminar, o
 * rechazar) y las apelaciones del foro (fase 3). Toda decisión lleva motivo,
 * justificación o respuesta y queda auditada.
 */
export default function ColaComunidad({
  onCambio,
  metricas,
}: {
  onCambio: () => void;
  metricas?: MetricasModeracionComunidad;
}) {
  const [vista, setVista] = useState<Vista>("revision");
  const totalPendientes = metricas
    ? metricas.revision + metricas.reportes + metricas.apelaciones
    : null;

  return (
    <div className="space-y-3 pt-3">
      {metricas && (
        <section
          aria-label="Métricas de moderación de comunidad"
          className="grid grid-cols-2 gap-2 rounded-card border border-line bg-paper p-3 sm:grid-cols-4"
        >
          <div>
            <p className="text-[11px] text-subtle">Total pendiente</p>
            <p className="text-base font-semibold text-ink">{totalPendientes}</p>
          </div>
          <div>
            <p className="text-[11px] text-subtle">En revisión</p>
            <p className="text-base font-semibold text-ink">{metricas.revision}</p>
          </div>
          <div>
            <p className="text-[11px] text-subtle">Reportes</p>
            <p className="text-base font-semibold text-ink">{metricas.reportes}</p>
          </div>
          <div>
            <p className="text-[11px] text-subtle">Apelaciones</p>
            <p className="text-base font-semibold text-ink">{metricas.apelaciones}</p>
          </div>
        </section>
      )}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Colas de la comunidad">
        <button type="button" aria-pressed={vista === "revision"} onClick={() => setVista("revision")} className={CLASE_BOTON}>
          En revisión
          {metricas && <span aria-hidden="true" className="ml-1">({metricas.revision})</span>}
        </button>
        <button type="button" aria-pressed={vista === "reportes"} onClick={() => setVista("reportes")} className={CLASE_BOTON}>
          Reportes
          {metricas && <span aria-hidden="true" className="ml-1">({metricas.reportes})</span>}
        </button>
        <button type="button" aria-pressed={vista === "apelaciones"} onClick={() => setVista("apelaciones")} className={CLASE_BOTON}>
          Apelaciones
          {metricas && <span aria-hidden="true" className="ml-1">({metricas.apelaciones})</span>}
        </button>
      </div>
      {vista === "revision" && <ColaRevision onCambio={onCambio} />}
      {vista === "reportes" && <ColaReportes onCambio={onCambio} />}
      {vista === "apelaciones" && <ColaApelacionesComunidad onCambio={onCambio} />}
    </div>
  );
}

function ColaRevision({ onCambio }: { onCambio: () => void }) {
  const [elementos, setElementos] = useState<ElementoRevisionComunidad[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    obtenerColaRevisionComunidad()
      .then((datos) => {
        if (activo) setElementos(datos);
      })
      .catch((err: unknown) => {
        if (activo) setError(mensajeError(err, "No fue posible cargar la cola."));
      });
    return () => {
      activo = false;
    };
  }, [intento]);

  if (error) {
    return (
      <div role="alert" className={CLASE_ALERTA}>
        <p>{error}</p>
        <button type="button" onClick={() => { setError(null); setIntento((v) => v + 1); }} className={`mt-2 ${CLASE_BOTON}`}>
          Reintentar
        </button>
      </div>
    );
  }
  if (elementos === null) return <p role="status" aria-busy="true" className="text-xs text-[var(--color-subtle)]">Cargando…</p>;
  const avisoVisible = aviso && <p role="status" className="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">{aviso}</p>;
  if (elementos.length === 0) {
    return <>{avisoVisible}<p className="text-xs text-[var(--color-subtle)]">No hay contenido de la comunidad en revisión.</p></>;
  }

  return (
    <>
    {avisoVisible}
    <ul className="space-y-3">
      {elementos.map((e) => (
        <li key={`${e.tipo}-${e.id}`}>
          <TarjetaRevision
            elemento={e}
            onResuelto={() => {
              setElementos((previos) => (previos ?? []).filter((x) => !(x.tipo === e.tipo && x.id === e.id)));
              onCambio();
            }}
            onDesactualizado={(mensaje) => {
              setAviso(mensaje);
              setIntento((v) => v + 1);
              onCambio();
            }}
          />
        </li>
      ))}
    </ul>
    </>
  );
}

function TarjetaRevision({ elemento, onResuelto, onDesactualizado }: {
  elemento: ElementoRevisionComunidad; onResuelto: () => void; onDesactualizado: (mensaje: string) => void;
}) {
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const idMotivo = `motivo-${elemento.tipo}-${elemento.id}`;

  async function decidir(decision: DecisionModeracionComunidad) {
    if (!motivo.trim()) {
      setError("Escribe el motivo de la decisión.");
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      await decidirModeracionComunidad(rutaDe(elemento.tipo), elemento.id, decision, motivo.trim());
      onResuelto();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) onDesactualizado(err.message);
      else setError(mensajeError(err, "No fue posible registrar la decisión."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <article className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-paper)] p-3 text-sm [overflow-wrap:anywhere]">
      <p className="text-xs text-[var(--color-subtle)]">
        {`${elemento.tipo === "PUBLICACION" ? "Publicación" : "Respuesta en"} «${elemento.titulo}» · ${elemento.autor} · ${formatearFecha(elemento.fechaCreacion)}`}
      </p>
      <p className="mt-1 text-xs font-semibold text-[var(--color-ink)]">{ETIQUETA_RIESGO[elemento.riesgo]}</p>
      {elemento.motivos.length > 0 && (
        <ul className="mt-1 list-disc pl-5 text-xs text-[var(--color-subtle)]">
          {elemento.motivos.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}
      <TextoPlano texto={elemento.contenido} className="mt-2" />
      <label htmlFor={idMotivo} className="mt-2 block text-xs font-medium text-[var(--color-subtle)]">
        Motivo de la decisión
        <textarea id={idMotivo} rows={2} maxLength={500} value={motivo} onChange={(e) => setMotivo(e.target.value)} className={CLASE_CAMPO} />
      </label>
      {error && <p role="alert" className={`mt-2 ${CLASE_ALERTA}`}>{error}</p>}
      <div className="mt-2 flex gap-2">
        <button type="button" disabled={enviando} onClick={() => decidir("aprobar")} className={CLASE_BOTON}>Aprobar</button>
        <button type="button" disabled={enviando} onClick={() => decidir("rechazar")} className={CLASE_BOTON}>Rechazar</button>
      </div>
    </article>
  );
}

function ColaReportes({ onCambio }: { onCambio: () => void }) {
  const [reportes, setReportes] = useState<ReporteModeracionComunidad[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    obtenerReportesComunidad()
      .then((datos) => {
        if (activo) setReportes(datos);
      })
      .catch((err: unknown) => {
        if (activo) setError(mensajeError(err, "No fue posible cargar los reportes."));
      });
    return () => {
      activo = false;
    };
  }, [intento]);

  if (error) {
    return (
      <div role="alert" className={CLASE_ALERTA}>
        <p>{error}</p>
        <button type="button" onClick={() => { setError(null); setIntento((v) => v + 1); }} className={`mt-2 ${CLASE_BOTON}`}>
          Reintentar
        </button>
      </div>
    );
  }
  if (reportes === null) return <p role="status" aria-busy="true" className="text-xs text-[var(--color-subtle)]">Cargando…</p>;
  const avisoVisible = aviso && <p role="status" className="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">{aviso}</p>;
  if (reportes.length === 0) {
    return <>{avisoVisible}<p className="text-xs text-[var(--color-subtle)]">No hay reportes abiertos de la comunidad.</p></>;
  }

  return (
    <>
    {avisoVisible}
    <ul className="space-y-3">
      {reportes.map((r) => (
        <li key={r.idReporte}>
          <TarjetaReporte
            reporte={r}
            onResuelto={() => {
              setReportes((previos) => (previos ?? []).filter((x) => x.idReporte !== r.idReporte));
              onCambio();
            }}
            onDesactualizado={(mensaje) => {
              setAviso(mensaje);
              setIntento((v) => v + 1);
              onCambio();
            }}
          />
        </li>
      ))}
    </ul>
    </>
  );
}

function TarjetaReporte({ reporte, onResuelto, onDesactualizado }: {
  reporte: ReporteModeracionComunidad; onResuelto: () => void; onDesactualizado: (mensaje: string) => void;
}) {
  const [justificacion, setJustificacion] = useState("");
  const [accion, setAccion] = useState<AccionAlAceptarReporte>("NINGUNA");
  const [motivo, setMotivo] = useState("");
  const [confirmaEliminar, setConfirmaEliminar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const id = `reporte-${reporte.idReporte}`;

  async function resolver(resolucion: "aceptar" | "rechazar") {
    if (!justificacion.trim()) {
      setError("Escribe la justificación.");
      return;
    }
    if (resolucion === "aceptar" && accion === "ELIMINAR" && !confirmaEliminar) {
      setError("Confirma que la eliminación no se puede deshacer.");
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      const datos = resolucion === "rechazar"
        ? { justificacion: justificacion.trim() }
        : { justificacion: justificacion.trim(), accion, ...(accion !== "NINGUNA" && motivo.trim() ? { motivo: motivo.trim() } : {}) };
      await resolverReporteComunidad(reporte.idReporte, resolucion, datos);
      onResuelto();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) onDesactualizado(err.message);
      else setError(mensajeError(err, "No fue posible resolver el reporte."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <article className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-paper)] p-3 text-sm [overflow-wrap:anywhere]">
      <p className="text-xs text-[var(--color-subtle)]">
        {`${reporte.tipo === "PUBLICACION" ? "Publicación" : "Respuesta en"} «${reporte.titulo}» · autor ${reporte.autorContenido}`}
      </p>
      <p className="mt-1 text-xs text-[var(--color-ink)]">
        {`Reportado por ${reporte.reportante}: ${reporte.motivo}${reporte.descripcion ? ` — ${reporte.descripcion}` : ""}`}
      </p>
      <p className="mt-1 text-xs font-semibold text-[var(--color-ink)]">
        {`${reporte.reportesActivos} ${reporte.reportesActivos === 1 ? "reporte activo" : "reportes activos"}`}
        {reporte.ocultaPorReportes && " · oculto por reportes"}
        {reporte.ocultaPorModeracion && " · oculto por moderación"}
        {reporte.eliminada && " · eliminado"}
      </p>
      <TextoPlano texto={reporte.contenido} className="mt-2" />
      <label htmlFor={`${id}-justificacion`} className="mt-2 block text-xs font-medium text-[var(--color-subtle)]">
        Justificación
        <textarea id={`${id}-justificacion`} rows={2} maxLength={2000} value={justificacion}
          onChange={(e) => setJustificacion(e.target.value)} className={CLASE_CAMPO} />
      </label>
      <label htmlFor={`${id}-accion`} className="mt-2 block text-xs font-medium text-[var(--color-subtle)]">
        Al aceptar
        <select id={`${id}-accion`} value={accion} onChange={(e) => setAccion(e.target.value as AccionAlAceptarReporte)} className={CLASE_CAMPO}>
          <option value="NINGUNA">No cambiar el contenido</option>
          <option value="OCULTAR" disabled={reporte.ocultaPorModeracion || reporte.eliminada}>Ocultar el contenido</option>
          <option value="ELIMINAR" disabled={reporte.eliminada}>Eliminar el contenido (no se puede deshacer)</option>
        </select>
      </label>
      {accion !== "NINGUNA" && (
        <label htmlFor={`${id}-motivo`} className="mt-2 block text-xs font-medium text-[var(--color-subtle)]">
          Motivo para el autor (hasta 500 caracteres; si lo dejas vacío, se usa la justificación)
          <textarea id={`${id}-motivo`} rows={2} maxLength={500} value={motivo}
            onChange={(e) => setMotivo(e.target.value)} className={CLASE_CAMPO} />
        </label>
      )}
      {accion === "ELIMINAR" && (
        <label className="mt-2 flex items-center gap-2 text-xs text-[var(--color-ink)]">
          <input type="checkbox" checked={confirmaEliminar} onChange={(e) => setConfirmaEliminar(e.target.checked)} />
          Confirmo que la eliminación no se puede deshacer
        </label>
      )}
      {error && <p role="alert" className={`mt-2 ${CLASE_ALERTA}`}>{error}</p>}
      <div className="mt-2 flex gap-2">
        <button type="button" disabled={enviando} onClick={() => resolver("aceptar")} className={CLASE_BOTON}>Aceptar reporte</button>
        <button type="button" disabled={enviando} onClick={() => resolver("rechazar")} className={CLASE_BOTON}>Rechazar reporte</button>
      </div>
    </article>
  );
}

const ETIQUETA_DECISION_APELADA: Record<ApelacionComunidadModeracion["accion"], string> = {
  RECHAZAR: "Rechazo apelado",
  OCULTAR: "Ocultamiento apelado",
  ELIMINAR_MODERADOR: "Eliminación apelada",
};

export const MENSAJE_RESPUESTA_OBLIGATORIA_COMUNIDAD = "Escribe una respuesta para el autor al rechazar la apelación.";

/**
 * Apelaciones del foro (fase 3): el autor pide revisar un rechazo, un
 * ocultamiento o una eliminación; la resuelve otra persona. Aceptar anula la
 * falta y, si se puede, publica o restaura; una eliminación no se deshace.
 */
function ColaApelacionesComunidad({ onCambio }: { onCambio: () => void }) {
  const [apelaciones, setApelaciones] = useState<ApelacionComunidadModeracion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    obtenerApelacionesComunidad()
      .then((datos) => {
        if (activo) setApelaciones(datos);
      })
      .catch((err: unknown) => {
        if (activo) setError(mensajeError(err, "No fue posible cargar las apelaciones."));
      });
    return () => {
      activo = false;
    };
  }, [intento]);

  if (error) {
    return (
      <div role="alert" className={CLASE_ALERTA}>
        <p>{error}</p>
        <button type="button" onClick={() => { setError(null); setIntento((v) => v + 1); }} className={`mt-2 ${CLASE_BOTON}`}>
          Reintentar
        </button>
      </div>
    );
  }
  if (apelaciones === null) return <p role="status" aria-busy="true" className="text-xs text-[var(--color-subtle)]">Cargando…</p>;
  const avisoVisible = aviso && <p role="status" className="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">{aviso}</p>;
  if (apelaciones.length === 0) {
    return <>{avisoVisible}<p className="text-xs text-[var(--color-subtle)]">No hay apelaciones del foro pendientes.</p></>;
  }

  return (
    <>
    {avisoVisible}
    <ul className="space-y-3">
      {apelaciones.map((a) => (
        <li key={a.idApelacion}>
          <TarjetaApelacion
            apelacion={a}
            onResuelta={(mensaje) => {
              setApelaciones((previas) => (previas ?? []).filter((x) => x.idApelacion !== a.idApelacion));
              setAviso(mensaje);
              onCambio();
            }}
            onDesactualizado={(mensaje) => {
              setAviso(mensaje);
              setIntento((v) => v + 1);
              onCambio();
            }}
          />
        </li>
      ))}
    </ul>
    </>
  );
}

function TarjetaApelacion({ apelacion, onResuelta, onDesactualizado }: {
  apelacion: ApelacionComunidadModeracion; onResuelta: (mensaje: string) => void; onDesactualizado: (mensaje: string) => void;
}) {
  const [respuesta, setRespuesta] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const idRespuesta = `respuesta-apelacion-comunidad-${apelacion.idApelacion}`;
  const esEliminacion = apelacion.accion === "ELIMINAR_MODERADOR";

  async function resolver(decision: "aceptar" | "rechazar") {
    if (!apelacion.puedeResolver || enviando) return;
    if (decision === "rechazar" && !respuesta.trim()) {
      setError(MENSAJE_RESPUESTA_OBLIGATORIA_COMUNIDAD);
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      const resuelta = await resolverApelacionComunidad(apelacion.idApelacion, decision, respuesta.trim() || undefined);
      if (decision === "rechazar") {
        onResuelta(`Apelación de ${apelacion.nombreAutor} rechazada: la decisión se mantiene.`);
      } else if (resuelta.contenidoRevertido) {
        onResuelta(`Apelación de ${apelacion.nombreAutor} aceptada: el contenido se publicó o se restauró y la falta ya no cuenta.`);
      } else {
        onResuelta(esEliminacion || resuelta.contenidoEliminado
          ? `Apelación de ${apelacion.nombreAutor} aceptada: la falta ya no cuenta, pero el contenido sigue eliminado.`
          : `Apelación de ${apelacion.nombreAutor} aceptada: la falta ya no cuenta; el contenido cambió y no se modificó.`);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) onDesactualizado(err.message);
      else setError(mensajeError(err, "No fue posible registrar la decisión."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <article className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-paper)] p-3 text-sm [overflow-wrap:anywhere]">
      <p className="text-xs text-[var(--color-subtle)]">
        {`${apelacion.tipo === "PUBLICACION" ? "Publicación" : "Respuesta en"} «${apelacion.titulo}» · ${apelacion.nombreAutor} · apelada el ${formatearFecha(apelacion.fechaSolicitud)}`}
      </p>
      <p className="mt-1 text-xs font-semibold text-[var(--color-ink)]">
        {ETIQUETA_DECISION_APELADA[apelacion.accion]}
        {apelacion.contenidoEliminado && " · contenido eliminado"}
      </p>
      <p className="mt-1 text-xs text-[var(--color-subtle)]">
        {`Decisión de ${apelacion.nombreModeradorOriginal} el ${formatearFecha(apelacion.fechaDecision)}: ${apelacion.motivoDecision}`}
      </p>
      <TextoPlano texto={apelacion.contenidoRevisado} className="mt-2" />
      <p className="mt-2 text-xs text-[var(--color-ink)]">
        <span className="font-semibold">Motivo del autor: </span>
        {apelacion.motivoApelacion}
      </p>
      {esEliminacion && (
        <p className="mt-2 text-xs text-[var(--color-subtle)]">
          La eliminación no se puede deshacer: aceptar solo anula la falta.
        </p>
      )}
      {!apelacion.puedeResolver && (
        <p className="mt-2 text-xs text-[var(--color-subtle)]">
          Tú tomaste la decisión original o eres el autor; debe resolverla otra persona.
        </p>
      )}
      <label htmlFor={idRespuesta} className="mt-2 block text-xs font-medium text-[var(--color-subtle)]">
        Respuesta para el autor (opcional si aceptas, obligatoria si rechazas)
        <textarea id={idRespuesta} rows={2} maxLength={1000} value={respuesta} disabled={!apelacion.puedeResolver}
          onChange={(e) => setRespuesta(e.target.value)} className={CLASE_CAMPO} />
      </label>
      {error && <p role="alert" className={`mt-2 ${CLASE_ALERTA}`}>{error}</p>}
      <div className="mt-2 flex gap-2">
        <button type="button" disabled={enviando || !apelacion.puedeResolver} onClick={() => resolver("aceptar")}
          aria-label={`Aceptar la apelación de ${apelacion.nombreAutor}`} className={CLASE_BOTON}>
          {enviando ? "Guardando…" : "Aceptar"}
        </button>
        <button type="button" disabled={enviando || !apelacion.puedeResolver} onClick={() => resolver("rechazar")}
          aria-label={`Rechazar la apelación de ${apelacion.nombreAutor}`} className={CLASE_BOTON}>
          Rechazar
        </button>
      </div>
    </article>
  );
}
