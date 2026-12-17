import React, { useEffect, useMemo, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CalendarCheck, MailCheck, MailWarning } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import FooterMinimal from "@/components/landing/FooterMinimal";
import { Antetitulo, ESTILOS, Marco, claseBoton, claseBotonSec, euros, leerResultado, numero, rellenar, rubik, sinMovimiento, track } from "@/components/revision/comun";

// /revision/gracias: el resultado de la revisión, la llamada para afinarlo y el aviso del email.
// Los datos llegan por el estado del router; si recarga, de sessionStorage. Sin datos, vuelta al form.
const G = T.gracias;
const MAX_LISTA = 5;

function Lista({ titulo, filas, valor }) {
  if (!filas.length) return null;
  const max = Math.max(...filas.map((f) => f.n), 1);
  return (
    <div className="min-w-0">
      <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/65 mb-3">{titulo}</h2>
      <ul className="space-y-2.5">
        {filas.map((f, i) => (
          <li key={`${i}-${f.nombre}`} className="min-w-0">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-white/85 truncate">{f.nombre}</span>
              <span className="text-white font-semibold tabular-nums flex-shrink-0">{valor(f.n)}</span>
            </div>
            <div aria-hidden="true" className="mt-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-[#0067FD] to-[#7000FF]" style={{ width: `${Math.max(4, (f.n / max) * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function RevisionGracias() {
  const { state } = useLocation();
  const datos = useMemo(() => state?.resultado || leerResultado(), [state]);
  const tituloRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    tituloRef.current?.focus({ preventScroll: true });
    track(datos ? "revision-gracias" : "revision-gracias-sin-datos");
  }, [datos]);

  const valores = datos
    ? {
        gastoAnual: datos.gastoAnual > 0 ? euros(datos.gastoAnual) : null,
        ahorroMin: datos.ahorroAnualMax > 0 ? euros(datos.ahorroAnualMin) : null,
        ahorroMax: datos.ahorroAnualMax > 0 ? euros(datos.ahorroAnualMax) : null,
        horasAnuales: datos.horasAnuales > 0 ? numero(datos.horasAnuales) : null,
        valorHoras: datos.horasAnuales > 0 && datos.valorHorasAnual > 0 ? euros(datos.valorHorasAnual) : null,
      }
    : {};
  const lineas = datos ? [G.lineaCuotas, G.lineaHoras, G.lineaAhorro].map((l) => rellenar(l, valores)).filter(Boolean) : [];
  const cuotas = (datos?.herramientas || [])
    .filter((h) => h.costeAnual > 0)
    .sort((a, b) => b.costeAnual - a.costeAnual)
    .slice(0, MAX_LISTA)
    .map((h) => ({ nombre: h.nombre, n: h.costeAnual }));
  const tareas = (datos?.tareas || [])
    .filter((t) => t.horasAnuales > 0)
    .sort((a, b) => b.horasAnuales - a.horasAnuales)
    .slice(0, MAX_LISTA)
    .map((t) => ({ nombre: t.nombre, n: t.horasAnuales }));
  const enlace = datos ? `/reservar/revisar-mis-costes?origen=revision&ref=${encodeURIComponent(datos.ref)}` : "";
  const aparecer = sinMovimiento() ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } };

  return (
    <>
      <Helmet>
        <html lang="es" />
        <title>{G.meta.titulo}</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="theme-color" content="#121212" />
      </Helmet>
      <style>{ESTILOS}</style>

      <div className="rv-raiz relative min-h-screen overflow-x-clip flex flex-col selection:bg-[#7000FF] selection:text-white" style={rubik}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden">
          <div className="absolute inset-0 rv-rejilla" />
          <div className="absolute -top-56 -left-40 w-[620px] h-[620px] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(closest-side, #0067FD, transparent)" }} />
          <div className="absolute top-40 -right-56 w-[680px] h-[680px] rounded-full opacity-35 blur-3xl" style={{ background: "radial-gradient(closest-side, #7000FF, transparent)" }} />
        </div>

        <header className="relative z-10 px-5 pt-5 sm:pt-7">
          <div className="max-w-3xl mx-auto">
            <Link to="/" className="inline-flex items-center gap-2.5 min-h-[44px] font-bold tracking-[0.22em] text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-md">
              <span aria-hidden="true" className="w-6 h-6 rounded-md bg-gradient-to-br from-[#0067FD] to-[#7000FF] shadow-[0_0_18px_rgba(0,103,253,.6)]" />
              ANTIAGENCIA
            </Link>
          </div>
        </header>

        <main className="relative flex-1 px-5 pt-8 sm:pt-14 pb-16 sm:pb-24">
          <motion.div {...aparecer} className="max-w-3xl mx-auto">
            {datos ? (
              <>
                <Antetitulo className="mb-4">{G.antetitulo}</Antetitulo>
                <h1 ref={tituloRef} tabIndex={-1} className="text-4xl sm:text-6xl font-bold leading-[1.05] mb-8 focus:outline-none">
                  <span className="rv-degradado">{G.titulo}</span>
                </h1>

                <Marco className="shadow-[0_30px_90px_-40px_rgba(0,103,253,.8)] mb-6" interior="p-6 sm:p-9">
                  {lineas.length > 0 && (
                    <ul className="space-y-4 mb-2">
                      {lineas.map((l) => (
                        <li key={l} className="flex gap-3 text-lg sm:text-2xl leading-snug text-white">
                          <span aria-hidden="true" className="mt-2.5 sm:mt-3 w-2 h-2 flex-shrink-0 rounded-full bg-gradient-to-br from-[#0067FD] to-[#7000FF] shadow-[0_0_10px_#0067FD]" />
                          <span>{l}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {(cuotas.length > 0 || tareas.length > 0) && (
                    <div className="grid sm:grid-cols-2 gap-6 sm:gap-8 mt-6 pt-6 border-t border-white/10">
                      <Lista titulo={G.tituloCuotas} filas={cuotas} valor={(n) => `${euros(n)}/año`} />
                      <Lista titulo={G.tituloTareas} filas={tareas} valor={(n) => `${numero(n)} h/año`} />
                    </div>
                  )}
                </Marco>

                <Marco interior="p-6 sm:p-9">
                  <p className="text-white/85 text-lg leading-relaxed mb-6">{G.cierre}</p>
                  <a href={enlace} onClick={() => track("revision-agendar")} className={`${claseBoton} w-full sm:w-auto sm:min-w-[16rem] text-lg`}>
                    <CalendarCheck aria-hidden="true" className="w-5 h-5" />
                    {G.ctaLlamada}
                    <ArrowRight aria-hidden="true" className="w-5 h-5" />
                  </a>
                  <p role="status" className="mt-6 flex items-start gap-2.5 text-sm text-white/80 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    {datos.informe ? (
                      <MailCheck aria-hidden="true" className="w-5 h-5 flex-shrink-0 text-[#8fb8ff]" />
                    ) : (
                      <MailWarning aria-hidden="true" className="w-5 h-5 flex-shrink-0 text-[#c9b0ff]" />
                    )}
                    <span>{datos.informe ? G.avisoEmail : G.avisoSinEmail}</span>
                  </p>
                </Marco>
              </>
            ) : (
              <Marco interior="p-6 sm:p-9">
                <h1 ref={tituloRef} tabIndex={-1} className="text-3xl sm:text-4xl font-bold leading-tight mb-4 focus:outline-none">
                  <span className="rv-degradado">{G.titulo}</span>
                </h1>
                <p className="text-white/80 text-lg leading-relaxed mb-6">{G.sinDatos}</p>
                <Link to="/revision#form" className={claseBotonSec}>
                  <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                  {G.volver}
                </Link>
              </Marco>
            )}
          </motion.div>
        </main>

        <FooterMinimal />
      </div>
    </>
  );
}
