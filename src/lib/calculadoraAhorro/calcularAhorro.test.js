// Pruebas del cálculo (casos de la sección 6.6 del encargo). Ejecutar: npm run test:calculadora
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularAhorro, ETIQUETA_CRM_SECTORIAL, tramoAhorroMensual } from "./calcularAhorro.js";
import { codificarEstado, decodificarEstado, construirPayload } from "./compartir.js";
import { CONFIG_CALCULADORA } from "../../config/calculadoraAhorro.config.js";

const config = {
  ivaPct: 0.21,
  escenarios: { prudente: 0.6, base: 1.0, optimista: 1.25 },
  categorias: { otra: { reemplazable: 0.3 }, almacenamiento: { reemplazable: 0 } },
};
const A = { nombre: "A", modelo: "por_usuario", usuarios: 10, precio: 50, periodo: "mes", reemplazable: 0.5, crmSectorial: false };
const B = { nombre: "B", modelo: "fijo", precio: 6000, periodo: "año", reemplazable: 0.8, crmSectorial: false };
const cerca = (real, esperado) => assert.ok(Math.abs(real - esperado) < 1e-6, `${real} ≠ ${esperado}`);

test("caso 1: dos herramientas sustituibles", () => {
  const r = calcularAhorro({ herramientas: [A, B], preciosIncluyenIva: false }, config);
  cerca(r.gastoActualAnual, 12000);
  cerca(r.gastoActualMensual, 1000);
  cerca(r.ahorroAnual.base, 7800);
  cerca(r.ahorroMensual.base, 650);
  cerca(r.ahorroAnual.prudente, 4680);
  cerca(r.ahorroMensual.prudente, 390);
  cerca(r.ahorroAnual.optimista, 9750);
  assert.equal(r.ahorroMensual.optimista, 812.5);
});

test("caso 2: B es un CRM sectorial", () => {
  const r = calcularAhorro({ herramientas: [A, { ...B, crmSectorial: true }] }, config);
  cerca(r.gastoActualAnual, 12000);
  cerca(r.ahorroAnual.prudente, 1800);
  cerca(r.ahorroAnual.base, 3000);
  cerca(r.ahorroAnual.optimista, 3750);
  cerca(r.ahorroMensual.prudente, 150);
  cerca(r.ahorroMensual.base, 250);
  cerca(r.ahorroMensual.optimista, 312.5);
  const b = r.herramientas[1];
  assert.deepEqual(b.reemplazableEfectivo, { prudente: 0, base: 0, optimista: 0 });
  assert.equal(b.etiqueta, ETIQUETA_CRM_SECTORIAL);
  assert.equal(b.crmSectorial, true);
});

test("caso 3: ahorro cero sin modo especial", () => {
  const r = calcularAhorro({ herramientas: [{ nombre: "Drive", categoria: "almacenamiento", modelo: "fijo", precio: 30, periodo: "mes" }] }, config);
  assert.deepEqual(r.ahorroMensual, { prudente: 0, base: 0, optimista: 0 });
  cerca(r.gastoActualMensual, 30);
});

test("caso 4: precios con IVA", () => {
  const r = calcularAhorro({ herramientas: [A], preciosIncluyenIva: true }, config);
  const costeA = 6000 / 1.21;
  cerca(r.herramientas[0].costeAnual, costeA);
  cerca(r.ahorroAnual.base, costeA * 0.5);
});

test("caso 5: el periodo anual equivale al mensual", () => {
  const base = { modelo: "fijo", usuarios: 1, reemplazable: 1 };
  const mes = calcularAhorro({ herramientas: [{ ...base, precio: 100, periodo: "mes" }] }, config);
  const anio = calcularAhorro({ herramientas: [{ ...base, precio: 1200, periodo: "año" }] }, config);
  cerca(mes.herramientas[0].costeAnual, 1200);
  cerca(anio.herramientas[0].costeAnual, 1200);
  cerca(mes.ahorroMensual.base, 100);
  cerca(anio.ahorroMensual.base, 100);
});

test("sin NaN ni Infinity con campos vacíos, cero o negativos", () => {
  const r = calcularAhorro({ herramientas: [
    { modelo: "por_usuario", precio: "", usuarios: "", periodo: "mes" },
    { modelo: "fijo", precio: -50, periodo: "año" },
    { modelo: "por_usuario", precio: "abc", usuarios: 0 },
  ] }, config);
  const todos = JSON.stringify(r);
  assert.ok(!/NaN|Infinity|null/.test(JSON.stringify([r.gastoActualAnual, r.ahorroAnual, r.ahorroMensual])), todos);
  assert.equal(r.gastoActualAnual, 0);
  const vacio = calcularAhorro({}, {});
  assert.equal(vacio.gastoActualMensual, 0);
});

