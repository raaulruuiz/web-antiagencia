// Lógica pura de la «Revisión de cuotas y horas» (validación, campos de MailerLite y emails).
// El guion bajo evita que Vercel la publique como ruta; así se puede probar sin red.
import { TEXTOS_REVISION } from '../src/config/revisionCostes.textos.js';

export const MAX_BYTES = 20 * 1024;
export const MAX_HERRAMIENTAS = 40;
export const MAX_TAREAS = 20;
export const MAX_TEXTO = 120;
// Topes por si llega basura: ningún cliente realista pasa de aquí.
export const TOPE_EUROS = 10_000_000;
export const TOPE_HORAS = 100_000;
export const TOPE_EUROS_HORA = 10_000;
export const URL_PRESUPUESTO = 'https://antiagencia.es/revision/presupuesto';
export const URL_PERMISO = 'https://antiagencia.es/revision/permiso';
export const VERSION_PERMISOS = TEXTOS_REVISION.herramienta.pasoEmail.permisos.version;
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

// Permisos opcionales de la casilla: 'si', 'no' o 'desconocido'. Solo vale lo contestado con el texto vigente:
// una pestaña vieja o una llamada sin versión queda en 'desconocido', nunca en 'si'.
export function leerPermisos(cuerpo) {
  const vigente = cuerpo.versionPermisos === VERSION_PERMISOS;
  const leer = (v) => (vigente && typeof v === 'boolean' ? (v ? 'si' : 'no') : 'desconocido');
  return { comercial: leer(cuerpo.comercial), newsletter: leer(cuerpo.newsletter), version: vigente ? VERSION_PERMISOS : '' };
}

// Devuelve { error } o { datos } con todo ya validado y recortado.
export function validarPeticion(cuerpo) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) return { error: 'cuerpo' };
  const { fase } = cuerpo;
  if (fase !== 'alta' && fase !== 'revision' && fase !== 'presupuesto' && fase !== 'retirar') return { error: 'fase' };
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
  // Retirar el permiso comercial: la ref prueba que el enlace es suyo.
  if (fase === 'retirar') {
    const ref = limpiarRef(cuerpo.ref);
    return ref ? { datos: { fase, email, ref } } : { error: 'ref' };
  }
  if (cuerpo.acepta !== true) return { error: 'acepta' };
  if (fase === 'alta') return { datos: { fase, email, origen: texto(cuerpo.origen) || 'revision', utm: limpiarUtm(cuerpo.utm), permisos: leerPermisos(cuerpo) } };
  const resumen = normalizarResumen(cuerpo.resumen);
  if (!resumen) return { error: 'resumen' };
  // Desde dic-2026 la landing manda todo de una vez (fase «revision»): el origen viene aquí. «alta» se mantiene por compatibilidad.
  return { datos: { fase, email, ref: limpiarRef(cuerpo.ref), origen: texto(cuerpo.origen) || 'revision', utm: limpiarUtm(cuerpo.utm), permisos: leerPermisos(cuerpo), resumen } };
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

// Lo contestado en ESTA revisión (revision_*, se pisa cada vez) y, aparte, el permiso que sigue vigente
// (permiso_*, solo se escribe al dar un sí): no marcar hoy no borra un permiso anterior, ni lo hereda esta revisión.
export function camposPermisos(datos, fecha) {
  const { comercial, newsletter, version } = datos.permisos;
  const prueba = [fecha, `texto ${version}`, `origen ${datos.origen}`, `ref ${datos.ref || '-'}`].join(' · ');
  return {
    revision_comercial: comercial,
    revision_newsletter: newsletter,
    revision_permisos_fecha: fecha,
    revision_permisos_version: version || '-',
    ...(comercial === 'si' && { permiso_comercial: 'si', permiso_comercial_prueba: prueba }),
    ...(newsletter === 'si' && { permiso_newsletter_prueba: prueba }),
  };
}

// La newsletter diaria va a todos los suscriptores activos de MailerLite. Por eso quien no la pide se guarda como
// «unconfirmed» y sin grupo: queda su ficha, pero no recibe ni la bienvenida ni la newsletter.
export function altaNueva(datos, grupo, fecha) {
  const quiere = datos.permisos.newsletter === 'si';
  return {
    email: datos.email,
    status: quiere ? 'active' : 'unconfirmed',
    ...(quiere && { groups: [String(grupo)] }),
    fields: { ...camposMailerLite(datos), ...camposPermisos(datos, fecha) },
  };
}

