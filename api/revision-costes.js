// Lead magnet de /revision: alta en MailerLite y, al terminar la revisión, informe por email.
// MailerLite va primero porque el lead es lo que no se puede perder; el email es un extra.
// Fase «presupuesto» (botón «Pedir presupuesto»): guarda nombre y teléfono y lo pasa al grupo «Pidió presupuesto».
// El aviso a Raúl lo manda el webhook de ese grupo (repo automatizaciones), con todos los campos de la revisión.
import { MAX_BYTES, validarPeticion, altaNueva, cambiosFicha, construirInforme, construirAviso, construirAvisoPresupuesto, construirAvisoRetirada, urlPresupuesto } from './_revisionCostes.js';
import { construirPdf } from './_informePdf.js';

const REMITENTE = 'Raúl de Antiagencia <no-reply@auth.antiagencia.es>';
const RAUL = 'raul@antiagencia.es';
const ESPERA_MS = 8000;
const ML = 'https://connect.mailerlite.com/api';
// Grupo «Pidió presupuesto»: su webhook avisa a Raúl. Se puede cambiar con MAILERLITE_GRUPO_PRESUPUESTO.
const GRUPO_PRESUPUESTO = '182583916586075220';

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

// Llamada a MailerLite que nunca lanza: { ok, status, datos }.
async function mailerLite(metodo, ruta, cuerpo) {
  try {
    const r = await fetch(`${ML}${ruta}`, {
      method: metodo,
      headers: { authorization: `Bearer ${process.env.MAILERLITE_API_KEY}`, 'content-type': 'application/json', accept: 'application/json' },
      ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
      signal: AbortSignal.timeout(ESPERA_MS),
    });
    const datos = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, datos: datos?.data ?? datos };
  } catch {
    return { ok: false, status: 0, datos: {} };
  }
}

// Guarda la revisión y sus permisos. Devuelve { ok, ficha }: ficha es cómo estaba antes, o null si es nueva.
// Se mira antes si existe porque el estado solo se decide al crear: las bajas no se reactivan.
async function guardarRevision(datos, fecha) {
  const grupo = process.env.MAILERLITE_GRUPO_REVISION;
  const previa = await mailerLite('GET', `/subscribers/${encodeURIComponent(datos.email)}`);
  if (previa.status === 404) return { ok: (await mailerLite('POST', '/subscribers', altaNueva(datos, grupo, fecha))).ok, ficha: null };
  if (!previa.ok || !previa.datos?.id) return { ok: false, ficha: null };
  const estado = previa.datos.status;
  const id = encodeURIComponent(previa.datos.id);
  const ficha = { estado, campos: previa.datos.fields || {} };
  if (!(await mailerLite('PUT', `/subscribers/${id}`, cambiosFicha(datos, estado, fecha))).ok) return { ok: false, ficha };
  // El grupo lanza la bienvenida con la newsletter: solo si la pide y no está de baja.
  if (datos.permisos.newsletter === 'si' && (estado === 'active' || estado === 'unconfirmed')) {
    return { ok: (await mailerLite('POST', `/subscribers/${id}/groups/${encodeURIComponent(grupo)}`)).ok, ficha };
  }
  return { ok: true, ficha };
}

