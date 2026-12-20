// Revisión automática del reto de 30 días (/reto). La lanza el cron de Vercel cada noche (00:00-00:59 en Madrid).
// Para cada persona revisa sus días comprometidos ya pasados que nadie ha marcado: cuenta sus publicaciones de
// ese día (copy distinto) y lo marca cumplido o fallado. Si alguna red no se puede comprobar y no llega al
// mínimo, el día se queda «por revisar» para marcarlo a mano.
// YouTube se lee gratis (RSS). Instagram y TikTok van por Apify con APIFY_TOKEN (plan gratis: 5 $/mes).
import { CONFIG, aTexto, resumen } from '../src/lib/reto.js';

const SUPABASE = 'https://wphvmyqsxicyoifrlevt.supabase.co/rest/v1/';
const CLAVE_PUBLICA = 'sb_publishable_cB3mpag9moVvhekQG6GBWw_ogz_nb9M';
const CABECERAS = { apikey: CLAVE_PUBLICA, Authorization: `Bearer ${CLAVE_PUBLICA}`, 'content-type': 'application/json' };
// Solo se revisan días de hasta esta antigüedad: si un día falla la comprobación, se reintenta las noches siguientes.
const DIAS_ATRAS = 4;
const POSTS_POR_RED = 12;

const fechaMadrid = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d);
const normalizar = t => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();

async function supabase(ruta, opciones = {}) {
  const r = await fetch(SUPABASE + ruta, { ...opciones, headers: { ...CABECERAS, ...opciones.headers } });
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${await r.text()}`);
  return r.status === 204 || r.status === 201 ? null : r.json();
}

// Cada lector devuelve [{ id, copy, fecha }] o lanza si no ha podido mirar.
async function leerYoutube(usuario) {
  let canal = /^UC[\w-]{22}$/.test(usuario) ? usuario : null;
  if (!canal) {
    const html = await (await fetch(`https://www.youtube.com/@${encodeURIComponent(usuario)}`, { headers: { 'accept-language': 'es' } })).text();
    canal = html.match(/"(?:channelId|externalId)":"(UC[\w-]{22})"/)?.[1];
    if (!canal) throw new Error('canal de YouTube no encontrado');
  }
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${canal}`);
  if (!r.ok) throw new Error(`YouTube ${r.status}`);
  const xml = await r.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: e.match(/<yt:videoId>([^<]+)/)?.[1],
    copy: e.match(/<title>([^<]*)/)?.[1],
    fecha: fechaMadrid(new Date(e.match(/<published>([^<]+)/)?.[1])),
  }));
}

async function apify(actor, entrada) {
  const token = process.env.APIFY_TOKEN;
  if (!token) throw new Error('falta APIFY_TOKEN');
  const r = await fetch(`https://api.apify.com/v2/acts/${actor}/run-sync-get-dataset-items?timeout=240`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(entrada),
  });
  if (!r.ok) throw new Error(`Apify ${actor} ${r.status}`);
  const items = await r.json();
  // Sin ningún post (cuenta privada, bloqueo…) no se puede saber si publicó: mejor dejarlo a mano.
  if (!Array.isArray(items) || !items.length || items.every(i => i.error)) throw new Error(`Apify ${actor} sin resultados`);
  return items.filter(i => !i.error);
}

async function leerInstagram(usuario) {
  const items = await apify('apify~instagram-scraper', {
    directUrls: [`https://www.instagram.com/${usuario}/`], resultsType: 'posts', resultsLimit: POSTS_POR_RED,
  });
  return items.map(i => ({ id: i.id || i.shortCode, copy: i.caption, fecha: fechaMadrid(new Date(i.timestamp)) }));
}

async function leerTiktok(usuario) {
  const items = await apify('clockworks~tiktok-scraper', { profiles: [usuario], resultsPerPage: POSTS_POR_RED });
  return items.map(i => ({
    id: i.id, copy: i.text,
    fecha: fechaMadrid(i.createTimeISO ? new Date(i.createTimeISO) : new Date(Number(i.createTime) * 1000)),
  }));
}

const LECTORES = { youtube: leerYoutube, instagram: leerInstagram, tiktok: leerTiktok };

export default async function handler(req, res) {
  const secreto = process.env.CRON_SECRET;
  if (secreto && req.headers.authorization !== `Bearer ${secreto}`) return res.status(401).json({ error: 'no autorizado' });

  const hoy = fechaMadrid(new Date());
  const desde = fechaMadrid(new Date(Date.now() - DIAS_ATRAS * 864e5));
  const [participantes, revisiones, comodines] = await Promise.all([
    supabase(`reto_participantes?select=id,nombre,redes,dias&reto=eq.${CONFIG.id}`),
    supabase('reto_revisiones?select=participante_id,fecha,resultado'),
    supabase('reto_comodines?select=participante_id,fecha'),
  ]);

  const informe = [];
  // Cada persona por su lado y sus redes a la vez: Apify tarda hasta un minuto por perfil.
  await Promise.all(participantes.map(async p => {
    const suyas = Object.fromEntries(revisiones.filter(r => r.participante_id === p.id).map(r => [r.fecha, r.resultado]));
    const comodin = comodines.find(c => c.participante_id === p.id)?.fecha;
    const r = resumen(p.dias, suyas, comodin);
    // Días comprometidos, ya terminados, recientes y sin marcar.
    const porRevisar = r.estados
      .map((e, i) => ({ e, i, fecha: aTexto(sumarDias(CONFIG.inicio, i)) }))
      .filter(d => d.e !== 'libre' && !suyas[d.fecha] && d.fecha < hoy && d.fecha >= desde);
    if (!porRevisar.length) return;

    // Una lectura por red para todos sus días pendientes.
    const posts = [];
    const sinMirar = [];
    await Promise.all(p.redes.map(async red => {
      const leer = LECTORES[red.red];
      if (!leer) { sinMirar.push(`${red.red} (no se puede comprobar)`); return; }
      try { posts.push(...(await leer(red.usuario)).map(x => ({ ...x, red: red.red }))); }
      catch (e) { sinMirar.push(`${red.red} (${e.message})`); }
    }));

    // Se revisan en orden: el castigo de un día depende de si falló el anterior.
    for (const d of porRevisar) {
      const actual = resumen(p.dias, suyas, comodin);
      const requerido = actual.requerido[d.i];
      const delDia = posts.filter(x => x.fecha === d.fecha);
      const distintos = new Set(delDia.map(x => normalizar(x.copy) || `${x.red}:${x.id}`)).size;
      let resultado = null;
      if (distintos >= requerido) resultado = 'ok';
      else if (!sinMirar.length) resultado = 'no';
      const detalle = `${distintos} de ${requerido} publicaciones distintas` + (sinMirar.length ? `. Sin comprobar: ${sinMirar.join(', ')}` : '');
      informe.push({ nombre: p.nombre, fecha: d.fecha, resultado: resultado || 'por revisar', detalle });
      if (!resultado) break; // sin saber este día no se sabe el castigo de los siguientes
      await supabase('reto_revisiones', {
        method: 'POST',
        headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
        body: JSON.stringify({ participante_id: p.id, fecha: d.fecha, resultado, auto: true, detalle }),
      });
      suyas[d.fecha] = resultado;
    }
  }));
  res.status(200).json({ hoy, informe });
}

function sumarDias(inicio, n) {
  const [a, m, d] = inicio.split('-').map(Number);
  return new Date(a, m - 1, d + n);
}