test("el resultado no contiene costes de construir, neto, amortización ni horizontes", () => {
  const r = calcularAhorro({ herramientas: [A, B] }, config);
  const claves = JSON.stringify(r).toLowerCase();
  for (const prohibida of ["construc", "manten", "aloja", "hosting", "neto", "amortiz", "retorno", "payback", "roi", "ano1", "anio1", "3anos", "tresanos", "plazo"]) {
    assert.ok(!claves.includes(prohibida), `aparece «${prohibida}»`);
  }
});

test("cambiar un % del config cambia el resultado", () => {
  const h = [{ nombre: "X", categoria: "otra", modelo: "fijo", precio: 100, periodo: "mes" }];
  const r1 = calcularAhorro({ herramientas: h }, config);
  const r2 = calcularAhorro({ herramientas: h }, { ...config, categorias: { otra: { reemplazable: 0.6 } } });
  cerca(r1.ahorroMensual.base, 30);
  cerca(r2.ahorroMensual.base, 60);
});

test("el config real no tiene claves prohibidas", () => {
  const claves = JSON.stringify(CONFIG_CALCULADORA).toLowerCase();
  for (const prohibida of ["coste", "construc", "aloja", "usoapi", "manten", "mesesmigracion", "umbral", "amortiz"]) {
    assert.ok(!claves.includes(prohibida), `aparece «${prohibida}»`);
  }
});

test("tramos de analítica", () => {
  assert.equal(tramoAhorroMensual(0), "0");
  assert.equal(tramoAhorroMensual(50), "<100");
  assert.equal(tramoAhorroMensual(650), "500-2000");
  assert.equal(tramoAhorroMensual(5000), ">2000");
});

test("el enlace compartido reconstruye el estado y no lleva datos de contacto", () => {
  const estado = {
    ivaIncluido: true,
    herramientas: [
      { uid: "1", catalogoId: "hubspot", nombre: "HubSpot", categoria: "crm_simple", modelo: "por_usuario", precio: "20", periodo: "mes", usuarios: "3", crmSectorial: true, reemplazable: 0.35, precioSinConfirmar: false },
      { uid: "2", catalogoId: null, nombre: "Mi agenda ñ", categoria: "reservas_citas", modelo: "fijo", precio: "240", periodo: "año", usuarios: "1", crmSectorial: false, reemplazable: null, precioSinConfirmar: true },
    ],
    sector: "ecommerce", tamano: "2-5", wishlist: ["chatbot", "portal_clientes"], wishlistTexto: "Un panel de stock",
    irrita: "Pagar HubSpot", nombre: "Ana", email: "ana@ejemplo.com",
  };
  const codigo = codificarEstado(estado, CONFIG_CALCULADORA.version);
  const json = Buffer.from(codigo.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
  assert.ok(!json.includes("ana@") && !json.includes("Ana") && !json.includes("Pagar HubSpot"));
  const d = decodificarEstado(codigo, CONFIG_CALCULADORA);
  assert.equal(d.version, CONFIG_CALCULADORA.version);
  assert.equal(d.ivaIncluido, true);
  assert.equal(d.herramientas.length, 2);
  assert.equal(d.herramientas[0].crmSectorial, true);
  assert.equal(d.herramientas[0].reemplazable, 0.35);
  assert.equal(d.herramientas[1].nombre, "Mi agenda ñ");
  assert.equal(d.herramientas[1].periodo, "año");
  assert.equal(d.herramientas[1].reemplazable, null);
  assert.equal(d.herramientas[1].precioSinConfirmar, true);
  assert.deepEqual(d.wishlist, ["chatbot", "portal_clientes"]);
  assert.equal(d.sector, "ecommerce");
  assert.equal(decodificarEstado("basura!!", CONFIG_CALCULADORA), null);
});

test("el payload lleva el cálculo completo y el flag de CRM sectorial", () => {
  const estado = { herramientas: [], sector: "otro", tamano: "1", wishlist: ["informes"], wishlistTexto: "", irrita: "" };
  const resultado = calcularAhorro({ herramientas: [A, { ...B, crmSectorial: true }] }, config);
  const p = construirPayload({ estado, resultado, config: CONFIG_CALCULADORA, via: "presupuesto", ref: "CA-TEST", contacto: { nombre: "N", email: "e@e.es" } });
  assert.equal(p.origen, "calculadora-ahorro");
  assert.equal(p.versionConfig, CONFIG_CALCULADORA.version);
  assert.equal(p.calculo.herramientas[1].crmSectorial, true);
  assert.equal(p.calculo.herramientas[1].etiqueta, ETIQUETA_CRM_SECTORIAL);
  assert.equal(p.calculo.ahorroMensual.base, 250);
  assert.deepEqual(p.wishlist.opciones, ["informes"]);
});
