// Cálculo de la calculadora de ahorro: función pura, sin React ni imports, para poder
// probarla con `node --test`. Solo estima el ahorro en suscripciones (prudente/base/optimista);
// no existe ninguna otra magnitud (costes de construir, neto, amortización, horizontes…).

export const ETIQUETA_CRM_SECTORIAL = "lo vemos en la llamada";
export const ETIQUETA_NO_CUENTA = "Esta no la cuento en el ahorro";

const ESCENARIOS = ["prudente", "base", "optimista"];

const numero = (v) => {
  const n = typeof v === "string" ? Number(v.replace(",", ".")) : Number(v);
  return Number.isFinite(n) ? n : 0;
};
const clamp = (v, min, max) => Math.min(max, Math.max(min, numero(v)));
const porEscenario = (fn) => Object.fromEntries(ESCENARIOS.map((e) => [e, fn(e)]));

export function calcularAhorro(entradas, config) {
  const categorias = config?.categorias || {};
  const escenarios = config?.escenarios || { prudente: 1, base: 1, optimista: 1 };
  const ivaPct = Math.max(0, numero(config?.ivaPct));
  const ajusteIva = entradas?.preciosIncluyenIva ? 1 / (1 + ivaPct) : 1;

  const herramientas = (entradas?.herramientas || []).map((h) => {
    const precio = Math.max(0, numero(h.precio));
    const periodo = h.periodo === "año" ? "año" : "mes";
    const modelo = h.modelo === "por_usuario" ? "por_usuario" : "fijo";
    const usuarios = modelo === "por_usuario" ? Math.round(clamp(h.usuarios, 1, 500)) : 1;
    const precioMensualBase = periodo === "año" ? precio / 12 : precio;
    const costeAnual = usuarios * precioMensualBase * 12 * ajusteIva;

    const deCategoria = categorias[h.categoria]?.reemplazable ?? categorias.otra?.reemplazable ?? 0;
    const tieneAjuste = h.reemplazable !== null && h.reemplazable !== undefined && h.reemplazable !== "";
    const reemplazable = clamp(tieneAjuste ? h.reemplazable : deCategoria, 0, 1);
    const crmSectorial = h.crmSectorial === true;

    const reemplazableEfectivo = porEscenario((e) =>
      crmSectorial ? 0 : clamp(reemplazable * numero(escenarios[e]), 0, 1),
    );
    const ahorroAnual = porEscenario((e) => costeAnual * reemplazableEfectivo[e]);

    return {
      nombre: h.nombre || "",
      categoria: h.categoria || "otra",
      modelo,
      precio,
      periodo,
      usuarios,
      crmSectorial,
      precioSinConfirmar: h.precioSinConfirmar === true,
      costeAnual,
      costeMensual: costeAnual / 12,
      reemplazable,
      reemplazableEfectivo,
      ahorroAnual,
      ahorroMensual: porEscenario((e) => ahorroAnual[e] / 12),
      etiqueta: crmSectorial ? ETIQUETA_CRM_SECTORIAL : reemplazable === 0 ? ETIQUETA_NO_CUENTA : null,
    };
  });

  const gastoActualAnual = herramientas.reduce((s, h) => s + h.costeAnual, 0);
  const ahorroAnual = porEscenario((e) => herramientas.reduce((s, h) => s + h.ahorroAnual[e], 0));

  return {
    gastoActualAnual,
    gastoActualMensual: gastoActualAnual / 12,
    ahorroAnual,
    ahorroMensual: porEscenario((e) => ahorroAnual[e] / 12),
    herramientas,
    filasPrecioSinConfirmar: herramientas.filter((h) => h.precioSinConfirmar).length,
  };
}

// Tramos para la analítica (nunca se manda el importe).
export function tramoAhorroMensual(valor) {
  const v = numero(valor);
  if (v <= 0) return "0";
  if (v < 100) return "<100";
  if (v <= 500) return "100-500";
  if (v <= 2000) return "500-2000";
  return ">2000";
}
