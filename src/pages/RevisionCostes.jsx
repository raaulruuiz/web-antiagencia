import React, { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import FooterMinimal from "@/components/landing/FooterMinimal";
import EscanerCuotas from "@/components/revision/EscanerCuotas";
import HerramientaRevision from "@/components/revision/HerramientaRevision";
import { LOGOS_HERRAMIENTAS } from "@/components/revision/logos";
import { Antetitulo, Check, ESTILOS, Marco, claseBoton, desplazarA, rubik, sinMovimiento } from "@/components/revision/comun";

// Landing /revision: revisión de cuotas y horas (candidata a portada, noindex mientras sea borrador).
// Flujo: textos → formulario en 4 pasos (el último pide el email) → /revision/gracias con el resultado.
const URL = "https://antiagencia.es/revision";
const C = T.casos;

const aparecer = (retraso = 0) =>
  sinMovimiento()
    ? {}
    : { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.55, delay: retraso } };

const irAlFormulario = () => {
  desplazarA("form");
  setTimeout(() => document.getElementById("rv-paso-titulo")?.focus({ preventScroll: true }), sinMovimiento() ? 0 : 450);
};

function BotonForm({ children, className = "" }) {
  return (
    <button type="button" onClick={irAlFormulario} className={`${claseBoton} ${className}`}>
      {children}
      <ArrowDown aria-hidden="true" className="w-5 h-5" />
    </button>
  );
}

// Carrusel pequeño de logos de apps que se suelen pagar cada mes. Con movimiento reducido, quieto.
function CarruselLogos() {
  const Logo = ({ l }) => (
    <li className="flex items-center gap-2 flex-shrink-0 text-white/55">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><path d={l.path} /></svg>
      <span className="text-sm whitespace-nowrap">{l.nombre}</span>
    </li>
  );
  return (
    <div className="rv-carrusel relative my-2 py-3 overflow-hidden">
      <div className="rv-carrusel-pista flex w-max">
        <ul aria-label="Algunas apps que se pagan cada mes" className="flex gap-8 pr-8">
          {LOGOS_HERRAMIENTAS.map((l) => <Logo key={l.id} l={l} />)}
        </ul>
        <ul aria-hidden="true" className="rv-carrusel-copia flex gap-8 pr-8">
          {LOGOS_HERRAMIENTAS.map((l) => <Logo key={l.id} l={l} />)}
        </ul>
      </div>
    </div>
  );
}

