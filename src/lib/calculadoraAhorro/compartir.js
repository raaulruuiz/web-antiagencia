// Enlace compartible (#c=…), paquete del lead y resumen para las notas de la reserva.
// Sin React ni imports, para poder probarlo con `node --test`.
// El enlace NUNCA lleva datos de contacto (nombre, email, web, teléfono) ni el texto de
// «qué herramienta te irrita más».

const MAX_HERRAMIENTAS = 50;
const texto = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");

export const formatoEuros = (v, decimales = 0) =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(Number.isFinite(v) ? v : 0);

export function nuevaRef() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);
  return "CA-" + Array.from(bytes, (b) => letras[b % letras.length]).join("");
}

// ── Enlace compartible ───────────────────────────────────────────────────
const aBase64Url = (str) => {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const deBase64Url = (b64) => {
  const bin = atob(b64.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

export function codificarEstado(estado, version) {
  const compacto = {
    v: version,
    i: estado.ivaIncluido ? 1 : 0,
    h: estado.herramientas.slice(0, MAX_HERRAMIENTAS).map((h) => [
      h.catalogoId || 0,
      texto(h.nombre, 80),
      h.categoria,
      h.modelo === "por_usuario" ? "u" : "f",
      texto(String(h.precio ?? ""), 12),
      h.periodo === "año" ? "a" : "m",
      texto(String(h.usuarios ?? ""), 4),
      h.crmSectorial ? 1 : 0,
      h.reemplazable ?? -1,
      h.precioSinConfirmar ? 1 : 0,
    ]),
    s: estado.sector || "",
    t: estado.tamano || "",
    w: estado.wishlist || [],
    wt: texto(estado.wishlistTexto, 300),
  };
  return aBase64Url(JSON.stringify(compacto));
}

// Devuelve el estado reconstruido o null si el código no es válido. Valida todo lo que entra.
export function decodificarEstado(codigo, config) {
  try {
    const c = JSON.parse(deBase64Url(String(codigo)));
    if (!c || !Array.isArray(c.h)) return null;
    const categorias = config.categorias;
    const idsWishlist = new Set(config.wishlistOpciones.map((o) => o.id));
    const idsSector = new Set(config.sectores.map((o) => o.id));
    const idsTamano = new Set(config.tamanos.map((o) => o.id));
    const herramientas = c.h.slice(0, MAX_HERRAMIENTAS).map((f, i) => {
      if (!Array.isArray(f)) throw new Error("fila");
      const reemplazable = Number(f[8]);
      return {
        uid: `h${i}-${Math.random().toString(36).slice(2, 7)}`,
        catalogoId: typeof f[0] === "string" ? texto(f[0], 40) : null,
        nombre: texto(f[1], 80),
        categoria: categorias[f[2]] ? f[2] : "otra",
        modelo: f[3] === "u" ? "por_usuario" : "fijo",
        precio: texto(String(f[4] ?? ""), 12),
        periodo: f[5] === "a" ? "año" : "mes",
        usuarios: texto(String(f[6] ?? "1"), 4) || "1",
        crmSectorial: f[7] === 1 && categorias[f[2]]?.permiteFlagSectorial === true,
        reemplazable: Number.isFinite(reemplazable) && reemplazable >= 0 && reemplazable <= 1 ? reemplazable : null,
        precioSinConfirmar: f[9] === 1,
        editandoNombre: false,
      };
    });
    return {
      version: texto(c.v, 30),
      ivaIncluido: c.i === 1,
      herramientas,
      sector: idsSector.has(c.s) ? c.s : "",
      tamano: idsTamano.has(c.t) ? c.t : "",
      wishlist: Array.isArray(c.w) ? c.w.filter((id) => idsWishlist.has(id)) : [],
      wishlistTexto: texto(c.wt, 300),
    };
  } catch {
    return null;
  }
}

// ── Paquete del lead (sección 9.3 del encargo) ───────────────────────────
const redondear = (v) => Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
const escenarios = (o) => ({ prudente: redondear(o.prudente), base: redondear(o.base), optimista: redondear(o.optimista) });

export function construirPayload({ estado, resultado, config, via, ref, contacto, consentimiento, utm }) {
  return {
    origen: "calculadora-ahorro",
    via,
    ref: ref || null,
    versionConfig: config.version,
    consentimiento: consentimiento || null,
    contacto: {
      nombre: contacto?.nombre || "",
      email: contacto?.email || "",
      empresaOWeb: contacto?.empresaOWeb || "",
      telefono: contacto?.telefono || "",
      comentario: contacto?.comentario || "",
    },
    negocio: {
      sector: estado.sector || "",
      tamano: estado.tamano || "",
      herramientaQueIrrita: texto(estado.irrita, 200),
    },
    wishlist: { opciones: [...(estado.wishlist || [])], textoLibre: texto(estado.wishlistTexto, 300) },
    calculo: {
      preciosIncluyenIva: !!estado.ivaIncluido,
      gastoActualMensual: redondear(resultado.gastoActualMensual),
      gastoActualAnual: redondear(resultado.gastoActualAnual),
      ahorroMensual: escenarios(resultado.ahorroMensual),
      ahorroAnual: escenarios(resultado.ahorroAnual),
      herramientas: resultado.herramientas.map((h) => ({
        nombre: h.nombre,
        categoria: h.categoria,
        modelo: h.modelo,
        precio: h.precio,
        periodo: h.periodo,
        usuarios: h.usuarios,
        crmSectorial: h.crmSectorial,
        precioSinConfirmar: h.precioSinConfirmar,
        costeAnual: redondear(h.costeAnual),
        reemplazable: h.reemplazable,
        etiqueta: h.etiqueta,
      })),
      filasPrecioSinConfirmar: resultado.filasPrecioSinConfirmar,
    },
    utm: utm || {},
  };
}

// ── Resumen en texto para las notas de la reserva ────────────────────────
// El sistema de reservas solo guarda «notas» (además de las preguntas configuradas),
// así que el cálculo viaja aquí: llega al evento, a Supabase y al aviso de la reserva.
export function resumenParaNotas({ estado, resultado, config, ref }) {
  const etiquetaDe = (lista, id) => lista.find((o) => o.id === id)?.etiqueta || "";
  const e = (v) => formatoEuros(v);
  const lineas = [
    `Calculadora de ahorro · ref ${ref} · supuestos ${config.version}`,
    `Hoy paga: ${e(resultado.gastoActualMensual)}/mes (${e(resultado.gastoActualAnual)}/año)${estado.ivaIncluido ? " · precios con IVA" : ""}`,
    `Ahorro estimado: ${e(resultado.ahorroMensual.base)}/mes (entre ${e(resultado.ahorroMensual.prudente)} y ${e(resultado.ahorroMensual.optimista)})`,
    "Herramientas:",
    ...resultado.herramientas.map((h) => {
      const cat = config.categorias[h.categoria]?.etiqueta || h.categoria;
      const precio = `${formatoEuros(h.precio, h.precio % 1 ? 2 : 0)} al ${h.periodo}${h.modelo === "por_usuario" ? ` × ${h.usuarios} usuarios` : ""}`;
      const ahorro = h.etiqueta || `${Math.round(h.reemplazable * 100)} % · ahorro ${e(h.ahorroMensual.base)}/mes`;
      return `- ${h.nombre || "(sin nombre)"} · ${cat} · ${precio} = ${e(h.costeMensual)}/mes · ${ahorro}${h.precioSinConfirmar ? " · precio orientativo" : ""}`;
    }),
  ];
  const negocio = [etiquetaDe(config.sectores, estado.sector), etiquetaDe(config.tamanos, estado.tamano)].filter(Boolean);
  if (negocio.length) lineas.push(`Negocio: ${negocio.join(" · ")}`);
  if (estado.irrita?.trim()) lineas.push(`Le irrita pagar: ${texto(estado.irrita.trim(), 200)}`);
  const deseos = (estado.wishlist || []).map((id) => etiquetaDe(config.wishlistOpciones, id)).filter(Boolean);
  if (estado.wishlistTexto?.trim()) deseos.push(texto(estado.wishlistTexto.trim(), 300));
  if (deseos.length) lineas.push(`Le gustaría tener: ${deseos.join(" · ")}`);
  return lineas.join("\n");
}
