"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthModal from "@/components/AuthModal";
import EstadoVacio from "@/components/ui/EstadoVacio";
import { CLASE_ALERTA, CLASE_BOTON, CLASE_BOTON_PRINCIPAL } from "@/components/comunidad/estilos";
import { formatearFecha, mensajeError } from "@/components/comunidad/errores";
import { enlaceNotificacion, textoNotificacion } from "@/components/notificaciones/textoNotificacion";
import { CLASE_FOCO } from "@/components/ui/foco";
import { avisarCambioNotificaciones, useResumenNotificaciones } from "@/hooks/useResumenNotificaciones";
import { useSesionTecReview } from "@/hooks/useSesionTecReview";
import {
  guardarPreferenciasNotificacion,
  marcarNotificacionLeida,
  marcarTodasNotificacionesLeidas,
  obtenerNotificaciones,
  obtenerPreferenciasNotificacion,
} from "@/services/api";
import type { NotificacionComunidad, PreferenciasNotificacion } from "@/types/notificaciones";

const ETIQUETAS_PREFERENCIAS: { clave: keyof PreferenciasNotificacion; etiqueta: string }[] = [
  { clave: "respuestaPublicacion", etiqueta: "Respuestas a mis publicaciones" },
  { clave: "respuestaRespuesta", etiqueta: "Respuestas a mis respuestas" },
  { clave: "reacciones", etiqueta: "«Me gusta» en mi contenido" },
  { clave: "actividadHilo", etiqueta: "Actividad en hilos donde participé" },
  { clave: "reporteResuelto", etiqueta: "Resultado de mis reportes" },
];

