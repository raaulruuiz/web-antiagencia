import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, CalendarCheck, ClipboardList, MessageCircle, ScanLine, Users, Workflow } from "lucide-react";
import { Marco, NumeroAnimado, euros, sinMovimiento } from "./comun";

// Ilustración del hero, en bucle y con cifras de EJEMPLO (se marca en pantalla):
// 1) el escáner repasa las cuotas y suma lo que cuestan al año;
// 2) cada cuota pasa a 0 € con una herramienta a medida y el total baja a lo que cuesta el servidor;
// 3) se queda un momento enseñando el ahorro y vuelve a empezar.
const TARJETAS = [
  { nombre: "CRM", detalle: "3 usuarios", mes: 45, Icono: Users },
  { nombre: "Reservas", detalle: "Plan básico", mes: 19, Icono: CalendarCheck },
  { nombre: "Formularios", detalle: "Plan pro", mes: 29, Icono: ClipboardList },
  { nombre: "Chat", detalle: "1 agente", mes: 33, Icono: MessageCircle },
  { nombre: "Automatizaciones", detalle: "Plan pro", mes: 29, Icono: Workflow },
  { nombre: "Informes", detalle: "Panel", mes: 15, Icono: BarChart3 },
];
const N = TARJETAS.length;
const ALTO = 60;
const SEPARACION = 72;
const SERVIDOR_ANO = 60; // 5 €/mes: lo que cuesta tener tus herramientas en un servidor
const TOTAL_ANO = TARJETAS.reduce((s, c) => s + c.mes * 12, 0);
// Pasos: 0..N-1 escaneo, N..2N-1 cada cuota pasa a 0 €, 2N final con el ahorro.
const FINAL = 2 * N;
const DURACION = (paso) => (paso < N ? 1700 : paso < FINAL ? 1300 : 5000);

