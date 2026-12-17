import React from "react";

// Piezas comunes de la calculadora de ahorro (estilos de las landings: sección 4 del encargo).
export const rubik = { fontFamily: "'Rubik', sans-serif" };
export const georgia = { fontFamily: "'Georgia', serif" };

export const claseBoton = (secundario) =>
  `inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-sm font-bold transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0067FD] disabled:opacity-60 disabled:cursor-wait ${
    secundario
      ? "bg-white text-gray-900 border border-gray-900 hover:bg-gray-100"
      : "bg-[#7000FF] text-white hover:bg-[#0067FD]"
  }`;

export const claseEnlace =
  "inline-flex items-center gap-1.5 min-h-[44px] text-[#0067FD] underline underline-offset-2 hover:text-[#7000FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0067FD] rounded-sm";

export const claseInput = (error) =>
  `w-full bg-white border rounded-sm px-4 py-3 text-base text-gray-900 focus:outline-none focus:border-2 focus:border-[#0067FD] focus:ring-2 focus:ring-[#0067FD]/20 ${
    error ? "border-red-700" : "border-gray-300"
  }`;

export function Etiqueta({ htmlFor, children, opcional }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-bold text-gray-900 mb-1" style={rubik}>
      {children}
      {opcional && <span className="font-normal text-gray-500"> (opcional)</span>}
    </label>
  );
}

export function MensajeError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="text-sm text-red-700 mt-1" style={rubik}>
      {children}
    </p>
  );
}

export function Check({ children }) {
  return (
    <li className="flex items-start gap-3">
      <span aria-hidden="true" className="flex-shrink-0 mt-1.5 w-5 h-5 rounded-full bg-[#0067FD] text-white text-xs font-bold flex items-center justify-center" style={rubik}>✓</span>
      <span>{children}</span>
    </li>
  );
}

export function Aviso({ children, className = "" }) {
  return <div className={`border-l-4 border-[#7000FF] pl-5 my-6 ${className}`}>{children}</div>;
}

// Umami (sin cookies, siempre cargado). Nunca datos personales ni importes.
export const track = (nombre, datos) => {
  try {
    window.umami?.track?.(nombre, datos);
  } catch {
    /* analítica bloqueada: no rompe la calculadora */
  }
};

// Acepta «12,5» y «12.5». Vacío o no numérico → NaN (lo valida quien llama).
export const leerNumero = (v) => {
  const t = String(v ?? "").trim().replace(/\s/g, "").replace(",", ".");
  return t === "" ? NaN : Number(t);
};
