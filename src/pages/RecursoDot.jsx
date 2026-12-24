import React, { useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowDown, FileDown } from "lucide-react";
import FooterMinimal from "@/components/landing/FooterMinimal";
import FormPresupuesto from "@/components/revision/FormPresupuesto";
import { Antetitulo, ESTILOS, Marco, claseBoton, claseBotonSec, desplazarA, rubik, sinMovimiento } from "@/components/revision/comun";

// Landing /recurso-dot: a donde lleva el CTA de la guía en PDF del panel (Antiagencia OS y Dot).
// Mismo aspecto que /calculadora. El presupuesto usa el mismo form que /revision/gracias, sin revisión
// (pide email y privacidad) y con origen «recurso-dot». Si el enlace trae ?e=email, lo rellena.
const URL = "https://antiagencia.es/recurso-dot";
const PDF = "/recursos/panel-dot.pdf";

const aparecer = (retraso = 0) =>
  sinMovimiento()
    ? {}
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: retraso } };

const irAlFormulario = () => {
  desplazarA("presupuesto");
  setTimeout(() => document.getElementById("rv-presupuesto-nombre")?.focus({ preventScroll: true }), sinMovimiento() ? 0 : 450);
};

export default function RecursoDot() {
  const { search } = useLocation();
  // Un «+» del email sin codificar llega como espacio: un email nunca lleva espacios.
  const email = useMemo(() => (new URLSearchParams(search).get("e") || "").trim().replace(/ /g, "+"), [search]);

  return (
    <>
      <Helmet>
        <html lang="es" />
        <title>Tu propio panel con agentes de IA | Antiagencia</title>
        <meta name="description" content="Un panel hecho para tu negocio, con agentes de IA que se reparten el trabajo y usan las apps que ya usas. Déjame tu teléfono y te paso un presupuesto por escrito." />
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
          <section aria-labelledby="dot-h1" className="relative px-5 pt-6 sm:pt-12 pb-14 sm:pb-20">
            <motion.div {...aparecer()} className="max-w-4xl mx-auto min-w-0">
              <Antetitulo className="mb-4">Antiagencia OS · Dot</Antetitulo>
              <h1 id="dot-h1" className="text-[2.15rem] leading-[1.05] sm:text-5xl xl:text-[3.6rem] font-bold tracking-tight text-white mb-5 sm:mb-6 break-words">
                ¿Quieres tu propio <span className="rv-degradado">panel personalizado</span> para tu negocio?
              </h1>
              <div className="space-y-4 text-lg sm:text-xl text-white/80 leading-relaxed mb-7 max-w-3xl">
                <p>
                  Yo llevo mi negocio desde mi propio panel, Antiagencia OS. Ahí trabajan varios agentes de IA, coordinados por Dot, que se reparten el trabajo con tarjetas de tareas.
                </p>
                <p>
                  Todo se conecta por MCP: conecto las apps que uso (email, calendario, Instagram, facturación…) y cualquier agente puede usarlas.
                </p>
                <p>
                  El mío está hecho a mi medida, para la prospección por email y la publicación de contenido. Pero se puede adaptar a cualquier negocio.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button type="button" onClick={irAlFormulario} className={`${claseBoton} w-full sm:w-auto sm:min-w-[16rem]`}>
                  Pedir presupuesto
                  <ArrowDown aria-hidden="true" className="w-5 h-5" />
                </button>
                <a href={PDF} target="_blank" rel="noopener" className={`${claseBotonSec} w-full sm:w-auto min-h-[48px]`}>
                  <FileDown aria-hidden="true" className="w-5 h-5" />
                  Descargar la guía (PDF)
                </a>
              </div>
            </motion.div>
          </section>

          <section id="presupuesto" aria-labelledby="dot-presupuesto" className="relative border-y border-white/[0.06] bg-[#0f0f13] px-5 py-14 sm:py-20 scroll-mt-4">
            <div aria-hidden="true" className="absolute inset-0 rv-rejilla opacity-50" />
            <div className="relative max-w-3xl mx-auto">
              <Antetitulo className="mb-4">Presupuesto</Antetitulo>
              <h2 id="dot-presupuesto" className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                Déjame tu número de teléfono
              </h2>
              <p className="text-lg sm:text-xl text-white/80 leading-relaxed mb-8">
                Te llamo 5 minutos, me cuentas lo que haces y te paso un presupuesto por escrito.
              </p>
              <Marco interior="p-6 sm:p-9">
                <FormPresupuesto email={email} origen="recurso-dot" />
              </Marco>
            </div>
          </section>
        </main>

        <FooterMinimal />
      </div>
    </>
  );
}