// Retira solo el permiso de contacto comercial: no toca estado, grupos ni newsletter.
// Vale la ref de la última revisión o la de la revisión en la que dio el permiso (enlace de un informe antiguo).
async function retirarPermiso(datos, res) {
  const ficha = await mailerLite('GET', `/subscribers/${encodeURIComponent(datos.email)}`);
  if (ficha.status === 404) return res.status(400).json({ error: 'ref' });
  if (!ficha.ok || !ficha.datos?.id) return res.status(502).json({ error: 'mailerlite' });
  const campos = ficha.datos.fields || {};
  const esSuya = String(campos.revision_ref || '') === datos.ref || String(campos.permiso_comercial_prueba || '').endsWith(` · ref ${datos.ref}`);
  if (!esSuya) return res.status(400).json({ error: 'ref' });
  if (campos.permiso_comercial !== 'si') return res.status(200).json({ ok: true });
  const fecha = new Date().toISOString();
  const r = await mailerLite('PUT', `/subscribers/${encodeURIComponent(ficha.datos.id)}`, { fields: { permiso_comercial: 'retirado', permiso_comercial_retirado: fecha } });
  if (!r.ok) return res.status(502).json({ error: 'mailerlite' });
  const aviso = construirAvisoRetirada(datos.email, fecha);
  await enviarEmail({ to: RAUL, subject: aviso.asunto, html: aviso.html, text: aviso.texto });
  return res.status(200).json({ ok: true });
}

// Orden: datos primero (para que el webhook ya los lleve), luego el grupo nuevo, luego fuera del de revisión.
async function pedirPresupuesto(datos, res) {
  const grupoPresupuesto = process.env.MAILERLITE_GRUPO_PRESUPUESTO || GRUPO_PRESUPUESTO;
  // Sin email (p. ej. /recurso-dot abierto desde el PDF): no hay ficha que crear; solo se avisa a Raúl.
  if (!datos.email) return avisarSinEmail(datos, res);
  const ficha = await mailerLite('GET', `/subscribers/${encodeURIComponent(datos.email)}`);
  if (!datos.ref) return pedirPresupuestoSinRevision(datos, ficha, grupoPresupuesto, res);
  if (ficha.status === 404) return res.status(400).json({ error: 'ref' });
  if (!ficha.ok || !ficha.datos?.id) return res.status(502).json({ error: 'mailerlite' });
  const campos = ficha.datos.fields || {};
  // Solo quien hizo la revisión (mismo email y misma ref) puede pedir el presupuesto con ese email.
  if (String(campos.revision_ref || '') !== datos.ref) return res.status(400).json({ error: 'ref' });
  const id = encodeURIComponent(ficha.datos.id);
  const yaEstaba = (ficha.datos.groups || []).some((g) => String(g.id) === String(grupoPresupuesto));

  const actualizada = await mailerLite('PUT', `/subscribers/${id}`, { fields: { name: datos.nombre, phone: datos.telefono } });
  if (!actualizada.ok) return res.status(502).json({ error: 'mailerlite' });
  const enGrupo = yaEstaba || (await mailerLite('POST', `/subscribers/${id}/groups/${encodeURIComponent(grupoPresupuesto)}`)).ok;
  // El webhook solo es seguro con alguien nuevo en el grupo y activo. Si no (repite, o no pidió la newsletter y está
  // «unconfirmed»), avisa la web: mejor un aviso doble que perder una solicitud.
  let avisado = false;
  if (yaEstaba || ficha.datos.status !== 'active') {
    const aviso = construirAvisoPresupuesto(datos, campos, { repetido: yaEstaba });
    avisado = await enviarEmail({ to: RAUL, reply_to: datos.email, subject: aviso.asunto, html: aviso.html, text: aviso.texto });
  }
  if (!enGrupo && !avisado) return res.status(502).json({ error: 'mailerlite' });
  // Sacarlo del grupo de la revisión es orden, no imprescindible: si falla, el presupuesto ya está pedido.
  if (process.env.MAILERLITE_GRUPO_REVISION) {
    const fuera = await mailerLite('DELETE', `/subscribers/${id}/groups/${encodeURIComponent(process.env.MAILERLITE_GRUPO_REVISION)}`);
    if (!fuera.ok && fuera.status !== 404) console.error('revision-costes: no se pudo sacar del grupo de revisión', fuera.status);
  }
  return res.status(200).json({ ok: true });
}

