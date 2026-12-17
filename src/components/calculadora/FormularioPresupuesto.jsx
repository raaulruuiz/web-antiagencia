import React, { useRef, useState } from "react";
import { construirPayload, resumenParaNotas } from "@/lib/calculadoraAhorro/compartir";
import { enviarLead, MODO_PRUEBA } from "@/lib/calculadoraAhorro/leads";
import { leerConsentimiento } from "@/lib/consentimiento";
import { claseBoton, claseInput, Etiqueta, MensajeError, rubik, track } from "./ui";

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Sube la versión si cambia el texto de la casilla (viaja en el lead como prueba de qué se aceptó).
export const TEXTO_CONSENTIMIENTO_VERSION = "presupuesto-2026-12-07";
const ESPERA_ENTRE_ENVIOS_MS = 30000;

// UTM de la visita: solo si se aceptaron las cookies (mismo criterio que el resto de la web).
function leerUtm() {
  if (leerConsentimiento() !== "accepted") return {};
  const utm = {};
  for (const [k, v] of new URLSearchParams(window.location.search)) if (k.startsWith("utm_") && v) utm[k] = v.slice(0, 100);
  return utm;
}

export default function FormularioPresupuesto({ estado, resultado, config, referencia, onAgendar, puedeAgendar }) {
  const [form, setForm] = useState({ nombre: "", email: "", empresaOWeb: "", telefono: "", comentario: "", acepto: false, trampa: "" });
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState("");
  const [hecho, setHecho] = useState(null);
  const ultimoEnvio = useRef(0);
  const exitoRef = useRef(null);

  const errores = {};
  if (!form.nombre.trim()) errores.nombre = "Escribe tu nombre.";
  if (!form.email.trim()) errores.email = "Escribe tu email.";
  else if (!EMAIL_OK.test(form.email.trim())) errores.email = "Ese email no parece correcto. Revísalo.";
  if (!form.empresaOWeb.trim()) errores.empresaOWeb = "Escribe tu empresa o tu web.";
  if (!form.acepto) errores.acepto = "Para enviarlo tienes que marcar la casilla.";
  const ver = (c) => intentado && errores[c];
  const campo = (c) => (e) => setForm((f) => ({ ...f, [c]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    setIntentado(true);
    setErrorEnvio("");
    if (Object.keys(errores).length) {
      document.getElementById(`calc-p-${Object.keys(errores)[0]}`)?.focus();
      return;
    }
    // Campo trampa relleno = robot: se da por enviado sin mandar nada.
    if (form.trampa) { setHecho({ prueba: false }); return; }
    if (Date.now() - ultimoEnvio.current < ESPERA_ENTRE_ENVIOS_MS) {
      setErrorEnvio("Acabas de enviarlo. Espera unos segundos antes de volver a intentarlo.");
      return;
    }
    setEnviando(true);
    const payload = construirPayload({
      estado,
      resultado,
      config,
      via: "presupuesto",
      ref: referencia,
      contacto: {
        nombre: form.nombre.trim().slice(0, 100),
        email: form.email.trim().slice(0, 200),
        empresaOWeb: form.empresaOWeb.trim().slice(0, 200),
        telefono: form.telefono.trim().slice(0, 40),
        comentario: form.comentario.trim().slice(0, 2000),
      },
      consentimiento: { aceptado: true, fechaISO: new Date().toISOString(), textoVersion: TEXTO_CONSENTIMIENTO_VERSION },
      utm: leerUtm(),
    });
    try {
      const r = await enviarLead(payload, resumenParaNotas({ estado, resultado, config, ref: referencia }));
      ultimoEnvio.current = Date.now();
      setHecho(r);
      track("calc-presupuesto-enviado", { sector: estado.sector || "sin-dato", tamano: estado.tamano || "sin-dato" });
      setTimeout(() => exitoRef.current?.focus(), 0);
    } catch (err) {
      const tipo = err?.tipo || "desconocido";
      track("calc-presupuesto-error", { tipo });
      setErrorEnvio(tipo === "red" ? "No hay conexión. Inténtalo de nuevo en un momento." : "No se ha podido enviar. Revisa los datos e inténtalo otra vez.");
    } finally {
      setEnviando(false);
    }
  }

  if (hecho) {
    return (
      <div ref={exitoRef} tabIndex={-1} className="border-l-4 border-[#7000FF] pl-5 py-2 focus:outline-none" style={rubik} role="status">
        <p className="text-xl font-bold text-gray-900 mb-2">Hecho. Te escribo yo personalmente.</p>
        {hecho.prueba && (
          <p className="text-sm text-orange-700 mb-2">Modo prueba: no se ha enviado nada (falta configurar el destino). El paquete está en la consola.</p>
        )}
        {puedeAgendar && (
          <>
            <p className="text-gray-700 mb-4">Si prefieres, también puedes agendar ya una llamada.</p>
            <button type="button" onClick={() => onAgendar("presupuesto-exito")} className={claseBoton(false)}>Agendar una llamada</button>
          </>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4" style={rubik} aria-labelledby="calc-presupuesto-titulo">
      <h3 id="calc-presupuesto-titulo" tabIndex={-1} className="text-xl md:text-2xl font-bold text-gray-900 focus:outline-none">Pedir presupuesto</h3>
      {MODO_PRUEBA && (
        <p className="text-sm text-orange-700 border border-orange-300 bg-orange-50 rounded-sm px-3 py-2">
          Modo prueba (solo en local): falta el destino de los leads, así que no se envía nada.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Etiqueta htmlFor="calc-p-nombre">Nombre</Etiqueta>
          <input id="calc-p-nombre" type="text" autoComplete="given-name" maxLength={100} value={form.nombre} onChange={campo("nombre")}
            aria-invalid={ver("nombre") ? true : undefined} aria-describedby={ver("nombre") ? "calc-p-e-nombre" : undefined} className={claseInput(ver("nombre"))} />
          <MensajeError id="calc-p-e-nombre">{ver("nombre")}</MensajeError>
        </div>
        <div>
          <Etiqueta htmlFor="calc-p-email">Email</Etiqueta>
          <input id="calc-p-email" type="email" inputMode="email" autoComplete="email" maxLength={200} value={form.email} onChange={campo("email")}
            aria-invalid={ver("email") ? true : undefined} aria-describedby={ver("email") ? "calc-p-e-email" : undefined} className={claseInput(ver("email"))} />
          <MensajeError id="calc-p-e-email">{ver("email")}</MensajeError>
        </div>
        <div>
          <Etiqueta htmlFor="calc-p-empresaOWeb">Empresa o web</Etiqueta>
          <input id="calc-p-empresaOWeb" type="text" inputMode="url" autoComplete="organization" maxLength={200} placeholder="tunegocio.com" value={form.empresaOWeb} onChange={campo("empresaOWeb")}
            aria-invalid={ver("empresaOWeb") ? true : undefined} aria-describedby={ver("empresaOWeb") ? "calc-p-e-empresaOWeb" : undefined} className={claseInput(ver("empresaOWeb"))} />
          <MensajeError id="calc-p-e-empresaOWeb">{ver("empresaOWeb")}</MensajeError>
        </div>
        <div>
          <Etiqueta htmlFor="calc-p-telefono" opcional>Teléfono</Etiqueta>
          <input id="calc-p-telefono" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} value={form.telefono} onChange={campo("telefono")} className={claseInput(false)} />
        </div>
      </div>
      <div>
        <Etiqueta htmlFor="calc-p-comentario" opcional>Comentario</Etiqueta>
        <textarea id="calc-p-comentario" rows={3} maxLength={2000} value={form.comentario} onChange={campo("comentario")} className={claseInput(false)} />
      </div>

      {/* Campo trampa: invisible para personas y lectores de pantalla. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="calc-p-web2">No rellenes este campo</label>
        <input id="calc-p-web2" type="text" tabIndex={-1} autoComplete="off" value={form.trampa} onChange={campo("trampa")} />
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input id="calc-p-acepto" type="checkbox" checked={form.acepto} onChange={campo("acepto")}
            aria-invalid={ver("acepto") ? true : undefined} aria-describedby={ver("acepto") ? "calc-p-e-acepto" : undefined}
            className="w-5 h-5 accent-[#7000FF] mt-0.5 flex-shrink-0" />
          <label htmlFor="calc-p-acepto" className="text-sm text-gray-700 leading-relaxed cursor-pointer">
            He leído la{" "}
            <a href="/politica-privacidad" target="_blank" rel="noopener noreferrer" className="text-[#0067FD] underline">política de privacidad</a>{" "}
            y acepto que me contactes sobre esta petición de presupuesto. Puedo oponerme o darme de baja cuando quiera.
          </label>
        </div>
        <MensajeError id="calc-p-e-acepto">{ver("acepto")}</MensajeError>
      </div>

      <div>
        <button type="submit" disabled={enviando} className={claseBoton(false)}>{enviando ? "Enviando…" : "Pedir presupuesto"}</button>
        <MensajeError id="calc-p-e-envio">{errorEnvio}</MensajeError>
      </div>

      <p className="text-xs text-gray-600 leading-relaxed">
        Responsable: Raúl Ruiz Romero (Antiagencia). Finalidad: atender tu petición de presupuesto y contactarte sobre este servicio.
        Base legal: tu consentimiento. Junto con tus datos me llega lo que has apuntado en la calculadora. Más información en la{" "}
        <a href="/politica-privacidad" target="_blank" rel="noopener noreferrer" className="text-[#0067FD] underline">política de privacidad</a>.
      </p>
    </form>
  );
}
