// Lead magnet de /revision: alta en MailerLite y, al terminar la revisión, informe por email.
// MailerLite va primero porque el lead es lo que no se puede perder; el email es un extra.
import { MAX_BYTES, validarPeticion, cuerpoMailerLite, construirInforme, construirAviso, urlReserva } from './_revisionCostes.js';
import { construirPdf } from './_informePdf.js';

const REMITENTE = 'Raúl de Antiagencia <no-reply@auth.antiagencia.es>';
const RAUL = 'raul@antiagencia.es';
const ESPERA_MS = 8000;

// En Vercel, leer req.body con un JSON roto lanza una excepción.
function leerCuerpo(req) {
  try {
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return undefined;
  }
}

function tamano(req, cuerpo) {
  const declarado = Number(req.headers?.['content-length']);
  if (Number.isFinite(declarado) && declarado > 0) return declarado;
  return Buffer.byteLength(JSON.stringify(cuerpo ?? ''));
}

async function altaMailerLite(datos) {
  try {
    const r = await fetch('https://connect.mailerlite.com/api/subscribers', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.MAILERLITE_API_KEY}`, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(cuerpoMailerLite(datos, process.env.MAILERLITE_GRUPO_REVISION)),
      signal: AbortSignal.timeout(ESPERA_MS),
    });
    return r.ok;
  } catch {
    return false;
  }
}

async function enviarEmail(mensaje) {
  if (!process.env.RESEND_API_KEY) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: REMITENTE, ...mensaje }),
      signal: AbortSignal.timeout(ESPERA_MS),
    });
    return r.ok;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const cuerpo = leerCuerpo(req);
  if (tamano(req, cuerpo) > MAX_BYTES) return res.status(413).json({ error: 'demasiado-grande' });
  if (cuerpo === undefined) return res.status(400).json({ error: 'cuerpo' });
  // Campo trampa: un bot lo rellena; se le dice que sí para que no insista.
  if (cuerpo && typeof cuerpo === 'object' && cuerpo.web) return res.status(200).json({ ok: true });

  const { error, datos } = validarPeticion(cuerpo);
  if (error) return res.status(400).json({ error });
  // En los borradores de Vercel (preview) sin MailerLite configurado se puede probar todo menos el alta:
  // el informe y el aviso salen igual, y el aviso a Raúl lleva «PRUEBA» en el asunto. En producción, 503.
  const sinMailerLite = !process.env.MAILERLITE_API_KEY || !process.env.MAILERLITE_GRUPO_REVISION;
  const prueba = sinMailerLite && process.env.VERCEL_ENV === 'preview';
  if (sinMailerLite && !prueba) {
    console.error('revision-costes: faltan MAILERLITE_API_KEY o MAILERLITE_GRUPO_REVISION');
    return res.status(503).json({ error: 'sin-destino' });
  }
  if (!prueba && !(await altaMailerLite(datos))) return res.status(502).json({ error: 'mailerlite' });
  if (datos.fase === 'alta') return res.status(200).json(prueba ? { ok: true, prueba: true } : { ok: true });

  // El PDF es un extra: si falla, el email sale igual, sin adjunto y sin la frase que lo menciona.
  let pdf = null;
  try {
    pdf = construirPdf(datos.resumen, { urlReserva: urlReserva(datos.ref) });
  } catch (e) {
    console.error('revision-costes: no se pudo generar el PDF', e?.message);
  }
  const informe = construirInforme(datos.resumen, datos.ref, undefined, { conPdf: Boolean(pdf) });
  const adjuntos = pdf ? { attachments: [{ filename: 'tu-revision-de-cuotas-y-horas.pdf', content: pdf.toString('base64') }] } : {};
  const enviado = await enviarEmail({ to: datos.email, reply_to: RAUL, subject: informe.asunto, html: informe.html, text: informe.texto, ...adjuntos });
  const aviso = construirAviso(datos.email, datos.ref, datos.resumen);
  // El aviso a Raúl no cambia la respuesta: el lead ya está en MailerLite.
  await enviarEmail({ to: RAUL, reply_to: datos.email, subject: prueba ? `PRUEBA · ${aviso.asunto}` : aviso.asunto, html: aviso.html, text: aviso.texto });
  return res.status(200).json(prueba ? { ok: true, informe: enviado, prueba: true } : { ok: true, informe: enviado });
}
