import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  validarEmail, texto, numero, limpiarRef, normalizarResumen, validarPeticion, camposMailerLite, altaNueva, cambiosFicha, camposPermisos, leerPermisos, permisoVigente, VERSION_PERMISOS,
  euros, rellenar, valoresMarcadores, construirInforme, construirAviso, MAX_HERRAMIENTAS, MAX_TAREAS, TOPE_EUROS,
  validarTelefono, detalleRevision, urlPresupuesto, construirAvisoPresupuesto,
} from './_revisionCostes.js';
import handler from './revision-costes.js';

const SIN_PERMISOS = { comercial: 'desconocido', newsletter: 'desconocido', version: '' };
const FECHA = '2026-12-27T10:00:00.000Z';

const RESUMEN = {
  gastoAnual: 12345.6, gastoMensual: 1028.8, ahorroAnualMin: 3000, ahorroAnualMax: 6000.4,
  horasAnuales: 240, valorHorasAnual: 9600, eurosHora: 40,
  sector: 'Clínica dental', tamano: '6-20', tareaQueMasOdia: 'Facturas',
  herramientas: [
    { nombre: 'CRM', costeAnual: 2400 }, { nombre: 'Agenda', costeAnual: 600 }, { nombre: 'Email', costeAnual: 1200 },
  ],
  tareas: [{ nombre: 'Facturas', horasAnuales: 60 }, { nombre: 'Citas por WhatsApp', horasAnuales: 120 }],
};

describe('validación', () => {
  test('email', () => {
    assert.equal(validarEmail('  Ana@Ejemplo.ES '), 'ana@ejemplo.es');
    for (const malo of ['', 'ana', 'ana@', 'ana@ejemplo', 'a b@c.es', 'ana@@c.es', '<a>@c.es', 42, null]) assert.equal(validarEmail(malo), null, String(malo));
    assert.equal(validarEmail(`${'a'.repeat(250)}@c.es`), null);
  });

  test('texto recorta, quita saltos y controles', () => {
    assert.equal(texto('  hola\r\n  mundo\u0000 '), 'hola mundo');
    assert.equal(texto('x'.repeat(500)).length, 120);
    assert.equal(texto({}), '');
  });

  test('numero: finito, ≥0 y con tope', () => {
    assert.equal(numero(-5, 100), 0);
    assert.equal(numero(1e12, 100), 100);
    assert.equal(numero('12.5', 100), 12.5);
    for (const malo of [NaN, Infinity, 'abc', '', null, undefined, {}]) assert.equal(numero(malo, 100), null);
  });

  test('ref solo con caracteres seguros', () => {
    assert.equal(limpiarRef('abc-123_X"><script>'), 'abc-123_Xscript');
    assert.equal(limpiarRef('x'.repeat(100)).length, 64);
    assert.equal(limpiarRef({}), '');
  });

  test('resumen: recorta listas, nombres y números', () => {
    const r = normalizarResumen({
      ...RESUMEN,
      gastoAnual: 1e15,
      horasAnuales: -3,
      sector: 's'.repeat(300),
      herramientas: [...Array(60)].map((_, i) => ({ nombre: `H${i}`, costeAnual: i })).concat([{ nombre: '' }]),
      tareas: [{ nombre: '  ' }, ...[...Array(30)].map((_, i) => ({ nombre: `T${i}`, horasAnuales: 'x' }))],
    });
    assert.equal(r.gastoAnual, TOPE_EUROS);
    assert.equal(r.horasAnuales, 0);
    assert.equal(r.sector.length, 120);
    assert.equal(r.herramientas.length, MAX_HERRAMIENTAS);
    assert.equal(r.tareas.length, MAX_TAREAS);
    assert.equal(r.tareas[0].nombre, 'T0');
    assert.equal(r.tareas[0].horasAnuales, 0);
    assert.equal(normalizarResumen(null), null);
    assert.equal(normalizarResumen([]), null);
  });

  test('petición', () => {
    assert.equal(validarPeticion(null).error, 'cuerpo');
    assert.equal(validarPeticion({ fase: 'otra', email: 'a@b.es', acepta: true }).error, 'fase');
    assert.equal(validarPeticion({ fase: 'alta', email: 'mal', acepta: true }).error, 'email');
    assert.equal(validarPeticion({ fase: 'alta', email: 'a@b.es', acepta: 'true' }).error, 'acepta');
    assert.equal(validarPeticion({ fase: 'revision', email: 'a@b.es', acepta: true }).error, 'resumen');
    const { datos } = validarPeticion({ fase: 'alta', email: 'a@b.es', acepta: true, origen: 'home\n', utm: { source: 'ig', otra: 'x' } });
    assert.deepEqual(datos, { fase: 'alta', email: 'a@b.es', origen: 'home', utm: { source: 'ig' }, permisos: SIN_PERMISOS });
    const rev = validarPeticion({ fase: 'revision', email: 'a@b.es', acepta: true, ref: 'r1', origen: 'portada', utm: { campaign: 'x' }, resumen: {} }).datos;
    assert.equal(rev.origen, 'portada');
    assert.deepEqual(rev.utm, { campaign: 'x' });
    assert.equal(validarPeticion({ fase: 'revision', email: 'a@b.es', acepta: true, resumen: {} }).datos.origen, 'revision');
  });
});

