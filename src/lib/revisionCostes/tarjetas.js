// Cifras y frases de las tarjetas de resultados de la «Revisión de cuotas y horas».
// Lógica pura: la usan la página /revision/gracias y el PDF que va adjunto al email (api/_informePdf.js),
// así los dos dicen exactamente lo mismo.
import { CONFIG_REVISION, equivalencia } from "../../config/revisionCostes.config.js";
import { FORMATOS, TEXTOS, traducirResumen } from "./idioma.js";

export const MAX_LISTA = 5;

// Sustituye {marcadores}; si falta alguno devuelve null (la frase no se muestra).
export function rellenar(texto, valores) {
  let falta = false;
  const r = String(texto || "").replace(/\{(\w+)\}/g, (_, k) => {
    const v = valores[k];
    if (v === null || v === undefined || v === "") falta = true;
    return v ?? "";
  });
  return falta ? null : r;
}

export function tarjetasResultado(resumen, config = CONFIG_REVISION, idioma = "es") {
  const G = TEXTOS[idioma].gracias;
  const { euros, eurosCent, numero } = FORMATOS[idioma];
  const datos = traducirResumen(resumen, idioma);
  const horasDia = datos?.horasDia > 0 ? datos.horasDia : config.horasDiaPorDefecto;
  const diasMes = config.diasLaborablesAno / 12;
  const dias = datos?.horasAnuales > 0 ? Math.round(datos.horasAnuales / horasDia) : 0;
  const meses = dias / diasMes;
  const conCuotas = datos?.gastoAnual > 0;
  const conHoras = datos?.horasAnuales > 0;
  const conAhorro = datos?.ahorroAnualMax > 0;
  const sueldo = datos?.sueldoMensual > 0 ? datos.sueldoMensual : null;
  // Equivalencia: si puso su sueldo, en meses de su sueldo (es lo que más duele); si no, la lista del config.
  const comparar = (euroz, plantillaSueldo, plantillaLista) => {
    if (!(euroz > 0)) return null;
    if (sueldo && euroz / sueldo >= 1.5) return rellenar(plantillaSueldo, { meses: numero(euroz / sueldo) });
    const eq = equivalencia(euroz);
    return eq ? rellenar(plantillaLista, { equivalencia: `${numero(eq.n)} ${TEXTOS[idioma].equivalencias?.[eq.nombre] ?? eq.nombre}` }) : null;
  };
  const filasCoste = [
    conCuotas && { id: "cuotas", etiqueta: G.tarjetaCoste.cuotas, valor: datos.gastoAnual },
    conHoras && datos.valorHorasAnual > 0 && {
      id: "horas",
      etiqueta: rellenar(G.tarjetaCoste.horas, { horas: numero(datos.horasAnuales), eurosHora: eurosCent(datos.eurosHora) }) || G.tarjetaCoste.horas,
      valor: datos.valorHorasAnual,
    },
  ].filter(Boolean);
  const totalCoste = filasCoste.reduce((s, f) => s + f.valor, 0);
  // De cuánto a cuánto pasan las cuotas. Se resta sobre las cifras ya redondeadas que se enseñan, para que cuadre.
  // Solo cuotas: el ahorro no cuenta las horas.
  const cuotasDespues = (ahorro) => euros(Math.max(0, Math.round(datos.gastoAnual) - Math.round(ahorro || 0)));
  const cambioCuotas = conAhorro && conCuotas
    ? { antes: euros(datos.gastoAnual), despues: [...new Set([cuotasDespues(datos.ahorroAnualMax), cuotasDespues(datos.ahorroAnualMin)])].join(" – ") }
    : null;
  const masCaros = (lista, campo) =>
    (lista || [])
      .filter((x) => x[campo] > 0)
      .sort((a, b) => b[campo] - a[campo])
      .slice(0, MAX_LISTA)
      .map((x) => ({ nombre: x.nombre, n: x[campo] }));
  return {
    conCuotas,
    conHoras,
    conAhorro,
    filasCoste,
    totalCoste,
    fraseCoste: comparar(totalCoste, G.tarjetaCoste.sueldo, G.tarjetaCoste.equivalencia),
    frasesHoras: conHoras
      ? [dias >= 1 && rellenar(G.tarjetaHoras.dias, { dias: numero(dias) }), meses >= 1.5 && rellenar(G.tarjetaHoras.meses, { meses: numero(meses) })].filter(Boolean)
      : [],
    fraseAhorro: comparar(datos?.ahorroAnualMax, G.tarjetaAhorro.sueldo, G.tarjetaAhorro.equivalencia),
    rangoAhorro: conAhorro ? rellenar(G.tarjetaAhorro.rango, { ahorroMin: euros(datos.ahorroAnualMin), ahorroMax: euros(datos.ahorroAnualMax) }) : null,
    cambioCuotas,
    cuotas: masCaros(datos?.herramientas, "costeAnual"),
    tareas: masCaros(datos?.tareas, "horasAnuales"),
  };
}
