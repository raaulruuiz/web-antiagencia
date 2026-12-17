import React, { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CONFIG_CALCULADORA } from "@/config/calculadoraAhorro.config";
import { CATALOGO_HERRAMIENTAS } from "@/config/calculadoraAhorro.catalogo";
import { calcularAhorro, tramoAhorroMensual } from "@/lib/calculadoraAhorro/calcularAhorro";
import { construirPayload, decodificarEstado, formatoEuros, nuevaRef, resumenParaNotas } from "@/lib/calculadoraAhorro/compartir";
import { CALC_RESERVA_SLUG } from "@/lib/calculadoraAhorro/leads";
import PasoHerramientas, { pasoHerramientasValido } from "./PasoHerramientas";
import Resultados from "./Resultados";
import { Check, claseBoton, claseInput, Etiqueta, georgia, leerNumero, rubik, track } from "./ui";

// Calculadora de ahorro en software. modo="pagina" (con h1, para /calculadora-ahorro) o
// modo="bloque" (sin h1 ni envoltorio, para insertarla en otra página).
// El estado vive solo en memoria: nada en localStorage ni cookies, nada se envía hasta pulsar un CTA.

const TOTAL_PASOS = 4;
let contadorUid = 0;
const uid = () => `h${++contadorUid}`;

const estadoInicial = {
  paso: 0, // 0 = portada; 1 herramientas; 2 negocio; 3 lo que le gustaría tener; 4 resultados
  herramientas: [],
  ivaIncluido: CONFIG_CALCULADORA.preciosIncluyenIvaPorDefecto,
  sector: "",
  tamano: "",
  irrita: "",
  wishlist: [],
  wishlistTexto: "",
};

function nuevaHerramienta(item) {
  if (!item) {
    return { uid: uid(), catalogoId: null, nombre: "", categoria: "otra", modelo: "fijo", precio: "", periodo: "mes", usuarios: "1", crmSectorial: false, reemplazable: null, precioSinConfirmar: false, editandoNombre: true };
  }
  const tienePrecio = item.precioOrientativo !== null && item.precioOrientativo !== undefined;
  return {
    uid: uid(),
    catalogoId: item.id,
    nombre: item.nombre,
    categoria: item.categoria,
    modelo: item.modelo,
    precio: tienePrecio ? String(item.precioOrientativo).replace(".", ",") : "",
    periodo: item.periodo || "mes",
    usuarios: "1",
    crmSectorial: false,
    reemplazable: null,
    precioSinConfirmar: tienePrecio,
    editandoNombre: false,
  };
}

function reducer(estado, accion) {
  switch (accion.tipo) {
    case "paso":
      return { ...estado, paso: accion.paso };
    case "anadir":
      return { ...estado, herramientas: [...estado.herramientas, accion.nueva] };
    case "actualizar":
      return { ...estado, herramientas: estado.herramientas.map((h) => (h.uid === accion.uid ? { ...h, ...accion.cambios } : h)) };
    case "quitar":
      return { ...estado, herramientas: estado.herramientas.filter((h) => h.uid !== accion.uid) };
    case "campo":
      return { ...estado, [accion.campo]: accion.valor };
    case "wishlist": {
      const tiene = estado.wishlist.includes(accion.id);
      return { ...estado, wishlist: tiene ? estado.wishlist.filter((w) => w !== accion.id) : [...estado.wishlist, accion.id] };
    }
    // Vuelve a los % del config. No toca la casilla de CRM sectorial.
    case "restablecer-supuestos":
      return { ...estado, herramientas: estado.herramientas.map((h) => ({ ...h, reemplazable: null })) };
    case "cargar":
      return { ...estadoInicial, ...accion.estado, paso: 4 };
    case "reiniciar":
      return { ...estadoInicial, paso: 1 };
    default:
      return estado;
  }
}

