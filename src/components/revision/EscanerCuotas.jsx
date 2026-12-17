import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, CalendarCheck, ClipboardList, Mail, MessageCircle, ScanLine, Users } from "lucide-react";
import { Marco, NumeroAnimado, euros, sinMovimiento } from "./comun";

// Ilustración del hero: cuotas genéricas pasando por un escáner. Cifras de EJEMPLO (se marca en pantalla).
const TARJETAS = [
  { nombre: "CRM", detalle: "3 usuarios", mes: 45, Icono: Users },
  { nombre: "Reservas", detalle: "Plan básico", mes: 19, Icono: CalendarCheck },
  { nombre: "Formularios", detalle: "Plan pro", mes: 29, Icono: ClipboardList },
  { nombre: "Chat", detalle: "1 agente", mes: 33, Icono: MessageCircle },
  { nombre: "Email marketing", detalle: "Hasta 2.500", mes: 25, Icono: Mail },
  { nombre: "Informes", detalle: "Panel", mes: 15, Icono: BarChart3 },
];
const N = TARJETAS.length;
const ALTO = 60;
const SEPARACION = 72;

export default function EscanerCuotas() {
  const [activo, setActivo] = useState(sinMovimiento() ? 3 : 0);

  useEffect(() => {
    if (sinMovimiento()) return;
    const t = setInterval(() => setActivo((a) => (a + 1) % N), 1700);
    return () => clearInterval(t);
  }, []);

  const detectado = TARJETAS.slice(0, activo + 1).reduce((s, c) => s + c.mes * 12, 0);

  return (
    <figure
      role="img"
      aria-label="Ilustración de ejemplo: un escáner repasa cuotas mensuales y suma lo que cuestan al año."
      className="relative w-full max-w-md mx-auto lg:max-w-none"
    >
      <div aria-hidden="true" className="absolute -inset-6 rounded-[2rem] opacity-60 blur-3xl" style={{ background: "radial-gradient(60% 50% at 30% 30%, rgba(0,103,253,.45), transparent), radial-gradient(60% 50% at 75% 75%, rgba(112,0,255,.45), transparent)" }} />
      <Marco className="relative shadow-[0_30px_80px_-30px_rgba(112,0,255,.6)]" interior="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">
            <ScanLine aria-hidden="true" className="w-4 h-4 text-[#8fb8ff]" />
            Escáner de cuotas
          </p>
          <span className="text-[11px] font-medium uppercase tracking-wider text-white/75 border border-white/20 rounded-full px-2.5 py-0.5">Ejemplo</span>
        </div>

        <div className="relative h-[264px] sm:h-[300px] overflow-hidden rounded-xl bg-[#0c0c11] border border-white/[0.06]">
          <div aria-hidden="true" className="absolute inset-0 rv-rejilla opacity-60" />
          {/* línea del escáner */}
          <div aria-hidden="true" className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[76px] rv-haz rv-pulso" />
          <div aria-hidden="true" className="absolute left-3 right-3 top-1/2 h-px bg-gradient-to-r from-transparent via-[#7fb0ff] to-transparent shadow-[0_0_16px_2px_rgba(0,103,253,.7)]" />

          {TARJETAS.map((c, i) => {
            let r = (((i - activo) % N) + N) % N;
            if (r > 3) r -= N;
            const visible = r >= -1 && r <= 2;
            const { Icono } = c;
            return (
              <motion.div
                key={c.nombre}
                initial={false}
                animate={{ y: r * SEPARACION, opacity: visible ? (r === 0 ? 1 : 0.55) : 0, scale: r === 0 ? 1 : 0.94 }}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                className="absolute left-3 right-3 sm:left-5 sm:right-5"
                style={{ top: `calc(50% - ${ALTO / 2}px)`, height: ALTO }}
              >
                <div className={`h-full flex items-center gap-3 rounded-xl px-3 border ${r === 0 ? "border-[#5c9dff]/70 bg-[#141b2e]" : "border-white/10 bg-[#15151c]"}`}>
                  <span className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${r === 0 ? "bg-gradient-to-br from-[#0067FD] to-[#7000FF]" : "bg-white/[0.06]"}`}>
                    <Icono aria-hidden="true" className="w-4 h-4 text-white" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-white truncate">{c.nombre}</span>
                    <span className="block text-xs text-white/60 truncate">{c.detalle}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-semibold text-white tabular-nums">{euros(c.mes)}<span className="text-white/60 font-normal">/mes</span></span>
                    {r <= 0 && <span className="block text-[11px] text-[#8fb8ff] tabular-nums">{euros(c.mes * 12)}/año</span>}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/65 mb-1">Detectado al año</p>
            <p className="text-3xl sm:text-4xl font-bold leading-none">
              <NumeroAnimado valor={detectado} className="rv-degradado" />
            </p>
          </div>
          <p className="text-xs text-white/65 tabular-nums pb-1">{activo + 1}/{N} cuotas</p>
        </div>
        <div aria-hidden="true" className="mt-3 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#0067FD] to-[#7000FF]"
            initial={false}
            animate={{ width: `${((activo + 1) / N) * 100}%` }}
            transition={{ duration: 0.6 }}
          />
        </div>
      </Marco>
    </figure>
  );
}