/** Notificaciones de la comunidad (fase 5): lista, marcar como leídas y preferencias. */
export default function NotificacionesCliente() {
  const router = useRouter();
  const { usuario, cargando, establecerUsuario } = useSesionTecReview();
  const [items, setItems] = useState<NotificacionComunidad[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [errorCarga, setErrorCarga] = useState<unknown>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [modalAuth, setModalAuth] = useState(false);
  const idSesion = usuario?.id ?? null;
  // El contador del servidor cuenta también las no leídas de páginas que aún no se cargaron.
  const { resumen } = useResumenNotificaciones(idSesion);

  useEffect(() => {
    if (!idSesion) return;
    let activo = true;
    obtenerNotificaciones(null)
      .then((pagina) => {
        if (!activo) return;
        setItems(pagina.items);
        setCursor(pagina.nextCursor);
        setErrorCarga(null);
      })
      .catch((err: unknown) => {
        if (activo) setErrorCarga(err);
      });
    return () => {
      activo = false;
    };
  }, [idSesion, intento]);

  async function cargarMas() {
    if (!cursor) return;
    setCargandoMas(true);
    try {
      const pagina = await obtenerNotificaciones(cursor);
      setItems((previas) => [...(previas ?? []), ...pagina.items]);
      setCursor(pagina.nextCursor);
    } catch (err) {
      setErrorAccion(mensajeError(err, "No fue posible cargar más notificaciones."));
    } finally {
      setCargandoMas(false);
    }
  }

  function marcarLocal(id: number) {
    setItems((previas) => previas?.map((n) => (n.idNotificacion === id ? { ...n, leida: true } : n)) ?? previas);
  }

  async function marcar(id: number) {
    try {
      await marcarNotificacionLeida(id);
      marcarLocal(id);
      avisarCambioNotificaciones();
    } catch (err) {
      setErrorAccion(mensajeError(err, "No fue posible marcar la notificación."));
    }
  }

  async function abrir(evento: React.MouseEvent<HTMLAnchorElement>, n: NotificacionComunidad, enlace: string) {
    evento.preventDefault();
    if (!n.leida) {
      // Si falla, se navega igual: marcarla es una ayuda, no un requisito.
      await marcarNotificacionLeida(n.idNotificacion).catch(() => undefined);
    }
    router.push(enlace);
  }

  async function marcarTodas() {
    try {
      await marcarTodasNotificacionesLeidas();
      setItems((previas) => previas?.map((n) => ({ ...n, leida: true })) ?? previas);
      avisarCambioNotificaciones();
    } catch (err) {
      setErrorAccion(mensajeError(err, "No fue posible marcar las notificaciones."));
    }
  }

  const modal = (
    <AuthModal
      isOpen={modalAuth}
      onClose={() => setModalAuth(false)}
      onLoginSuccess={(usuarioSesion) => {
        establecerUsuario(usuarioSesion);
        setModalAuth(false);
      }}
    />
  );

  if (cargando) {
    return <p role="status" aria-busy="true" className="text-sm text-[var(--color-subtle)]">Cargando…</p>;
  }

  if (!usuario) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-[var(--color-subtle)]">Inicia sesión para ver tus notificaciones.</p>
        <button type="button" onClick={() => setModalAuth(true)} className={CLASE_BOTON_PRINCIPAL}>Iniciar sesión</button>
        {modal}
      </div>
    );
  }

  const hayNoLeidas = (items?.some((n) => !n.leida) ?? false) || (resumen?.noLeidas ?? 0) > 0;

  return (
    <div className="space-y-8">
      <section aria-labelledby="titulo-lista" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="titulo-lista" className="text-lg font-semibold text-[var(--color-ink)]">Recientes</h2>
          <button type="button" onClick={marcarTodas} disabled={!hayNoLeidas} className={CLASE_BOTON}>
            Marcar todas como leídas
          </button>
        </div>
        {errorAccion && <p role="alert" className={CLASE_ALERTA}>{errorAccion}</p>}
        {errorCarga ? (
          <EstadoVacio
            tipo="error"
            titulo="No fue posible cargar tus notificaciones"
            descripcion={mensajeError(errorCarga, "Inténtalo de nuevo en unos segundos.")}
            accion={{ etiqueta: "Reintentar", onClick: () => { setErrorCarga(null); setIntento((v) => v + 1); } }}
          />
        ) : items === null ? (
          <p role="status" aria-busy="true" className="text-sm text-[var(--color-subtle)]">Cargando notificaciones…</p>
        ) : items.length === 0 ? (
          <EstadoVacio titulo="No tienes notificaciones" descripcion="Aquí verás las respuestas y los «Me gusta» a lo que publiques en la comunidad." />
        ) : (
          <ul className="divide-y divide-[var(--color-hairline)] rounded-lg border border-[var(--color-hairline)] bg-[var(--color-paper)]">
            {items.map((n) => {
              const enlace = enlaceNotificacion(n);
              const texto = textoNotificacion(n);
              return (
                <li key={n.idNotificacion} className="flex flex-wrap items-start justify-between gap-2 p-4">
                  <div className="min-w-0 space-y-1">
                    {enlace ? (
                      <a href={enlace} onClick={(e) => abrir(e, n, enlace)}
                        className={`text-sm text-[var(--color-ink)] hover:text-[var(--color-brand-blue)] ${n.leida ? "" : "font-semibold"} ${CLASE_FOCO}`}>
                        {texto}
                      </a>
                    ) : (
                      <p className={`text-sm text-[var(--color-subtle)] ${n.leida ? "" : "font-semibold"}`}>{texto}</p>
                    )}
                    <p className="text-xs text-[var(--color-subtle)]">
                      {formatearFecha(n.fecha)}
                      {!n.leida && <span className="ml-2 font-semibold text-[var(--color-brand-blue)]">Sin leer</span>}
                    </p>
                  </div>
                  {!n.leida && !enlace && (
                    <button type="button" onClick={() => marcar(n.idNotificacion)} className={CLASE_BOTON}>
                      Marcar como leída
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {cursor && (
          <button type="button" onClick={cargarMas} disabled={cargandoMas} className={CLASE_BOTON}>
            {cargandoMas ? "Cargando…" : "Cargar más"}
          </button>
        )}
      </section>
      <Preferencias />
    </div>
  );
}

function Preferencias() {
  const [preferencias, setPreferencias] = useState<PreferenciasNotificacion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let activo = true;
    obtenerPreferenciasNotificacion()
      .then((datos) => {
        if (activo) setPreferencias(datos);
      })
      .catch((err: unknown) => {
        if (activo) setError(mensajeError(err, "No fue posible cargar tus preferencias."));
      });
    return () => {
      activo = false;
    };
  }, []);

  async function guardar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!preferencias) return;
    setGuardando(true);
    setAviso("");
    try {
      setPreferencias(await guardarPreferenciasNotificacion(preferencias));
      setError(null);
      setAviso("Preferencias guardadas.");
    } catch (err) {
      setError(mensajeError(err, "No fue posible guardar tus preferencias."));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section aria-labelledby="titulo-preferencias" className="space-y-3">
      <h2 id="titulo-preferencias" className="text-lg font-semibold text-[var(--color-ink)]">Preferencias</h2>
      {error && <p role="alert" className={CLASE_ALERTA}>{error}</p>}
      {preferencias && (
        <form onSubmit={guardar} className="space-y-3">
          <fieldset className="space-y-2">
            <legend className="text-sm text-[var(--color-subtle)]">Quiero recibir notificaciones de:</legend>
            {ETIQUETAS_PREFERENCIAS.map(({ clave, etiqueta }) => (
              <label key={clave} className="flex items-center gap-2 text-sm text-[var(--color-ink)]">
                <input type="checkbox" checked={preferencias[clave]} className={CLASE_FOCO}
                  onChange={(e) => setPreferencias({ ...preferencias, [clave]: e.target.checked })} />
                {etiqueta}
              </label>
            ))}
          </fieldset>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={guardando} className={CLASE_BOTON_PRINCIPAL}>Guardar preferencias</button>
            <span role="status" className="text-xs text-emerald-700">{aviso}</span>
          </div>
        </form>
      )}
    </section>
  );
}
