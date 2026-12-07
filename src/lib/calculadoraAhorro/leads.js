// Destino de los leads de la calculadora (reserva y presupuesto). Todo por variables de entorno
// (Vercel → Settings → Environment Variables); en el repo no hay ningún destino real.
//
//   VITE_CALC_LEAD_TIPO      webhook | mailerlite | email  (por defecto: webhook)
//   VITE_CALC_LEAD_ENDPOINT  URL del destino:
//       webhook    → POST JSON con el paquete completo (p. ej. el backend de Railway).
//       mailerlite → URL de alta de un formulario NUEVO (https://assets.mailerlite.com/jsonp/<cuenta>/forms/<id>/subscribe).
//                    No usar el de Anti-Agente. El cálculo va en el campo personalizado «calculadora».
//       email      → endpoint que manda un correo de aviso: recibe POST JSON { asunto, texto, datos }.
//   VITE_CALC_RESERVA_SLUG   tipo de reunión de /reservar/:slug para «Agendar una llamada».
//
// Sin VITE_CALC_LEAD_ENDPOINT no se envía nada: en desarrollo queda en «modo prueba» (paquete en consola)
// y en producción el formulario da error, para que nunca se pierda un lead en silencio.

export const CALC_LEAD_ENDPOINT = import.meta.env.VITE_CALC_LEAD_ENDPOINT || "";
export const CALC_LEAD_TIPO = import.meta.env.VITE_CALC_LEAD_TIPO || "webhook";
export const CALC_RESERVA_SLUG = import.meta.env.VITE_CALC_RESERVA_SLUG || "";
export const MODO_PRUEBA = !CALC_LEAD_ENDPOINT && import.meta.env.DEV;

const MAX_BYTES = 20000;

export class ErrorLead extends Error {
  constructor(tipo, mensaje) {
    super(mensaje || tipo);
    this.tipo = tipo; // red | servidor | sin-destino | demasiado-grande
  }
}

async function post(url, init) {
  let res;
  try {
    res = await fetch(url, { ...init, method: "POST", credentials: "omit" });
  } catch {
    throw new ErrorLead("red");
  }
  if (!res.ok) throw new ErrorLead("servidor", `HTTP ${res.status}`);
  return res;
}

const adaptadores = {
  webhook: (payload, cuerpo) =>
    post(CALC_LEAD_ENDPOINT, { headers: { "Content-Type": "application/json" }, body: cuerpo }),

  mailerlite: async (payload, cuerpo) => {
    const datos = new FormData();
    datos.append("fields[email]", payload.contacto.email);
    datos.append("fields[name]", payload.contacto.nombre);
    datos.append("fields[company]", payload.contacto.empresaOWeb);
    datos.append("fields[phone]", payload.contacto.telefono);
    datos.append("fields[calculadora]", cuerpo);
    datos.append("ml-submit", "1");
    datos.append("anticsrf", "true");
    const res = await post(CALC_LEAD_ENDPOINT, { body: datos });
    const j = await res.json().catch(() => ({}));
    if (j && j.success === false) throw new ErrorLead("servidor", "MailerLite rechazó el alta");
    return res;
  },

  email: (payload, cuerpo, resumen) =>
    post(CALC_LEAD_ENDPOINT, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        asunto: `Calculadora de ahorro · ${payload.via} · ${payload.ref || ""}`.trim(),
        texto: resumen || "",
        datos: JSON.parse(cuerpo),
      }),
    }),
};

// Envía el paquete al destino configurado (resumen: texto legible para el aviso por email).
// Devuelve { prueba: true } en modo prueba.
export async function enviarLead(payload, resumen = "") {
  const cuerpo = JSON.stringify(payload);
  if (new Blob([cuerpo]).size > MAX_BYTES) throw new ErrorLead("demasiado-grande");
  if (!CALC_LEAD_ENDPOINT) {
    if (MODO_PRUEBA) {
      console.info("[calculadora · modo prueba] No se envía nada. Paquete:", payload);
      return { prueba: true };
    }
    throw new ErrorLead("sin-destino");
  }
  const enviar = adaptadores[CALC_LEAD_TIPO] || adaptadores.webhook;
  await enviar(payload, cuerpo, resumen);
  return { prueba: false };
}
