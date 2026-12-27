// Lógica pura de la «Revisión de cuotas y horas» (validación, campos de MailerLite y emails).
// El guion bajo evita que Vercel la publique como ruta; así se puede probar sin red.
import { FORMATOS, TEXTOS, traducirResumen } from '../src/lib/revisionCostes/idioma.js';

export const MAX_BYTES = 20 * 1024;
export const MAX_HERRAMIENTAS = 40;
export const MAX_TAREAS = 20;
export const MAX_TEXTO = 120;
// Topes por si llega basura: ningún cliente realista pasa de aquí.
export const TOPE_EUROS = 10_000_000;
export const TOPE_HORAS = 100_000;
export const TOPE_EUROS_HORA = 10_000;
export const URL_PRESUPUESTO = 'https://antiagencia.es/revision/presupuesto';
// Texto con la lista de herramientas y tareas para MailerLite (campo revision_detalle).
export const MAX_DETALLE = 1000;
export const MAX_NOMBRE = 80;
export const AZUL = '#0067FD';

const RE_EMAIL = /^[^\s@"<>()[\]\\,;:]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

export const escapar = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function validarEmail(email) {
  if (typeof email !== 'string') return null;
  const limpio = email.trim().toLowerCase();
  return limpio.length <= 254 && RE_EMAIL.test(limpio) ? limpio : null;
}

// Sin saltos de línea ni caracteres de control: estos textos acaban en asuntos y campos de MailerLite.
export function texto(v, max = MAX_TEXTO) {
  if (typeof v !== 'string' && typeof v !== 'number') return '';
  // eslint-disable-next-line no-control-regex
  return String(v).replace(/[\u0000-\u001f\u007f-\u009f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max).trim();
}

// null = no hay dato (para quitar la frase del informe); un número fuera de rango se recorta.
export function numero(v, tope) {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  if (typeof n !== 'number' || !Number.isFinite(n)) return null;
  return Math.min(Math.max(n, 0), tope);
}

export function limpiarRef(ref) {
  return typeof ref === 'string' || typeof ref === 'number' ? String(ref).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) : '';
}

export function limpiarUtm(utm) {
  if (!utm || typeof utm !== 'object') return {};
  const salida = {};
  for (const clave of ['source', 'medium', 'campaign', 'content', 'term']) {
    const valor = texto(utm[clave]);
    if (valor) salida[clave] = valor;
  }
  return salida;
}

function lista(v, max, campoNumero, tope) {
  if (!Array.isArray(v)) return [];
  const salida = [];
  for (const item of v) {
    if (salida.length >= max) break;
    const nombre = texto(item?.nombre);
    if (!nombre) continue;
    salida.push({ nombre, [campoNumero]: numero(item[campoNumero], tope) ?? 0 });
  }
  return salida;
}

export function normalizarResumen(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
  return {
    gastoAnual: numero(r.gastoAnual, TOPE_EUROS),
    gastoMensual: numero(r.gastoMensual, TOPE_EUROS),
    ahorroAnualMin: numero(r.ahorroAnualMin, TOPE_EUROS),
    ahorroAnualMax: numero(r.ahorroAnualMax, TOPE_EUROS),
    horasAnuales: numero(r.horasAnuales, TOPE_HORAS),
    valorHorasAnual: numero(r.valorHorasAnual, TOPE_EUROS),
    eurosHora: numero(r.eurosHora, TOPE_EUROS_HORA),
    horasDia: numero(r.horasDia, 24),
    sueldoMensual: numero(r.sueldoMensual, TOPE_EUROS),
    sector: texto(r.sector),
    tamano: texto(r.tamano),
    tareaQueMasOdia: texto(r.tareaQueMasOdia),
    herramientas: lista(r.herramientas, MAX_HERRAMIENTAS, 'costeAnual', TOPE_EUROS),
    tareas: lista(r.tareas, MAX_TAREAS, 'horasAnuales', TOPE_HORAS),
  };
}

// Teléfono: lo que escriba (espacios, guiones, paréntesis, + delante) con 9 a 15 cifras. Se guarda sin adornos.
export function validarTelefono(t) {
  if (typeof t !== 'string' && typeof t !== 'number') return null;
  const s = String(t).trim();
  if (!/^\+?[\d\s().-]+$/.test(s)) return null;
  const cifras = s.replace(/\D/g, '');
  if (cifras.length < 9 || cifras.length > 15) return null;
  return (s.startsWith('+') ? '+' : '') + cifras;
}

// Devuelve { error } o { datos } con todo ya validado y recortado.
export function validarPeticion(cuerpo) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) return { error: 'cuerpo' };
  const { fase } = cuerpo;
  if (fase !== 'alta' && fase !== 'revision' && fase !== 'presupuesto') return { error: 'fase' };
  const email = validarEmail(cuerpo.email);
  // Pedir presupuesto: ya aceptó la privacidad al dejar el email; la ref prueba que la revisión es suya.
  // Sin revisión (p. ej. /recurso-dot) no hay ref: acepta la privacidad al enviar, y el email es opcional
  // (solo viene si el enlace lo trae; el form solo pide nombre y teléfono).
  if (fase === 'presupuesto') {
    const ref = limpiarRef(cuerpo.ref);
    if (ref && !email) return { error: 'email' };
    if (!ref && cuerpo.acepta !== true) return { error: 'ref' };
    const nombre = texto(cuerpo.nombre, MAX_NOMBRE);
    if (!nombre) return { error: 'nombre' };
    const telefono = validarTelefono(cuerpo.telefono);
    if (!telefono) return { error: 'telefono' };
    return { datos: { fase, email, ref, nombre, telefono, origen: texto(cuerpo.origen) || 'gracias' } };
  }
  if (!email) return { error: 'email' };
  if (cuerpo.acepta !== true) return { error: 'acepta' };
  if (fase === 'alta') return { datos: { fase, email, origen: texto(cuerpo.origen) || 'revision', utm: limpiarUtm(cuerpo.utm) } };
  const resumen = normalizarResumen(cuerpo.resumen);
  if (!resumen) return { error: 'resumen' };
  // Desde dic-2026 la landing manda todo de una vez (fase «revision»): el origen viene aquí. «alta» se mantiene por compatibilidad.
  return { datos: { fase, email, ref: limpiarRef(cuerpo.ref), origen: texto(cuerpo.origen) || 'revision', utm: limpiarUtm(cuerpo.utm), resumen, ...(cuerpo.idioma === 'en' && { idioma: 'en' }) } };
}

