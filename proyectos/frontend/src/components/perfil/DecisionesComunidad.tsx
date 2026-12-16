"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiError, crearApelacionComunidad, obtenerMisDecisionesComunidad } from "@/services/api";
import type { DecisionComunidadApelable } from "@/types/comunidad";
import type { EstadoApelacion } from "@/types/moderacion";
import { CLASE_FOCO } from "@/components/ui/foco";
import Button from "@/components/ui/Button";
import Tag from "@/components/ui/Tag";
import { MENSAJE_MOTIVO_OBLIGATORIO } from "@/components/perfil/DecisionesModeracion";

const FORMATO_FECHA = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function formatear(valor: string | null): string {
  if (!valor) return "";
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? valor : FORMATO_FECHA.format(fecha);
}

const ETIQUETA_ACCION: Record<DecisionComunidadApelable["accion"], string> = {
  RECHAZAR: "Rechazada por moderación",
  OCULTAR: "Ocultada por moderación",
  ELIMINAR_MODERADOR: "Eliminada por moderación",
};

const ETIQUETA_ESTADO: Record<EstadoApelacion, string> = {
  PENDIENTE: "En revisión",
  ACEPTADA: "Aceptada",
  RECHAZADA: "Rechazada",
};

function nombreContenido(decision: DecisionComunidadApelable): string {
  return decision.tipo === "PUBLICACION"
    ? `la publicación «${decision.titulo}»`
    : `la respuesta en «${decision.titulo}»`;
}

/**
 * Comunidad, fase 3: decisiones de moderación recientes sobre las
 * publicaciones y respuestas del usuario en el foro, con la opción de
 * apelarlas en un plazo de 15 días. Sin decisiones, o si la consulta falla,
 * no muestra nada.
 */
