import React, { useEffect, useId, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUp, CheckCircle2, ChevronDown } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import FooterMinimal from "@/components/landing/FooterMinimal";
import EscanerCuotas from "@/components/revision/EscanerCuotas";
import FormularioRevision from "@/components/revision/FormularioRevision";
import HerramientaRevision from "@/components/revision/HerramientaRevision";
import { Antetitulo, Check, ESTILOS, Marco, claseBoton, desplazarA, rubik, sinMovimiento } from "@/components/revision/comun";

// Landing /revision: revisión de cuotas y horas (candidata a portada, noindex mientras sea borrador).
const URL = "https://antiagencia.es/revision";

const aparecer = (retraso = 0) =>
  sinMovimiento()
    ? {}
    : { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.55, delay: retraso } };

function AltaHecha({ onIr }) {
  return (
    <Marco interior="p-5 sm:p-6" className="w-full">
      <div role="status" className="flex items-start gap-3">
        <CheckCircle2 aria-hidden="true" className="w-7 h-7 flex-shrink-0 text-[#8fb8ff]" />
        <div>
          <p className="text-lg font-semibold text-white">{T.altaOk.titulo}</p>
          <p className="text-white/75 mt-1">{T.altaOk.texto}</p>
        </div>
      </div>
      <button type="button" onClick={onIr} className={`${claseBoton} w-full mt-4`}>
        {T.herramienta.titulo}
        <ArrowRight aria-hidden="true" className="w-5 h-5" />
      </button>
    </Marco>
  );
}

