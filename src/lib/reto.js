// Reglas y utilidades del reto de 30 días (/reto). Las fechas van en hora local y sin horas.

export const CONFIG = { id: "reto-30-dic-2026", dias: 30, inicio: "2026-12-21" };

export const REDES = {
  instagram: { nombre: "Instagram", url: u => `https://www.instagram.com/${u}/` },
  tiktok: { nombre: "TikTok", url: u => `https://www.tiktok.com/@${u}` },
  youtube: { nombre: "YouTube", url: u => (u.startsWith("UC") && u.length === 24 ? `https://www.youtube.com/channel/${u}` : `https://www.youtube.com/@${u}`) },
  x: { nombre: "X / Twitter", url: u => `https://x.com/${u}` },
  threads: { nombre: "Threads", url: u => `https://www.threads.net/@${u}` },
  linkedin: { nombre: "LinkedIn", url: u => `https://www.linkedin.com/in/${u}/` },
  facebook: { nombre: "Facebook", url: u => `https://www.facebook.com/${u}` },
  twitch: { nombre: "Twitch", url: u => `https://www.twitch.tv/${u}` },
};

const DOMINIOS = [
  [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"], [/(^|\.)(x\.com|twitter\.com)$/, "x"],
  [/(^|\.)threads\.(net|com)$/, "threads"], [/(^|\.)linkedin\.com$/, "linkedin"],
  [/(^|\.)(facebook\.com|fb\.com)$/, "facebook"], [/(^|\.)twitch\.tv$/, "twitch"],
];

// Lunes primero, como en el calendario. El número es el de getDay() (0 = domingo).
export const SEMANA = [[1, "Lun"], [2, "Mar"], [3, "Mié"], [4, "Jue"], [5, "Vie"], [6, "Sáb"], [0, "Dom"]];

export const aFecha = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
export const aTexto = f => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;
export const sumar = (f, n) => { const r = new Date(f); r.setDate(r.getDate() + n); return r; };
export const corta = f => f.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
export const larga = f => f.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });

// ?hoy=2027-01-05 en la URL enseña cómo quedará el panel otro día (solo cambia la vista).
export function hoy() {
  const p = typeof location !== "undefined" ? new URLSearchParams(location.search).get("hoy") : null;
  const f = p && /^\d{4}-\d{2}-\d{2}$/.test(p) ? aFecha(p) : new Date();
  return aFecha(aTexto(f));
}

export const INICIO = aFecha(CONFIG.inicio);
export const FIN = sumar(INICIO, CONFIG.dias - 1);
export const ULTIMA_REVISION = sumar(FIN, 1);
export const diasDelReto = () => Array.from({ length: CONFIG.dias }, (_, i) => sumar(INICIO, i));

// libre (no le tocaba), futuro, pendiente (ya se puede revisar), ok, no.
export function estadoDia(dias, revisiones, f) {
  if (!dias.includes(f.getDay())) return "libre";
  const r = revisiones[aTexto(f)];
  if (r) return r;
  // Un día se revisa a partir de las 00:00 del día siguiente.
  return hoy() > f ? "pendiente" : "futuro";
}

