// Validación de los pasos de la «Revisión de cuotas y horas»: función pura, para probarla con `node --test`.
// Regla: todo campo que no ponga «(opcional)» es obligatorio.
import { TEXTOS_REVISION } from "../../config/revisionCostes.textos.js";

const E = TEXTOS_REVISION.errores;

// Acepta «12,5», «12.5» y miles a la española («1.200» o «1.200,50» son mil doscientos, no 1,2).
export const leerDecimal = (v) => {
  let t = String(v ?? "").trim().replace(/\s/g, "");
  if (/^\d{1,3}(\.\d{3})+(,\d*)?$/.test(t)) t = t.replace(/\./g, "");
  t = t.replace(",", ".");
  return t === "" ? NaN : Number(t);
};
const vacio = (v) => String(v ?? "").trim() === "";
const positivo = (v) => Number.isFinite(leerDecimal(v)) && leerDecimal(v) > 0;

// Devuelve { campo: mensaje }; vacío si está todo bien. Las claves de las cuotas llevan el uid de su fila.
export function erroresCuotas(filas) {
  if (!filas.length) return { cuotas: E.sinCuotas };
  const errores = {};
  for (const f of filas) {
    if (!f.catalogoId && vacio(f.nombre)) errores[`nombre-${f.uid}`] = E.nombreCuota;
    if (!positivo(f.precio)) errores[`precio-${f.uid}`] = E.precio;
    if (f.modelo === "por_usuario" && !(Number.isInteger(leerDecimal(f.usuarios)) && positivo(f.usuarios))) errores[`usuarios-${f.uid}`] = E.usuarios;
  }
  return errores;
}

// idsTareas: las tareas de la lista. «Otra tarea» es opcional, pero sus horas también valen como respuesta.
// Una tarea en blanco cuenta como 0; hay que contestar al menos una (vale un 0 escrito).
export function erroresHoras({ idsTareas, horas, otra, sueldo, horasDia }) {
  const errores = {};
  const valores = [...idsTareas.map((id) => [id, horas[id]]), ["otra", otra.horas]];
  for (const [id, v] of valores) if (!vacio(v) && !(Number.isFinite(leerDecimal(v)) && leerDecimal(v) >= 0)) errores[`horas-${id}`] = E.horasTarea;
  if (valores.every(([, v]) => vacio(v))) errores.tareas = E.sinTareas;
  if (!positivo(sueldo)) errores.sueldo = E.sueldo;
  if (!(positivo(horasDia) && leerDecimal(horasDia) <= 24)) errores.horasDia = E.horasDia;
  return errores;
}

export function erroresNegocio({ sector, tamano }) {
  const errores = {};
  if (!sector) errores.sector = E.sector;
  if (!tamano) errores.tamano = E.tamano;
  return errores;
}
