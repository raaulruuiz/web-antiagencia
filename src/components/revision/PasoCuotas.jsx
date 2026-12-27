import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check as IconoCheck, Plus, Search, Trash2 } from "lucide-react";
import { CATALOGO_HERRAMIENTAS } from "@/config/calculadoraAhorro.catalogo";
import { AvisoCampo, claseBotonSec, claseEtiqueta, claseInput, Selector } from "./comun";

const normalizar = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const VISIBLES = 12;
// Las que se ven sin pulsar «Ver todas»: las más habituales en tiendas y negocios pequeños.
const DESTACADAS = ["apps_shopify_generica", "klaviyo", "judgeme", "whatsapp_masivo", "calendly", "zapier", "capcut", "metricool", "manychat", "typeform", "holded", "wix"];
const CATALOGO = [...CATALOGO_HERRAMIENTAS].sort((a, b) => {
  const i = (h) => (DESTACADAS.includes(h.id) ? DESTACADAS.indexOf(h.id) : DESTACADAS.length);
  return i(a) - i(b);
});

// L: idioma (ver idiomas.js). errores: los del paso al pulsar «Siguiente» (ver validar.js).
function Fila({ L, f, errores, costeAnual, onCambiar, onQuitar, enfocar }) {
  const { T, ui, leer } = L;
  const id = (c) => `rv-${c}-${f.uid}`;
  const nombreRef = useRef(null);
  useEffect(() => {
    if (enfocar) nombreRef.current?.focus();
  }, [enfocar]);
  const error = (c) => errores[`${c}-${f.uid}`];
  const precioMal = Boolean(error("precio")) || (f.precio !== "" && !(leer(f.precio) >= 0));
  const usuariosMal = Boolean(error("usuarios")) || (f.modelo === "por_usuario" && f.usuarios !== "" && !(Number.isInteger(leer(f.usuarios)) && leer(f.usuarios) >= 1));
  const nombreVisible = T.nombres?.[f.catalogoId] ?? (f.nombre || ui.sinNombre);

  return (
    <li className="rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
      <div className="flex items-start gap-2 mb-3">
        {f.catalogoId ? (
          <p className="flex-1 min-w-0 pt-2.5 font-semibold text-white break-words">{nombreVisible}</p>
        ) : (
          <div className="flex-1 min-w-0">
            <label htmlFor={id("nombre")} className={claseEtiqueta}>{ui.nombre}</label>
            <input ref={nombreRef} id={id("nombre")} type="text" maxLength={60} value={f.nombre} placeholder={ui.ejemploNombre} onChange={(e) => onCambiar({ nombre: e.target.value })} aria-required="true" aria-invalid={error("nombre") ? "true" : undefined} aria-describedby={error("nombre") ? id("error-nombre") : undefined} className={claseInput(error("nombre"))} />
            <AvisoCampo id={id("error-nombre")}>{error("nombre")}</AvisoCampo>
          </div>
        )}
        <button type="button" onClick={onQuitar} aria-label={`${ui.quitar} ${nombreVisible}`} className="flex-shrink-0 w-11 h-11 inline-flex items-center justify-center rounded-xl text-white/70 hover:text-white hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff]">
          <Trash2 aria-hidden="true" className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_auto] gap-3">
        <div>
          <label htmlFor={id("precio")} className={claseEtiqueta}>{ui.precio}</label>
          <div className="relative">
            <input
              id={id("precio")}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={f.precio}
              placeholder={ui.ponElTuyo}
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
          <label htmlFor={id("periodo")} className={claseEtiqueta}>{ui.cada}</label>
          <Selector id={id("periodo")} value={f.periodo} onChange={(e) => onCambiar({ periodo: e.target.value })}>
            <option value="mes">{ui.mes}</option>
            <option value="año">{ui.ano}</option>
          </Selector>
        </div>
        {f.modelo === "por_usuario" && (
          <div className="col-span-2 sm:col-span-1 sm:w-28">
            <label htmlFor={id("usuarios")} className={claseEtiqueta}>{ui.usuarios}</label>
            <input id={id("usuarios")} type="text" inputMode="numeric" autoComplete="off" value={f.usuarios} onChange={(e) => onCambiar({ usuarios: e.target.value })} aria-required="true" aria-invalid={usuariosMal ? "true" : undefined} aria-describedby={error("usuarios") ? id("error-usuarios") : undefined} className={`${claseInput(usuariosMal)} tabular-nums`} />
            <AvisoCampo id={id("error-usuarios")}>{error("usuarios")}</AvisoCampo>
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        {f.orientativo ? <span id={id("orientativo")} className="text-[#c9b0ff]">{ui.orientativo}</span> : <span />}
        <span className="text-white/65 tabular-nums">{L.euros(costeAnual)} {ui.alAno}</span>
      </div>
    </li>
  );
}

export default function PasoCuotas({ L, filas, costes, onAnadirCatalogo, onAnadirOtra, onCambiar, onQuitar, enfocarUid, errores = {} }) {
  const { T, ui } = L;
  const nombreDe = (h) => T.nombres?.[h.id] ?? h.nombre;
  const [busqueda, setBusqueda] = useState("");
  const [verTodas, setVerTodas] = useState(false);
  const anadidas = useMemo(() => new Set(filas.map((f) => f.catalogoId).filter(Boolean)), [filas]);
  const q = normalizar(busqueda.trim());
  const coincidencias = q ? CATALOGO.filter((h) => normalizar(nombreDe(h)).includes(q)) : CATALOGO;
  const chips = q || verTodas ? coincidencias : coincidencias.slice(0, VISIBLES);

  return (
    <div>
      <p className="text-white/75 mb-4">{T.herramienta.pasoCuotas.ayuda}</p>

      <label htmlFor="rv-busqueda" className={claseEtiqueta}>{ui.busca}</label>
      <div className="relative mb-3">
        <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
        <input id="rv-busqueda" type="search" autoComplete="off" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder={ui.ejemploBusqueda} aria-invalid={errores.cuotas ? "true" : undefined} aria-describedby={errores.cuotas ? "rv-error-cuotas" : undefined} className={`${claseInput(errores.cuotas)} pl-11`} />
      </div>
      <AvisoCampo id="rv-error-cuotas" className="-mt-1 mb-3">{errores.cuotas}</AvisoCampo>

      <ul className="flex flex-wrap gap-2 mb-3" aria-label={ui.frecuentes}>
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
                {nombreDe(h)}
              </button>
            </li>
          );
        })}
        {q && coincidencias.length === 0 && <li className="text-sm text-white/65 py-2">{ui.sinCoincidencias}</li>}
      </ul>
      <div className="flex flex-wrap gap-2 mb-5">
        {!q && !verTodas && CATALOGO_HERRAMIENTAS.length > VISIBLES && (
          <button type="button" onClick={() => setVerTodas(true)} className={claseBotonSec}>{ui.verTodas} ({CATALOGO_HERRAMIENTAS.length})</button>
        )}
        <button type="button" onClick={onAnadirOtra} className={claseBotonSec}>
          <Plus aria-hidden="true" className="w-4 h-4" />
          {T.herramienta.pasoCuotas.botonAnadir}
        </button>
      </div>

      {filas.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-white/65">{T.herramienta.pasoCuotas.vacio}</p>
      ) : (
        <ul className="space-y-3" aria-label={ui.tusCuotas}>
          {filas.map((f, i) => (
            <Fila key={f.uid} L={L} f={f} errores={errores} costeAnual={costes[i] || 0} enfocar={enfocarUid === f.uid} onCambiar={(c) => onCambiar(f.uid, c)} onQuitar={() => onQuitar(f.uid)} />
          ))}
        </ul>
      )}
    </div>
  );
}
