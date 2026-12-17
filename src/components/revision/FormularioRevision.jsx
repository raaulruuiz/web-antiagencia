import React, { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import { claseBoton, claseInput, enviarRevision, leerUtmUrl, track } from "./comun";

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Alta con email (mismo contenido que el formulario de registro de Raúl) → desbloquea la herramienta.
export default function FormularioRevision({ idBase, onAlta }) {
  const { search } = useLocation();
  const [email, setEmail] = useState("");
  const [acepta, setAcepta] = useState(false);
  const [web, setWeb] = useState("");
  const [errores, setErrores] = useState({});
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);
  const emailRef = useRef(null);
  const aceptaRef = useRef(null);
  const id = (c) => `${idBase}-${c}`;

  const enviar = async (e) => {
    e.preventDefault();
    if (enviando) return;
    const limpio = email.trim();
    const nuevos = {};
    if (!EMAIL_OK.test(limpio)) nuevos.email = T.errores.email;
    if (!acepta) nuevos.privacidad = T.errores.privacidad;
    setErrores(nuevos);
    setErrorEnvio("");
    if (nuevos.email) return emailRef.current?.focus();
    if (nuevos.privacidad) return aceptaRef.current?.focus();

    setEnviando(true);
    const r = await enviarRevision({ fase: "alta", email: limpio, acepta: true, origen: "revision", utm: leerUtmUrl(search), web });
    setEnviando(false);
    if (!r.ok) {
      // El servidor valida el email más estricto que aquí: se marca el campo, no «ha fallado algo».
      if (r.error === "email") {
        setErrores({ email: T.errores.email });
        emailRef.current?.focus();
        return;
      }
      setErrorEnvio(r.error === "red" ? T.errores.red : T.errores.servidor);
      return;
    }
    track("revision-alta");
    onAlta(limpio);
  };

  return (
    <form onSubmit={enviar} noValidate className="w-full" aria-describedby={id("micro")}>
      {/* Campo trampa: los humanos no lo ven */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor={id("web")}>Web</label>
        <input id={id("web")} name="web" type="text" tabIndex={-1} autoComplete="off" value={web} onChange={(e) => setWeb(e.target.value)} />
      </div>

      <div>
          <label htmlFor={id("email")} className="sr-only">Tu email</label>
          <input
            ref={emailRef}
            id={id("email")}
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            placeholder="Tu email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-required="true"
            aria-invalid={errores.email ? "true" : undefined}
            aria-describedby={errores.email ? id("error-email") : undefined}
            className={claseInput(errores.email)}
          />
      </div>
      {errores.email && <p id={id("error-email")} className="mt-2 text-sm text-[#ff9aa6]">{errores.email}</p>}
      <div className="mt-2">
        <label htmlFor={id("acepta")} className="inline-flex items-center gap-3 min-h-[44px] cursor-pointer text-sm text-white/80">
          <input
            ref={aceptaRef}
            id={id("acepta")}
            type="checkbox"
            checked={acepta}
            onChange={(e) => setAcepta(e.target.checked)}
            aria-required="true"
            aria-invalid={errores.privacidad ? "true" : undefined}
            aria-describedby={errores.privacidad ? id("error-privacidad") : undefined}
            className="w-5 h-5 flex-shrink-0 rounded accent-[#0067FD] cursor-pointer"
          />
          <span>
            Acepto la{" "}
            <a href="/politica-privacidad" target="_blank" rel="noopener" className="underline underline-offset-2 text-[#8fb8ff] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-sm">
              política de privacidad
            </a>
          </span>
        </label>
        {errores.privacidad && <p id={id("error-privacidad")} className="text-sm text-[#ff9aa6]">{errores.privacidad}</p>}
      </div>

      <div className="mt-2">
        <button type="submit" disabled={enviando} className={`${claseBoton} w-full sm:w-auto sm:min-w-[16rem]`}>
          {enviando ? <Loader2 aria-hidden="true" className="w-5 h-5 animate-spin" /> : null}
          {T.hero.botonEmail}
          {!enviando && <ArrowRight aria-hidden="true" className="w-5 h-5" />}
        </button>
      </div>
      {errorEnvio && <p role="alert" className="mt-2 text-sm text-[#ff9aa6]">{errorEnvio}</p>}

      <div id={id("micro")} className="mt-3 space-y-1.5">
        <p className="text-sm text-white/75">{T.hero.microcopy}</p>
        <p className="text-sm text-white/65">{T.hero.suscripcion}</p>
        <p className="text-xs leading-relaxed text-white/55">{T.rgpd}</p>
      </div>
    </form>
  );
}
