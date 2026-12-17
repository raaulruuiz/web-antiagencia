// Cálculo de las horas a mano de /revision: función pura, sin React, para probarla con `node --test`.

const numero = (v) => {
  const n = typeof v === "string" ? Number(v.trim().replace(",", ".")) : Number(v);
  return Number.isFinite(n) ? n : 0;
};
const clamp = (v, min, max) => Math.min(max, Math.max(min, numero(v)));

// tareas: [{ id, nombre, horasSemana, automatizable }]
export function calcularHoras(tareas, { eurosHora = 15, semanasLaborables = 46 } = {}) {
  const semanas = Math.max(0, numero(semanasLaborables));
  const valorHora = Math.max(0, numero(eurosHora));

  const filas = (tareas || []).map((t) => {
    const horasSemana = Math.max(0, numero(t.horasSemana));
    const horasAnuales = horasSemana * semanas;
    const automatizable = clamp(t.automatizable, 0, 1);
    return {
      id: t.id,
      nombre: t.nombre || "",
      horasSemana,
      horasAnuales,
      valorAnual: horasAnuales * valorHora,
      automatizable,
      horasRecuperables: horasAnuales * automatizable,
    };
  });

  const horasSemana = filas.reduce((s, f) => s + f.horasSemana, 0);
  const horasAnuales = filas.reduce((s, f) => s + f.horasAnuales, 0);
  const horasRecuperables = filas.reduce((s, f) => s + f.horasRecuperables, 0);
  const top = filas.reduce((mejor, f) => (f.horasAnuales > (mejor?.horasAnuales || 0) ? f : mejor), null);

  return {
    filas,
    horasSemana,
    horasAnuales,
    valorAnual: horasAnuales * valorHora,
    horasRecuperables,
    valorRecuperable: horasRecuperables * valorHora,
    tareaTop: top,
  };
}
