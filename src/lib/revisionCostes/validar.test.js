// Pruebas de los campos obligatorios y del «de cuánto a cuánto» del ahorro. Ejecutar: npm run test:campos
import { test } from "node:test";
import assert from "node:assert/strict";
import { erroresCuotas, erroresHoras, erroresNegocio, leerDecimal, leerDecimalEn } from "./validar.js";
import { tarjetasResultado } from "./tarjetas.js";

const claves = (e) => Object.keys(e).sort();
const plano = (t) => t.replace(/[\u00a0\u202f]/g, " ");

test("cuotas: al menos una, con nombre, precio y usuarios", () => {
  assert.deepEqual(claves(erroresCuotas([])), ["cuotas"]);
  const fila = { uid: 1, catalogoId: "klaviyo", nombre: "Klaviyo", modelo: "fijo", precio: "20", usuarios: "1" };
  assert.deepEqual(erroresCuotas([fila]), {});
  for (const precio of ["", " ", "0", "-3", "abc"]) assert.deepEqual(claves(erroresCuotas([{ ...fila, precio }])), ["precio-1"], precio);
  assert.deepEqual(claves(erroresCuotas([fila, { uid: 2, catalogoId: null, nombre: " ", modelo: "fijo", precio: "" }])), ["nombre-2", "precio-2"]);
  for (const usuarios of ["", "0", "1,5"]) assert.deepEqual(claves(erroresCuotas([{ ...fila, modelo: "por_usuario", usuarios }])), ["usuarios-1"], usuarios);
});

test("horas: una tarea contestada (vale 0), sueldo y horas al día", () => {
  const base = { idsTareas: ["a", "b"], horas: { a: "2" }, otra: { nombre: "", horas: "" }, sueldo: "2.000", horasDia: "8" };
  assert.deepEqual(erroresHoras(base), {});
  assert.deepEqual(erroresHoras({ ...base, horas: { a: "0" } }), {});
  assert.deepEqual(erroresHoras({ ...base, horas: {}, otra: { nombre: "", horas: "1" } }), {});
  assert.deepEqual(claves(erroresHoras({ ...base, horas: {}, sueldo: "", horasDia: "" })), ["horasDia", "sueldo", "tareas"]);
  assert.deepEqual(claves(erroresHoras({ ...base, horas: { a: "1", b: "x" }, horasDia: "25" })), ["horas-b", "horasDia"]);
});

test("negocio: sector y tamaño", () => {
  assert.deepEqual(claves(erroresNegocio({ sector: "", tamano: "" })), ["sector", "tamano"]);
  assert.deepEqual(erroresNegocio({ sector: "otro", tamano: "1" }), {});
});

test("leerDecimal: decimales y miles a la española", () => {
  assert.equal(leerDecimal("1.200,50"), 1200.5);
  assert.equal(leerDecimal("12,5"), 12.5);
  assert.ok(Number.isNaN(leerDecimal("")));
});

test("cambioCuotas: cuadra con el ahorro y no cuenta las horas", () => {
  const datos = { gastoAnual: 240, ahorroAnualMin: 22, ahorroAnualMax: 45, horasAnuales: 100, valorHorasAnual: 1500, eurosHora: 15 };
  const { antes, despues } = tarjetasResultado(datos).cambioCuotas;
  assert.equal(plano(antes), "240 €");
  assert.equal(plano(despues), "195 € – 218 €");
  assert.equal(plano(tarjetasResultado({ ...datos, ahorroAnualMin: 45 }).cambioCuotas.despues), "195 €");
  assert.equal(tarjetasResultado({ ...datos, ahorroAnualMin: 0, ahorroAnualMax: 0 }).cambioCuotas, null);
  assert.equal(tarjetasResultado(null).cambioCuotas, null);
});

test("inglés: miles con coma y decimales con punto", () => {
  for (const [v, n] of [["1,200", 1200], ["1,200.50", 1200.5], ["12.5", 12.5], ["12,5", 12.5], ["13.49", 13.49], ["2000", 2000]]) assert.equal(leerDecimalEn(v), n, v);
  assert.ok(Number.isNaN(leerDecimalEn("")));
  assert.deepEqual(erroresCuotas([], { E: { sinCuotas: "Add one" }, leer: leerDecimalEn }), { cuotas: "Add one" });
});