const redondear = (n) => (n == null ? null : Math.round(n));

export function camposMailerLite(datos) {
  if (datos.fase === 'alta') return { revision_completada: 'no', revision_origen: datos.origen };
  const r = datos.resumen;
  const campos = {
    revision_completada: 'si',
    revision_origen: datos.origen,
    revision_ref: datos.ref,
    revision_gasto_anual: redondear(r.gastoAnual),
    revision_ahorro_min: redondear(r.ahorroAnualMin),
    revision_ahorro_max: redondear(r.ahorroAnualMax),
    revision_horas_anuales: redondear(r.horasAnuales),
    revision_sector: r.sector,
    revision_tamano: r.tamano,
    revision_detalle: detalleRevision(r),
  };
  // Un campo vacío no debe borrar lo que ya hubiera en MailerLite.
  return Object.fromEntries(Object.entries(campos).filter(([, v]) => v !== null && v !== ''));
}

// Lo que no cabe en los otros campos, en una línea: horas, tarea que más odia, herramientas y tareas.
export function detalleRevision(r, max = MAX_DETALLE) {
  const partes = [];
  if (r.valorHorasAnual > 0) partes.push(`Horas valen ${euros(r.valorHorasAnual)}/año${r.eurosHora > 0 ? ` (${euros(r.eurosHora)}/h)` : ''}`);
  if (r.tareaQueMasOdia) partes.push(`Odia: ${r.tareaQueMasOdia}`);
  const herramientas = [...r.herramientas].sort(porMayor('costeAnual')).map((h) => `${h.nombre} ${euros(h.costeAnual)}`);
  if (herramientas.length) partes.push(`Herramientas/año: ${herramientas.join(', ')}`);
  const tareas = [...r.tareas].sort(porMayor('horasAnuales')).map((t) => `${t.nombre} ${formatoNumero(t.horasAnuales)} h`);
  if (tareas.length) partes.push(`Tareas/año: ${tareas.join(', ')}`);
  const todo = partes.join(' · ');
  return todo.length <= max ? todo : `${todo.slice(0, max - 1).trimEnd()}…`;
}

export function cuerpoMailerLite(datos, grupo) {
  return { email: datos.email, groups: [String(grupo)], fields: camposMailerLite(datos) };
}

const FORMATO_NUMERO = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: 'always' });
export const formatoNumero = (n) => FORMATO_NUMERO.format(Math.round(n));
export const euros = (n) => `${formatoNumero(n)} €`;

const porMayor = (campo) => (a, b) => b[campo] - a[campo];

export function tareaTop(resumen) {
  const top = [...resumen.tareas].sort(porMayor('horasAnuales'))[0];
  return top && top.horasAnuales > 0 ? top.nombre : resumen.tareaQueMasOdia || '';
}

