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
};
