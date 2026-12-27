import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check as IconoCheck, Plus, Search, Trash2 } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import { CATALOGO_HERRAMIENTAS } from "@/config/calculadoraAhorro.catalogo";
import { leerDecimal } from "@/lib/revisionCostes/validar";
import { AvisoCampo, claseBotonSec, claseEtiqueta, claseInput, euros, Selector } from "./comun";

const normalizar = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const VISIBLES = 12;
// Las que se ven sin pulsar «Ver todas»: las más habituales en tiendas y negocios pequeños.
const DESTACADAS = ["apps_shopify_generica", "klaviyo", "judgeme", "whatsapp_masivo", "calendly", "zapier", "capcut", "metricool", "manychat", "typeform", "holded", "wix"];
const CATALOGO = [...CATALOGO_HERRAMIENTAS].sort((a, b) => {
  const i = (h) => (DESTACADAS.includes(h.id) ? DESTACADAS.indexOf(h.id) : DESTACADAS.length);
  return i(a) - i(b);
});

export const precioATexto = (p) => (p === null || p === undefined ? "" : String(p).replace(".", ","));

// errores: los del paso al pulsar «Siguiente» (ver validar.js).
function Fila({ f, errores, costeAnual, onCambiar, onQuitar, enfocar }) {
  const id = (c) => `rv-${c}-${f.uid}`;
  const nombreRef = useRef(null);
  useEffect(() => {
    if (enfocar) nombreRef.current?.focus();
  }, [enfocar]);
  const error = (c) => errores[`${c}-${f.uid}`];
  const precioMal = Boolean(error("precio")) || (f.precio !== "" && !(leerDecimal(f.precio) >= 0));
  const usuariosMal = Boolean(error("usuarios")) || (f.modelo === "por_usuario" && f.usuarios !== "" && !(Number.isInteger(leerDecimal(f.usuarios)) && leerDecimal(f.usuarios) >= 1));
  const nombreVisible = f.nombre || "Herramienta sin nombre";

  return (
    <li className="rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
      <div className="flex items-start gap-2 mb-3">
        {f.catalogoId ? (
          <p className="flex-1 min-w-0 pt-2.5 font-semibold text-white break-words">{f.nombre}</p>
        ) : (
          <div className="flex-1 min-w-0">
            <label htmlFor={id("nombre")} className={claseEtiqueta}>Nombre</label>
            <input ref={nombreRef} id={id("nombre")} type="text" maxLength={60} value={f.nombre} placeholder="Ej.: programa de nóminas" onChange={(e) => onCambiar({ nombre: e.target.value })} aria-required="true" aria-invalid={error("nombre") ? "true" : undefined} aria-describedby={error("nombre") ? id("error-nombre") : undefined} className={claseInput(error("nombre"))} />
            <AvisoCampo id={id("error-nombre")}>{error("nombre")}</AvisoCampo>
          </div>
        )}
        <button type="button" onClick={onQuitar} aria-label={`Quitar ${nombreVisible}`} className="flex-shrink-0 w-11 h-11 inline-flex items-center justify-center rounded-xl text-white/70 hover:text-white hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff]">
          <Trash2 aria-hidden="true" className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_auto] gap-3">
        <div>
          <label htmlFor={id("precio")} className={claseEtiqueta}>Precio</label>
          <div className="relative">
            <input
              id={id("precio")}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={f.precio}
              placeholder="Pon el tuyo"
              onChange={(e) => onCambiar({ precio: e.target.value, orientativo: false })}
              aria-required="true"
              aria-invalid={precioMal ? "true" : undefined}
              aria-describedby={error("precio") ? id("error-precio") : f.orientativo ? id("orientativo") : undefined}
              className={`${claseInput(precioMal)} pr-8 tabular-nums`}
            />
            <span aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55">€</span>
          </div>
          <AvisoCampo id={id("error-precio")}>{error("precio")}</AvisoCampo>
        </div>
        <div>
          <label htmlFor={id("periodo")} className={claseEtiqueta}>Cada</label>
          <Selector id={id("periodo")} value={f.periodo} onChange={(e) => onCambiar({ periodo: e.target.value })}>
            <option value="mes">mes</option>
            <option value="año">año</option>
          </Selector>
        </div>
        {f.modelo === "por_usuario" && (
          <div className="col-span-2 sm:col-span-1 sm:w-28">
            <label htmlFor={id("usuarios")} className={claseEtiqueta}>Usuarios</label>
            <input id={id("usuarios")} type="text" inputMode="numeric" autoComplete="off" value={f.usuarios} onChange={(e) => onCambiar({ usuarios: e.target.value })} aria-required="true" aria-invalid={usuariosMal ? "true" : undefined} aria-describedby={error("usuarios") ? id("error-usuarios") : undefined} className={`${claseInput(usuariosMal)} tabular-nums`} />
            <AvisoCampo id={id("error-usuarios")}>{error("usuarios")}</AvisoCampo>
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        {f.orientativo ? <span id={id("orientativo")} className="text-[#c9b0ff]">Orientativo, pon el tuyo</span> : <span />}
        <span className="text-white/65 tabular-nums">{euros(costeAnual)} al año</span>
      </div>
    </li>
  );
}

export default function PasoCuotas({ filas, costes, onAnadirCatalogo, onAnadirOtra, onCambiar, onQuitar, enfocarUid, errores = {} }) {
  const [busqueda, setBusqueda] = useState("");
  const [verTodas, setVerTodas] = useState(false);
  const anadidas = useMemo(() => new Set(filas.map((f) => f.catalogoId).filter(Boolean)), [filas]);
  const q = normalizar(busqueda.trim());
  const coincidencias = q ? CATALOGO.filter((h) => normalizar(h.nombre).includes(q)) : CATALOGO;
  const chips = q || verTodas ? coincidencias : coincidencias.slice(0, VISIBLES);

  return (
    <div>
      <p className="text-white/75 mb-4">{T.herramienta.pasoCuotas.ayuda}</p>

      <label htmlFor="rv-busqueda" className={claseEtiqueta}>Busca o elige una herramienta</label>
      <div className="relative mb-3">
        <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
        <input id="rv-busqueda" type="search" autoComplete="off" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Ej.: CRM, reservas, email…" aria-invalid={errores.cuotas ? "true" : undefined} aria-describedby={errores.cuotas ? "rv-error-cuotas" : undefined} className={`${claseInput(errores.cuotas)} pl-11`} />
      </div>
      <AvisoCampo id="rv-error-cuotas" className="-mt-1 mb-3">{errores.cuotas}</AvisoCampo>

      <ul className="flex flex-wrap gap-2 mb-3" aria-label="Herramientas frecuentes">
        {chips.map((h) => {
          const ya = anadidas.has(h.id);
          return (
            <li key={h.id}>
              <button
                type="button"
                onClick={() => onAnadirCatalogo(h)}
                disabled={ya}
                aria-pressed={ya}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-sm border transition motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] ${
                  ya ? "border-[#5c9dff]/60 bg-[#0067FD]/15 text-white cursor-default" : "border-white/15 bg-white/[0.04] text-white/85 hover:border-white/35 hover:bg-white/[0.08]"
                }`}
              >
                {ya ? <IconoCheck aria-hidden="true" className="w-4 h-4 text-[#8fb8ff]" /> : <Plus aria-hidden="true" className="w-4 h-4 text-white/60" />}
                {h.nombre}
              </button>
            </li>
          );
        })}
        {q && coincidencias.length === 0 && <li className="text-sm text-white/65 py-2">Sin coincidencias: añádela como «otra».</li>}
      </ul>
      <div className="flex flex-wrap gap-2 mb-5">
        {!q && !verTodas && CATALOGO_HERRAMIENTAS.length > VISIBLES && (
          <button type="button" onClick={() => setVerTodas(true)} className={claseBotonSec}>Ver todas ({CATALOGO_HERRAMIENTAS.length})</button>
        )}
        <button type="button" onClick={onAnadirOtra} className={claseBotonSec}>
          <Plus aria-hidden="true" className="w-4 h-4" />
          {T.herramienta.pasoCuotas.botonAnadir}
        </button>
      </div>

      {filas.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-white/65">{T.herramienta.pasoCuotas.vacio}</p>
      ) : (
        <ul className="space-y-3" aria-label="Tus cuotas">
          {filas.map((f, i) => (
            <Fila key={f.uid} f={f} errores={errores} costeAnual={costes[i] || 0} enfocar={enfocarUid === f.uid} onCambiar={(c) => onCambiar(f.uid, c)} onQuitar={() => onQuitar(f.uid)} />
          ))}
        </ul>
      )}
    </div>
  );
}
