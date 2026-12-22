import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

// Piezas comunes de /revision: estilos, formato, envío y números animados.
export const rubik = { fontFamily: "'Rubik', sans-serif" };

const formatoEuros = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
  useGrouping: "always",
});
const formatoNumero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
export const euros = (n) => formatoEuros.format(Math.round(Number(n) || 0));
// Euros con céntimos cuando los hay (10,43 €): para el valor de la hora, que redondeado no cuadra con la suma.
const formatoEurosCent = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const eurosCent = (n) => formatoEurosCent.format(Math.round((Number(n) || 0) * 100) / 100);
export const numero = (n) => formatoNumero.format(Math.round(Number(n) || 0));

export const sinMovimiento = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const desplazarA = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: sinMovimiento() ? "auto" : "smooth", block: "start" });
};

// Rellena {marcadores}. Si falta alguno (o es vacío), devuelve null para quitar la línea.
export function rellenar(texto, valores) {
  let falta = false;
  const r = String(texto || "").replace(/\{(\w+)\}/g, (_, k) => {
    const v = valores[k];
    if (v === null || v === undefined || v === "") falta = true;
    return v ?? "";
  });
  return falta ? null : r;
}

// La API espera { source, medium, … } sin el prefijo «utm_».
export const leerUtmUrl = (search) => {
  const utm = {};
  for (const [k, v] of new URLSearchParams(search)) if (k.startsWith("utm_") && v) utm[k.slice(4)] = v.slice(0, 100);
  return utm;
};

// POST a /api/revision-costes. En Vite dev no hay /api: «modo prueba» y se da por bueno.
// En producción solo cuenta como éxito un JSON con ok: true (un 200 en HTML es la SPA, no la API).
// Los 4xx devuelven el código de la API (p. ej. «email») para enseñar el error que toca.
export async function enviarRevision(paquete) {
  const modoPrueba = () => {
    console.info("[revision] modo prueba: no hay /api en local. Paquete:", paquete);
    return { ok: true, datos: { prueba: true, informe: true } };
  };
  try {
    const r = await fetch("/api/revision-costes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(paquete),
    });
    const esJson = (r.headers.get("content-type") || "").includes("application/json");
    if (import.meta.env.DEV && (r.status === 404 || (r.ok && !esJson))) return modoPrueba();
    const datos = esJson ? await r.json().catch(() => ({})) : {};
    if (!r.ok) return { ok: false, error: r.status < 500 && typeof datos.error === "string" ? datos.error : "servidor" };
    if (datos.ok !== true) return { ok: false, error: "servidor" };
    return { ok: true, datos };
  } catch {
    if (import.meta.env.DEV) return modoPrueba();
    return { ok: false, error: "red" };
  }
}

// El resultado viaja a /revision/gracias por el estado del router; sessionStorage por si recarga la página.
const CLAVE_RESULTADO = "rv-resultado";
export const guardarResultado = (datos) => {
  try {
    sessionStorage.setItem(CLAVE_RESULTADO, JSON.stringify(datos));
  } catch {
    /* modo privado o almacenamiento lleno: queda el estado del router */
  }
};
export const leerResultado = () => {
  try {
    const d = JSON.parse(sessionStorage.getItem(CLAVE_RESULTADO) || "null");
    return d && typeof d === "object" && typeof d.ref === "string" ? d : null;
  } catch {
    return null;
  }
};

export const idCorto = () => {
  const a = new Uint8Array(6);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
};

// Marco con borde degradado fino azul→morado y cristal oscuro dentro.
export function Marco({ as: Etiqueta = "div", className = "", interior = "", children, ...resto }) {
  return (
    <Etiqueta className={`rv-marco rounded-2xl p-px ${className}`} {...resto}>
      <div className={`h-full rounded-[15px] bg-[#16161d]/90 backdrop-blur-md ${interior}`}>{children}</div>
    </Etiqueta>
  );
}

export const claseBoton =
  "rv-boton inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl font-semibold text-white text-base transition motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212] disabled:opacity-60 disabled:cursor-wait";

export const claseBotonSec =
  "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl font-medium text-white/90 text-base border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/30 transition motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff]";

export const claseInput = (error) =>
  `w-full min-h-[48px] rounded-xl bg-[#0d0d12] border px-4 py-3 text-base text-white placeholder:text-white/45 focus:outline-none focus:border-[#5c9dff] focus:ring-2 focus:ring-[#0067FD]/40 transition motion-reduce:transition-none ${
    error ? "border-[#ff7a8a]" : "border-white/15"
  }`;

