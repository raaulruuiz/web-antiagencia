// Pruebas del cálculo de horas. Ejecutar: npm run test:horas
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularHoras } from "./calcularHoras.js";
import { CONFIG_REVISION, eurosHoraDesdeSueldo, equivalencia } from "../../config/revisionCostes.config.js";

const cerca = (real, esperado) => assert.ok(Math.abs(real - esperado) < 1e-9, `${real} ≠ ${esperado}`);

test("sin horas, todo a cero y sin tarea top", () => {
  const r = calcularHoras(CONFIG_REVISION.tareas, { eurosHora: 15, semanasLaborables: 46 });
  assert.equal(r.horasAnuales, 0);
  assert.equal(r.valorAnual, 0);
  assert.equal(r.horasRecuperables, 0);
  assert.equal(r.tareaTop, null);
});

test("suma horas, valor, recuperables y tarea top", () => {
  const tareas = [
    { id: "a", nombre: "A", horasSemana: 2, automatizable: 0.5 },
    { id: "b", nombre: "B", horasSemana: "3,5", automatizable: 1 },
    { id: "c", nombre: "C", horasSemana: 0, automatizable: 0.8 },
  ];
  const r = calcularHoras(tareas, { eurosHora: 20, semanasLaborables: 46 });
  cerca(r.horasSemana, 5.5);
  cerca(r.horasAnuales, 253);
  cerca(r.valorAnual, 5060);
  cerca(r.horasRecuperables, 46 + 161);
  cerca(r.valorRecuperable, 207 * 20);
  assert.equal(r.tareaTop.id, "b");
});

test("valores raros no rompen: negativos, vacíos y automatizable fuera de rango", () => {
  const r = calcularHoras(
    [
      { id: "a", horasSemana: -4, automatizable: 2 },
      { id: "b", horasSemana: "", automatizable: -1 },
      { id: "c", horasSemana: "abc", automatizable: 0.5 },
      { id: "d", horasSemana: 1, automatizable: 7 },
    ],
    { eurosHora: "x", semanasLaborables: 46 },
  );
  assert.equal(r.horasAnuales, 46);
  assert.equal(r.valorAnual, 0);
  assert.equal(r.horasRecuperables, 46);
});

test("usa los valores por defecto (15 €/h, 46 semanas)", () => {
  const r = calcularHoras([{ id: "a", horasSemana: 1, automatizable: 0 }]);
  cerca(r.valorAnual, 46 * 15);
  assert.equal(CONFIG_REVISION.eurosHoraPorDefecto, 15);
  assert.ok(CONFIG_REVISION.tareas.length >= 8 && CONFIG_REVISION.tareas.length <= 10);
  assert.ok(CONFIG_REVISION.tareas.every((t) => t.horasSemana === 0 && t.automatizable >= 0 && t.automatizable <= 1));
});

test("valor de la hora desde sueldo y horas al día", () => {
  cerca(eurosHoraDesdeSueldo(2300, 8), (2300 * 12) / (8 * 230));
  assert.equal(eurosHoraDesdeSueldo(0, 8), null);
  assert.equal(eurosHoraDesdeSueldo(2000, 0), null);
});

test("equivalencias: la más cara que sale al menos 2 veces", () => {
  assert.deepEqual(equivalencia(5000), { n: 4, nombre: "semanas de vacaciones en la playa" });
  assert.deepEqual(equivalencia(1000), { n: 2, nombre: "meses de compra en el súper" });
  assert.deepEqual(equivalencia(130), { n: 2, nombre: "cenas fuera para dos" });
  assert.deepEqual(equivalencia(54), { n: 36, nombre: "cafés" });
  assert.equal(equivalencia(2), null);
  assert.equal(equivalencia(0), null);
});