// Quien ya estaba: solo campos. El estado cambia únicamente de «unconfirmed» a «active» si pide la newsletter;
// las bajas se respetan siempre y un activo sigue como estaba (sus permisos anteriores son independientes).
export function cambiosFicha(datos, estado, fecha) {
  return {
    ...(estado === 'unconfirmed' && datos.permisos.newsletter === 'si' && { status: 'active' }),
    fields: { ...camposMailerLite(datos), ...camposPermisos(datos, fecha) },
  };
}

const TEXTO_PERMISO = { si: 'SÍ', no: 'NO', retirado: 'RETIRADO' };
export const textoPermiso = (v) => TEXTO_PERMISO[v] || 'DESCONOCIDO';

// Permiso comercial en vigor según la ficha, con su prueba.
export function permisoVigente(campos = {}) {
  const v = campos.permiso_comercial;
  if (v === 'si') return `SÍ (${campos.permiso_comercial_prueba || 'sin prueba'})`;
  if (v === 'retirado') return `RETIRADO (${campos.permiso_comercial_retirado || 'sin fecha'})`;
  return 'NO CONSTA';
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
export function valoresMarcadores(resumen) {
  const siHay = (n, f) => (n != null && n > 0 ? f(n) : '');
  return {
    gastoAnual: siHay(resumen.gastoAnual, euros),
    ahorroMin: siHay(resumen.ahorroAnualMin, euros),
    ahorroMax: siHay(resumen.ahorroAnualMax, euros),
    horasAnuales: siHay(resumen.horasAnuales, formatoNumero),
    valorHoras: siHay(resumen.valorHorasAnual, euros),
    // Solo si hay cuotas y horas: si falta una, el total repetiría la otra cifra.
    totalAnual: resumen.gastoAnual > 0 && resumen.valorHorasAnual > 0 ? euros(resumen.gastoAnual + resumen.valorHorasAnual) : '',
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

export function urlPermiso(email, ref) {
  return `${URL_PERMISO}?${new URLSearchParams({ e: email, r: ref })}`;
}

// Enlace del informe, el PDF y la bienvenida: abre el formulario de presupuesto con su email y su ref.
export function urlPresupuesto(email, ref, origen = 'informe') {
  const q = new URLSearchParams({ origen });
  if (email) q.set('e', email);
  if (ref) q.set('r', ref);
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

export function construirInforme(resumen, ref, textos = TEXTOS_REVISION.informe, { conPdf = false, email = '', comercial = false } = {}) {
  // {pdf} solo tiene valor si el PDF va adjunto: si no, la frase que lo menciona desaparece.
  const valores = { ...valoresMarcadores(resumen), pdf: conPdf ? 'adjunto' : '' };
  const parrafos = (textos.parrafos || []).map((p) => rellenar(p, valores)).filter(Boolean);
  const asunto = texto(rellenar(textos.asunto, valores) || 'Tu revisión de cuotas y horas', 200);
  const cta = rellenar(textos.cta, valores) || 'Pedir presupuesto';
  const despedida = rellenar(textos.despedida, valores);
  const url = urlPresupuesto(email, ref);
  const permiso = comercial && email && ref && textos.permiso ? { texto: textos.permiso, url: urlPermiso(email, ref) } : null;
  const herramientas = [...resumen.herramientas].sort(porMayor('costeAnual')).slice(0, 8).map((h) => [h.nombre, `${euros(h.costeAnual)}/año`]);
  const tareas = [...resumen.tareas].sort(porMayor('horasAnuales')).slice(0, 5).map((t) => [t.nombre, `${formatoNumero(t.horasAnuales)} h/año`]);

  const html = '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + `<title>${escapar(asunto)}</title></head>`
    + '<body style="margin:0;padding:0;background:#ffffff">'
    + '<div style="max-width:600px;margin:0 auto;padding:24px 20px;background:#ffffff;color:#111111;font-family:Georgia,\'Times New Roman\',serif;font-size:17px;line-height:1.6">'
    + parrafos.map((p) => `<p style="margin:0 0 16px">${escapar(p)}</p>`).join('')
    + '<p style="margin:28px 0;text-align:center">'
    + `<a href="${escapar(url)}" style="display:inline-block;background:${AZUL};color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;padding:14px 24px;border-radius:6px">${escapar(cta)}</a></p>`
    + tablaHtml('Tus herramientas más caras', ['Herramienta', 'Coste'], herramientas)
    + tablaHtml('Lo que más horas te quita', ['Tarea', 'Horas'], tareas)
    + (despedida ? `<p style="margin:28px 0 0">${escapar(despedida)}</p>` : '')
    + (permiso ? `<p style="margin:28px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#555555">${escapar(permiso.texto)}: <a href="${escapar(permiso.url)}" style="color:#555555">quitar el permiso</a>.</p>` : '')
    + '</div></body></html>';

  const textoPlano = [
    parrafos.join('\n\n'),
    `${cta}: ${url}`,
    tablaTexto('Tus herramientas más caras', herramientas) + tablaTexto('Lo que más horas te quita', tareas),
    despedida,
    permiso ? `${permiso.texto}: ${permiso.url}` : '',
  ].map((b) => b.trim()).filter(Boolean).join('\n\n');

  return { asunto, html, texto: textoPlano };
}

const ESTADOS = { active: 'Activo', unconfirmed: 'Sin newsletter', unsubscribed: 'De baja (no se reactiva)', bounced: 'Rebotado (no se reactiva)', junk: 'Marcó spam (no se reactiva)' };

// Copia para Raúl cuando alguien entra en la lista: todo el resumen, sin adornos.
// El asunto empieza distinto que el de «pidió presupuesto» para distinguirlos de un vistazo.
// permisos: lo contestado en esta revisión; ficha: { estado, campos } de MailerLite antes de guardarla (si ya existía).
export function construirAviso(email, ref, resumen, { permisos = {}, fecha = '', origen = '', ficha = null } = {}) {
  const v = (n, f) => (n == null ? '—' : f(n));
  const filas = [
    ['Email', email],
    ['Tipo', 'Alta en la calculadora (no es una solicitud de presupuesto)'],
    ['Contacto comercial (esta revisión)', textoPermiso(permisos.comercial)],
    ['Newsletter (esta revisión)', textoPermiso(permisos.newsletter)],
    ['Prueba', [fecha, `texto ${permisos.version || 'desconocido'}`, `origen ${origen || '—'}`].filter(Boolean).join(' · ')],
    ...(ficha ? [
      ['Ya estaba en MailerLite', ESTADOS[ficha.estado] || ficha.estado || '—'],
      ['Permiso comercial de antes', permisoVigente(ficha.campos)],
    ] : []),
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
export function construirAvisoPresupuesto(datos, campos = {}, { repetido = true } = {}) {
  const filas = [
    ['Nombre', datos.nombre],
    ['Teléfono', datos.telefono],
    ['Email', datos.email || '—'],
    ['Ref', datos.ref || '—'],
    ['Origen', datos.origen || '—'],
    ['Contacto comercial', permisoVigente(campos)],
    ['Gasto anual', campos.revision_gasto_anual != null ? euros(campos.revision_gasto_anual) : '—'],
    ['Ahorro anual', campos.revision_ahorro_min != null ? `${euros(campos.revision_ahorro_min)} – ${euros(campos.revision_ahorro_max ?? 0)}` : '—'],
    ['Horas a mano al año', campos.revision_horas_anuales != null ? formatoNumero(campos.revision_horas_anuales) : '—'],
    ['Sector', campos.revision_sector || '—'],
    ['Detalle', campos.revision_detalle || '—'],
  ];
  const motivo = datos.ref ? 'ya lo había pedido antes' : `desde ${datos.origen || 'la web'}, sin revisión`;
  const asunto = `NUEVA SOLICITUD DE PRESUPUESTO · ${datos.nombre} · ${datos.telefono}${repetido || !datos.ref ? ` (${motivo})` : ' · Revisión de cuotas'}`;
  const html = '<table cellpadding="4" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:14px">'
    + filas.map(([k, x]) => `<tr><td style="border:1px solid #ddd"><strong>${escapar(k)}</strong></td><td style="border:1px solid #ddd">${escapar(x)}</td></tr>`).join('')
    + '</table>';
  return { asunto: texto(asunto, 200), html, texto: filas.map(([k, x]) => `${k}: ${x}`).join('\n') };
}

export function construirAvisoRetirada(email, fecha) {
  const t = `${email} ha retirado el permiso de contacto comercial el ${fecha}. No le escribas sobre su revisión ni le propongas mejoras. Lo demás (newsletter, presupuesto) sigue igual.`;
  return { asunto: `PERMISO RETIRADO · ${email}`, html: `<p style="font-family:Arial,Helvetica,sans-serif;font-size:14px">${escapar(t)}</p>`, texto: t };
}
