import React, { useEffect, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { TEXTOS, idiomaDeUrl } from "@/lib/revisionCostes/idioma";
import FooterMinimal from "@/components/landing/FooterMinimal";
import FormPresupuesto from "@/components/revision/FormPresupuesto";
import { Antetitulo, ESTILOS, Marco, claseBotonSec, leerResultado, rubik } from "@/components/revision/comun";

// /revision/presupuesto: a donde llevan el informe por email, el PDF y la bienvenida de MailerLite.
// El enlace trae ?e=email&r=ref&origen=… (y idioma=en si viene de /cases); si no, se tira de la revisión guardada en este navegador.
const ORIGENES = ["informe", "pdf", "bienvenida", "email"];

export default function RevisionPresupuesto() {
  const { search } = useLocation();
  const idioma = idiomaDeUrl(search);
  const G = TEXTOS[idioma].gracias;
  const P = G.presupuesto;
  const { email, ref, origen } = useMemo(() => {
    const q = new URLSearchParams(search);
    const guardado = leerResultado();
    const o = q.get("origen");
    return {
      // Un «+» del email sin codificar llega como espacio: un email nunca lleva espacios.
      email: (q.get("e") || guardado?.email || "").trim().replace(/ /g, "+"),
      ref: (q.get("r") || guardado?.ref || "").trim(),
      origen: ORIGENES.includes(o) ? o : "enlace",
    };
  }, [search]);
  const conDatos = Boolean(email && ref);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [conDatos, origen]);

  return (
    <>
      <Helmet>
        <html lang={idioma} />
        <title>{`${P.paginaTitulo} | Antiagencia`}</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="theme-color" content="#121212" />
      </Helmet>
      <style>{ESTILOS}</style>

      <div className="rv-raiz relative min-h-screen overflow-x-clip flex flex-col selection:bg-[#7000FF] selection:text-white" style={rubik}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[700px] overflow-hidden">
          <div className="absolute inset-0 rv-rejilla" />
          <div className="absolute -top-56 -left-40 w-[620px] h-[620px] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(closest-side, #0067FD, transparent)" }} />
          <div className="absolute top-40 -right-56 w-[680px] h-[680px] rounded-full opacity-35 blur-3xl" style={{ background: "radial-gradient(closest-side, #7000FF, transparent)" }} />
        </div>

        <header className="relative z-10 px-5 pt-5 sm:pt-7">
          <div className="max-w-3xl mx-auto">
            <Link to="/" className="inline-flex items-center gap-2.5 min-h-[44px] font-bold tracking-[0.22em] text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-md">
              <img src="/images/9563e10d2_AALogo.png" alt="" aria-hidden="true" width="28" height="28" className="w-7 h-7 object-contain" />
              ANTIAGENCIA
            </Link>
          </div>
        </header>

        <main className="relative flex-1 px-5 pt-8 sm:pt-14 pb-16 sm:pb-24">
          <div className="max-w-3xl mx-auto">
            <Antetitulo className="mb-4">{G.antetitulo}</Antetitulo>
            <h1 className="text-4xl sm:text-6xl font-bold leading-[1.05] mb-6">
              <span className="rv-degradado">{P.paginaTitulo}</span>
            </h1>
            <Marco interior="p-6 sm:p-9">
              {conDatos ? (
                <>
                  <p className="text-white/85 text-lg leading-relaxed mb-6">{P.paginaIntro}</p>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/65 mb-3">{G.tituloComoFunciona}</h2>
                  <ul className="space-y-2.5 mb-8">
                    {G.comoFunciona.map((l) => (
                      <li key={l} className="flex items-start gap-2.5 text-white/85 text-base sm:text-lg leading-snug">
                        <Check aria-hidden="true" className="w-5 h-5 flex-shrink-0 text-[#8fb8ff] mt-0.5" />
                        <span>{l}</span>
                      </li>
                    ))}
                  </ul>
                  <FormPresupuesto email={email} refRevision={ref} origen={origen} idioma={idioma} />
                </>
              ) : (
                <>
                  <p className="text-white/80 text-lg leading-relaxed mb-6">{P.paginaSinDatos}</p>
                  <Link to={idioma === "en" ? "/cases#form" : "/#form"} className={claseBotonSec}>
                    <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                    {G.volver}
                  </Link>
                </>
              )}
            </Marco>
          </div>
        </main>

        <FooterMinimal idioma={idioma} />
      </div>
    </>
  );
}
