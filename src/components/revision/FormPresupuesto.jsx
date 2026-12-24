import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import { claseBoton, claseEtiqueta, claseInput, enviarRevision, rellenar } from "@/components/revision/comun";

// «Pedir presupuesto»: nombre y teléfono (el email y la ref ya los tenemos de la revisión).
// La API lo guarda en MailerLite y lo pasa al grupo «Pidió presupuesto», cuyo aviso le llega a Raúl.
// Sin revisión (sin refRevision, p. ej. /recurso-dot) pide también el email y la casilla de privacidad.
const P = T.gracias.presupuesto;
const EMAIL_OK = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
const TELEFONO_OK = (t) => /^\+?[\d\s().-]+$/.test(t.trim()) && t.replace(/\D/g, "").length >= 9 && t.replace(/\D/g, "").length <= 15;

export default function FormPresupuesto({ email, refRevision, origen = "gracias", enfocar = false }) {
  const sinRevision = !refRevision;
  const [nombre, setNombre] = useState("");
  const [emailCampo, setEmailCampo] = useState(email || "");
  const [acepta, setAcepta] = useState(false);
  const [telefono, setTelefono] = useState("");
  const [errores, setErrores] = useState({});
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState(null);
  const nombreRef = useRef(null);
  const telefonoRef = useRef(null);
  const emailRef = useRef(null);
  const aceptaRef = useRef(null);
  const hechoRef = useRef(null);

  useEffect(() => {
    if (enfocar) nombreRef.current?.focus({ preventScroll: true });
  }, [enfocar]);
  useEffect(() => {
    if (hecho) hechoRef.current?.focus();
  }, [hecho]);

  const enviar = async (e) => {
    e.preventDefault();
    if (enviando) return;
    const limpio = nombre.trim();
    const nuevos = {};
    if (!limpio) nuevos.nombre = P.errorNombre;
    if (!TELEFONO_OK(telefono)) nuevos.telefono = P.errorTelefono;
    if (sinRevision && !EMAIL_OK(emailCampo)) nuevos.email = T.errores.email;
    if (sinRevision && !acepta) nuevos.privacidad = T.errores.privacidad;
    setErrores(nuevos);
    setErrorEnvio("");
    if (nuevos.nombre) return nombreRef.current?.focus();
    if (nuevos.telefono) return telefonoRef.current?.focus();
    if (nuevos.email) return emailRef.current?.focus();
    if (nuevos.privacidad) return aceptaRef.current?.focus();

    setEnviando(true);
    const r = await enviarRevision(
      sinRevision
        ? { fase: "presupuesto", email: emailCampo.trim(), acepta: true, nombre: limpio, telefono: telefono.trim(), origen }
        : { fase: "presupuesto", email, ref: refRevision, nombre: limpio, telefono: telefono.trim(), origen }
    );
    setEnviando(false);
    if (r.ok) {
      setHecho({ nombre: limpio, telefono: telefono.trim() });
      return;
    }
    if (r.error === "telefono") {
      setErrores({ telefono: P.errorTelefono });
      return telefonoRef.current?.focus();
    }
    if (r.error === "nombre") {
      setErrores({ nombre: P.errorNombre });
      return nombreRef.current?.focus();
    }
    if (sinRevision && r.error === "email") {
      setErrores({ email: T.errores.email });
      return emailRef.current?.focus();
    }
    setErrorEnvio(r.error === "ref" || r.error === "email" ? P.errorRef : r.error === "red" ? T.errores.red : T.errores.servidor);
  };

  if (hecho) {
    return (
      <p ref={hechoRef} tabIndex={-1} role="status" className="flex items-start gap-3 rounded-xl border border-[#8fb8ff]/40 bg-[#0067FD]/10 px-4 py-4 text-lg text-white focus:outline-none">
        <CheckCircle2 aria-hidden="true" className="w-6 h-6 flex-shrink-0 text-[#8fb8ff] mt-0.5" />
        <span>{rellenar(P.hecho, hecho)}</span>
      </p>
    );
  }

  return (
    <form onSubmit={enviar} noValidate aria-labelledby="rv-presupuesto-titulo">
      <h3 id="rv-presupuesto-titulo" className="text-xl sm:text-2xl font-bold mb-4">{P.titulo}</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="rv-presupuesto-nombre" className={claseEtiqueta}>{P.nombre}</label>
          <input
            ref={nombreRef}
            id="rv-presupuesto-nombre"
            type="text"
            name="name"
            autoComplete="name"
            maxLength={80}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            aria-invalid={errores.nombre ? "true" : undefined}
            aria-describedby={errores.nombre ? "rv-presupuesto-error-nombre" : undefined}
            className={claseInput(errores.nombre)}
          />
          {errores.nombre && <p id="rv-presupuesto-error-nombre" className="mt-2 text-sm text-[#ff9aa6]">{errores.nombre}</p>}
        </div>
        <div>
          <label htmlFor="rv-presupuesto-telefono" className={claseEtiqueta}>{P.telefono}</label>
          <input
            ref={telefonoRef}
            id="rv-presupuesto-telefono"
            type="tel"
            name="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            aria-invalid={errores.telefono ? "true" : undefined}
            aria-describedby={errores.telefono ? "rv-presupuesto-error-telefono" : undefined}
            className={claseInput(errores.telefono)}
          />
          {errores.telefono && <p id="rv-presupuesto-error-telefono" className="mt-2 text-sm text-[#ff9aa6]">{errores.telefono}</p>}
        </div>
      </div>
      {sinRevision && (
        <div className="mt-4">
          <label htmlFor="rv-presupuesto-email" className={claseEtiqueta}>{P.email}</label>
          <input
            ref={emailRef}
            id="rv-presupuesto-email"
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            placeholder="tu@email.com"
            maxLength={120}
            value={emailCampo}
            onChange={(e) => setEmailCampo(e.target.value)}
            aria-invalid={errores.email ? "true" : undefined}
            aria-describedby={errores.email ? "rv-presupuesto-error-email" : undefined}
            className={claseInput(errores.email)}
          />
          {errores.email && <p id="rv-presupuesto-error-email" className="mt-2 text-sm text-[#ff9aa6]">{errores.email}</p>}
          <label htmlFor="rv-presupuesto-acepta" className="mt-2 inline-flex items-center gap-3 min-h-[44px] cursor-pointer text-sm text-white/80">
            <input
              ref={aceptaRef}
              id="rv-presupuesto-acepta"
              type="checkbox"
              checked={acepta}
              onChange={(e) => setAcepta(e.target.checked)}
              aria-invalid={errores.privacidad ? "true" : undefined}
              aria-describedby={errores.privacidad ? "rv-presupuesto-error-privacidad" : undefined}
              className="w-5 h-5 flex-shrink-0 rounded accent-[#0067FD] cursor-pointer"
            />
            <span>
              Acepto la{" "}
              <a href="/politica-privacidad" target="_blank" rel="noopener" className="underline underline-offset-2 text-[#8fb8ff] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-sm">
                política de privacidad
              </a>
            </span>
          </label>
          {errores.privacidad && <p id="rv-presupuesto-error-privacidad" className="text-sm text-[#ff9aa6]">{errores.privacidad}</p>}
          <p className="mt-2 text-sm text-white/65">{P.notaSinRevision}</p>
        </div>
      )}
      {!sinRevision && email && <p className="mt-3 text-sm text-white/65">{rellenar(P.nota, { email })}</p>}
      <button type="submit" disabled={enviando} className={`${claseBoton} mt-5 w-full sm:w-auto sm:min-w-[16rem] text-lg`}>
        {enviando ? <Loader2 aria-hidden="true" className="w-5 h-5 animate-spin" /> : <Send aria-hidden="true" className="w-5 h-5" />}
        {enviando ? P.enviando : P.enviar}
      </button>
      {errorEnvio && <p role="alert" className="mt-4 text-[#ff9aa6]">{errorEnvio}</p>}
    </form>
  );
}