function BarraTotal({ resultado, fija }) {
  const texto = `Hoy pagas ${formatoEuros(resultado.gastoActualMensual)} al mes (${formatoEuros(resultado.gastoActualAnual)} al año).`;
  const [anunciado, setAnunciado] = useState(texto);
  useEffect(() => {
    const t = setTimeout(() => setAnunciado(texto), 400);
    return () => clearTimeout(t);
  }, [texto]);
  return (
    <>
      <div
        className={`${fija ? "fixed bottom-0 inset-x-0 z-30 md:static md:z-auto" : ""} bg-white border-t-2 border-[#7000FF] md:border md:border-gray-200 md:border-l-4 md:border-l-[#7000FF] md:rounded-sm px-4 py-3 md:my-6 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] md:shadow-none`}
        style={rubik}
        aria-hidden="true"
      >
        <p className="text-base text-gray-900 text-center md:text-left">
          Hoy pagas <strong className="text-[#7000FF]">{formatoEuros(resultado.gastoActualMensual)}</strong> al mes{" "}
          <span className="text-gray-600">({formatoEuros(resultado.gastoActualAnual)} al año)</span>
        </p>
      </div>
      <p className="sr-only" aria-live="polite">{anunciado}</p>
    </>
  );
}

export default function CalculadoraAhorro({ modo = "pagina", config = CONFIG_CALCULADORA, catalogo = CATALOGO_HERRAMIENTAS }) {
  const [estado, dispatchBase] = useReducer(reducer, estadoInicial);
  const [mostrarErrores, setMostrarErrores] = useState(false);
  const [enfocarUid, setEnfocarUid] = useState(null);
  const [aviso, setAviso] = useState("");
  const [referencia] = useState(() => nuevaRef());
  const tituloRef = useRef(null);
  const primerRender = useRef(true);
  const navigate = useNavigate();

  // Envoltorio con la analítica de algunas acciones.
  const dispatch = (accion) => {
    if (accion.tipo === "anadir") {
      const nueva = nuevaHerramienta(accion.item);
      track("calc-herramienta-anadida", { categoria: nueva.categoria, origen: accion.item ? "catalogo" : "personalizada" });
      if (!accion.item) setEnfocarUid(nueva.uid);
      dispatchBase({ tipo: "anadir", nueva });
      return;
    }
    if (accion.tipo === "actualizar" && "crmSectorial" in accion.cambios && Object.keys(accion.cambios).length === 1) {
      track("calc-crm-sectorial", { marcado: accion.cambios.crmSectorial ? "si" : "no" });
    }
    dispatchBase(accion);
  };

  const resultado = useMemo(
    () =>
      calcularAhorro(
        {
          preciosIncluyenIva: estado.ivaIncluido,
          herramientas: estado.herramientas.map((h) => ({ ...h, precio: leerNumero(h.precio), usuarios: leerNumero(h.usuarios) })),
        },
        config,
      ),
    [estado.herramientas, estado.ivaIncluido, config],
  );

  // Vista y enlace compartido (#c=…).
  useEffect(() => {
    track("calc-vista", { modo });
    const m = window.location.hash.match(/^#c=([A-Za-z0-9_-]+)/);
    if (m) {
      const cargado = decodificarEstado(m[1], config);
      if (cargado && cargado.herramientas.length) {
        dispatchBase({ tipo: "cargar", estado: cargado });
        if (cargado.version !== config.version) setAviso("Este enlace se hizo con unos supuestos anteriores: lo he recalculado con los de ahora.");
      }
    }
  }, []);

  // Al cambiar de paso: foco al título del paso nuevo y evento.
  useEffect(() => {
    if (estado.paso >= 1) track("calc-paso", { paso: estado.paso });
    if (estado.paso === 4) {
      track("calc-resultado", {
        n_herramientas: estado.herramientas.length,
        tramo_ahorro_mensual: tramoAhorroMensual(resultado.ahorroMensual.base),
        tiene_wishlist: estado.wishlist.length || estado.wishlistTexto.trim() ? "si" : "no",
      });
    }
    if (primerRender.current) { primerRender.current = false; return; }
    if (estado.paso >= 1) {
      tituloRef.current?.focus();
      tituloRef.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }, [estado.paso]);

  const irA = (paso) => {
    setMostrarErrores(false);
    dispatch({ tipo: "paso", paso });
  };

  function siguienteDesdeHerramientas(e) {
    e?.preventDefault();
    if (!pasoHerramientasValido(estado.herramientas).ok) {
      setMostrarErrores(true);
      setTimeout(() => document.querySelector('[aria-invalid="true"], #calc-error-paso1')?.focus?.(), 0);
      return;
    }
    irA(2);
  }

  function terminarWishlist() {
    if (estado.wishlist.length || estado.wishlistTexto.trim()) track("calc-wishlist", { n_opciones: estado.wishlist.length });
    irA(4);
  }

  function agendar(origenPantalla) {
    track("calc-cta-reserva", { origen_pantalla: origenPantalla });
    if (!CALC_RESERVA_SLUG) {
      setAviso("Ahora mismo no puedo abrir la agenda desde aquí. Pide presupuesto y te escribo yo.");
      return;
    }
    const resumen = resumenParaNotas({ estado, resultado, config, ref: referencia });
    const payload = construirPayload({ estado, resultado, config, via: "reserva", ref: referencia });
    navigate(`/reservar/${encodeURIComponent(CALC_RESERVA_SLUG)}?origen=calculadora-ahorro&ref=${referencia}`, {
      state: { calculadora: { ref: referencia, resumen, payload } },
    });
  }

  function reiniciar() {
    if (window.location.hash.startsWith("#c=")) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setAviso("");
    dispatchBase({ tipo: "reiniciar" });
  }

  const Titulo = modo === "pagina" ? "h1" : "h2";
  const tituloPaso = (texto, opcional) => (
    <>
      <p className="text-sm font-bold text-[#7000FF] mb-2" style={rubik}>
        Paso {estado.paso} de {TOTAL_PASOS}{opcional ? " · opcional" : ""}
      </p>
      <h2 ref={tituloRef} tabIndex={-1} className="text-2xl md:text-3xl font-bold text-gray-900 mb-4 focus:outline-none" style={rubik}>{texto}</h2>
    </>
  );
  const progreso = (
    <div className="flex gap-1.5 mb-8" aria-hidden="true">
      {Array.from({ length: TOTAL_PASOS }, (_, i) => (
        <div key={i} className={`h-1.5 flex-1 rounded-sm ${i < estado.paso ? "bg-[#7000FF]" : "bg-gray-200"}`} />
      ))}
    </div>
  );
  const navegacion = (atras, siguiente) => (
    <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-8">
      {atras ? (
        <button type="button" onClick={atras} className={claseBoton(true)}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Atrás
        </button>
      ) : <span />}
      {siguiente}
    </div>
  );

  return (
    <div className={`text-gray-900 ${estado.paso === 1 ? "pb-20 md:pb-0" : ""}`} style={rubik}>
      {/* Portada */}
      {estado.paso === 0 && (
        <>
          <Titulo className="text-3xl md:text-5xl font-bold uppercase leading-tight mb-6">¿Cuánto podrías ahorrar al mes en software?</Titulo>
          <p className="text-lg md:text-xl text-gray-800 leading-loose mb-6" style={georgia}>
            Apunta las herramientas que pagas. Yo te estimo cuánto podrías ahorrar al mes si una parte las tuvieras hechas a medida con IA.
            También puedes decirme lo que te gustaría tener y no tienes. Sin registro y en un par de minutos.
          </p>
          <ul className="flex flex-col gap-3 mb-8 text-lg text-gray-800" style={georgia}>
            <Check><strong className="text-[#0067FD]">Sin registro.</strong> No te pido datos para ver el resultado.</Check>
            <Check><strong className="text-[#0067FD]">Es una estimación.</strong> Los porcentajes son de partida; los ajustas tú.</Check>
            <Check><strong className="text-[#0067FD]">Sin truco.</strong> Aquí no verás lo que costaría hacerlo: eso lo vemos juntos, si te encaja.</Check>
          </ul>
          <button type="button" onClick={() => { track("calc-inicio"); irA(1); }} className={claseBoton(false)}>
            Empezar <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </>
      )}

      {estado.paso > 0 && modo === "pagina" && (
        <p className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-4">
          <Titulo className="inline">Calculadora de ahorro en software</Titulo>
        </p>
      )}

      {estado.paso > 0 && progreso}

      {aviso && (
        <p className="text-sm text-gray-800 border-l-4 border-[#7000FF] pl-4 py-1 mb-6" role="status">{aviso}</p>
      )}

      {estado.paso === 1 && (
        <form onSubmit={siguienteDesdeHerramientas} noValidate>
          {tituloPaso("¿Qué herramientas pagas?")}
          <PasoHerramientas
            estado={estado}
            dispatch={dispatch}
            config={config}
            catalogo={catalogo}
            resultado={resultado}
            mostrarErrores={mostrarErrores}
            enfocarUid={enfocarUid}
          />
          <BarraTotal resultado={resultado} fija />
          {navegacion(
            () => irA(0),
            <button type="submit" className={claseBoton(false)}>Siguiente <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>,
          )}
        </form>
      )}

      {estado.paso === 2 && (
        <form onSubmit={(e) => { e.preventDefault(); irA(3); }} noValidate>
          {tituloPaso("Cuéntame un poco de tu negocio")}
          <p className="text-lg text-gray-700 leading-relaxed mb-6" style={georgia}>Con esto personalizo lo que te digo después. No cambia las cuentas.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <Etiqueta htmlFor="calc-sector">¿En qué sector estás?</Etiqueta>
              <select id="calc-sector" value={estado.sector} onChange={(e) => dispatch({ tipo: "campo", campo: "sector", valor: e.target.value })} className={claseInput(false)}>
                <option value="">Elige una opción</option>
                {config.sectores.map((s) => <option key={s.id} value={s.id}>{s.etiqueta}</option>)}
              </select>
            </div>
            <div>
              <Etiqueta htmlFor="calc-tamano">¿Cuántas personas sois?</Etiqueta>
              <select id="calc-tamano" value={estado.tamano} onChange={(e) => dispatch({ tipo: "campo", campo: "tamano", valor: e.target.value })} className={claseInput(false)}>
                <option value="">Elige una opción</option>
                {config.tamanos.map((t) => <option key={t.id} value={t.id}>{t.etiqueta}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <Etiqueta htmlFor="calc-irrita" opcional>¿Cuál te irrita más pagar?</Etiqueta>
              <input id="calc-irrita" type="text" maxLength={200} value={estado.irrita} onChange={(e) => dispatch({ tipo: "campo", campo: "irrita", valor: e.target.value })} className={claseInput(false)} />
            </div>
          </div>
          {navegacion(
            () => irA(1),
            <button type="submit" className={claseBoton(false)}>Siguiente <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>,
          )}
        </form>
      )}

      {estado.paso === 3 && (
        <form onSubmit={(e) => { e.preventDefault(); terminarWishlist(); }} noValidate>
          {tituloPaso("Lo que te gustaría tener y no tienes porque es caro", true)}
          <p className="text-lg text-gray-700 leading-relaxed mb-6" style={georgia}>
            Esto es opcional. Si hay algo que te vendría bien y no lo tienes (porque sale caro o no encuentras nada que encaje), márcalo. No
            pongo precios: solo lo tengo en cuenta para la conversación.
          </p>
          <fieldset>
            <legend className="sr-only">Lo que te gustaría tener</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {config.wishlistOpciones.map((o) => {
                const marcada = estado.wishlist.includes(o.id);
                return (
                  <label
                    key={o.id}
                    className={`flex items-center gap-3 min-h-[52px] px-4 border rounded-sm cursor-pointer focus-within:ring-2 focus-within:ring-[#0067FD]/40 ${
                      marcada ? "border-[#7000FF] bg-[#7000FF]/5 font-bold" : "border-gray-300"
                    }`}
                  >
                    <input type="checkbox" checked={marcada} onChange={() => dispatch({ tipo: "wishlist", id: o.id })} className="w-5 h-5 accent-[#7000FF] flex-shrink-0" />
                    {o.etiqueta}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-5">
            <Etiqueta htmlFor="calc-deseo-libre" opcional>Otra cosa que te gustaría tener</Etiqueta>
            <textarea id="calc-deseo-libre" rows={2} maxLength={300} value={estado.wishlistTexto} onChange={(e) => dispatch({ tipo: "campo", campo: "wishlistTexto", valor: e.target.value })} className={claseInput(false)} />
          </div>
          {navegacion(
            () => irA(2),
            <div className="flex flex-col sm:flex-row gap-3">
              {!estado.wishlist.length && !estado.wishlistTexto.trim() && (
                <button type="button" onClick={() => irA(4)} className={claseBoton(true)}>Continuar sin esto</button>
              )}
              <button type="submit" className={claseBoton(false)}>Ver mi resultado <ArrowRight className="w-4 h-4" aria-hidden="true" /></button>
            </div>,
          )}
        </form>
      )}

      {estado.paso === 4 && (
        <>
          <Resultados
            estado={estado}
            resultado={resultado}
            config={config}
            dispatch={dispatch}
            tituloRef={tituloRef}
            referencia={referencia}
            onAgendar={agendar}
            puedeAgendar={!!CALC_RESERVA_SLUG}
            onReiniciar={reiniciar}
          />
          <div className="mt-8">
            <button type="button" onClick={() => irA(3)} className={claseBoton(true)}>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Atrás
            </button>
          </div>
        </>
      )}
    </div>
  );
}
