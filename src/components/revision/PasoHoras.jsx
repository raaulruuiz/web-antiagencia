import React from "react";
import { Minus, Plus } from "lucide-react";
import { CONFIG_REVISION } from "@/config/revisionCostes.config";
import { AvisoCampo, claseEtiqueta, claseInput } from "./comun";

const { pasoHoras: PASO, maxHorasSemana: MAX, semanasLaborables: SEMANAS } = CONFIG_REVISION;
const claseStepper =
  "w-11 h-11 flex-shrink-0 inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.1] hover:border-white/30 disabled:opacity-35 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] transition motion-reduce:transition-none";

// L: idioma (ver idiomas.js).
function Stepper({ L, id, valor, onCambiar, nombre, error, idError }) {
  const n = L.leer(valor);
  const actual = Number.isFinite(n) ? n : 0;
  const mover = (d) => onCambiar(L.aTexto(Math.min(MAX, Math.max(0, Math.round((actual + d) / PASO) * PASO))));
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={() => mover(-PASO)} disabled={actual <= 0} aria-label={`${L.ui.quitarMedia}: ${nombre}`} className={claseStepper}>
        <Minus aria-hidden="true" className="w-4 h-4" />
      </button>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={valor}
          placeholder="0"
          onChange={(e) => onCambiar(e.target.value)}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? idError : undefined}
          className={`${claseInput(error || (valor !== "" && !(n >= 0)))} !w-[5.5rem] !pl-2 !pr-6 text-center tabular-nums`}
        />
        <span aria-hidden="true" className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-white/55">h</span>
      </div>
      <button type="button" onClick={() => mover(PASO)} disabled={actual >= MAX} aria-label={`${L.ui.anadirMedia}: ${nombre}`} className={claseStepper}>
        <Plus aria-hidden="true" className="w-4 h-4" />
      </button>
    </div>
  );
}

// mal: marca el campo; error: su mensaje; idError: el mensaje que lo explica (el suyo o el general de la lista).
function FilaTarea({ L, id, nombre, valor, onCambiar, children, mal, error, idError }) {
  const n = L.leer(valor);
  const anual = Number.isFinite(n) && n > 0 ? n * SEMANAS : 0;
  return (
    <li className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 rounded-xl border px-3 py-3 sm:px-4 transition motion-reduce:transition-none ${anual > 0 ? "border-[#5c9dff]/45 bg-[#0067FD]/[0.07]" : "border-white/10 bg-white/[0.03]"}`}>
      <div className="flex-1 min-w-0">
        {children || <label htmlFor={id} className="block text-white font-medium leading-snug">{nombre}</label>}
        <p className="text-xs text-white/60 mt-0.5 tabular-nums">{anual > 0 ? `≈ ${L.numero(anual)} ${L.ui.horasAlAno}` : L.ui.horasSemana}</p>
        <AvisoCampo id={`${id}-error`}>{error}</AvisoCampo>
      </div>
      <Stepper L={L} id={id} valor={valor} onCambiar={onCambiar} nombre={nombre || L.ui.otraTarea.toLowerCase()} error={mal || error} idError={error ? `${id}-error` : idError} />
    </li>
  );
}

export default function PasoHoras({ L, horas, onHoras, otra, onOtra, sueldo, onSueldo, horasDia, onHorasDia, eurosHora, conSueldo, errores = {} }) {
  const { T, ui, leer } = L;
  const sueldoMal = Boolean(errores.sueldo) || (sueldo !== "" && !(leer(sueldo) >= 0));
  const horasDiaN = leer(horasDia);
  const horasDiaMal = Boolean(errores.horasDia) || (horasDia !== "" && !(horasDiaN > 0 && horasDiaN <= 24));
  const textoValor = (conSueldo ? T.herramienta.pasoHoras.valorHora : T.herramienta.pasoHoras.sinSueldo).replace("{eurosHora}", L.eurosCent(eurosHora));
  return (
    <div>
      <p className="text-white/75 mb-4">{T.herramienta.pasoHoras.ayuda}</p>
      <AvisoCampo id="rv-error-tareas" className="mb-3">{errores.tareas}</AvisoCampo>
      <ul className="space-y-2.5" aria-label={ui.tareas}>
        {CONFIG_REVISION.tareas.map((t, i) => (
          <FilaTarea key={t.id} L={L} id={`rv-horas-${t.id}`} nombre={T.tareas?.[t.id] ?? t.nombre} valor={horas[t.id] ?? ""} onCambiar={(v) => onHoras(t.id, v)} mal={i === 0 && Boolean(errores.tareas)} error={errores[`horas-${t.id}`]} idError="rv-error-tareas" />
        ))}
        <FilaTarea L={L} id="rv-horas-otra" nombre={otra.nombre} valor={otra.horas} onCambiar={(v) => onOtra({ horas: v })} error={errores["horas-otra"]}>
          <label htmlFor="rv-otra-nombre" className="sr-only">{ui.otraTarea}</label>
          <input id="rv-otra-nombre" type="text" maxLength={80} value={otra.nombre} placeholder={ui.otraTareaOpcional} onChange={(e) => onOtra({ nombre: e.target.value })} className={claseInput(false)} />
        </FilaTarea>
      </ul>

      <fieldset className="mt-6">
        <legend className="text-base font-semibold text-white mb-3">{T.herramienta.pasoHoras.etiquetaEurosHora}</legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="rv-sueldo" className={claseEtiqueta}>{T.herramienta.pasoHoras.etiquetaSueldo}</label>
            <div className="relative">
              <input id="rv-sueldo" type="text" inputMode="decimal" autoComplete="off" placeholder={ui.ejemploSueldo} value={sueldo} onChange={(e) => onSueldo(e.target.value)} aria-required="true" aria-invalid={sueldoMal ? "true" : undefined} aria-describedby={errores.sueldo ? "rv-error-sueldo" : "rv-valor-hora"} className={`${claseInput(sueldoMal)} pr-20 tabular-nums`} />
              <span aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55">{ui.euroMes}</span>
            </div>
            <AvisoCampo id="rv-error-sueldo">{errores.sueldo}</AvisoCampo>
          </div>
          <div>
            <label htmlFor="rv-horas-dia" className={claseEtiqueta}>{T.herramienta.pasoHoras.etiquetaHorasDia}</label>
            <div className="relative">
              <input id="rv-horas-dia" type="text" inputMode="decimal" autoComplete="off" value={horasDia} onChange={(e) => onHorasDia(e.target.value)} aria-required="true" aria-invalid={horasDiaMal ? "true" : undefined} aria-describedby={errores.horasDia ? "rv-error-horas-dia" : "rv-valor-hora"} className={`${claseInput(horasDiaMal)} pr-20 tabular-nums`} />
              <span aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55">{ui.horaDia}</span>
            </div>
            <AvisoCampo id="rv-error-horas-dia">{errores.horasDia}</AvisoCampo>
          </div>
        </div>
        <p id="rv-valor-hora" aria-live="polite" className="mt-3 text-sm text-[#8fb8ff] tabular-nums">{textoValor}</p>
      </fieldset>
    </div>
  );
}
