import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, CalendarCheck, ClipboardList, MessageCircle, ScanLine, Sparkles, Users, Workflow } from "lucide-react";
import { Marco, NumeroAnimado, euros, sinMovimiento } from "./comun";

// Ilustración del hero, en bucle y con cifras de EJEMPLO (se marca en pantalla). Tres fases:
// 1) escaneo: las cuotas pasan por el escáner y se suma lo que cuestan al año;
// 2) corte: destello y barrido que rompen el ritmo, para que se note el cambio aunque no se mire;
// 3) ahorro: otra vista distinta. Rejilla de las cuotas con un sello «0 €» una a una y el total
//    tachado que cae hasta lo que cuesta el servidor. Se queda un momento y vuelve a empezar.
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
const AHORRO_ANO = TOTAL_ANO - SERVIDOR_ANO;
// Pasos: 0..N-1 escaneo, N corte, N+1 ahorro.
const CORTE = N;
const AHORRO = N + 1;
const DURACION = (paso) => (paso < N ? 1500 : paso === CORTE ? 1300 : 7000);
const SELLO_RETRASO = 0.5; // s antes del primer sello
const SELLO_PASO = 0.28; // s entre sellos

function Escaneo({ activo }) {
  return (
    <motion.div key="escaneo" className="absolute inset-0" exit={{ opacity: 0, scale: 0.96, filter: "blur(6px)" }} transition={{ duration: 0.35 }}>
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
    </motion.div>
  );
}

// Destello morado y barrido de luz: el «corte» entre sumar y ahorrar.
function Corte() {
  return (
    <motion.div key="corte" aria-hidden="true" className="absolute inset-0 flex items-center justify-center overflow-hidden" exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <motion.div className="absolute inset-0 bg-[#7000FF]" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0.3] }} transition={{ duration: 1.1, times: [0, 0.2, 1] }} />
      <motion.div
        className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent skew-x-[-20deg]"
        initial={{ x: "-150%" }}
        animate={{ x: "250%" }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
      />
      <motion.p
        className="relative text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: [0.6, 1.08, 1], opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
      >
        <Sparkles className="w-6 h-6" />
        Ahora, con lo tuyo
      </motion.p>
    </motion.div>
  );
}

