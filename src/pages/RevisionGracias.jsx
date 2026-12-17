import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarCheck, ChevronDown, Loader2, MailCheck, MailWarning } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import { CONFIG_REVISION, equivalencia } from "@/config/revisionCostes.config";
import FooterMinimal from "@/components/landing/FooterMinimal";
import { Antetitulo, ESTILOS, Marco, claseBoton, claseBotonSec, euros, leerResultado, numero, rellenar, rubik, sinMovimiento, track } from "@/components/revision/comun";

// /revision/gracias: el resultado de la revisión, la llamada para afinarlo y el aviso del email.
// Los datos llegan por el estado del router; si recarga, de sessionStorage. Sin datos, vuelta al form.
// El calendario de la llamada se despliega aquí mismo (mismo componente que /reservar).
const Reservar = lazy(() => import("./Reservar"));
const SLUG_RESERVA = "revisar-mis-costes";
const G = T.gracias;
const DURACION_MS = 1800;

// Número que sube desde 0 hasta su valor; avisa al terminar para enseñar la equivalencia.
function Contador({ valor, formato, retraso = 0, onFin }) {
  const [mostrado, setMostrado] = useState(sinMovimiento() ? valor : 0);
  const finRef = useRef(onFin);
  finRef.current = onFin;
  useEffect(() => {
    if (sinMovimiento()) {
      setMostrado(valor);
      finRef.current?.();
      return;
    }
    let raf;
    let inicio;
    const paso = (t) => {
      inicio ??= t;
      const p = Math.min(1, Math.max(0, (t - inicio - retraso) / DURACION_MS));
      setMostrado(valor * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(paso);
      else finRef.current?.();
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [valor, retraso]);
  return <span className="tabular-nums">{formato(mostrado)}</span>;
}

// Tarjeta con la cifra grande y, al acabar de subir, las frases de equivalencia.
function Tarjeta({ etiqueta, valor, formato, retraso, frases, destacada = false }) {
  const [hecho, setHecho] = useState(sinMovimiento());
  const lineas = frases.filter(Boolean);
  return (
    <Marco className={`h-full ${destacada ? "shadow-[0_30px_90px_-40px_rgba(112,0,255,.9)]" : ""}`} interior="p-5 sm:p-6 h-full flex flex-col">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/65 mb-2">{etiqueta}</p>
      <p className={`font-bold leading-none mb-4 ${destacada ? "text-3xl sm:text-4xl rv-degradado" : "text-4xl sm:text-5xl text-white"}`}>
        <Contador valor={valor} formato={formato} retraso={retraso} onFin={() => setHecho(true)} />
      </p>
      <div className={`space-y-1.5 text-white/80 leading-snug transition-opacity duration-700 motion-reduce:transition-none ${hecho ? "opacity-100" : "opacity-0"}`}>
        {lineas.map((l) => <p key={l}>{l}</p>)}
      </div>
    </Marco>
  );
}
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

  const [calendario, setCalendario] = useState(false);
  const calendarioRef = useRef(null);
  useEffect(() => {
    if (calendario) calendarioRef.current?.scrollIntoView({ behavior: sinMovimiento() ? "auto" : "smooth", block: "start" });
  }, [calendario]);

  const horasDia = datos?.horasDia > 0 ? datos.horasDia : CONFIG_REVISION.horasDiaPorDefecto;
  const diasMes = CONFIG_REVISION.diasLaborablesAno / 12;
  const dias = datos?.horasAnuales > 0 ? Math.round(datos.horasAnuales / horasDia) : 0;
  const meses = dias / diasMes;
  const texto = (plantilla, valores) => rellenar(plantilla, valores);
  const eqCuotas = equivalencia(datos?.gastoAnual);
  const eqAhorro = equivalencia(datos?.ahorroAnualMax);
  const conCuotas = datos?.gastoAnual > 0;
  const conHoras = datos?.horasAnuales > 0;
  const conAhorro = datos?.ahorroAnualMax > 0;
  const tarjetas = [];
  if (conCuotas)
    tarjetas.push({
      id: "cuotas",
      etiqueta: G.tarjetaCuotas.etiqueta,
      valor: datos.gastoAnual,
      formato: euros,
      frases: [eqCuotas && texto(G.tarjetaCuotas.equivalencia, { equivalencia: `${numero(eqCuotas.n)} ${eqCuotas.nombre}` })],
    });
  if (conHoras)
    tarjetas.push({
      id: "horas",
      etiqueta: G.tarjetaHoras.etiqueta,
      valor: datos.horasAnuales,
      formato: (n) => `${numero(n)} h`,
      frases: [
        dias >= 1 && texto(G.tarjetaHoras.dias, { dias: numero(dias) }),
        meses >= 1.5 && texto(G.tarjetaHoras.meses, { meses: numero(meses) }),
        datos.valorHorasAnual > 0 && texto(G.tarjetaHoras.valor, { valorHoras: euros(datos.valorHorasAnual) }),
      ],
    });
  if (conAhorro)
    tarjetas.push({
      id: "ahorro",
      destacada: true,
      etiqueta: G.tarjetaAhorro.etiqueta,
      valor: datos.ahorroAnualMax,
      // Sube el máximo y el mínimo a la vez, en su proporción.
      formato: (n) => texto(G.tarjetaAhorro.rango, { ahorroMin: euros((n * datos.ahorroAnualMin) / datos.ahorroAnualMax), ahorroMax: euros(n) }),
      frases: [eqAhorro && texto(G.tarjetaAhorro.equivalencia, { equivalencia: `${numero(eqAhorro.n)} ${eqAhorro.nombre}` })],
    });
  const notasReserva = datos
    ? [
        `Revisión ${datos.ref}`,
        conCuotas ? `Cuotas: ${euros(datos.gastoAnual)}/año` : null,
        conHoras ? `Horas a mano: ${numero(datos.horasAnuales)} h/año (${euros(datos.valorHorasAnual)})` : null,
        conAhorro ? `Ahorro estimado: ${euros(datos.ahorroAnualMin)}–${euros(datos.ahorroAnualMax)}/año` : null,
        datos.sector ? `Sector: ${datos.sector}` : null,
        datos.tareaQueMasOdia ? `Tarea que más odia: ${datos.tareaQueMasOdia}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";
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
          <div className="max-w-5xl mx-auto">
            <Link to="/" className="inline-flex items-center gap-2.5 min-h-[44px] font-bold tracking-[0.22em] text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-md">
              <span aria-hidden="true" className="w-6 h-6 rounded-md bg-gradient-to-br from-[#0067FD] to-[#7000FF] shadow-[0_0_18px_rgba(0,103,253,.6)]" />
              ANTIAGENCIA
            </Link>
          </div>
        </header>

        <main className="relative flex-1 px-5 pt-8 sm:pt-14 pb-16 sm:pb-24">
          <motion.div {...aparecer} className="max-w-5xl mx-auto">
            {datos ? (
              <>
                <Antetitulo className="mb-4">{G.antetitulo}</Antetitulo>
                <h1 ref={tituloRef} tabIndex={-1} className="text-4xl sm:text-6xl font-bold leading-[1.05] mb-8 focus:outline-none">
                  <span className="rv-degradado">{G.titulo}</span>
                </h1>

                <ul className={`grid gap-4 sm:gap-5 mb-6 ${tarjetas.length === 3 ? "lg:grid-cols-3" : tarjetas.length === 2 ? "md:grid-cols-2" : ""}`}>
                  {tarjetas.map((t, i) => (
                    <li key={t.id} className="min-w-0">
                      <Tarjeta {...t} retraso={i * 350} />
                    </li>
                  ))}
                </ul>

                {(cuotas.length > 0 || tareas.length > 0) && (
                <Marco className="mb-6" interior="p-6 sm:p-9">
                    <div className="grid sm:grid-cols-2 gap-6 sm:gap-8">
                      <Lista titulo={G.tituloCuotas} filas={cuotas} valor={(n) => `${euros(n)}/año`} />
                      <Lista titulo={G.tituloTareas} filas={tareas} valor={(n) => `${numero(n)} h/año`} />
                    </div>
                </Marco>
                )}

                <Marco interior="p-6 sm:p-9">
                  <p className="text-white/85 text-lg leading-relaxed mb-6">{G.cierre}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCalendario((c) => !c);
                      if (!calendario) track("revision-agendar");
                    }}
                    aria-expanded={calendario}
                    aria-controls="rv-calendario"
                    className={`${claseBoton} w-full sm:w-auto sm:min-w-[16rem] text-lg`}
                  >
                    <CalendarCheck aria-hidden="true" className="w-5 h-5" />
                    {calendario ? G.cerrarCalendario : G.ctaLlamada}
                    <ChevronDown aria-hidden="true" className={`w-5 h-5 transition-transform motion-reduce:transition-none ${calendario ? "rotate-180" : ""}`} />
                  </button>
                  <p role="status" className="mt-6 flex items-start gap-2.5 text-sm text-white/80 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    {datos.informe ? (
                      <MailCheck aria-hidden="true" className="w-5 h-5 flex-shrink-0 text-[#8fb8ff]" />
                    ) : (
                      <MailWarning aria-hidden="true" className="w-5 h-5 flex-shrink-0 text-[#c9b0ff]" />
                    )}
                    <span>{datos.informe ? G.avisoEmail : G.avisoSinEmail}</span>
                  </p>
                </Marco>

                {/* Calendario: se despliega aquí mismo, sin salir de la página */}
                <div id="rv-calendario" ref={calendarioRef} hidden={!calendario} className="mt-6 scroll-mt-6">
                  {calendario && (
                    <>
                      <h2 className="text-2xl sm:text-3xl font-bold mb-4">{G.tituloCalendario}</h2>
                      <Suspense
                        fallback={
                          <p className="flex items-center gap-2 text-white/75">
                            <Loader2 aria-hidden="true" className="w-5 h-5 animate-spin" /> Cargando el calendario…
                          </p>
                        }
                      >
                        <Reservar slug={SLUG_RESERVA} incrustado emailInicial={datos.email || ""} notasExtra={notasReserva} />
                      </Suspense>
                    </>
                  )}
                </div>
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