// Un 0 o un dato que falta no dicen nada en el informe: esa frase se quita.
export function valoresMarcadores(resumen, { euros: aEuros, numero: aNumero } = { euros, numero: formatoNumero }) {
  const siHay = (n, f) => (n != null && n > 0 ? f(n) : '');
  return {
    gastoAnual: siHay(resumen.gastoAnual, aEuros),
    ahorroMin: siHay(resumen.ahorroAnualMin, aEuros),
    ahorroMax: siHay(resumen.ahorroAnualMax, aEuros),
    horasAnuales: siHay(resumen.horasAnuales, aNumero),
    valorHoras: siHay(resumen.valorHorasAnual, aEuros),
    // Solo si hay cuotas y horas: si falta una, el total repetiría la otra cifra.
    totalAnual: resumen.gastoAnual > 0 && resumen.valorHorasAnual > 0 ? aEuros(resumen.gastoAnual + resumen.valorHorasAnual) : '',
    nombreTareaTop: tareaTop(resumen),
  };
}

const RE_FRASE = /[^.!?…]+(?:[.!?…]+["'»”)]*\s*|$)/g;
const RE_MARCADOR = /\{(\w+)\}/g;

// Rellena marcadores; la frase con un marcador sin valor (o desconocido) desaparece entera.
export function rellenar(plantilla, valores) {
  const frases = String(plantilla ?? '').match(RE_FRASE) || [];
  return frases
    .filter((frase) => [...frase.matchAll(RE_MARCADOR)].every(([, clave]) => valores[clave]))
    .map((frase) => frase.replace(RE_MARCADOR, (_, clave) => valores[clave]))
    .join('')
    .trim();
}

// Enlace del informe, el PDF y la bienvenida: abre el formulario de presupuesto con su email y su ref.
export function urlPresupuesto(email, ref, origen = 'informe', idioma = 'es') {
  const q = new URLSearchParams({ origen });
  if (email) q.set('e', email);
  if (ref) q.set('r', ref);
  if (idioma === 'en') q.set('idioma', 'en');
  return `${URL_PRESUPUESTO}?${q}`;
}

const CELDA = 'padding:6px 8px;border-bottom:1px solid #e5e5e5;';

function tablaHtml(titulo, columnas, filas) {
  if (!filas.length) return '';
  const cabecera = columnas.map((c, i) => `<th style="${CELDA}text-align:${i ? 'right' : 'left'};font-weight:bold">${escapar(c)}</th>`).join('');
  const cuerpo = filas.map((f) => `<tr>${f.map((v, i) => `<td style="${CELDA}text-align:${i ? 'right' : 'left'}">${escapar(v)}</td>`).join('')}</tr>`).join('');
  return `<h3 style="font-family:Arial,Helvetica,sans-serif;font-size:16px;margin:28px 0 8px">${escapar(titulo)}</h3>`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111">`
    + `<tr>${cabecera}</tr>${cuerpo}</table>`;
}

function tablaTexto(titulo, filas) {
  return filas.length ? `\n${titulo}\n${filas.map((f) => `- ${f[0]}: ${f[1]}`).join('\n')}\n` : '';
}

// idioma «en»: informe en inglés para quien entra por /cases (textos, cifras y nombres de herramientas y tareas).
export function construirInforme(original, ref, textosPropios, { conPdf = false, email = '', idioma = 'es' } = {}) {
  const base = TEXTOS[idioma].informe;
  const textos = textosPropios || base;
  const formatos = idioma === 'en' ? FORMATOS.en : { euros, numero: formatoNumero };
  const resumen = traducirResumen(original, idioma);
  // {pdf} solo tiene valor si el PDF va adjunto: si no, la frase que lo menciona desaparece.
  const valores = { ...valoresMarcadores(resumen, formatos), pdf: conPdf ? base.pdfAdjunto : '' };
  const parrafos = (textos.parrafos || []).map((p) => rellenar(p, valores)).filter(Boolean);
  const asunto = texto(rellenar(textos.asunto, valores) || base.asunto, 200);
  const cta = rellenar(textos.cta, valores) || base.cta;
  const despedida = rellenar(textos.despedida, valores);
  const url = urlPresupuesto(email, ref, 'informe', idioma);
  const herramientas = [...resumen.herramientas].sort(porMayor('costeAnual')).slice(0, 8).map((h) => [h.nombre, `${formatos.euros(h.costeAnual)}${base.porAno}`]);
  const tareas = [...resumen.tareas].sort(porMayor('horasAnuales')).slice(0, 5).map((t) => [t.nombre, `${formatos.numero(t.horasAnuales)} h${base.porAno}`]);
  const [tituloH, ...columnasH] = base.tablaHerramientas;
  const [tituloT, ...columnasT] = base.tablaTareas;

  const html = `<!DOCTYPE html><html lang="${idioma}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>${escapar(asunto)}</title></head>`
    + '<body style="margin:0;padding:0;background:#ffffff">'
    + '<div style="max-width:600px;margin:0 auto;padding:24px 20px;background:#ffffff;color:#111111;font-family:Georgia,\'Times New Roman\',serif;font-size:17px;line-height:1.6">'
    + parrafos.map((p) => `<p style="margin:0 0 16px">${escapar(p)}</p>`).join('')
    + '<p style="margin:28px 0;text-align:center">'
    + `<a href="${escapar(url)}" style="display:inline-block;background:${AZUL};color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;padding:14px 24px;border-radius:6px">${escapar(cta)}</a></p>`
    + tablaHtml(tituloH, columnasH, herramientas)
    + tablaHtml(tituloT, columnasT, tareas)
    + (despedida ? `<p style="margin:28px 0 0">${escapar(despedida)}</p>` : '')
    + '</div></body></html>';

  const textoPlano = [
    parrafos.join('\n\n'),
    `${cta}: ${url}`,
    tablaTexto(tituloH, herramientas) + tablaTexto(tituloT, tareas),
    despedida,
  ].map((b) => b.trim()).filter(Boolean).join('\n\n');

  return { asunto, html, texto: textoPlano };
}

// Copia para Raúl cuando alguien entra en la lista: todo el resumen, sin adornos.
// El asunto empieza distinto que el de «pidió presupuesto» para distinguirlos de un vistazo.
export function construirAviso(email, ref, resumen, idioma = 'es') {
  const v = (n, f) => (n == null ? '—' : f(n));
  const filas = [
    ['Email', email],
    ...(idioma === 'en' ? [['Idioma', 'inglés (viene de /cases)']] : []),
    ['Ref', ref || '—'],
    ['Sector', resumen.sector || '—'],
    ['Tamaño', resumen.tamano || '—'],
    ['Gasto anual', v(resumen.gastoAnual, euros)],
    ['Gasto mensual', v(resumen.gastoMensual, euros)],
    ['Ahorro anual', `${v(resumen.ahorroAnualMin, euros)} – ${v(resumen.ahorroAnualMax, euros)}`],
    ['Horas a mano al año', v(resumen.horasAnuales, formatoNumero)],
    ['Valor de esas horas', v(resumen.valorHorasAnual, euros)],
    ['Euros/hora', v(resumen.eurosHora, euros)],
    ['Tarea que más odia', resumen.tareaQueMasOdia || '—'],
    ...resumen.herramientas.map((h) => [`Herramienta: ${h.nombre}`, `${euros(h.costeAnual)}/año`]),
    ...resumen.tareas.map((t) => [`Tarea: ${t.nombre}`, `${formatoNumero(t.horasAnuales)} h/año`]),
  ];
  const asunto = `NUEVO EN LA LISTA · REVISIÓN DE CUOTAS · ${v(resumen.gastoAnual, euros)} · ${resumen.sector || 'sin sector'}`;
  const html = '<table cellpadding="4" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:14px">'
    + filas.map(([k, x]) => `<tr><td style="border:1px solid #ddd"><strong>${escapar(k)}</strong></td><td style="border:1px solid #ddd">${escapar(x)}</td></tr>`).join('')
    + '</table>';
  return { asunto, html, texto: filas.map(([k, x]) => `${k}: ${x}`).join('\n') };
}

// Respaldo: si ya estaba en «Pidió presupuesto», MailerLite no vuelve a avisar (solo avisa al entrar), así que avisa la web.
export function construirAvisoPresupuesto(datos, campos = {}) {
  const filas = [
    ['Nombre', datos.nombre],
    ['Teléfono', datos.telefono],
    ['Email', datos.email || '—'],
    ['Ref', datos.ref || '—'],
    ['Origen', datos.origen || '—'],
    ['Gasto anual', campos.revision_gasto_anual != null ? euros(campos.revision_gasto_anual) : '—'],
    ['Ahorro anual', campos.revision_ahorro_min != null ? `${euros(campos.revision_ahorro_min)} – ${euros(campos.revision_ahorro_max ?? 0)}` : '—'],
    ['Horas a mano al año', campos.revision_horas_anuales != null ? formatoNumero(campos.revision_horas_anuales) : '—'],
    ['Sector', campos.revision_sector || '—'],
    ['Detalle', campos.revision_detalle || '—'],
  ];
  const motivo = datos.ref ? 'ya lo había pedido antes' : `desde ${datos.origen || 'la web'}, sin revisión`;
  const asunto = `NUEVA SOLICITUD DE PRESUPUESTO · ${datos.nombre} · ${datos.telefono} (${motivo})`;
  const html = '<table cellpadding="4" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:14px">'
    + filas.map(([k, x]) => `<tr><td style="border:1px solid #ddd"><strong>${escapar(k)}</strong></td><td style="border:1px solid #ddd">${escapar(x)}</td></tr>`).join('')
    + '</table>';
  return { asunto: texto(asunto, 200), html, texto: filas.map(([k, x]) => `${k}: ${x}`).join('\n') };
}
