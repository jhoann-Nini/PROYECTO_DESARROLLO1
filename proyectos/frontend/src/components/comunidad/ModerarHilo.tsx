"use client";

import { useEffect, useRef, useState } from "react";
import { CLASE_ALERTA, CLASE_BOTON, CLASE_CAMPO } from "@/components/comunidad/estilos";
import { mensajeError } from "@/components/comunidad/errores";
import { cambiarCierreHilo } from "@/services/api";

const MOTIVO_MAX = 500;

/**
 * Cierre y reapertura de un hilo para moderadores (fase 4). El backend
 * vuelve a comprobar el rol, que no sea el autor y que la transición sea
 * válida (409).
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
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button ref={boton} type="button" className={CLASE_BOTON} aria-expanded={abierto}
          onClick={() => { setAviso(null); setAbierto(true); }}>
          {cerrada ? "Reabrir hilo" : "Cerrar hilo"}
        </button>
        {aviso && <span role="status" className="text-xs text-emerald-700">{aviso}</span>}
      </div>
      {abierto && (
        <form onSubmit={confirmar} noValidate className="space-y-2"
          onKeyDown={(e) => { if (e.key === "Escape") cerrarFormulario(); }}>
          <label htmlFor={`motivo-hilo-${idPublicacion}`} className="block text-xs font-medium text-[var(--color-subtle)]">
            Motivo
            <textarea id={`motivo-hilo-${idPublicacion}`} rows={2} value={motivo} maxLength={MOTIVO_MAX} autoFocus
              onChange={(e) => setMotivo(e.target.value)} className={CLASE_CAMPO} />
          </label>
          <p className="text-right text-xs text-[var(--color-subtle)]">{`${motivo.length}/${MOTIVO_MAX}`}</p>
          {error && <p role="alert" className={CLASE_ALERTA}>{error}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={enviando} className={CLASE_BOTON}>Confirmar</button>
            <button type="button" onClick={cerrarFormulario} className={CLASE_BOTON}>Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}
