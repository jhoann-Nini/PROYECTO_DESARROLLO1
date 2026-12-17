"use client";

import { useState } from "react";
import Input, { type InputProps } from "./Input";
import { CLASE_FOCO } from "./foco";

export interface InputContrasenaProps extends Omit<InputProps, "type"> {
  etiquetaMostrar?: string;
  etiquetaOcultar?: string;
}

/**
 * Campo de contraseña con botón accesible (icono de ojo) para alternar
 * entre texto oculto (`password`) y visible (`text`).
 */
export default function InputContrasena({
  className = "",
  etiquetaMostrar = "Mostrar contraseña",
  etiquetaOcultar = "Ocultar contraseña",
  disabled,
  ...props
}: InputContrasenaProps) {
  const [visible, setVisible] = useState(false);
  const etiqueta = visible ? etiquetaOcultar : etiquetaMostrar;

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        disabled={disabled}
        className={`pr-10 ${className}`.trim()}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => setVisible((actual) => !actual)}
        aria-label={etiqueta}
        aria-pressed={visible}
        title={etiqueta}
        className={`absolute inset-y-0 right-0 flex min-w-10 cursor-pointer items-center justify-center rounded-input text-subtle transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 ${CLASE_FOCO}`}
      >
        {visible ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.89 1 12a11.05 11.05 0 0 1 5.17-5.94" />
            <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.11 11 8a11.05 11.05 0 0 1-2.16 3.19" />
            <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
            <path d="M1 1l22 22" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}