describe('MailerLite', () => {
  test('campos de alta', () => {
    const { datos } = validarPeticion({ fase: 'alta', email: 'a@b.es', acepta: true, origen: 'landing' });
    assert.deepEqual(camposMailerLite(datos), { revision_completada: 'no', revision_origen: 'landing' });
  });

  test('permisos: solo un booleano con el texto vigente cuenta; lo demás es desconocido', () => {
    const v = VERSION_PERMISOS;
    assert.deepEqual(leerPermisos({ comercial: true, newsletter: false, versionPermisos: v }), { comercial: 'si', newsletter: 'no', version: v });
    for (const c of [{}, { comercial: true }, { comercial: true, newsletter: true, versionPermisos: 'otra' }, { comercial: 'true', newsletter: 1, versionPermisos: v }]) {
      const p = leerPermisos(c);
      assert.deepEqual([p.comercial, p.newsletter], ['desconocido', 'desconocido'], JSON.stringify(c));
    }
  });

  test('un «no» no escribe permiso_*: MailerLite conserva los permisos anteriores', () => {
    const base = { origen: 'calculadora', ref: 'r1' };
    const no = camposPermisos({ ...base, permisos: { comercial: 'no', newsletter: 'no', version: 'v' } }, FECHA);
    assert.deepEqual(no, { revision_comercial: 'no', revision_newsletter: 'no', revision_permisos_fecha: FECHA, revision_permisos_version: 'v' });
    const si = camposPermisos({ ...base, permisos: { comercial: 'si', newsletter: 'no', version: 'v' } }, FECHA);
    assert.equal(si.permiso_comercial, 'si');
    assert.equal(si.permiso_comercial_prueba, `${FECHA} · texto v · origen calculadora · ref r1`);
    assert.ok(!('permiso_newsletter_prueba' in si));
  });

  test('estado: solo la newsletter activa; una baja no se reactiva', () => {
    const con = (newsletter, comercial = 'si') => ({ fase: 'alta', email: 'a@b.es', origen: 'x', permisos: { comercial, newsletter, version: 'v' } });
    assert.equal(altaNueva(con('si'), 9, FECHA).status, 'active');
    assert.deepEqual(altaNueva(con('si'), 9, FECHA).groups, ['9']);
    assert.equal(altaNueva(con('no'), 9, FECHA).status, 'unconfirmed');
    assert.equal(altaNueva(con('no'), 9, FECHA).groups, undefined);
    assert.equal(cambiosFicha(con('si'), 'unconfirmed', FECHA).status, 'active');
    assert.equal(cambiosFicha(con('no'), 'unconfirmed', FECHA).status, undefined);
    for (const e of ['active', 'unsubscribed', 'bounced', 'junk']) assert.equal(cambiosFicha(con('si'), e, FECHA).status, undefined);
  });

  test('permiso vigente para los avisos', () => {
    assert.equal(permisoVigente({}), 'NO CONSTA');
    assert.equal(permisoVigente({ permiso_comercial: 'si', permiso_comercial_prueba: 'P' }), 'SÍ (P)');
    assert.equal(permisoVigente({ permiso_comercial: 'retirado', permiso_comercial_retirado: 'F' }), 'RETIRADO (F)');
  });

  test('campos de revisión redondeados y sin vacíos', () => {
    const { datos } = validarPeticion({ fase: 'revision', email: 'a@b.es', acepta: true, ref: 'r1', resumen: { ...RESUMEN, tamano: '', horasAnuales: 'x' } });
    assert.deepEqual(camposMailerLite(datos), {
      revision_completada: 'si', revision_origen: 'revision', revision_ref: 'r1', revision_gasto_anual: 12346, revision_ahorro_min: 3000,
      revision_ahorro_max: 6000, revision_sector: 'Clínica dental',
      revision_detalle: 'Horas valen 9.600 €/año (40 €/h) · Odia: Facturas · Herramientas/año: CRM 2.400 €, Email 1.200 €, Agenda 600 € · Tareas/año: Facturas 60 h, Citas por WhatsApp 120 h'.replace('Facturas 60 h, Citas por WhatsApp 120 h', 'Citas por WhatsApp 120 h, Facturas 60 h'),
    });
  });

  test('detalle recortado al máximo', () => {
    const r = normalizarResumen({ ...RESUMEN, herramientas: Array.from({ length: 40 }, (_, i) => ({ nombre: `App número ${i}`, costeAnual: 100 + i })) });
    const d = detalleRevision(r, 200);
    assert.equal(d.length, 200);
    assert.ok(d.endsWith('…'));
    assert.equal(detalleRevision(normalizarResumen({})), '');
  });

  test('teléfono', () => {
    assert.equal(validarTelefono('600 12 34 56'), '600123456');
    assert.equal(validarTelefono('+34 (600) 12-34-56'), '+34600123456');
    assert.equal(validarTelefono(600123456), '600123456');
    for (const malo of ['12345', 'llámame', '600 12 34 5a', '+1234567890123456', '', null]) assert.equal(validarTelefono(malo), null, String(malo));
  });

  test('petición de presupuesto', () => {
    const base = { fase: 'presupuesto', email: 'Ana@Ejemplo.es', ref: 'ref42', nombre: '  Ana\nLópez ', telefono: '600 123 456' };
    assert.deepEqual(validarPeticion(base).datos, { fase: 'presupuesto', email: 'ana@ejemplo.es', ref: 'ref42', nombre: 'Ana López', telefono: '600123456', origen: 'gracias' });
    assert.deepEqual(validarPeticion({ ...base, ref: '' }), { error: 'ref' });
    // Sin revisión (/recurso-dot): vale sin ref si acepta la privacidad.
    assert.deepEqual(validarPeticion({ ...base, ref: '', acepta: true, origen: 'recurso-dot' }).datos, { fase: 'presupuesto', email: 'ana@ejemplo.es', ref: '', nombre: 'Ana López', telefono: '600123456', origen: 'recurso-dot' });
    assert.deepEqual(validarPeticion({ ...base, nombre: ' ' }), { error: 'nombre' });
    assert.deepEqual(validarPeticion({ ...base, telefono: '123' }), { error: 'telefono' });
    assert.deepEqual(validarPeticion({ ...base, email: 'no' }), { error: 'email' });
  });

  test('enlace de presupuesto con email y ref', () => {
    assert.equal(urlPresupuesto('a+b@c.es', 'r1', 'pdf'), 'https://antiagencia.es/revision/presupuesto?origen=pdf&e=a%2Bb%40c.es&r=r1');
    assert.equal(urlPresupuesto('', ''), 'https://antiagencia.es/revision/presupuesto?origen=informe');
  });
});

