import React, { useRef, useState } from "react";
import { Link2, RotateCcw, SlidersHorizontal } from "lucide-react";
import { formatoEuros, codificarEstado } from "@/lib/calculadoraAhorro/compartir";
import FormularioPresupuesto from "./FormularioPresupuesto";
import { Aviso, claseBoton, claseEnlace, georgia, rubik, track } from "./ui";

const pct = (v) => `${Math.round((Number.isFinite(v) ? v : 0) * 100)} %`;

// Euros sin decimales, salvo que el rango sea tan estrecho que redondear lo iguale.
function useFormatoRango(a, b) {
  const estrecho = Math.round(a) === Math.round(b) && Math.abs(a - b) >= 0.05;
  return (v) => formatoEuros(v, estrecho ? 1 : 0);
}

function listaTexto(items) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

function PanelSupuestos({ estado, resultado, config, dispatch, panelRef }) {
  return (
    <details
      ref={panelRef}
      className="border border-gray-200 rounded-sm my-8 group"
      onToggle={(e) => { if (e.currentTarget.open) track("calc-ajustes-abiertos"); }}
      onKeyDown={(e) => { if (e.key === "Escape" && e.currentTarget.open) { e.currentTarget.open = false; e.currentTarget.querySelector("summary")?.focus(); } }}
    >
      <summary className="cursor-pointer list-none flex items-center gap-2 min-h-[44px] px-4 py-3 font-bold text-gray-900 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0067FD]">
        <SlidersHorizontal className="w-4 h-4 text-[#7000FF]" aria-hidden="true" />
        Ver cómo lo calculo y ajustar supuestos
        <span aria-hidden="true" className="ml-auto text-gray-500 group-open:rotate-180 motion-reduce:transition-none transition-transform">▾</span>
      </summary>
      <div className="px-4 pb-5 pt-1">
        <p className="text-gray-700 mb-2 leading-relaxed" style={georgia}>
          Estos porcentajes son hipótesis mías de partida, no datos de mercado. Cámbialos y mira cómo se mueve el ahorro.
        </p>
        <p className="text-sm text-gray-600 mb-5">
          El rango sale de aplicar a cada porcentaje un escenario prudente (×{config.escenarios.prudente}) y otro optimista
          (×{config.escenarios.optimista}, como mucho el 100 %).
        </p>
        <ul className="flex flex-col gap-5">
          {estado.herramientas.map((h, i) => {
            const r = resultado.herramientas[i];
            const valor = Math.round(r.reemplazable * 100);
            const idSlider = `calc-slider-${h.uid}`;
            return (
              <li key={h.uid}>
                <label htmlFor={idSlider} className="block text-sm text-gray-900 mb-1">
                  <strong>{h.nombre || `Herramienta ${i + 1}`}</strong>: parte de esta suscripción que se podría sustituir:{" "}
                  <strong className="text-[#7000FF]">{h.crmSectorial ? "0 %" : `${valor} %`}</strong>
                </label>
                <input
                  id={idSlider}
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={h.crmSectorial ? 0 : valor}
                  disabled={h.crmSectorial}
                  aria-valuetext={h.crmSectorial ? "0 %, lo vemos en la llamada" : `${valor} %`}
                  aria-describedby={h.crmSectorial ? `${idSlider}-nota` : undefined}
                  onChange={(e) => dispatch({ tipo: "actualizar", uid: h.uid, cambios: { reemplazable: Number(e.target.value) / 100 } })}
                  className="w-full h-11 accent-[#7000FF] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                />
                {h.crmSectorial && (
                  <p id={`${idSlider}-nota`} className="text-sm text-gray-600">Esta no la cuento en el número. Lo vemos en la llamada.</p>
                )}
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={() => dispatch({ tipo: "restablecer-supuestos" })} className={`${claseBoton(true)} mt-6`}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" /> Restablecer supuestos
        </button>
      </div>
    </details>
  );
}

export default function Resultados({ estado, resultado, config, dispatch, tituloRef, referencia, onAgendar, puedeAgendar, onReiniciar }) {
  const [verFormulario, setVerFormulario] = useState(false);
  const [copiado, setCopiado] = useState("");
  const [enlaceManual, setEnlaceManual] = useState("");
  const panelRef = useRef(null);
  const formRef = useRef(null);

  const { ahorroMensual: m, ahorroAnual: a } = resultado;
  const fm = useFormatoRango(m.prudente, m.optimista);
  const etiquetaDe = (lista, id) => lista.find((o) => o.id === id)?.etiqueta;
  const sector = etiquetaDe(config.sectores, estado.sector);
  const tamano = etiquetaDe(config.tamanos, estado.tamano);
  const deseos = [
    ...estado.wishlist.map((id) => etiquetaDe(config.wishlistOpciones, id)).filter(Boolean),
    ...(estado.wishlistTexto.trim() ? [estado.wishlistTexto.trim()] : []),
  ];
  const bajo = m.base < (config.mensajeAhorroBajoPorDebajoDe ?? 0) || Math.round(m.base) === 0;
  const cero = Math.round(m.base) === 0;
  const anchoAhorro = resultado.gastoActualMensual > 0 ? Math.min(100, (m.base / resultado.gastoActualMensual) * 100) : 0;

  async function copiarEnlace() {
    const url = `${window.location.origin}${window.location.pathname}#c=${codificarEstado(estado, config.version)}`;
    track("calc-compartir");
    try {
      await navigator.clipboard.writeText(url);
      setCopiado("Enlace copiado. No lleva tus datos personales.");
      setEnlaceManual("");
    } catch {
      setEnlaceManual(url);
      setCopiado("No he podido copiarlo solo. Cópialo de aquí abajo (no lleva tus datos personales).");
    }
  }

  function abrirSupuestos() {
    if (panelRef.current) {
      panelRef.current.open = true;
      panelRef.current.querySelector("summary")?.focus();
    }
  }

  function abrirFormulario() {
    setVerFormulario(true);
    setTimeout(() => {
      const t = document.getElementById("calc-presupuesto-titulo");
      t?.focus();
      t?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }, 0);
  }

  return (
    <div style={rubik}>
      <h2 ref={tituloRef} tabIndex={-1} className="text-2xl md:text-3xl font-bold text-gray-900 uppercase mb-2 focus:outline-none">
        Esto es lo que podrías ahorrar al mes
      </h2>
      {(sector || tamano) && (
        <p className="text-gray-600 mb-6">
          Para {[sector && `un negocio de ${sector.toLowerCase()}`, tamano && `de ${tamano.toLowerCase()}`].filter(Boolean).join(" ")}, con lo que has apuntado:
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
        <div className="border-2 border-[#7000FF] rounded-sm p-5 md:p-6">
          <p className="text-sm font-bold uppercase tracking-wide text-gray-600 mb-1">Podrías ahorrar</p>
          <p className="text-4xl md:text-5xl font-extrabold text-[#7000FF] leading-tight">
            {fm(m.base)} <span className="text-xl md:text-2xl font-bold">al mes</span>
          </p>
          <p className="text-base text-gray-800 mt-2">Entre {fm(m.prudente)} y {fm(m.optimista)} al mes</p>
          <p className="text-sm text-gray-600 mt-2">
            Al año serían unos {formatoEuros(a.base)} (entre {formatoEuros(a.prudente)} y {formatoEuros(a.optimista)}).
          </p>
        </div>
        <div className="border border-gray-300 rounded-sm p-5 md:p-6 bg-gray-50">
          <p className="text-sm font-bold uppercase tracking-wide text-gray-600 mb-1">Hoy pagas</p>
          <p className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
            {formatoEuros(resultado.gastoActualMensual)} <span className="text-lg md:text-xl">al mes</span>
          </p>
          <p className="text-base text-gray-700 mt-2">{formatoEuros(resultado.gastoActualAnual)} al año</p>
        </div>
      </div>

      {/* Mini gráfico: solo las dos magnitudes. Las cifras ya están en texto arriba. */}
      <figure className="mb-8" aria-label={`Comparación: hoy pagas ${formatoEuros(resultado.gastoActualMensual)} al mes; ahorro estimado ${fm(m.base)} al mes.`}>
        <div className="flex flex-col gap-2" aria-hidden="true">
          <div className="flex items-center gap-3">
            <span className="w-28 text-sm text-gray-600 flex-shrink-0">Hoy pagas</span>
            <div className="flex-1 h-4 bg-gray-300 rounded-sm" />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-28 text-sm text-gray-600 flex-shrink-0">Ahorro estimado</span>
            <div className="flex-1 h-4 bg-gray-100 rounded-sm">
              <div className="h-4 bg-[#7000FF] rounded-sm" style={{ width: `${anchoAhorro}%` }} />
            </div>
          </div>
        </div>
      </figure>

      {bajo && (
        <Aviso>
          <p className="text-lg text-gray-900 leading-relaxed" style={georgia}>
            <strong>Con lo que has apuntado, el ahorro en suscripciones {cero ? "sale a cero" : "sale bajo"}.</strong> No pasa nada: a veces lo
            interesante no es dejar de pagar lo de ahora, sino construir lo que te falta. Lo vemos en una llamada, sin compromiso.
          </p>
          {deseos.length > 0 && (
            <p className="text-lg text-gray-900 leading-relaxed mt-2" style={georgia}>
              Además, me has dicho que te gustaría tener {listaTexto(deseos.map((d) => d.toLowerCase()))}. Eso también lo podemos mirar.
            </p>
          )}
        </Aviso>
      )}

      {resultado.filasPrecioSinConfirmar > 0 && (
        <p className="text-sm text-gray-800 bg-[#7000FF]/5 border border-[#7000FF]/30 rounded-sm px-4 py-3 mb-6">
          Has dejado <strong>{resultado.filasPrecioSinConfirmar} {resultado.filasPrecioSinConfirmar === 1 ? "herramienta" : "herramientas"} con precio orientativo</strong>. Pon el de tu factura para afinar.
        </p>
      )}

      <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">Herramienta por herramienta</h3>
      <ul className="flex flex-col divide-y divide-gray-200 border-y border-gray-200 mb-8">
        {resultado.herramientas.map((h, i) => (
          <li key={estado.herramientas[i].uid} className="py-3 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-1 md:gap-4">
            <div>
              <p className="font-bold text-gray-900">{h.nombre || `Herramienta ${i + 1}`}</p>
              <p className="text-sm text-gray-600">
                {formatoEuros(h.costeMensual)} al mes ({formatoEuros(h.costeAnual)} al año)
                {h.precioSinConfirmar && " · precio orientativo"}
              </p>
            </div>
            <div className="md:text-right">
              {h.etiqueta ? (
                <p className="text-sm font-bold text-gray-700">{h.etiqueta === "lo vemos en la llamada" ? "Lo vemos en la llamada." : `${h.etiqueta}.`} <span className="font-normal">0 €</span></p>
              ) : (
                <>
                  <p className="text-sm text-gray-700">Podrías sustituir cerca de un {pct(h.reemplazable)}.</p>
                  <p className="font-bold text-[#7000FF]">{formatoEuros(h.ahorroMensual.base)} al mes</p>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      {deseos.length > 0 && (
        <section className="mb-8" aria-labelledby="calc-deseos">
          <h3 id="calc-deseos" className="text-xl md:text-2xl font-bold text-gray-900 mb-3">Además, esto también se puede construir</h3>
          <ul className="flex flex-col gap-2">
            {deseos.map((d) => (
              <li key={d} className="flex items-start gap-3">
                <span aria-hidden="true" className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-full bg-[#0067FD] text-white text-xs font-bold flex items-center justify-center">✓</span>
                <span className="text-gray-800">{d}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-lg text-gray-800 leading-loose mb-2" style={georgia}>
        Esto estima el ahorro en las suscripciones que ya pagas, con porcentajes de partida que puedes cambiar. No es un presupuesto y no
        incluye lo que costaría construirlo.
      </p>

      <Aviso>
        <p className="text-lg text-gray-900 leading-relaxed" style={georgia}>
          <strong>Ojo: esto es una estimación, no un presupuesto.</strong> Los porcentajes de ahorro son supuestos míos de partida; los precios
          de las herramientas son orientativos hasta que pongas los tuyos. Tu caso real puede salir mejor o peor. Lo que sí hago es revisarlo
          contigo con tus facturas delante, y mirar también lo que te gustaría tener y todavía no tienes.
        </p>
      </Aviso>

      <PanelSupuestos estado={estado} resultado={resultado} config={config} dispatch={dispatch} panelRef={panelRef} />

      <div className="flex flex-wrap gap-x-6 gap-y-1 mb-2">
        <button type="button" onClick={abrirSupuestos} className={claseEnlace}>
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" /> Ajustar supuestos
        </button>
        <button type="button" onClick={copiarEnlace} className={claseEnlace}>
          <Link2 className="w-4 h-4" aria-hidden="true" /> Copiar enlace con mi cálculo
        </button>
        <button type="button" onClick={onReiniciar} className={claseEnlace}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" /> Empezar de nuevo
        </button>
      </div>
      <p className="text-sm text-gray-700 min-h-[1.25rem]" aria-live="polite">{copiado}</p>
      {enlaceManual && (
        <input readOnly value={enlaceManual} onFocus={(e) => e.target.select()} aria-label="Enlace con tu cálculo" className="w-full mt-2 border border-gray-300 rounded-sm px-3 py-2 text-sm" />
      )}

      <section className="mt-10 pt-8 border-t border-gray-200" aria-labelledby="calc-cta">
        <h2 id="calc-cta" className="text-2xl md:text-3xl font-bold text-gray-900 uppercase mb-3">¿Lo miramos juntos?</h2>
        <p className="text-lg text-gray-800 leading-loose mb-6" style={georgia}>
          Si quieres, repasamos lo que pagas, lo que se puede sustituir y lo que te gustaría tener. Sin rodeos.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <button type="button" onClick={() => onAgendar("resultados")} className={claseBoton(false)}>Agendar una llamada</button>
          <button type="button" onClick={abrirFormulario} aria-expanded={verFormulario} aria-controls="calc-presupuesto" className={claseBoton(true)}>
            Pedir presupuesto
          </button>
        </div>
        {!puedeAgendar && import.meta.env.DEV && (
          <p className="text-sm text-orange-700 mt-3">Modo prueba (solo en local): falta el tipo de reserva (VITE_CALC_RESERVA_SLUG).</p>
        )}
        {verFormulario && (
          <div id="calc-presupuesto" ref={formRef} className="mt-8 pt-6 border-t border-gray-200 relative">
            <FormularioPresupuesto estado={estado} resultado={resultado} config={config} referencia={referencia} onAgendar={onAgendar} puedeAgendar={puedeAgendar} />
          </div>
        )}
      </section>
    </div>
  );
}