function Objecion({ item }) {
  const [abierta, setAbierta] = useState(false);
  const id = useId();
  return (
    <li className="border-b border-white/10 last:border-b-0">
      <h3>
        <button
          type="button"
          aria-expanded={abierta}
          aria-controls={`${id}-r`}
          id={`${id}-p`}
          onClick={() => setAbierta((a) => !a)}
          className="w-full min-h-[60px] py-4 flex items-center justify-between gap-4 text-left text-base sm:text-lg font-medium text-white hover:text-[#cfe0ff] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-lg"
        >
          <span>{item.p}</span>
          <ChevronDown aria-hidden="true" className={`w-5 h-5 flex-shrink-0 text-[#8fb8ff] transition-transform motion-reduce:transition-none ${abierta ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div id={`${id}-r`} role="region" aria-labelledby={`${id}-p`} hidden={!abierta} className="pb-5 pr-8 text-white/75 leading-relaxed">
        {item.r}
      </div>
    </li>
  );
}

export default function RevisionCostes() {
  const [email, setEmail] = useState("");
  const [alta, setAlta] = useState(false);
  const [irAHerramienta, setIrAHerramienta] = useState(0);

  useEffect(() => {
    if (!irAHerramienta) return;
    desplazarA("herramienta");
    document.getElementById("herramienta-titulo")?.focus({ preventScroll: true });
  }, [irAHerramienta]);

  const alDarseDeAlta = (e) => {
    setEmail(e);
    setAlta(true);
    setIrAHerramienta((n) => n + 1);
  };
  const irAlFormulario = () => {
    desplazarA("alta");
    setTimeout(() => document.getElementById("rv-hero-email")?.focus({ preventScroll: true }), sinMovimiento() ? 0 : 450);
  };
  const irHerramienta = () => setIrAHerramienta((n) => n + 1);

  const formularioHero = alta ? <AltaHecha onIr={irHerramienta} /> : <FormularioRevision idBase="rv-hero" onAlta={alDarseDeAlta} />;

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
          <section id="alta" aria-labelledby="rv-h1" className="relative scroll-mt-4 px-5 pt-6 sm:pt-12 pb-14 sm:pb-24">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-10 lg:gap-14 items-center">
              <div className="min-w-0">
                <motion.div {...aparecer()}>
                  <Antetitulo className="mb-4">{T.hero.antetitulo}</Antetitulo>
                  <h1 id="rv-h1" className="text-[2.15rem] leading-[1.05] sm:text-5xl xl:text-[3.6rem] font-bold tracking-tight text-white mb-4 sm:mb-5 break-words">
                    {T.hero.titular}
                  </h1>
                  <p className="text-lg sm:text-xl text-white/80 leading-relaxed mb-6 sm:mb-8 max-w-xl">{T.hero.subtitular}</p>
                </motion.div>
                <motion.div {...aparecer(0.08)} className="max-w-xl">
                  {formularioHero}
                </motion.div>
              </div>

              <motion.div {...aparecer(0.16)} className="min-w-0">
                <EscanerCuotas />
              </motion.div>
            </div>

            {/* Cuerpo y promesas, debajo del primer pantallazo */}
            <div className="max-w-6xl mx-auto mt-14 sm:mt-20 grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-10 lg:gap-14 items-start">
              <motion.div {...aparecer()} className="space-y-4 text-white/80 text-lg leading-relaxed max-w-xl">
                {T.hero.cuerpo.map((p) => <p key={p}>{p}</p>)}
              </motion.div>
              <motion.div {...aparecer(0.1)}>
                <Marco interior="p-6 sm:p-7">
                  <ul className="space-y-4 text-white text-base sm:text-lg leading-snug">
                    {T.hero.promesas.map((p) => <Check key={p}>{p}</Check>)}
                  </ul>
                </Marco>
              </motion.div>
            </div>
          </section>

          {/* 2 · Herramienta */}
          <div className="relative border-y border-white/[0.06] bg-[#0f0f13]">
            <div aria-hidden="true" className="absolute inset-0 rv-rejilla opacity-50" />
            <HerramientaRevision email={email} desbloqueada={alta} onIrAlFormulario={irAlFormulario} />
          </div>

          {/* 3 · Pruebas */}
          <section aria-labelledby="rv-pruebas" className="px-5 py-16 sm:py-24">
            <div className="max-w-6xl mx-auto">
              <motion.h2 {...aparecer()} id="rv-pruebas" className="text-3xl sm:text-5xl font-bold leading-[1.05] mb-10 max-w-3xl">{T.pruebas.titulo}</motion.h2>
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {T.pruebas.items.map((it, i) => (
                  <motion.li key={it.titulo} {...aparecer(Math.min(i, 4) * 0.06)}>
                    <Marco className="h-full" interior="relative p-6 overflow-hidden">
                      <div aria-hidden="true" className="absolute -top-16 -right-16 w-40 h-40 rounded-full opacity-30 blur-2xl" style={{ background: "radial-gradient(closest-side, #7000FF, transparent)" }} />
                      <p className="relative text-sm font-semibold tabular-nums text-[#8fb8ff] mb-4">{String(i + 1).padStart(2, "0")}</p>
                      <h3 className="relative text-xl font-bold text-white mb-2">{it.titulo}</h3>
                      <p className="relative text-white/75 leading-relaxed">{it.texto}</p>
                    </Marco>
                  </motion.li>
                ))}
              </ul>
            </div>
          </section>

          {/* 4 · Objeciones */}
          <section aria-labelledby="rv-objeciones" className="px-5 pb-16 sm:pb-24">
            <div className="max-w-3xl mx-auto">
              <motion.h2 {...aparecer()} id="rv-objeciones" className="text-3xl sm:text-4xl font-bold leading-tight mb-6">{T.objeciones.titulo}</motion.h2>
              <Marco interior="px-5 sm:px-7">
                <ul>
                  {T.objeciones.items.map((it) => <Objecion key={it.p} item={it} />)}
                </ul>
              </Marco>
            </div>
          </section>

          {/* 5 · Cierre: formulario otra vez o vuelta a la herramienta */}
          <section aria-labelledby="rv-cierre" className="relative px-5 pb-16 sm:pb-24">
            <div className="max-w-2xl mx-auto">
              <Marco className="shadow-[0_30px_90px_-40px_rgba(112,0,255,.8)]" interior="p-6 sm:p-10">
                <h2 id="rv-cierre" className="text-2xl sm:text-3xl font-bold leading-tight mb-6">
                  <span className="rv-degradado">{T.herramienta.titulo}</span>
                </h2>
                {alta ? (
                  <button type="button" onClick={irHerramienta} className={`${claseBoton} w-full`}>
                    <ArrowUp aria-hidden="true" className="w-5 h-5" />
                    {T.herramienta.titulo}
                  </button>
                ) : (
                  <FormularioRevision idBase="rv-final" onAlta={alDarseDeAlta} />
                )}
              </Marco>
            </div>
          </section>

          {/* 6 · Firma */}
          <section aria-label="Firma" className="px-5 pb-20">
            <div className="max-w-2xl mx-auto text-white/80 text-lg leading-relaxed">
              <p className="text-white font-semibold text-xl mb-6">{T.firma.texto}</p>
              {T.firma.pd.map((p) => <p key={p} className="mb-4 text-white/75">{p}</p>)}
            </div>
          </section>
        </main>

        <FooterMinimal />
      </div>
    </>
  );
}