// Acepta una URL de perfil, @usuario o usuario (con la red elegida).
export function interpretar(texto, redElegida) {
  const t = (texto || "").trim();
  if (!t) return null;
  const conProtocolo = /^https?:\/\//i.test(t);
  if (conProtocolo || /^[\w.-]+\.(com|net|tv|be)(\/|$)/i.test(t)) {
    let u;
    try { u = new URL(conProtocolo ? t : "https://" + t); } catch { return { error: "URL no válida" }; }
    const host = u.hostname.toLowerCase().replace(/^www\.|^m\./, "");
    const fila = DOMINIOS.find(([re]) => re.test(host));
    if (!fila) return { error: "No reconozco esa web" };
    const red = fila[1];
    const partes = u.pathname.split("/").filter(Boolean);
    let usuario = "";
    if (red === "youtube") {
      if (partes[0]?.startsWith("@")) usuario = partes[0];
      else if (["channel", "c", "user"].includes(partes[0])) usuario = partes[1] || "";
    } else if (red === "linkedin") {
      usuario = partes[0] === "in" ? partes[1] || "" : "";
    } else {
      usuario = partes[0] || "";
    }
    try { usuario = decodeURIComponent(usuario); } catch { /* se queda tal cual */ }
    usuario = usuario.replace(/^@/, "");
    if (!usuario) return { red, error: "No encuentro el usuario en esa URL" };
    if (!/^[\w.-]{1,60}$/.test(usuario)) return { red, error: "Usuario no válido" };
    return { red, usuario, url: REDES[red].url(usuario) };
  }
  const usuario = t.replace(/^@+/, "").replace(/\s+/g, "");
  if (!/^[\w.-]{1,60}$/.test(usuario)) return { error: "Usuario no válido" };
  if (!REDES[redElegida]) return { usuario, error: "Elige la red" };
  return { red: redElegida, usuario, url: REDES[redElegida].url(usuario) };
}

// Bote: cada fallo en un día comprometido suma EUROS_FALLO. Los días que no tocaba publicar nunca cuentan.
// Castigo: tras un fallo (no perdonado), el siguiente día comprometido pide 2 publicaciones con copy distinto.
// Comodín (uno por reto): se gana con RACHA_COMODIN días comprometidos seguidos cumplidos. Si no se gasta,
// perdona solo el siguiente fallo. También se puede gastar a mano en un fallo ya pagado (`comodinUsado`
// es la fecha de ese fallo, guardada en reto_comodines), y entonces ya no perdona ninguno futuro.
export const EUROS_FALLO = 5;
export const RACHA_COMODIN = 7;

export function resumen(dias, revisiones, comodinUsado = null) {
  const fechas = diasDelReto();
  const estados = fechas.map(f => estadoDia(dias, revisiones, f));
  let racha = 0, mejorRacha = 0, comodin = "pendiente", fechaComodin = null;
  estados.forEach((e, i) => {
    if (e === "ok") {
      racha++;
      mejorRacha = Math.max(mejorRacha, racha);
      if (racha >= RACHA_COMODIN && comodin === "pendiente") { comodin = "disponible"; fechaComodin = fechas[i]; }
    } else if (e === "no") {
      if (comodin === "disponible" && !comodinUsado) { estados[i] = "perdonado"; comodin = "usado"; fechaComodin = fechas[i]; }
      else racha = 0;
    }
  });
  if (comodinUsado && comodin === "disponible") {
    const i = fechas.findIndex(f => aTexto(f) === comodinUsado);
    if (i >= 0 && estados[i] === "no") { estados[i] = "perdonado"; comodin = "usado"; fechaComodin = fechas[i]; }
  }
  // Publicaciones que pedía cada día (0 si no tocaba).
  let castigo = false;
  const requerido = estados.map(e => {
    if (e === "libre") return 0;
    const n = castigo ? 2 : 1;
    if (e === "no") castigo = true;
    else if (e === "ok" || e === "perdonado") castigo = false;
    return n;
  });
  const cuenta = e => estados.filter(x => x === e).length;
  const fallos = cuenta("no");
  // Último fallo pagado: en el que se gastaría el comodín a mano.
  const iUltimo = estados.lastIndexOf("no");
  return {
    estados, requerido, fallos, racha, mejorRacha, comodin, fechaComodin,
    debe: fallos * EUROS_FALLO,
    cumplidos: cuenta("ok"),
    pendientes: cuenta("pendiente"),
    obligatorios: estados.length - cuenta("libre"),
    faltanComodin: Math.max(0, RACHA_COMODIN - racha),
    ultimoFallo: iUltimo >= 0 ? fechas[iUltimo] : null,
  };
}