// Sin revisión (p. ej. /recurso-dot) nada prueba que el email sea suyo, así que no se toca una ficha que ya existe:
// si es nuevo, se crea con nombre y teléfono en «Pidió presupuesto» (su webhook avisa a Raúl);
// si ya estaba en MailerLite, solo se avisa a Raúl por email.
async function pedirPresupuestoSinRevision(datos, ficha, grupoPresupuesto, res) {
  if (ficha.status === 404) {
    const alta = await mailerLite('POST', '/subscribers', {
      email: datos.email,
      fields: { name: datos.nombre, phone: datos.telefono, revision_origen: datos.origen },
      groups: [String(grupoPresupuesto)],
    });
    return alta.ok ? res.status(200).json({ ok: true }) : res.status(502).json({ error: 'mailerlite' });
  }
  if (!ficha.ok) return res.status(502).json({ error: 'mailerlite' });
  const aviso = construirAvisoPresupuesto(datos, ficha.datos?.fields || {});
  const enviado = await enviarEmail({ to: RAUL, reply_to: datos.email, subject: aviso.asunto, html: aviso.html, text: aviso.texto });
  return enviado ? res.status(200).json({ ok: true }) : res.status(502).json({ error: 'aviso' });
}

async function avisarSinEmail(datos, res) {
  const aviso = construirAvisoPresupuesto(datos);
  const enviado = await enviarEmail({ to: RAUL, subject: aviso.asunto, html: aviso.html, text: aviso.texto });
  return enviado ? res.status(200).json({ ok: true }) : res.status(502).json({ error: 'aviso' });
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
  if (datos.fase === 'presupuesto') {
    if (!prueba) return pedirPresupuesto(datos, res);
    // Borrador de Vercel: sin MailerLite, el aviso sale por email marcado como prueba.
    const aviso = construirAvisoPresupuesto(datos);
    await enviarEmail({ to: RAUL, ...(datos.email && { reply_to: datos.email }), subject: `PRUEBA · ${aviso.asunto}`, html: aviso.html, text: aviso.texto });
    return res.status(200).json({ ok: true, prueba: true });
  }
  if (datos.fase === 'retirar') return prueba ? res.status(200).json({ ok: true, prueba: true }) : retirarPermiso(datos, res);

  const fecha = new Date().toISOString();
  const guardada = prueba ? { ok: true, ficha: null } : await guardarRevision(datos, fecha);
  if (!guardada.ok) return res.status(502).json({ error: 'mailerlite' });
  if (datos.fase === 'alta') return res.status(200).json(prueba ? { ok: true, prueba: true } : { ok: true });

  // El PDF es un extra: si falla, el email sale igual, sin adjunto y sin la frase que lo menciona.
  let pdf = null;
  try {
    pdf = construirPdf(datos.resumen, { urlPresupuesto: urlPresupuesto(datos.email, datos.ref, 'pdf') });
  } catch (e) {
    console.error('revision-costes: no se pudo generar el PDF', e?.message);
  }
  const informe = construirInforme(datos.resumen, datos.ref, undefined, { conPdf: Boolean(pdf), email: datos.email, comercial: datos.permisos.comercial === 'si' });
  const adjuntos = pdf ? { attachments: [{ filename: 'tu-revision-de-cuotas-y-horas.pdf', content: pdf.toString('base64') }] } : {};
  const enviado = await enviarEmail({ to: datos.email, reply_to: RAUL, subject: informe.asunto, html: informe.html, text: informe.texto, ...adjuntos });
  const aviso = construirAviso(datos.email, datos.ref, datos.resumen, { permisos: datos.permisos, fecha, origen: datos.origen, ficha: guardada.ficha });
  // El aviso a Raúl no cambia la respuesta: el lead ya está en MailerLite.
  await enviarEmail({ to: RAUL, reply_to: datos.email, subject: prueba ? `PRUEBA · ${aviso.asunto}` : aviso.asunto, html: aviso.html, text: aviso.texto });
  return res.status(200).json(prueba ? { ok: true, informe: enviado, prueba: true } : { ok: true, informe: enviado });
}