export default function DecisionesComunidad({ idUsuario }: { idUsuario: number | null | undefined }) {
  const [decisiones, setDecisiones] = useState<DecisionComunidadApelable[] | null>(null);
  const [abierta, setAbierta] = useState<number | null>(null);
  const [motivo, setMotivo] = useState("");
  const [errorMotivo, setErrorMotivo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!idUsuario) return;
    let activo = true;
    obtenerMisDecisionesComunidad()
      .then((datos) => {
        if (activo) setDecisiones(datos);
      })
      .catch(() => {
        if (activo) setDecisiones(null);
      });
    return () => {
      activo = false;
    };
  }, [idUsuario, intento]);

  if (!idUsuario || !decisiones || decisiones.length === 0) return null;

  function abrir(decision: DecisionComunidadApelable) {
    setAbierta(decision.idAuditoria);
    setMotivo("");
    setErrorMotivo(false);
    setErrorEnvio(null);
  }

  async function enviar(decision: DecisionComunidadApelable) {
    if (enviando) return;
    if (motivo.trim() === "") {
      setErrorMotivo(true);
      return;
    }
    setEnviando(true);
    setErrorEnvio(null);
    try {
      const apelacion = await crearApelacionComunidad(decision.idAuditoria, motivo);
      setDecisiones((previas) =>
        previas?.map((d) =>
          d.idAuditoria === decision.idAuditoria ? { ...d, apelable: false, apelacion } : d,
        ) ?? previas,
      );
      setAbierta(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // La causa suele ser definitiva (ya apelada, ya restaurada, hay otra más reciente): recargar.
        setAviso(err.message);
        setAbierta(null);
        setIntento((valor) => valor + 1);
      } else {
        setErrorEnvio(err instanceof ApiError ? err.message : "No fue posible enviar la apelación.");
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section aria-labelledby="titulo-decisiones-comunidad" className="mt-4">
      <h2 id="titulo-decisiones-comunidad" className="text-sm font-medium uppercase text-ink">
        Decisiones del foro
      </h2>
      <p className="mt-1 text-xs text-subtle">
        Decisiones de los últimos 90 días sobre tus publicaciones y respuestas en la comunidad. Si crees
        que alguna fue un error, puedes apelarla durante 15 días; la revisará otra persona.
      </p>
      {aviso && (
        <p role="alert" className="mt-2 text-xs text-status-error">
          {aviso}
        </p>
      )}
      <ul className="mt-2 space-y-2">
        {decisiones.map((decision) => {
          const idMotivo = `motivo-apelacion-comunidad-${decision.idAuditoria}`;
          return (
            <li key={decision.idAuditoria} className="rounded-card border border-line bg-paper p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-ink [overflow-wrap:anywhere]">
                    {`${decision.tipo === "PUBLICACION" ? "Publicación" : "Respuesta en"} «${decision.titulo}»`}
                  </p>
                  <p className="text-xs text-subtle">
                    {`${ETIQUETA_ACCION[decision.accion]} el ${formatear(decision.fechaDecision)}: ${decision.motivoDecision}`}
                  </p>
                </div>
                {decision.apelacion && (
                  <Tag variant={decision.apelacion.estado === "PENDIENTE" ? "pending" : "neutral"}>
                    {ETIQUETA_ESTADO[decision.apelacion.estado]}
                  </Tag>
                )}
              </div>
              {decision.contenidoRevisado && (
                <p className="mt-2 whitespace-pre-line rounded-card bg-canvas p-2 text-xs text-text-body [overflow-wrap:anywhere]">
                  {decision.contenidoRevisado}
                </p>
              )}
              {decision.contenidoEliminado ? (
                <p className="mt-2 text-xs text-subtle">
                  {decision.apelable
                    ? "Si apelas y te dan la razón, la falta deja de contar, pero el contenido eliminado no se puede recuperar."
                    : "El contenido eliminado no se puede recuperar."}
                </p>
              ) : !decision.publicacionDisponible ? (
                <p className="mt-2 text-xs text-subtle">
                  {decision.tipo === "RESPUESTA"
                    ? "La publicación de esta respuesta ya no está disponible."
                    : "La publicación ya no está disponible."}
                </p>
              ) : (
                <Link
                  href={`/comunidad/publicacion/${decision.idPublicacion}`}
                  className={`mt-2 inline-block text-xs text-ink underline ${CLASE_FOCO}`}
                >
                  Ver la publicación
                </Link>
              )}
              {decision.apelacion?.respuesta && (
                <p className="mt-2 text-xs text-ink">
                  <span className="font-medium">Respuesta de moderación: </span>
                  {decision.apelacion.respuesta}
                </p>
              )}

              {!decision.apelable && !decision.apelacion && (
                <p className="mt-2 text-xs text-subtle">
                  Ya no se puede apelar: venció el plazo, el contenido cambió o hay una decisión más reciente
                  sobre él.
                </p>
              )}

              {decision.apelable && abierta !== decision.idAuditoria && (
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => abrir(decision)}
                  aria-label={`Apelar la decisión sobre ${nombreContenido(decision)}`}
                  className="mt-2"
                >
                  Apelar
                </Button>
              )}

              {abierta === decision.idAuditoria && (
                <div className="mt-2 space-y-2">
                  <p className="text-xs text-subtle">
                    {`Puedes apelar hasta el ${formatear(decision.plazoHasta)}. Explica por qué crees que la decisión fue un error.`}
                  </p>
                  <label htmlFor={idMotivo} className="block text-xs font-medium text-subtle">
                    Motivo de la apelación
                    <textarea
                      id={idMotivo}
                      value={motivo}
                      onChange={(evento) => {
                        setMotivo(evento.target.value);
                        if (evento.target.value.trim() !== "") setErrorMotivo(false);
                      }}
                      rows={3}
                      maxLength={1000}
                      aria-describedby={errorMotivo ? `${idMotivo}-error` : undefined}
                      className={`mt-1 block min-h-24 w-full resize-y rounded-input border-0 border-b border-ink bg-transparent px-0 py-3 text-sm text-ink ${CLASE_FOCO}`}
                    />
                  </label>
                  {errorMotivo && (
                    <p id={`${idMotivo}-error`} role="alert" className="text-xs text-status-error">
                      {MENSAJE_MOTIVO_OBLIGATORIO}
                    </p>
                  )}
                  {errorEnvio && (
                    <p role="alert" className="text-xs text-status-error">
                      {errorEnvio}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <Button variant="primary" type="button" onClick={() => enviar(decision)} disabled={enviando}>
                      {enviando ? "Enviando…" : "Enviar apelación"}
                    </Button>
                    <Button variant="secondary" type="button" onClick={() => setAbierta(null)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
