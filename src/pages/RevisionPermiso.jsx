import React, { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import FooterMinimal from "@/components/landing/FooterMinimal";
import { ESTILOS, Marco, claseBoton, enviarRevision, rubik } from "@/components/revision/comun";

// /revision/permiso?e=email&r=ref: retirar el permiso de contacto comercial (enlace del informe por email).
// Se retira con el botón y no al abrir: los antivirus del correo abren los enlaces solos.
const R = T.retirar;

export default function RevisionPermiso() {
  const { search } = useLocation();
  const { email, ref } = useMemo(() => {
    const q = new URLSearchParams(search);
    return { email: (q.get("e") || "").trim().replace(/ /g, "+"), ref: (q.get("r") || "").trim() };
  }, [search]);
  const [estado, setEstado] = useState("inicio");

  const retirar = async () => {
    setEstado("enviando");
    const r = await enviarRevision({ fase: "retirar", email, ref });
    setEstado(r.ok ? "hecho" : "error");
  };

  return (
    <>
      <Helmet>
        <html lang="es" />
        <title>{`${R.titulo} | Antiagencia`}</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="theme-color" content="#121212" />
      </Helmet>
      <style>{ESTILOS}</style>
      <div className="rv-raiz relative min-h-screen overflow-x-clip flex flex-col" style={rubik}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[700px] rv-rejilla" />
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
            <h1 className="text-4xl sm:text-6xl font-bold leading-[1.05] mb-6">
              <span className="rv-degradado">{R.titulo}</span>
            </h1>
            <Marco interior="p-6 sm:p-9">
              <div aria-live="polite">
                {!email || !ref ? (
                  <p className="text-white/85 text-lg leading-relaxed">{R.sinDatos}</p>
                ) : estado === "hecho" ? (
                  <p className="text-white/85 text-lg leading-relaxed">{R.hecho}</p>
                ) : (
                  <>
                    <p className="text-white/85 text-lg leading-relaxed mb-6">{R.intro}</p>
                    <button type="button" onClick={retirar} disabled={estado === "enviando"} className={claseBoton}>
                      {estado === "enviando" && <Loader2 aria-hidden="true" className="w-5 h-5 animate-spin" />}
                      {estado === "enviando" ? R.enviando : R.boton}
                    </button>
                    {estado === "error" && <p role="alert" className="mt-3 text-sm text-[#ff9aa6]">{R.error}</p>}
                  </>
                )}
              </div>
              <p className="mt-6 text-sm text-white/65 leading-relaxed">{R.nota}</p>
            </Marco>
          </div>
        </main>
        <FooterMinimal />
      </div>
    </>
  );
}
