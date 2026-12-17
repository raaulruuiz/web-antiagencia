// Supuestos de la parte de «horas» de /revision. Solo datos: cambiar un valor cambia el resultado.
// Sube `version` cada vez que cambien los supuestos.
// `automatizable` (0 a 1): parte de esas horas que se podría quitar con una herramienta a medida.

export const CONFIG_REVISION = {
  version: "2026-12-17-v1",
  eurosHoraPorDefecto: 15, // ATA valora la hora de trámites a 15 €
  semanasLaborables: 46, // SUPUESTO EDITABLE — no es dato de mercado
  pasoHoras: 0.5,
  maxHorasSemana: 60,
  tareas: [
    { id: "mensajes",     nombre: "Contestar los mismos mensajes de WhatsApp o email", horasSemana: 0, automatizable: 0.6 }, // SUPUESTO EDITABLE — no es dato de mercado
    { id: "copiar_datos", nombre: "Pasar pedidos o datos de una herramienta a otra",    horasSemana: 0, automatizable: 0.8 }, // SUPUESTO EDITABLE — no es dato de mercado
    { id: "facturas",     nombre: "Hacer facturas y mandarlas a la gestoría",           horasSemana: 0, automatizable: 0.7 }, // SUPUESTO EDITABLE — no es dato de mercado
    { id: "informes",     nombre: "Preparar informes de ventas",                        horasSemana: 0, automatizable: 0.8 }, // SUPUESTO EDITABLE — no es dato de mercado
    { id: "citas",        nombre: "Recordar citas y confirmar reservas",                horasSemana: 0, automatizable: 0.8 }, // SUPUESTO EDITABLE — no es dato de mercado
    { id: "devoluciones", nombre: "Gestionar devoluciones",                             horasSemana: 0, automatizable: 0.5 }, // SUPUESTO EDITABLE — no es dato de mercado
    { id: "stock",        nombre: "Actualizar stock o precios",                         horasSemana: 0, automatizable: 0.7 }, // SUPUESTO EDITABLE — no es dato de mercado
    { id: "redes",        nombre: "Publicar en redes",                                  horasSemana: 0, automatizable: 0.4 }, // SUPUESTO EDITABLE — no es dato de mercado
    { id: "cobros",       nombre: "Perseguir cobros",                                   horasSemana: 0, automatizable: 0.6 }, // SUPUESTO EDITABLE — no es dato de mercado
  ],
  automatizablePersonalizada: 0.5, // SUPUESTO EDITABLE — no es dato de mercado
  // Valor de la hora: se pide lo que gana al mes y las horas que trabaja al día.
  // €/h = sueldo × 12 / (horas al día × días laborables al año). Sin sueldo, eurosHoraPorDefecto.
  horasDiaPorDefecto: 8,
  diasLaborablesAno: 230, // 46 semanas × 5 días — SUPUESTO EDITABLE
  // Equivalencias de la página de gracias: se elige la más cara que salga al menos 2 veces.
  // SUPUESTO EDITABLE — precios aproximados para que se entienda la cifra, no son datos oficiales.
  equivalencias: [
    { nombre: "semanas de vacaciones en la playa", precio: 1200 },
    { nombre: "meses de alquiler", precio: 900 },
    { nombre: "meses de compra en el súper", precio: 400 },
    { nombre: "recibos de la luz", precio: 70 },
    { nombre: "cenas fuera para dos", precio: 60 },
    { nombre: "cafés", precio: 1.5 },
  ],
};

// Lo que vale una hora a partir del sueldo al mes y las horas al día. null si falta algún dato.
export function eurosHoraDesdeSueldo(sueldoMes, horasDia, config = CONFIG_REVISION) {
  if (!(sueldoMes > 0) || !(horasDia > 0)) return null;
  return (sueldoMes * 12) / (horasDia * config.diasLaborablesAno);
}

// «12 semanas de vacaciones en la playa»: la equivalencia más cara que salga ≥ 2 veces. null si no hay euros.
export function equivalencia(euros, lista = CONFIG_REVISION.equivalencias) {
  if (!(euros > 0) || !lista.length) return null;
  const orden = [...lista].sort((a, b) => b.precio - a.precio);
  const elegida = orden.find((e) => euros / e.precio >= 2) || orden[orden.length - 1];
  const n = Math.floor(euros / elegida.precio);
  return n >= 2 ? { n, nombre: elegida.nombre } : null;
}