export default function EscanerCuotas() {
  const [paso, setPaso] = useState(sinMovimiento() ? FINAL : 0);

  useEffect(() => {
    if (sinMovimiento()) return;
    const t = setTimeout(() => setPaso((p) => (p >= FINAL ? 0 : p + 1)), DURACION(paso));
    return () => clearTimeout(t);
  }, [paso]);

  const ahorrando = paso >= N;
  const final = paso >= FINAL;
  const activo = final ? N - 1 : paso % N;
  // En la fase de ahorro, las cuotas que ya han pasado por el escáner valen 0 €.
  const convertida = (i) => ahorrando && (final || i <= activo);
  const total = ahorrando
    ? SERVIDOR_ANO + TARJETAS.reduce((s, c, i) => s + (convertida(i) ? 0 : c.mes * 12), 0)
    : TARJETAS.slice(0, activo + 1).reduce((s, c) => s + c.mes * 12, 0);
  const progreso = ahorrando ? (final ? 1 : (activo + 1) / N) : (activo + 1) / N;

  return (
    <figure
      role="img"
      aria-label={`Ilustración de ejemplo: un escáner suma cuotas mensuales, ${euros(TOTAL_ANO)} al año, y luego las cambia por herramientas a medida que cuestan ${euros(SERVIDOR_ANO)} al año de servidor.`}
      className="relative w-full max-w-md mx-auto lg:max-w-none"
    >
      <div aria-hidden="true" className="absolute -inset-6 rounded-[2rem] opacity-60 blur-3xl" style={{ background: "radial-gradient(60% 50% at 30% 30%, rgba(0,103,253,.45), transparent), radial-gradient(60% 50% at 75% 75%, rgba(112,0,255,.45), transparent)" }} />
      <Marco className="relative shadow-[0_30px_80px_-30px_rgba(112,0,255,.6)]" interior="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">
            <ScanLine aria-hidden="true" className="w-4 h-4 text-[#8fb8ff]" />
            {ahorrando ? "Cambiando a lo tuyo" : "Escáner de cuotas"}
          </p>
          <span className="text-[11px] font-medium uppercase tracking-wider text-white/75 border border-white/20 rounded-full px-2.5 py-0.5">Ejemplo</span>
        </div>

        <div className="relative h-[264px] sm:h-[300px] overflow-hidden rounded-xl bg-[#0c0c11] border border-white/[0.06]">
          <div aria-hidden="true" className="absolute inset-0 rv-rejilla opacity-60" />
          {/* línea del escáner: azul al sumar, morada al cambiar */}
          <div aria-hidden="true" className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[76px] rv-haz rv-pulso" />
          <div
            aria-hidden="true"
            className={`absolute left-3 right-3 top-1/2 h-px bg-gradient-to-r from-transparent to-transparent transition-colors duration-700 ${
              ahorrando ? "via-[#c9a6ff] shadow-[0_0_16px_2px_rgba(112,0,255,.8)]" : "via-[#7fb0ff] shadow-[0_0_16px_2px_rgba(0,103,253,.7)]"
            }`}
          />

          {TARJETAS.map((c, i) => {
            let r = (((i - activo) % N) + N) % N;
            if (r > 3) r -= N;
            const visible = r >= -1 && r <= 2;
            const hecha = convertida(i);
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
                <div
                  className={`h-full flex items-center gap-3 rounded-xl px-3 border transition-colors duration-500 ${
                    r === 0 ? (hecha ? "border-[#a87bff]/80 bg-[#1d1430]" : "border-[#5c9dff]/70 bg-[#141b2e]") : "border-white/10 bg-[#15151c]"
                  }`}
                >
                  <span className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${r === 0 ? "bg-gradient-to-br from-[#0067FD] to-[#7000FF]" : "bg-white/[0.06]"}`}>
                    <Icono aria-hidden="true" className="w-4 h-4 text-white" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-white truncate">{c.nombre}</span>
                    <span className="block text-xs text-white/60 truncate">{hecha ? "A medida, tuya" : c.detalle}</span>
                  </span>
                  <span className="text-right">
                    {hecha ? (
                      <>
                        <span className="block text-[11px] text-white/45 line-through tabular-nums">{euros(c.mes)}/mes</span>
                        <motion.span
                          initial={sinMovimiento() ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4 }}
                          className="block text-sm font-semibold text-[#c9a6ff] tabular-nums"
                        >
                          0 €<span className="text-white/60 font-normal">/mes</span>
                        </motion.span>
                      </>
                    ) : (
                      <>
                        <span className="block text-sm font-semibold text-white tabular-nums">{euros(c.mes)}<span className="text-white/60 font-normal">/mes</span></span>
                        {(ahorrando || r <= 0) && <span className="block text-[11px] text-[#8fb8ff] tabular-nums">{euros(c.mes * 12)}/año</span>}
                      </>
                    )}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/65 mb-1">{ahorrando ? "Pagarías al año" : "Detectado al año"}</p>
            <p className="text-3xl sm:text-4xl font-bold leading-none">
              <NumeroAnimado valor={total} className="rv-degradado" />
            </p>
          </div>
          <p className="text-xs text-white/65 tabular-nums pb-1 text-right">
            {final ? (
              <motion.span initial={sinMovimiento() ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="block text-sm font-semibold text-[#c9a6ff]">
                Ahorras {euros(TOTAL_ANO - SERVIDOR_ANO)}
              </motion.span>
            ) : ahorrando ? (
              `${activo + 1}/${N} cambiadas`
            ) : (
              `${activo + 1}/${N} cuotas`
            )}
            {ahorrando && <span className="block text-[11px] text-white/50">5 €/mes de servidor</span>}
          </p>
        </div>
        <div aria-hidden="true" className="mt-3 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r ${ahorrando ? "from-[#7000FF] to-[#c9a6ff]" : "from-[#0067FD] to-[#7000FF]"}`}
            initial={false}
            animate={{ width: `${progreso * 100}%` }}
            transition={{ duration: 0.6 }}
          />
        </div>
      </Marco>
    </figure>
  );
}
