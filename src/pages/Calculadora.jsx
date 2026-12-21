import React from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import FooterMinimal from "@/components/landing/FooterMinimal";
import EscanerCuotas from "@/components/revision/EscanerCuotas";
import HerramientaRevision from "@/components/revision/HerramientaRevision";
import { Antetitulo, ESTILOS, claseBoton, desplazarA, rubik, sinMovimiento } from "@/components/revision/comun";

// Landing /calculadora: el enlace de los vídeos («Comenta CALCULA» y «en mi bio»).
// Es el hero de la portada con un titular directo y, debajo, la misma revisión (origen «calculadora» en MailerLite).
const URL = "https://antiagencia.es/calculadora";

const aparecer = (retraso = 0) =>
  sinMovimiento()
    ? {}
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: retraso } };

const irAlFormulario = () => {
  desplazarA("form");
  setTimeout(() => document.getElementById("rv-paso-titulo")?.focus({ preventScroll: true }), sinMovimiento() ? 0 : 450);
};

export default function Calculadora() {
  return (
    <>
      <Helmet>
        <html lang="es" />
        <title>Calculadora de ahorro gratis | Antiagencia</title>
        <meta name="description" content="Mete lo que pagas en apps y las horas que trabajas a mano, y te digo cuánto te puedes ahorrar. Gratis y al momento." />
        <link rel="canonical" href={URL} />
        <meta name="theme-color" content="#121212" />
      </Helmet>
      <style>{ESTILOS}</style>

      <div className="rv-raiz relative min-h-screen overflow-x-clip selection:bg-[#7000FF] selection:text-white" style={rubik}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1100px] overflow-hidden">
          <div className="absolute inset-0 rv-rejilla" />
          <div className="absolute -top-56 -left-40 w-[620px] h-[620px] rounded-full opacity-40 blur-3xl rv-flota" style={{ background: "radial-gradient(closest-side, #0067FD, transparent)" }} />
          <div className="absolute top-40 -right-56 w-[680px] h-[680px] rounded-full opacity-35 blur-3xl rv-flota" style={{ background: "radial-gradient(closest-side, #7000FF, transparent)", animationDelay: "-4s" }} />
          <div className="absolute inset-x-0 h-px rv-barrido bg-gradient-to-r from-transparent via-[#5c9dff]/50 to-transparent" />
        </div>

        <header className="relative z-10 px-5 pt-5 sm:pt-7">
          <div className="max-w-6xl mx-auto">
            <Link to="/" className="inline-flex items-center gap-2.5 min-h-[44px] font-bold tracking-[0.22em] text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-md">
              <img src="/images/9563e10d2_AALogo.png" alt="" aria-hidden="true" width="28" height="28" className="w-7 h-7 object-contain" />
              ANTIAGENCIA
            </Link>
          </div>
        </header>

        <main className="relative">
          <section aria-labelledby="calc-h1" className="relative px-5 pt-6 sm:pt-12 pb-14 sm:pb-20">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-10 lg:gap-14 items-center">
              <motion.div {...aparecer()} className="min-w-0">
                <Antetitulo className="mb-4">Calculadora de ahorro</Antetitulo>
                <h1 id="calc-h1" className="text-[2.15rem] leading-[1.05] sm:text-5xl xl:text-[3.6rem] font-bold tracking-tight text-white mb-5 sm:mb-6 break-words">
                  Mete lo que pagas y las horas que trabajas. Te digo cuánto te puedes ahorrar.
                </h1>
                <p className="text-lg sm:text-xl text-white/80 leading-relaxed mb-6 max-w-xl">
                  Las apps que pagas cada mes y lo que haces a mano. A ojo vale. Es gratis y lo ves al momento.
                </p>
                <button type="button" onClick={irAlFormulario} className={`${claseBoton} w-full sm:w-auto sm:min-w-[16rem]`}>
                  Calcular mi ahorro
                  <ArrowDown aria-hidden="true" className="w-5 h-5" />
                </button>
              </motion.div>

              <motion.div {...aparecer(0.16)} className="min-w-0">
                <EscanerCuotas />
              </motion.div>
            </div>
          </section>

          <div className="relative border-y border-white/[0.06] bg-[#0f0f13]">
            <div aria-hidden="true" className="absolute inset-0 rv-rejilla opacity-50" />
            <HerramientaRevision origen="calculadora" />
          </div>
        </main>

        <FooterMinimal />
      </div>
    </>
  );
}
