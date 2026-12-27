import { TEXTOS_REVISION } from "@/config/revisionCostes.textos";
import { TEXTOS_REVISION_EN } from "@/config/revisionCostes.textos.en";
import { leerDecimal, leerDecimalEn } from "@/lib/revisionCostes/validar";
import { FORMATOS } from "@/lib/revisionCostes/idioma";

// Idiomas del formulario de la revisión: textos, formato de números y cómo se leen los que escribe el visitante.
const UI_ES = {
  hecho: "hecho",
  ahora: "ahora",
  elige: "Elige…",
  opcional: "(opcional)",
  tuEmail: "Tu email",
  ejemploEmail: "tu@email.com",
  aceptoLa: "Acepto la",
  privacidad: "política de privacidad",
  sinNombre: "Herramienta sin nombre",
  nombre: "Nombre",
  ejemploNombre: "Ej.: programa de nóminas",
  quitar: "Quitar",
  precio: "Precio",
  ponElTuyo: "Pon el tuyo",
  cada: "Cada",
  mes: "mes",
  ano: "año",
  usuarios: "Usuarios",
  orientativo: "Orientativo, pon el tuyo",
  alAno: "al año",
  busca: "Busca o elige una herramienta",
  ejemploBusqueda: "Ej.: CRM, reservas, email…",
  frecuentes: "Herramientas frecuentes",
  sinCoincidencias: "Sin coincidencias: añádela como «otra».",
  verTodas: "Ver todas",
  tusCuotas: "Tus cuotas",
  quitarMedia: "Quitar media hora",
  anadirMedia: "Añadir media hora",
  horasAlAno: "h al año",
  horasSemana: "h por semana",
  tareas: "Tareas que haces a mano (horas por semana)",
  otraTarea: "Otra tarea",
  otraTareaOpcional: "Otra tarea (opcional)",
  ejemploSueldo: "Ej.: 2.000",
  euroMes: "€/mes",
  horaDia: "h/día",
};

export const IDIOMAS_REVISION = {
  es: { T: TEXTOS_REVISION, ui: UI_ES, ...FORMATOS.es, leer: leerDecimal, aTexto: (n) => String(n).replace(".", ",") },
  en: {
    T: TEXTOS_REVISION_EN,
    ui: TEXTOS_REVISION_EN.ui,
    ...FORMATOS.en,
    leer: leerDecimalEn,
    aTexto: String,
  },
};