function Caso({ caso, indice }) {
  return (
    <motion.li {...aparecer(Math.min(indice, 3) * 0.06)} className="min-w-0">
      <Marco className="h-full" interior="flex flex-col overflow-hidden">
        <div className="relative aspect-[16/10] bg-[#0d0d12] overflow-hidden">
          <img src={caso.imagen} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover object-top" />
          <span className="absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold bg-[#121212]/85 border border-white/15 text-[#8fb8ff] backdrop-blur">
            {caso.cliente ? C.etiquetaCliente : C.etiquetaMio}
          </span>
        </div>
        <div className="p-5 sm:p-6 flex flex-col flex-1">
          <h3 className="text-xl font-bold text-white mb-2">{caso.titulo}</h3>
          <p className="text-white/75 leading-relaxed mb-5">{caso.texto}</p>
          <dl className="mt-auto grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <dt className="text-[11px] uppercase tracking-[0.16em] text-white/55 mb-1">{C.etiquetaAntes}</dt>
              {caso.antes.map((a) => <dd key={a} className="text-white/80">{a}</dd>)}
            </div>
            <div className="rounded-xl border border-[#5c9dff]/30 bg-[#0067FD]/10 p-3">
              <dt className="text-[11px] uppercase tracking-[0.16em] text-[#8fb8ff] mb-1">{C.etiquetaAhora}</dt>
              {caso.ahora.map((a) => <dd key={a} className="text-white">{a}</dd>)}
            </div>
            <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-xl px-3 py-2.5 bg-gradient-to-r from-[#0067FD]/20 to-[#7000FF]/20 border border-white/10">
              <dt className="text-[11px] uppercase tracking-[0.16em] text-white/70">{C.etiquetaAhorro}</dt>
              <dd className="text-base font-bold rv-degradado">{caso.ahorro}</dd>
            </div>
          </dl>
        </div>
      </Marco>
    </motion.li>
  );
}

export default function RevisionCostes() {
  const { hash } = useLocation();
  // Desde /revision/gracias sin datos se vuelve a /revision#form.
  useEffect(() => {
    if (hash === "#form") requestAnimationFrame(() => desplazarA("form"));
  }, [hash]);
  const [primero, ...resto] = T.hero.cuerpo;
  const clientes = C.items.filter((c) => c.cliente);
  const mios = C.items.filter((c) => !c.cliente);

  return (
    <>
      <Helmet>
        <html lang="es" />
        <title>{T.meta.titulo}</title>
        <meta name="description" content={T.meta.descripcion} />
        <link rel="canonical" href={URL} />
        <meta name="robots" content="noindex,nofollow" />
        <meta name="theme-color" content="#121212" />
      </Helmet>
      <style>{ESTILOS}</style>

      <div className="rv-raiz relative min-h-screen overflow-x-clip selection:bg-[#7000FF] selection:text-white" style={rubik}>
        {/* Fondo: rejilla, halos y línea de escaneo */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1100px] overflow-hidden">
          <div className="absolute inset-0 rv-rejilla" />
          <div className="absolute -top-56 -left-40 w-[620px] h-[620px] rounded-full opacity-40 blur-3xl rv-flota" style={{ background: "radial-gradient(closest-side, #0067FD, transparent)" }} />
          <div className="absolute top-40 -right-56 w-[680px] h-[680px] rounded-full opacity-35 blur-3xl rv-flota" style={{ background: "radial-gradient(closest-side, #7000FF, transparent)", animationDelay: "-4s" }} />
          <div className="absolute inset-x-0 h-px rv-barrido bg-gradient-to-r from-transparent via-[#5c9dff]/50 to-transparent" />
        </div>

        <header className="relative z-10 px-5 pt-5 sm:pt-7">
          <div className="max-w-6xl mx-auto">
            <Link to="/" className="inline-flex items-center gap-2.5 min-h-[44px] font-bold tracking-[0.22em] text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-md">
              <span aria-hidden="true" className="w-6 h-6 rounded-md bg-gradient-to-br from-[#0067FD] to-[#7000FF] shadow-[0_0_18px_rgba(0,103,253,.6)]" />
              ANTIAGENCIA
            </Link>
          </div>
        </header>

        <main className="relative">
          {/* 1 · Hero */}
          <section aria-labelledby="rv-h1" className="relative px-5 pt-6 sm:pt-12 pb-14 sm:pb-20">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-10 lg:gap-14 items-center">
              <motion.div {...aparecer()} className="min-w-0">
                <Antetitulo className="mb-4">{T.hero.antetitulo}</Antetitulo>
                <h1 id="rv-h1" className="text-[2.15rem] leading-[1.05] sm:text-5xl xl:text-[3.6rem] font-bold tracking-tight text-white mb-5 sm:mb-6 break-words">
                  {T.hero.titular}
                </h1>
                <div className="space-y-3 text-lg sm:text-xl text-white/80 leading-relaxed mb-5 max-w-xl">
                  {T.hero.subtitular.map((p) => <p key={p}>{p}</p>)}
                </div>
                <p className="text-lg text-white font-medium leading-relaxed mb-6 max-w-xl">{T.hero.facil}</p>
                <BotonForm className="w-full sm:w-auto sm:min-w-[16rem]">{T.hero.botonIrAlForm}</BotonForm>
              </motion.div>

              <motion.div {...aparecer(0.16)} className="min-w-0">
                <EscanerCuotas />
              </motion.div>
            </div>
          </section>

          {/* 2 · Cuerpo con carrusel de logos, y lo que recibe */}
          <section aria-label="Por qué revisar tus cuotas" className="px-5 pb-6 sm:pb-10">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-10 lg:gap-14 items-start">
              <motion.div {...aparecer()} className="min-w-0 max-w-xl text-white/80 text-lg leading-relaxed">
                <p>{primero}</p>
                <CarruselLogos />
                <div className="space-y-4">
                  {resto.map((p) => <p key={p}>{p}</p>)}
                </div>
              </motion.div>
              <motion.div {...aparecer(0.1)} className="min-w-0 lg:sticky lg:top-8">
                <Marco interior="p-6 sm:p-7">
                  <h2 className="text-xl sm:text-2xl font-bold text-white mb-5">{T.hero.tituloPromesas}</h2>
                  <ul className="space-y-4 text-white text-base sm:text-lg leading-snug">
                    {T.hero.promesas.map((p) => <Check key={p}>{p}</Check>)}
                  </ul>
                  <BotonForm className="w-full mt-6">{T.hero.botonIrAlForm}</BotonForm>
                </Marco>
              </motion.div>
            </div>
          </section>

          {/* 3 · Formulario (el último paso pide el email) */}
          <div className="relative border-y border-white/[0.06] bg-[#0f0f13] mt-10 sm:mt-14">
            <div aria-hidden="true" className="absolute inset-0 rv-rejilla opacity-50" />
            <HerramientaRevision />
          </div>

          {/* 4 · Casos: antes y ahora */}
          <section aria-labelledby="rv-casos" className="px-5 py-16 sm:py-24">
            <div className="max-w-6xl mx-auto">
              <motion.div {...aparecer()} className="max-w-3xl mb-10">
                <h2 id="rv-casos" className="text-3xl sm:text-5xl font-bold leading-[1.05] mb-4">{C.titulo}</h2>
                <p className="text-lg text-white/75 leading-relaxed">{C.intro}</p>
              </motion.div>
              <ul className="grid md:grid-cols-2 gap-5 mb-5">
                {clientes.map((c, i) => <Caso key={c.id} caso={c} indice={i} />)}
              </ul>
              <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {mios.map((c, i) => <Caso key={c.id} caso={c} indice={i} />)}
              </ul>
              <div className="mt-12 text-center">
                <BotonForm className="w-full sm:w-auto sm:min-w-[16rem] text-lg">{C.cta}</BotonForm>
              </div>
            </div>
          </section>
        </main>

        <FooterMinimal />
      </div>
    </>
  );
}