export function Selector({ children, className = "", error = false, ...resto }) {
  return (
    <div className={`relative ${className}`}>
      <select {...resto} aria-invalid={error ? "true" : undefined} className={`${claseInput(error)} appearance-none pr-10 cursor-pointer [&>option]:bg-[#16161d]`}>
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/60" />
    </div>
  );
}

// Aviso debajo de un campo. El campo lo enlaza con aria-describedby={id}.
export function AvisoCampo({ id, children, className = "" }) {
  return children ? <p id={id} className={`mt-1.5 text-sm text-[#ff9aa6] ${className}`}>{children}</p> : null;
}

export const claseEtiqueta = "block text-sm font-medium text-white/80 mb-1.5";

export function Antetitulo({ children, className = "" }) {
  return (
    <p className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#8fb8ff] ${className}`}>
      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#5c9dff] shadow-[0_0_10px_#0067FD]" />
      {children}
    </p>
  );
}

export function Check({ children }) {
  return (
    <li className="flex items-start gap-3">
      <span aria-hidden="true" className="rv-check mt-0.5 flex-shrink-0 w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center">✓</span>
      <span>{children}</span>
    </li>
  );
}

// Número que sube/baja suavemente hasta su valor.
export function NumeroAnimado({ valor, formato = euros, className = "" }) {
  const [mostrado, setMostrado] = useState(valor);
  const anterior = useRef(valor);
  useEffect(() => {
    const desde = anterior.current;
    anterior.current = valor;
    if (sinMovimiento() || desde === valor) {
      setMostrado(valor);
      return;
    }
    let raf;
    const inicio = performance.now();
    const paso = (t) => {
      const p = Math.min(1, (t - inicio) / 650);
      const e = 1 - Math.pow(1 - p, 3);
      setMostrado(desde + (valor - desde) * e);
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [valor]);
  return <span className={`tabular-nums ${className}`}>{formato(mostrado)}</span>;
}

// Estilos propios (rejilla, halos, escáner). Sin animaciones con prefers-reduced-motion.
export const ESTILOS = `
.rv-raiz{background:#121212;color:#fff}
.rv-rejilla{background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:radial-gradient(ellipse 80% 60% at 50% 0%,#000 40%,transparent 100%);mask-image:radial-gradient(ellipse 80% 60% at 50% 0%,#000 40%,transparent 100%)}
.rv-marco{background:linear-gradient(135deg,rgba(0,103,253,.75),rgba(255,255,255,.08) 45%,rgba(112,0,255,.75))}
.rv-boton{background:linear-gradient(100deg,#0067FD,#7000FF);box-shadow:0 0 0 1px rgba(255,255,255,.08) inset,0 10px 30px -10px rgba(112,0,255,.7)}
.rv-boton:hover{filter:brightness(1.12);box-shadow:0 0 0 1px rgba(255,255,255,.15) inset,0 12px 36px -8px rgba(0,103,253,.8)}
.rv-check{background:linear-gradient(135deg,#0067FD,#7000FF)}
.rv-degradado{background:linear-gradient(90deg,#6aa6ff,#b48cff);-webkit-background-clip:text;background-clip:text;color:transparent}
.rv-haz{background:linear-gradient(180deg,transparent,rgba(92,157,255,.0) 30%,rgba(92,157,255,.55) 50%,rgba(168,120,255,.0) 70%,transparent)}
@keyframes rv-barrido{0%{top:0%;opacity:0}15%{opacity:1}85%{opacity:1}100%{top:100%;opacity:0}}
.rv-barrido{opacity:0;animation:rv-barrido 7s linear infinite}
@keyframes rv-pulso{0%,100%{opacity:.35}50%{opacity:1}}
.rv-pulso{animation:rv-pulso 1.8s ease-in-out infinite}
@keyframes rv-flota{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,-14px,0)}}
.rv-flota{animation:rv-flota 9s ease-in-out infinite}
.rv-tabular{font-variant-numeric:tabular-nums}
.rv-carrusel{-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
@keyframes rv-carrusel{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}
.rv-carrusel-pista{animation:rv-carrusel 45s linear infinite}
.rv-carrusel:hover .rv-carrusel-pista,.rv-carrusel:active .rv-carrusel-pista,.rv-carrusel:focus-within .rv-carrusel-pista{animation-play-state:paused}
input[type=number].rv-sin-flechas::-webkit-inner-spin-button,input[type=number].rv-sin-flechas::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
@media (prefers-reduced-motion:reduce){.rv-carrusel{-webkit-mask-image:none;mask-image:none}.rv-carrusel-copia{display:none!important}.rv-carrusel-pista{width:auto}.rv-carrusel-pista>ul{flex-wrap:wrap;row-gap:12px}.rv-raiz *,.rv-raiz *::before,.rv-raiz *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
