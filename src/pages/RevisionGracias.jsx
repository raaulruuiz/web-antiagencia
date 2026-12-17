import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarCheck, ChevronDown, Loader2, MailCheck, MailWarning } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import { CONFIG_REVISION, equivalencia } from "@/config/revisionCostes.config";
import FooterMinimal from "@/components/landing/FooterMinimal";
import { Antetitulo, ESTILOS, Marco, claseBoton, claseBotonSec, euros, eurosCent, leerResultado, numero, rellenar, rubik, sinMovimiento, track } from "@/components/revision/comun";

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

// Tarjeta de coste: cuotas + horas, sumadas a la vista, y el total con su equivalencia.
function TarjetaCoste({ filas, total, frase }) {
  // Secuencia por tiempo: cada fila aparece y sube su cifra; luego el total; luego la frase.
  const PASO_MS = DURACION_MS + 300;
  const final = filas.length + 1;
  const [paso, setPaso] = useState(sinMovimiento() ? final : 0);
  useEffect(() => {
    if (paso >= final) return undefined;
    const t = setTimeout(() => setPaso((p) => p + 1), PASO_MS);
    return () => clearTimeout(t);
  }, [paso, final, PASO_MS]);
  return (
    <Marco interior="p-5 sm:p-7">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/65 mb-4">{G.tarjetaCoste.etiqueta}</p>
      <dl className="space-y-3">
        {filas.map((f, i) => (
          <div key={f.id} className={`flex items-baseline justify-between gap-4 transition-opacity duration-300 motion-reduce:transition-none ${paso >= i ? "opacity-100" : "opacity-0"}`}>
            <dt className="text-white/80 text-base sm:text-lg leading-snug">
              {i > 0 && <span aria-hidden="true" className="inline-block w-5 text-[#8fb8ff] font-bold">+</span>}
              {f.etiqueta}
            </dt>
            <dd className="text-2xl sm:text-3xl font-bold text-white whitespace-nowrap">
              {paso >= i ? <Contador valor={f.valor} formato={euros} /> : <span className="tabular-nums">{euros(0)}</span>}
            </dd>
          </div>
        ))}
        <div className={`pt-4 mt-1 border-t-2 border-dashed border-white/20 flex items-baseline justify-between gap-4 transition-opacity duration-300 motion-reduce:transition-none ${paso >= filas.length ? "opacity-100" : "opacity-0"}`}>
          <dt className="text-white font-semibold text-lg sm:text-xl">
            <span aria-hidden="true" className="inline-block w-5 text-[#8fb8ff] font-bold">=</span>
            {G.tarjetaCoste.total}
          </dt>
          <dd className="text-4xl sm:text-5xl font-extrabold whitespace-nowrap rv-degradado">
            {paso >= filas.length ? <Contador valor={total} formato={euros} /> : <span className="tabular-nums">{euros(0)}</span>}
          </dd>
        </div>
      </dl>
      {frase && <p className={`mt-4 text-white/85 text-base sm:text-lg transition-opacity duration-700 motion-reduce:transition-none ${paso >= final ? "opacity-100" : "opacity-0"}`}>{frase}</p>}
    </Marco>
  );
}

