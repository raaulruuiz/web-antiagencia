import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { TEXTOS } from "@/lib/revisionCostes/idioma";
import { claseBoton, claseEtiqueta, claseInput, enviarRevision, rellenar } from "@/components/revision/comun";

// «Pedir presupuesto»: nombre y teléfono (el email y la ref ya los tenemos de la revisión).
// La API lo guarda en MailerLite y lo pasa al grupo «Pidió presupuesto», cuyo aviso le llega a Raúl.
// Sin revisión (sin refRevision, p. ej. /recurso-dot) pide solo nombre y teléfono: el email ya lo dio por Instagram
// (si el enlace lo trae, se manda) y la privacidad se acepta al enviar.
const TELEFONO_OK = (t) => /^\+?[\d\s().-]+$/.test(t.trim()) && t.replace(/\D/g, "").length >= 9 && t.replace(/\D/g, "").length <= 15;

export default function FormPresupuesto({ email, refRevision, origen = "gracias", enfocar = false, idioma = "es" }) {
  const T = TEXTOS[idioma];
  const P = T.gracias.presupuesto;
  const sinRevision = !refRevision;
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [errores, setErrores] = useState({});
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState(null);
  const nombreRef = useRef(null);
  const telefonoRef = useRef(null);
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
    setErrores(nuevos);
    setErrorEnvio("");
    if (nuevos.nombre) return nombreRef.current?.focus();
    if (nuevos.telefono) return telefonoRef.current?.focus();

    setEnviando(true);
    const r = await enviarRevision(
      sinRevision
        ? { fase: "presupuesto", ...(email && { email }), acepta: true, nombre: limpio, telefono: telefono.trim(), origen }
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
    setErrorEnvio(!sinRevision && (r.error === "ref" || r.error === "email") ? P.errorRef : r.error === "red" ? T.errores.red : T.errores.servidor);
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
        <p className="mt-4 text-sm text-white/65">
          {P.notaSinRevision}{" "}
          <a href="/politica-privacidad" target="_blank" rel="noopener" className="underline underline-offset-2 text-[#8fb8ff] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-sm">
            {P.privacidad}
          </a>
          .
        </p>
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
