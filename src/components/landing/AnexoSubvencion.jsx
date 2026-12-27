import React from "react";

// Miniatura del Anexo IV (subvención de la Diputación de Granada).
// Es obligatorio mostrarla en la web: va en el footer de todas las páginas.
export default function AnexoSubvencion({ className = "", texto = "Anexo IV · Diputación de Granada" }) {
  return (
    <a
      href="/subvencion/anexo-iv-diputacion-granada.pdf"
      target="_blank"
      rel="noopener"
      className={`flex flex-col items-center gap-1 opacity-60 hover:opacity-100 transition-opacity ${className}`}
    >
      <img
        src="/subvencion/anexo-iv-diputacion-granada-mini.jpg"
        alt="Anexo IV · Subvención Diputación de Granada"
        width={480}
        height={339}
        loading="lazy"
        decoding="async"
        className="w-28 h-auto rounded-sm"
      />
      <span className="text-[10px] text-white/60">{texto}</span>
    </a>
  );
}
