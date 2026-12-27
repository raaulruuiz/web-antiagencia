// Idioma de la revisión fuera del formulario: resultado, presupuesto, email y PDF. Lógica pura (web y API).
import { TEXTOS_REVISION } from "../../config/revisionCostes.textos.js";
import { TEXTOS_REVISION_EN } from "../../config/revisionCostes.textos.en.js";
import { CONFIG_REVISION } from "../../config/revisionCostes.config.js";
import { CATALOGO_HERRAMIENTAS } from "../../config/calculadoraAhorro.catalogo.js";

const eurosEs = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 0, useGrouping: "always" });
const eurosCentEs = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const numeroEs = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const eurosEn = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const eurosCentEn = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
const numeroEn = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

const entero = (f) => (n) => f.format(Math.round(Number(n) || 0));
const centimos = (f) => (n) => f.format(Math.round((Number(n) || 0) * 100) / 100);

export const FORMATOS = {
  es: { euros: entero(eurosEs), eurosCent: centimos(eurosCentEs), numero: entero(numeroEs) },
  en: { euros: entero(eurosEn), eurosCent: centimos(eurosCentEn), numero: entero(numeroEn) },
};
export const TEXTOS = { es: TEXTOS_REVISION, en: TEXTOS_REVISION_EN };

// Solo hay dos: lo que no sea «en» es español.
export const idiomaValido = (v) => (v === "en" ? "en" : "es");
// El idioma va en la dirección (?idioma=en), así se mantiene al recargar y desde los enlaces del email.
export const idiomaDeUrl = (search) => idiomaValido(new URLSearchParams(search).get("idioma"));

// La revisión se guarda con los nombres en español; esto los pasa a inglés para el visitante.
// Lo que haya escrito él no está en la lista y se queda igual.
const { nombres, tareas, sinNombre } = TEXTOS_REVISION_EN;
const NOMBRES_EN = new Map([
  ...CATALOGO_HERRAMIENTAS.filter((h) => nombres[h.id]).map((h) => [h.nombre, nombres[h.id]]),
  ...CONFIG_REVISION.tareas.filter((t) => tareas[t.id]).map((t) => [t.nombre, tareas[t.id]]),
  ...Object.entries(sinNombre),
]);
export function traducirResumen(resumen, idioma) {
  if (idioma !== "en" || !resumen) return resumen;
  const traducir = (lista) => (lista || []).map((x) => ({ ...x, nombre: NOMBRES_EN.get(x.nombre) ?? x.nombre }));
  return { ...resumen, herramientas: traducir(resumen.herramientas), tareas: traducir(resumen.tareas) };
}
