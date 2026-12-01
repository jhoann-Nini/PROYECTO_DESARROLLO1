"use client";

import { useEffect, useRef, useState } from "react";
import { CLASE_ALERTA, CLASE_BOTON, CLASE_CAMPO } from "@/components/comunidad/estilos";
import { mensajeError } from "@/components/comunidad/errores";
import { ApiError, cambiarCierreHilo, obtenerPublicacionComunidad } from "@/services/api";

const MOTIVO_MAX = 500;

/**
 * Cierre y reapertura de un hilo para moderadores (fase 4). El backend
 * vuelve a comprobar el rol, que no sea el autor y que la transición sea
 * válida (409). Tras un 409 relee el hilo: si otra persona ya lo cerró o
 * reabrió, cierra el formulario, lo anuncia y el botón muestra el estado real.
 */
export default function ModerarHilo({ idPublicacion, cerrada, onCambio }: {
  idPublicacion: number;
  cerrada: boolean;
  onCambio: (cerrada: boolean) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const devolverFoco = useRef(false);

  useEffect(() => {
    if (!abierto && devolverFoco.current) {
      devolverFoco.current = false;
      boton.current?.focus();
    }
  }, [abierto]);

  function cerrarFormulario() {
    devolverFoco.current = true;
    setAbierto(false);
    setMotivo("");
    setError(null);
  }

  async function confirmar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const texto = motivo.trim();
    if (!texto) {
      setError("Escribe el motivo de la decisión.");
      return;
    }
    setEnviando(true);
    try {
      const resultado = await cambiarCierreHilo(idPublicacion, cerrada ? "reabrir" : "cerrar", texto);
      const nuevo = resultado.cerrada ?? !cerrada;
      setAviso(nuevo ? "Hilo cerrado" : "Hilo reabierto");
      cerrarFormulario();
      onCambio(nuevo);
    } catch (err) {
      setError(mensajeError(err, "No fue posible cambiar el estado del hilo."));
      if (err instanceof ApiError && err.status === 409) {
        await sincronizar();
      }
    } finally {
      setEnviando(false);
    }
  }

  /**
   * Relee el hilo tras un 409. Si otra persona ya hizo el cambio, cierra el formulario (si quedara abierto,
   * «Confirmar» haría la acción contraria con este motivo) y anuncia el estado real. Si no se puede releer,
   * queda el mensaje del 409.
   */
  async function sincronizar() {
    try {
      const actual = await obtenerPublicacionComunidad(idPublicacion);
      if (actual.cerrada !== cerrada) {
        cerrarFormulario();
        setAviso(actual.cerrada
          ? "Otra persona de moderación ya cerró el hilo"
          : "Otra persona de moderación ya reabrió el hilo");
        onCambio(actual.cerrada);
      }
    } catch {
      // Sin cambios: el mensaje del servidor ya explica el conflicto.
    }
  }

  const idCampo = `motivo-hilo-${idPublicacion}`;
  const idError = `${idCampo}-error`;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button ref={boton} type="button" className={CLASE_BOTON} aria-expanded={abierto}
          onClick={() => { setAviso(null); setAbierto(true); }}>
          {cerrada ? "Reabrir hilo" : "Cerrar hilo"}
        </button>
        {/* Siempre montada: una región viva que aparece junto con el texto puede no anunciarse. */}
        <span role="status" className="text-xs text-emerald-700">{aviso ?? ""}</span>
      </div>
      {abierto && (
        <form onSubmit={confirmar} noValidate className="space-y-2"
          onKeyDown={(e) => { if (e.key === "Escape") cerrarFormulario(); }}>
          <label htmlFor={idCampo} className="block text-xs font-medium text-[var(--color-subtle)]">
            Motivo
            <textarea id={idCampo} rows={2} value={motivo} maxLength={MOTIVO_MAX} autoFocus
              aria-invalid={error ? true : undefined} aria-describedby={error ? idError : undefined}
              onChange={(e) => setMotivo(e.target.value)} className={CLASE_CAMPO} />
          </label>
          <p className="text-right text-xs text-[var(--color-subtle)]">{`${motivo.length}/${MOTIVO_MAX}`}</p>
          {error && <p id={idError} role="alert" className={CLASE_ALERTA}>{error}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={enviando} className={CLASE_BOTON}>Confirmar</button>
            <button type="button" onClick={cerrarFormulario} className={CLASE_BOTON}>Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}
