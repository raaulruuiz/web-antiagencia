import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowRight, MailCheck } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import { Marco, claseBoton, euros, numero, rellenar, sinMovimiento } from "./comun";

// Sección de resultado tras «Ver mi resultado». Una línea sin su dato se quita.
export default function ResultadoRevision({ datos }) {
  const tituloRef = useRef(null);
  const cajaRef = useRef(null);
  useEffect(() => {
    tituloRef.current?.focus({ preventScroll: true });
    cajaRef.current?.scrollIntoView({ behavior: sinMovimiento() ? "auto" : "smooth", block: "start" });
  }, [datos]);

  const valores = {
    gastoAnual: datos.gastoAnual > 0 ? euros(datos.gastoAnual) : null,
    ahorroMin: datos.ahorroAnualMax > 0 ? euros(datos.ahorroAnualMin) : null,
    ahorroMax: datos.ahorroAnualMax > 0 ? euros(datos.ahorroAnualMax) : null,
    horasAnuales: datos.horasAnuales > 0 ? numero(datos.horasAnuales) : null,
    valorHoras: datos.horasAnuales > 0 && datos.valorHorasAnual > 0 ? euros(datos.valorHorasAnual) : null,
    nombreTareaTop: datos.nombreTareaTop || null,
  };
  const lineas = [T.resultado.lineaCuotas, T.resultado.lineaHoras, T.resultado.lineaAhorro]
    .map((l) => rellenar(l, valores))
    .filter(Boolean);
  const cierre = rellenar(T.resultado.cierre, valores);
  const enlace = `/reservar/revisar-mis-costes?origen=revision&ref=${encodeURIComponent(datos.ref)}`;

  return (
    <motion.div
      ref={cajaRef}
      initial={sinMovimiento() ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="mt-10 scroll-mt-6"
    >
      <Marco className="shadow-[0_30px_90px_-40px_rgba(0,103,253,.8)]" interior="p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8fb8ff] mb-3">Ref. {datos.ref}</p>
        <h2 ref={tituloRef} tabIndex={-1} className="text-3xl sm:text-4xl font-bold leading-tight mb-6 focus:outline-none">
          <span className="rv-degradado">{T.resultado.titulo}</span>
        </h2>
        {lineas.length > 0 && (
          <ul className="space-y-3 mb-6">
            {lineas.map((l) => (
              <li key={l} className="flex gap-3 text-lg sm:text-xl leading-snug text-white">
                <span aria-hidden="true" className="mt-2.5 w-2 h-2 flex-shrink-0 rounded-full bg-gradient-to-br from-[#0067FD] to-[#7000FF] shadow-[0_0_10px_#0067FD]" />
                <span>{l}</span>
              </li>
            ))}
          </ul>
        )}
        {cierre && <p className="text-white/80 text-base sm:text-lg leading-relaxed mb-6">{cierre}</p>}
        {datos.informe && (
          <p className="flex items-start gap-2 text-sm text-white/80 mb-6 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <MailCheck aria-hidden="true" className="w-5 h-5 flex-shrink-0 text-[#8fb8ff]" />
            {T.resultado.avisoEmail}
          </p>
        )}
        <a href={enlace} className={`${claseBoton} w-full sm:w-auto text-lg`}>
          {T.resultado.ctaLlamada}
          <ArrowRight aria-hidden="true" className="w-5 h-5" />
        </a>
      </Marco>
    </motion.div>
  );
}