// Vista de ahorro: rejilla de cuotas con sello «0 €» una a una.
function Ahorro({ quieto }) {
  return (
    <motion.div key="ahorro" className="absolute inset-0 p-3 sm:p-4 flex flex-col" initial={quieto ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <ul className="grid grid-cols-2 gap-2 sm:gap-2.5 flex-1">
        {TARJETAS.map((c, i) => {
          const { Icono } = c;
          const retraso = SELLO_RETRASO + i * SELLO_PASO;
          return (
            <li key={c.nombre} className="relative rounded-xl border border-white/10 bg-[#15151c] px-2.5 py-2 flex items-center gap-2 overflow-hidden">
              <span className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center bg-white/[0.06]">
                <Icono aria-hidden="true" className="w-3.5 h-3.5 text-white/80" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold text-white truncate">{c.nombre}</span>
                <motion.span
                  className="block text-[11px] text-white/55 tabular-nums line-through decoration-[#ff7a8a] decoration-2"
                  initial={quieto ? false : { textDecorationColor: "rgba(255,122,138,0)" }}
                  animate={{ textDecorationColor: "rgba(255,122,138,1)" }}
                  transition={{ delay: retraso, duration: 0.2 }}
                >
                  {euros(c.mes)}/mes
                </motion.span>
              </span>
              {/* sello */}
              <motion.span
                className="flex-shrink-0 rounded-md border-2 border-[#c9a6ff] text-[#e3d1ff] text-xs font-extrabold px-1.5 py-0.5 rotate-[-8deg] shadow-[0_0_14px_rgba(168,123,255,.7)]"
                initial={quieto ? false : { scale: 2.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: retraso, type: "spring", stiffness: 520, damping: 18 }}
              >
                0 €
              </motion.span>
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-xl bg-[#a87bff]"
                initial={{ opacity: 0 }}
                animate={quieto ? { opacity: 0 } : { opacity: [0, 0.35, 0] }}
                transition={{ delay: retraso, duration: 0.45 }}
              />
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}

export default function EscanerCuotas() {
  const quieto = sinMovimiento();
  const [paso, setPaso] = useState(quieto ? AHORRO : 0);
  // Total que se enseña: sube al escanear; en el ahorro baja a lo del servidor cuando se han puesto los sellos.
  const [caido, setCaido] = useState(quieto);

  useEffect(() => {
    if (quieto) return;
    const t = setTimeout(() => setPaso((p) => (p >= AHORRO ? 0 : p + 1)), DURACION(paso));
    return () => clearTimeout(t);
  }, [paso, quieto]);

  useEffect(() => {
    if (quieto) return;
    setCaido(false);
    if (paso !== AHORRO) return;
    const t = setTimeout(() => setCaido(true), (SELLO_RETRASO + N * SELLO_PASO) * 1000);
    return () => clearTimeout(t);
  }, [paso, quieto]);

  const escaneando = paso < N;
  const ahorro = paso === AHORRO;
  const activo = escaneando ? paso : N - 1;
  const total = escaneando ? TARJETAS.slice(0, activo + 1).reduce((s, c) => s + c.mes * 12, 0) : caido ? SERVIDOR_ANO : TOTAL_ANO;

  return (
    <figure
      role="img"
      aria-label={`Ilustración de ejemplo: un escáner suma cuotas mensuales, ${euros(TOTAL_ANO)} al año. Luego cada cuota pasa a 0 € con herramientas a medida y el total baja a ${euros(SERVIDOR_ANO)} al año de servidor: ahorras ${euros(AHORRO_ANO)}.`}
      className="relative w-full max-w-md mx-auto lg:max-w-none"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[2rem] opacity-60 blur-3xl transition-[background] duration-700"
        style={{
          background: ahorro
            ? "radial-gradient(60% 50% at 30% 30%, rgba(112,0,255,.55), transparent), radial-gradient(60% 50% at 75% 75%, rgba(201,166,255,.4), transparent)"
            : "radial-gradient(60% 50% at 30% 30%, rgba(0,103,253,.45), transparent), radial-gradient(60% 50% at 75% 75%, rgba(112,0,255,.45), transparent)",
        }}
      />
      <Marco className="relative shadow-[0_30px_80px_-30px_rgba(112,0,255,.6)]" interior="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">
            {ahorro ? <Sparkles aria-hidden="true" className="w-4 h-4 text-[#c9a6ff]" /> : <ScanLine aria-hidden="true" className="w-4 h-4 text-[#8fb8ff]" />}
            {ahorro ? "Con herramientas tuyas" : "Escáner de cuotas"}
          </p>
          <span className="text-[11px] font-medium uppercase tracking-wider text-white/75 border border-white/20 rounded-full px-2.5 py-0.5">Ejemplo</span>
        </div>

        <div className="relative h-[264px] sm:h-[300px] overflow-hidden rounded-xl bg-[#0c0c11] border border-white/[0.06]">
          <div aria-hidden="true" className="absolute inset-0 rv-rejilla opacity-60" />
          <AnimatePresence mode="wait" initial={false}>
            {escaneando && <Escaneo activo={activo} />}
            {paso === CORTE && <Corte />}
            {ahorro && <Ahorro quieto={quieto} />}
          </AnimatePresence>
        </div>

        <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/65 mb-1">{ahorro ? "Pagarías al año" : "Detectado al año"}</p>
            <p className="flex items-baseline gap-3 flex-wrap leading-none">
              {ahorro && caido && (
                <motion.span initial={quieto ? false : { opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="text-lg sm:text-xl font-semibold text-white/45 line-through decoration-[#ff7a8a] decoration-2 tabular-nums">
                  {euros(TOTAL_ANO)}
                </motion.span>
              )}
              <span className="text-3xl sm:text-4xl font-bold">
                <NumeroAnimado valor={total} className="rv-degradado" />
              </span>
            </p>
          </div>
          <div className="text-right pb-1">
            {ahorro && caido ? (
              <motion.p
                initial={quieto ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 14, delay: 0.5 }}
                className="rounded-xl bg-gradient-to-br from-[#7000FF] to-[#a87bff] px-3 py-1.5 text-white shadow-[0_0_30px_rgba(168,123,255,.7)]"
              >
                <span className="block text-[10px] uppercase tracking-[0.16em] text-white/85">Ahorras</span>
                <span className="block text-lg sm:text-xl font-extrabold tabular-nums leading-tight">{euros(AHORRO_ANO)}/año</span>
              </motion.p>
            ) : (
              <p className="text-xs text-white/65 tabular-nums">{escaneando ? `${activo + 1}/${N} cuotas` : ahorro ? "5 €/mes de servidor" : ""}</p>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="mt-3 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r ${ahorro ? "from-[#7000FF] to-[#c9a6ff]" : "from-[#0067FD] to-[#7000FF]"}`}
            initial={false}
            animate={{ width: ahorro ? (caido ? "3%" : "100%") : `${((activo + 1) / N) * 100}%` }}
            transition={{ duration: ahorro && caido ? 0.9 : 0.6 }}
          />
        </div>
      </Marco>
    </figure>
  );
}