// Tarjeta del ahorro: estilo propio (relleno morado, brillo y borde vivo) para que destaque.
function TarjetaAhorro({ etiqueta, valor, formato, retraso, frase }) {
  const [hecho, setHecho] = useState(sinMovimiento());
  return (
    <div className="relative rounded-2xl p-[2px] bg-gradient-to-br from-[#5c9dff] via-[#a87bff] to-[#7000FF] shadow-[0_30px_100px_-30px_rgba(168,123,255,.9)]">
      <div className="relative overflow-hidden rounded-[14px] bg-gradient-to-br from-[#2a1060] via-[#1d0f45] to-[#0f1a3d] p-6 sm:p-8">
        <div aria-hidden="true" className="absolute -top-24 -right-16 w-72 h-72 rounded-full opacity-50 blur-3xl" style={{ background: "radial-gradient(closest-side, #a87bff, transparent)" }} />
        <div aria-hidden="true" className="absolute inset-0 rv-rejilla opacity-40" />
        <p className="relative text-xs font-bold uppercase tracking-[0.22em] text-[#e3d1ff] mb-3">{etiqueta}</p>
        <p className="relative text-4xl sm:text-6xl font-extrabold leading-tight text-white drop-shadow-[0_0_24px_rgba(201,166,255,.6)]">
          <Contador valor={valor} formato={formato} retraso={retraso} onFin={() => setHecho(true)} />
        </p>
        {frase && <p className={`relative mt-4 text-lg sm:text-xl text-white/90 transition-opacity duration-700 motion-reduce:transition-none ${hecho ? "opacity-100" : "opacity-0"}`}>{frase}</p>}
      </div>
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
  const conCuotas = datos?.gastoAnual > 0;
  const conHoras = datos?.horasAnuales > 0;
  const conAhorro = datos?.ahorroAnualMax > 0;
  const sueldo = datos?.sueldoMensual > 0 ? datos.sueldoMensual : null;
  // Equivalencia: si puso su sueldo, en meses de su sueldo (es lo que más duele); si no, la lista del config.
  const comparar = (euroz, plantillaSueldo, plantillaLista) => {
    if (!(euroz > 0)) return null;
    if (sueldo && euroz / sueldo >= 1.5) return texto(plantillaSueldo, { meses: numero(euroz / sueldo) });
    const eq = equivalencia(euroz);
    return eq ? texto(plantillaLista, { equivalencia: `${numero(eq.n)} ${eq.nombre}` }) : null;
  };
  const filasCoste = [
    conCuotas && { id: "cuotas", etiqueta: G.tarjetaCoste.cuotas, valor: datos.gastoAnual },
    conHoras && datos.valorHorasAnual > 0 && {
      id: "horas",
      etiqueta: texto(G.tarjetaCoste.horas, { horas: numero(datos.horasAnuales), eurosHora: eurosCent(datos.eurosHora) }) || G.tarjetaCoste.horas,
      valor: datos.valorHorasAnual,
    },
  ].filter(Boolean);
  const totalCoste = filasCoste.reduce((s, f) => s + f.valor, 0);
  const fraseCoste = comparar(totalCoste, G.tarjetaCoste.sueldo, G.tarjetaCoste.equivalencia);
  const frasesHoras = conHoras
    ? [dias >= 1 && texto(G.tarjetaHoras.dias, { dias: numero(dias) }), meses >= 1.5 && texto(G.tarjetaHoras.meses, { meses: numero(meses) })]
    : [];
  const fraseAhorro = comparar(datos?.ahorroAnualMax, G.tarjetaAhorro.sueldo, G.tarjetaAhorro.equivalencia);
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
              <img src="/images/9563e10d2_AALogo.png" alt="" aria-hidden="true" width="28" height="28" className="w-7 h-7 object-contain" />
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

                <div className="space-y-5 mb-6">
                  {filasCoste.length > 0 && <TarjetaCoste filas={filasCoste} total={totalCoste} frase={fraseCoste} />}
                  {conHoras && (
                    <Tarjeta etiqueta={G.tarjetaHoras.etiqueta} valor={datos.horasAnuales} formato={(n) => `${numero(n)} h`} retraso={300} frases={frasesHoras} />
                  )}
                  {conAhorro && (
                    <TarjetaAhorro
                      etiqueta={G.tarjetaAhorro.etiqueta}
                      valor={datos.ahorroAnualMax}
                      retraso={600}
                      // Sube el máximo y el mínimo a la vez, en su proporción.
                      formato={(n) => texto(G.tarjetaAhorro.rango, { ahorroMin: euros((n * datos.ahorroAnualMin) / datos.ahorroAnualMax), ahorroMax: euros(n) })}
                      frase={fraseAhorro}
                    />
                  )}
                </div>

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