describe('plantilla', () => {
  test('euros en es-ES sin decimales y con miles siempre', () => {
    assert.equal(euros(1234.4), '1.234 €');
    assert.equal(euros(12345678), '12.345.678 €');
    assert.equal(euros(0), '0 €');
  });

  test('quita la frase con un marcador sin valor', () => {
    const v = { gastoAnual: '1.234 €', ahorroMin: '' };
    assert.equal(rellenar('Hola. Pagas {gastoAnual} al año. Ahorras {ahorroMin}. Adiós.', v), 'Hola. Pagas 1.234 € al año. Adiós.');
    assert.equal(rellenar('Solo {ahorroMin}.', v), '');
    assert.equal(rellenar('Raro {desconocido}. Bien.', v), 'Bien.');
    assert.equal(rellenar('Sin punto final {gastoAnual}', v), 'Sin punto final 1.234 €');
  });

  test('marcadores: 0 o ausente cuenta como sin valor; tarea top por horas', () => {
    const v = valoresMarcadores(normalizarResumen({ ...RESUMEN, ahorroAnualMin: 0, valorHorasAnual: null }));
    assert.equal(v.ahorroMin, '');
    assert.equal(v.valorHoras, '');
    assert.equal(v.nombreTareaTop, 'Citas por WhatsApp');
    assert.equal(valoresMarcadores(normalizarResumen({ tareaQueMasOdia: 'Nóminas' })).nombreTareaTop, 'Nóminas');
  });

  test('la frase del PDF solo sale si va adjunto', () => {
    const r = normalizarResumen(RESUMEN);
    assert.match(construirInforme(r, 'r1', undefined, { conPdf: true }).texto, /PDF adjunto/);
    assert.doesNotMatch(construirInforme(r, 'r1').texto, /PDF/);
  });

  test('total = cuotas + horas, solo si hay las dos', () => {
    assert.equal(valoresMarcadores(normalizarResumen(RESUMEN)).totalAnual, euros(12345.6 + 9600));
    assert.equal(valoresMarcadores(normalizarResumen({ ...RESUMEN, valorHorasAnual: 0 })).totalAnual, '');
  });

  const TEXTOS = {
    asunto: 'Pagas {gastoAnual} al año',
    parrafos: ['Hola.', 'Pagas {gastoAnual}. Podrías ahorrar entre {ahorroMin} y {ahorroMax}.', 'Haces {horasAnuales} horas ({valorHoras}). Sobre todo {nombreTareaTop}.', 'Solo {valorHoras}.'],
    cta: 'Revisar mis costes',
    despedida: 'Raúl',
  };

  test('informe completo sin marcadores sueltos', () => {
    const r = normalizarResumen(RESUMEN);
    const inf = construirInforme(r, 'abc123', TEXTOS);
    assert.equal(inf.asunto, 'Pagas 12.346 € al año');
    for (const s of [inf.asunto, inf.html, inf.texto]) assert.doesNotMatch(s, /\{\w+\}/);
    assert.match(inf.html, /Pagas 12\.346 €\. Podrías ahorrar entre 3\.000 € y 6\.000 €\./);
    assert.match(inf.html, /href="https:\/\/antiagencia\.es\/revision\/presupuesto\?origen=informe&amp;r=abc123"/);
    assert.match(inf.html, /#0067FD/);
    assert.match(inf.html, /Georgia/);
    assert.match(inf.texto, /https:\/\/antiagencia\.es\/revision\/presupuesto\?origen=informe&r=abc123/);
    assert.match(inf.texto, /CRM: 2\.400 €\/año/);
    // Herramientas por coste: CRM antes que Email antes que Agenda.
    assert.ok(inf.html.indexOf('CRM') < inf.html.indexOf('>Email<') && inf.html.indexOf('>Email<') < inf.html.indexOf('Agenda'));
  });

  test('informe con datos vacíos quita frases y párrafos', () => {
    const inf = construirInforme(normalizarResumen({ gastoAnual: 500 }), '', TEXTOS);
    assert.doesNotMatch(inf.html + inf.texto, /\{\w+\}|ahorrar|Haces|Solo/);
    assert.match(inf.texto, /Pagas 500 €\./);
    assert.match(inf.html, /origen=informe"/);
    assert.doesNotMatch(inf.html, /<table/);
  });

  test('tablas limitadas a 8 herramientas y 5 tareas', () => {
    const r = normalizarResumen({
      herramientas: [...Array(12)].map((_, i) => ({ nombre: `Herr${i}`, costeAnual: i * 100 })),
      tareas: [...Array(9)].map((_, i) => ({ nombre: `Tar${i}`, horasAnuales: i })),
    });
    const inf = construirInforme(r, 'x', TEXTOS);
    assert.equal((inf.html.match(/>Herr\d+</g) || []).length, 8);
    assert.equal((inf.html.match(/>Tar\d+</g) || []).length, 5);
    assert.doesNotMatch(inf.html, />Herr3</);
    assert.match(inf.html, />Herr11</);
  });

  test('escapa lo que mete el usuario', () => {
    const r = normalizarResumen({
      ...RESUMEN,
      herramientas: [{ nombre: '<img src=x onerror=alert(1)>', costeAnual: 10 }],
      tareas: [{ nombre: '"><script>x</script>', horasAnuales: 999 }],
      sector: '<b>s</b>',
    });
    const inf = construirInforme(r, 'r', TEXTOS);
    assert.doesNotMatch(inf.html, /<img|<script/);
    assert.match(inf.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
    assert.match(inf.html, /&quot;&gt;&lt;script&gt;/);
    const aviso = construirAviso('a@b.es', 'r', r);
    assert.doesNotMatch(aviso.html, /<b>|<img|<script/);
    assert.equal(aviso.asunto, 'NUEVO EN LA LISTA · REVISIÓN DE CUOTAS · 12.346 € · <b>s</b>');
  });

  test('funciona con los textos reales del config', () => {
    const inf = construirInforme(normalizarResumen(RESUMEN), 'r');
    for (const s of [inf.asunto, inf.html, inf.texto]) assert.doesNotMatch(s, /\{\w+\}/);
    assert.ok(inf.asunto.length > 0);
  });
});

describe('handler', () => {
  const ENV = { MAILERLITE_API_KEY: 'ml-clave', MAILERLITE_GRUPO_REVISION: '987', RESEND_API_KEY: 're-clave' };
  let fetchOriginal, envOriginal, llamadas, respuestas, errorOriginal;

  const respuesta = (status, cuerpo = {}) => ({ ok: status >= 200 && status < 300, status, json: async () => cuerpo });
  const res = () => {
    const r = { statusCode: 0, cuerpo: undefined };
    r.status = (c) => { r.statusCode = c; return r; };
    r.json = (b) => { r.cuerpo = b; return r; };
    r.end = () => r;
    return r;
  };
  const llamar = async (body, extra = {}) => { const r = res(); await handler({ method: 'POST', headers: {}, body, ...extra }, r); return r; };
  const ALTA = { fase: 'alta', email: 'Ana@Ejemplo.es', acepta: true, origen: 'landing', web: '' };
  const REVISION = { fase: 'revision', email: 'ana@ejemplo.es', acepta: true, ref: 'ref42', resumen: RESUMEN };

  beforeEach(() => {
    fetchOriginal = globalThis.fetch;
    envOriginal = { ...process.env };
    errorOriginal = console.error;
    console.error = () => {};
    Object.assign(process.env, ENV);
    llamadas = [];
    respuestas = {};
    globalThis.fetch = async (url, opciones) => {
      llamadas.push({ url, opciones, metodo: opciones.method, cuerpo: opciones.body ? JSON.parse(opciones.body) : undefined });
      const r = typeof respuestas[url] === 'function' ? respuestas[url]() : respuestas[url];
      // Por defecto, quien rellena la calculadora no está todavía en MailerLite.
      return r ?? respuesta(opciones.method === 'GET' ? 404 : 200);
    };
  });
  afterEach(() => {
    globalThis.fetch = fetchOriginal;
    process.env = envOriginal;
    console.error = errorOriginal;
  });

  test('alta ok', async () => {
    const r = await llamar(ALTA);
    assert.equal(r.statusCode, 200);
    assert.deepEqual(r.cuerpo, { ok: true });
    assert.equal(llamadas.length, 2);
    const ml = llamadas[1];
    assert.equal(ml.url, 'https://connect.mailerlite.com/api/subscribers');
    assert.equal(ml.opciones.headers.authorization, 'Bearer ml-clave');
    assert.equal(ml.cuerpo.email, 'ana@ejemplo.es');
    assert.equal(ml.cuerpo.status, 'unconfirmed');
    assert.equal(ml.cuerpo.groups, undefined);
    assert.equal(ml.cuerpo.fields.revision_comercial, 'desconocido');
  });

  test('revision ok: MailerLite, informe al usuario y aviso a Raúl', async () => {
    const r = await llamar(REVISION);
    assert.equal(r.statusCode, 200);
    assert.deepEqual(r.cuerpo, { ok: true, informe: true });
    assert.equal(llamadas.length, 4);
    assert.equal(llamadas[1].cuerpo.fields.revision_completada, 'si');
    assert.equal(llamadas[1].cuerpo.fields.revision_gasto_anual, 12346);
    const [, , informe, aviso] = llamadas;
    assert.equal(informe.url, 'https://api.resend.com/emails');
    assert.equal(informe.opciones.headers.authorization, 'Bearer re-clave');
    assert.equal(informe.cuerpo.from, 'Raúl de Antiagencia <no-reply@auth.antiagencia.es>');
    assert.equal(informe.cuerpo.to, 'ana@ejemplo.es');
    assert.equal(informe.cuerpo.reply_to, 'raul@antiagencia.es');
    assert.ok(informe.cuerpo.html && informe.cuerpo.text);
    // PDF adjunto con el mismo estilo que la página de resultados, y el texto lo menciona.
    const [adjunto] = informe.cuerpo.attachments;
    assert.equal(adjunto.filename, 'tu-revision-de-cuotas-y-horas.pdf');
    assert.equal(Buffer.from(adjunto.content, 'base64').subarray(0, 5).toString(), '%PDF-');
    assert.match(informe.cuerpo.text, /PDF adjunto/);
    assert.equal(aviso.cuerpo.attachments, undefined);
    assert.equal(aviso.cuerpo.to, 'raul@antiagencia.es');
    assert.equal(aviso.cuerpo.subject, 'NUEVO EN LA LISTA · REVISIÓN DE CUOTAS · 12.346 € · Clínica dental');
  });

  test('sin variables de MailerLite → 503 y no llama a nadie', async () => {
    delete process.env.MAILERLITE_GRUPO_REVISION;
    let r = await llamar(ALTA);
    assert.equal(r.statusCode, 503);
    assert.deepEqual(r.cuerpo, { error: 'sin-destino' });
    process.env.MAILERLITE_GRUPO_REVISION = '987';
    delete process.env.MAILERLITE_API_KEY;
    r = await llamar(REVISION);
    assert.equal(r.statusCode, 503);
    assert.equal(llamadas.length, 0);
  });

  test('borrador de Vercel sin MailerLite: sin alta, con informe y aviso marcado como prueba', async () => {
    delete process.env.MAILERLITE_API_KEY;
    process.env.VERCEL_ENV = 'preview';
    const r = await llamar(REVISION);
    assert.equal(r.statusCode, 200);
    assert.deepEqual(r.cuerpo, { ok: true, informe: true, prueba: true });
    assert.equal(llamadas.length, 2);
    assert.ok(llamadas.every((l) => l.url === 'https://api.resend.com/emails'));
    assert.match(llamadas[1].cuerpo.subject, /^PRUEBA · NUEVO EN LA LISTA · REVISIÓN DE CUOTAS/);
    process.env.VERCEL_ENV = 'production';
    assert.equal((await llamar(REVISION)).statusCode, 503);
  });

  test('MailerLite 500 → 502 y no manda emails', async () => {
    respuestas['https://connect.mailerlite.com/api/subscribers'] = respuesta(500);
    assert.equal((await llamar(ALTA)).statusCode, 502);
    const r = await llamar(REVISION);
    assert.equal(r.statusCode, 502);
    assert.equal(llamadas.filter((l) => l.url.includes('resend')).length, 0);
  });

  test('MailerLite sin red → 502', async () => {
    respuestas['https://connect.mailerlite.com/api/subscribers'] = () => { throw new Error('sin red'); };
    assert.equal((await llamar(ALTA)).statusCode, 502);
  });

  test('Resend falla → ok con informe:false', async () => {
    respuestas['https://api.resend.com/emails'] = respuesta(500);
    let r = await llamar(REVISION);
    assert.equal(r.statusCode, 200);
    assert.deepEqual(r.cuerpo, { ok: true, informe: false });
    respuestas['https://api.resend.com/emails'] = () => { throw new Error('sin red'); };
    r = await llamar(REVISION);
    assert.deepEqual(r.cuerpo, { ok: true, informe: false });
    delete process.env.RESEND_API_KEY;
    r = await llamar(REVISION);
    assert.deepEqual(r.cuerpo, { ok: true, informe: false });
  });

  test('campo trampa relleno → ok sin hacer nada', async () => {
    const r = await llamar({ ...REVISION, web: 'http://spam.example' });
    assert.equal(r.statusCode, 200);
    assert.deepEqual(r.cuerpo, { ok: true });
    assert.equal(llamadas.length, 0);
  });

  test('método, tamaño y cuerpo', async () => {
    const r = res();
    await handler({ method: 'GET', headers: {} }, r);
    assert.equal(r.statusCode, 405);
    assert.equal((await llamar(ALTA, { headers: { 'content-length': '30000' } })).statusCode, 413);
    assert.equal((await llamar({ ...REVISION, resumen: { ...RESUMEN, sector: 'x'.repeat(25000) } })).statusCode, 413);
    assert.equal((await llamar('{roto')).statusCode, 400);
    assert.equal((await llamar(JSON.stringify(ALTA))).statusCode, 200);
    const mal = await llamar({ ...ALTA, acepta: false });
    assert.deepEqual([mal.statusCode, mal.cuerpo], [400, { error: 'acepta' }]);
    assert.equal(llamadas.length, 2);
  });

  // MailerLite de mentira con memoria: omitir campos los conserva, igual que el de verdad.
  describe('permisos de principio a fin', () => {
    const API = 'https://connect.mailerlite.com/api/subscribers';
    let fichas;
    const correos = () => llamadas.filter((l) => l.url.includes('resend')).map((l) => l.cuerpo);
    const con = (comercial, newsletter, ref = 'r1') => ({ ...REVISION, ref, origen: 'calculadora', comercial, newsletter, versionPermisos: VERSION_PERMISOS });
    const existente = (extra) => { fichas['ana@ejemplo.es'] = { id: '55', status: 'active', fields: {}, groups: [], ...extra }; };
    beforeEach(() => {
      fichas = {};
      globalThis.fetch = async (url, opciones) => {
        const cuerpo = opciones.body ? JSON.parse(opciones.body) : undefined;
        const { method } = opciones;
        llamadas.push({ url, metodo: method, cuerpo });
        if (url.includes('resend')) return respuesta(200);
        assert.ok(url.startsWith(API), url);
        const [quien, sub, grupo] = decodeURIComponent(url.slice(API.length + 1)).split('/');
        const f = Object.values(fichas).find((x) => x.id === quien) || fichas[quien];
        if (method === 'GET') return f ? respuesta(200, { data: f }) : respuesta(404);
        if (method === 'POST' && !quien) {
          assert.equal(fichas[cuerpo.email], undefined, 'POST sobre un correo que ya existe');
          fichas[cuerpo.email] = { id: '55', status: cuerpo.status, fields: { ...cuerpo.fields }, groups: (cuerpo.groups || []).map((id) => ({ id })) };
          return respuesta(201, { data: fichas[cuerpo.email] });
        }
        if (method === 'PUT') {
          if (cuerpo.status) f.status = cuerpo.status;
          Object.assign(f.fields, cuerpo.fields);
          return respuesta(200, { data: f });
        }
        if (method === 'POST' && sub === 'groups') f.groups.push({ id: grupo });
        if (method === 'DELETE' && sub === 'groups') f.groups = f.groups.filter((g) => g.id !== grupo);
        return respuesta(200);
      };
    });

    test('sin marcar: recibe el informe y no entra en ningún flujo comercial', async () => {
      const r = await llamar(con(false, false));
      assert.deepEqual(r.cuerpo, { ok: true, informe: true });
      const f = fichas['ana@ejemplo.es'];
      assert.equal(f.status, 'unconfirmed');
      assert.deepEqual(f.groups, []);
      assert.equal(f.fields.revision_comercial, 'no');
      assert.equal(f.fields.permiso_comercial, undefined);
      const [informe, aviso] = correos();
      assert.equal(informe.to, 'ana@ejemplo.es');
      assert.doesNotMatch(informe.text, /revision\/permiso/);
      assert.match(aviso.text, /Contacto comercial \(esta revisión\): NO/);
      assert.match(aviso.text, /no es una solicitud de presupuesto/);
    });

    test('solo contacto comercial: mismo informe, prueba guardada y sin newsletter', async () => {
      await llamar(con(false, false, 'r0'));
      const [sin] = correos();
      fichas = {};
      llamadas = [];
      await llamar(con(true, false));
      const f = fichas['ana@ejemplo.es'];
      assert.equal(f.status, 'unconfirmed');
      assert.deepEqual(f.groups, []);
      assert.equal(f.fields.permiso_comercial, 'si');
      assert.match(f.fields.permiso_comercial_prueba, new RegExp(`^\\d{4}-\\d\\d-\\d\\dT.* · texto ${VERSION_PERMISOS} · origen calculadora · ref r1$`));
      const [informe, aviso] = correos();
      assert.equal(informe.subject, sin.subject);
      assert.equal(informe.text.split('\n\nMe has dado permiso')[0].replaceAll('r=r1', ''), sin.text.replaceAll('r=r0', ''));
      assert.equal(informe.attachments.length, 1);
      assert.match(informe.text, /revision\/permiso\?e=ana%40ejemplo\.es&r=r1/);
      assert.match(aviso.text, /Contacto comercial \(esta revisión\): SÍ/);
      assert.match(aviso.text, /Newsletter \(esta revisión\): NO/);
    });

    test('newsletter: activo y en el grupo que manda la bienvenida, sin permiso comercial', async () => {
      await llamar(con(false, true));
      const f = fichas['ana@ejemplo.es'];
      assert.equal(f.status, 'active');
      assert.deepEqual(f.groups, [{ id: '987' }]);
      assert.equal(f.fields.permiso_comercial, undefined);
      assert.ok(f.fields.permiso_newsletter_prueba);
    });

    test('autorizó antes y ahora no marca: esta revisión es NO y el permiso anterior se conserva', async () => {
      await llamar(con(true, false, 'r1'));
      const prueba = fichas['ana@ejemplo.es'].fields.permiso_comercial_prueba;
      llamadas = [];
      await llamar(con(false, false, 'r2'));
      const f = fichas['ana@ejemplo.es'];
      assert.equal(f.fields.revision_comercial, 'no');
      assert.equal(f.fields.permiso_comercial, 'si');
      assert.equal(f.fields.permiso_comercial_prueba, prueba);
      assert.deepEqual(f.groups, []);
      const [informe, aviso] = correos();
      assert.doesNotMatch(informe.text, /revision\/permiso/);
      assert.match(aviso.text, /esta revisión\): NO/);
      assert.match(aviso.text, /Permiso comercial de antes: SÍ \(.*ref r1\)/);
    });

    test('suscriptor activo de antes que no marca: ni cambia de estado ni entra en el grupo; permiso anterior NO CONSTA', async () => {
      existente({ groups: [{ id: 'otro' }] });
      await llamar(con(false, false));
      const f = fichas['ana@ejemplo.es'];
      assert.equal(f.status, 'active');
      assert.deepEqual(f.groups, [{ id: 'otro' }]);
      assert.match(correos()[1].text, /Permiso comercial de antes: NO CONSTA/);
    });

    test('dado de baja que marca la newsletter: recibe el informe y sigue de baja', async () => {
      existente({ status: 'unsubscribed' });
      const r = await llamar(con(false, true));
      assert.deepEqual(r.cuerpo, { ok: true, informe: true });
      assert.equal(fichas['ana@ejemplo.es'].status, 'unsubscribed');
      assert.deepEqual(fichas['ana@ejemplo.es'].groups, []);
      assert.match(correos()[1].text, /De baja \(no se reactiva\)/);
    });

    test('retirar: quita solo el permiso comercial, avisa una vez y vale el enlace de un informe antiguo', async () => {
      await llamar(con(true, true, 'r1'));
      await llamar(con(false, false, 'r2'));
      llamadas = [];
      const pedir = (ref) => llamar({ fase: 'retirar', email: 'ana@ejemplo.es', ref });
      assert.deepEqual((await pedir('mala')).cuerpo, { error: 'ref' });
      assert.equal((await pedir('')).statusCode, 400);
      assert.equal(fichas['ana@ejemplo.es'].fields.permiso_comercial, 'si');
      assert.deepEqual((await pedir('r1')).cuerpo, { ok: true });
      const f = fichas['ana@ejemplo.es'];
      assert.equal(f.fields.permiso_comercial, 'retirado');
      assert.ok(f.fields.permiso_comercial_retirado && f.fields.permiso_comercial_prueba && f.fields.permiso_newsletter_prueba);
      assert.equal(f.status, 'active');
      assert.deepEqual(f.groups, [{ id: '987' }]);
      assert.deepEqual((await pedir('r2')).cuerpo, { ok: true });
      assert.equal(correos().length, 1);
      assert.match(correos()[0].subject, /^PERMISO RETIRADO/);
      assert.equal(correos()[0].to, 'raul@antiagencia.es');
    });

    test('presupuesto de quien no pidió la newsletter: solicitud aparte, avisa la web y no lo suscribe', async () => {
      await llamar(con(false, false));
      llamadas = [];
      const r = await llamar({ fase: 'presupuesto', email: 'ana@ejemplo.es', ref: 'r1', nombre: 'Ana', telefono: '600123456' });
      assert.deepEqual(r.cuerpo, { ok: true });
      const f = fichas['ana@ejemplo.es'];
      assert.equal(f.status, 'unconfirmed');
      assert.deepEqual(f.groups, [{ id: '182583916586075220' }]);
      assert.equal(correos().length, 1);
      assert.equal(correos()[0].subject, 'NUEVA SOLICITUD DE PRESUPUESTO · Ana · 600123456 · Revisión de cuotas');
      assert.match(correos()[0].text, /Contacto comercial: NO CONSTA/);
    });
  });

  describe('pedir presupuesto', () => {
    const SUB = 'https://connect.mailerlite.com/api/subscribers';
    const PRESU = { fase: 'presupuesto', email: 'ana@ejemplo.es', ref: 'ref42', nombre: 'Ana', telefono: '600 123 456' };
    const ficha = (extra = {}) => respuesta(200, { data: { id: '55', status: 'active', fields: { revision_ref: 'ref42', revision_gasto_anual: 12346 }, groups: [{ id: '987' }], ...extra } });

    test('guarda nombre y teléfono, entra en «Pidió presupuesto» y sale de la revisión, sin email de la web', async () => {
      respuestas[`${SUB}/ana%40ejemplo.es`] = ficha();
      const r = await llamar(PRESU);
      assert.equal(r.statusCode, 200);
      assert.deepEqual(r.cuerpo, { ok: true });
      assert.deepEqual(llamadas.map((l) => `${l.metodo} ${l.url.replace(SUB, '')}`), [
        'GET /ana%40ejemplo.es', 'PUT /55', 'POST /55/groups/182583916586075220', 'DELETE /55/groups/987',
      ]);
      assert.deepEqual(llamadas[1].cuerpo, { fields: { name: 'Ana', phone: '600123456' } });
    });

    test('ya estaba en «Pidió presupuesto»: no se reasigna y avisa la web', async () => {
      respuestas[`${SUB}/ana%40ejemplo.es`] = ficha({ groups: [{ id: '182583916586075220' }] });
      const r = await llamar(PRESU);
      assert.equal(r.statusCode, 200);
      const aviso = llamadas.find((l) => l.url.includes('resend'));
      assert.equal(aviso.cuerpo.to, 'raul@antiagencia.es');
      assert.match(aviso.cuerpo.subject, /^NUEVA SOLICITUD DE PRESUPUESTO · Ana · 600123456/);
      assert.ok(!llamadas.some((l) => l.metodo === 'POST' && l.url.includes('/groups/')));
    });

    test('ref que no cuadra o email que no existe → 400 sin tocar nada', async () => {
      respuestas[`${SUB}/ana%40ejemplo.es`] = ficha({ fields: { revision_ref: 'otra' } });
      let r = await llamar(PRESU);
      assert.deepEqual([r.statusCode, r.cuerpo], [400, { error: 'ref' }]);
      respuestas[`${SUB}/ana%40ejemplo.es`] = respuesta(404);
      r = await llamar(PRESU);
      assert.deepEqual([r.statusCode, r.cuerpo], [400, { error: 'ref' }]);
      assert.ok(llamadas.every((l) => l.metodo === 'GET'));
    });

    test('MailerLite falla al guardar o al meter en el grupo → 502', async () => {
      respuestas[`${SUB}/ana%40ejemplo.es`] = ficha();
      respuestas[`${SUB}/55`] = respuesta(422);
      assert.equal((await llamar(PRESU)).statusCode, 502);
      delete respuestas[`${SUB}/55`];
      respuestas[`${SUB}/55/groups/182583916586075220`] = respuesta(500);
      assert.equal((await llamar(PRESU)).statusCode, 502);
    });

    test('borrador sin MailerLite: aviso de prueba', async () => {
      delete process.env.MAILERLITE_API_KEY;
      process.env.VERCEL_ENV = 'preview';
      const r = await llamar(PRESU);
      assert.deepEqual(r.cuerpo, { ok: true, prueba: true });
      assert.match(llamadas[0].cuerpo.subject, /^PRUEBA · NUEVA SOLICITUD DE PRESUPUESTO/);
    });

    describe('sin revisión (/recurso-dot)', () => {
      const SIN = { fase: 'presupuesto', email: 'ana@ejemplo.es', acepta: true, nombre: 'Ana', telefono: '600 123 456', origen: 'recurso-dot' };

      test('email nuevo: se crea en «Pidió presupuesto» con nombre y teléfono', async () => {
        respuestas[`${SUB}/ana%40ejemplo.es`] = respuesta(404);
        const r = await llamar(SIN);
        assert.deepEqual([r.statusCode, r.cuerpo], [200, { ok: true }]);
        assert.deepEqual(llamadas.map((l) => `${l.metodo} ${l.url.replace(SUB, '')}`), ['GET /ana%40ejemplo.es', 'POST ']);
        assert.deepEqual(llamadas[1].cuerpo, { email: 'ana@ejemplo.es', fields: { name: 'Ana', phone: '600123456', revision_origen: 'recurso-dot' }, groups: ['182583916586075220'] });
      });

      test('email que ya existe: no toca la ficha y avisa a Raúl por email', async () => {
        respuestas[`${SUB}/ana%40ejemplo.es`] = ficha({ fields: {} });
        const r = await llamar(SIN);
        assert.deepEqual([r.statusCode, r.cuerpo], [200, { ok: true }]);
        assert.ok(llamadas.filter((l) => l.url.includes('mailerlite')).every((l) => l.metodo === 'GET'));
        const aviso = llamadas.find((l) => l.url.includes('resend'));
        assert.equal(aviso.cuerpo.to, 'raul@antiagencia.es');
        assert.match(aviso.cuerpo.subject, /desde recurso-dot, sin revisión/);
      });

      test('sin email (desde el PDF): solo avisa a Raúl, sin tocar MailerLite', async () => {
        const { email: _fuera, ...sinEmail } = SIN;
        const r = await llamar(sinEmail);
        assert.deepEqual([r.statusCode, r.cuerpo], [200, { ok: true }]);
        assert.equal(llamadas.filter((l) => l.url.includes('mailerlite')).length, 0);
        const aviso = llamadas.find((l) => l.url.includes('resend'));
        assert.equal(aviso.cuerpo.to, 'raul@antiagencia.es');
        assert.equal(aviso.cuerpo.reply_to, undefined);
        assert.match(aviso.cuerpo.text, /Email: —/);
      });

      test('con ref pero sin email → 400 email', async () => {
        const r = await llamar({ fase: 'presupuesto', ref: 'abc', nombre: 'Ana', telefono: '600123456' });
        assert.deepEqual([r.statusCode, r.cuerpo], [400, { error: 'email' }]);
      });

      test('sin aceptar la privacidad → 400 ref', async () => {
        const r = await llamar({ ...SIN, acepta: false });
        assert.deepEqual([r.statusCode, r.cuerpo], [400, { error: 'ref' }]);
        assert.equal(llamadas.length, 0);
      });
    });

    test('aviso de respaldo con los datos de la revisión', () => {
      const a = construirAvisoPresupuesto({ nombre: 'Ana', telefono: '600', email: 'a@b.es', ref: 'r' }, { revision_gasto_anual: 1000, revision_detalle: '<x>' });
      assert.match(a.texto, /Gasto anual: 1\.000 €/);
      assert.match(a.html, /&lt;x&gt;/);
    });
  });
});
