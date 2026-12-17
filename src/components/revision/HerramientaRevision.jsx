import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Building2, ChevronUp, Clock, CreditCard, Loader2, Lock } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import { CONFIG_CALCULADORA } from "@/config/calculadoraAhorro.config";
import { CONFIG_REVISION } from "@/config/revisionCostes.config";
import { calcularAhorro, tramoAhorroMensual } from "@/lib/calculadoraAhorro/calcularAhorro";
import { calcularHoras } from "@/lib/revisionCostes/calcularHoras";
import { Marco, NumeroAnimado, Selector, claseBoton, claseBotonSec, claseEtiqueta, claseInput, enviarRevision, euros, idCorto, numero, track } from "./comun";
import PasoCuotas, { leerDecimal, precioATexto } from "./PasoCuotas";
import PasoHoras from "./PasoHoras";
import ResultadoRevision from "./ResultadoRevision";

const H = T.herramienta;
const PESTANAS = [
  { id: "cuotas", titulo: H.pasoCuotas.titulo, Icono: CreditCard },
  { id: "horas", titulo: H.pasoHoras.titulo, Icono: Clock },
  { id: "negocio", titulo: H.pasoNegocio.titulo, Icono: Building2 },
];
const horasHoras = (n) => `${numero(n)} h`;
const tramoHoras = (h) => (h <= 0 ? "0" : h < 100 ? "<100" : h <= 500 ? "100-500" : h <= 1000 ? "500-1000" : ">1000");
let contadorUid = 0;

function Cifras({ calculo, compacto = false }) {
  const { gastoAnual, gastoMensual, horasAnuales, valorHoras, ahorroMin, ahorroMax } = calculo;
  const grande = compacto ? "text-2xl" : "text-3xl xl:text-4xl";
  return (
    <dl className="space-y-4">
      <div>
        <dt className="text-[11px] uppercase tracking-[0.18em] text-white/65">Cuotas al año</dt>
        <dd className={`${grande} font-bold leading-tight`}><NumeroAnimado valor={gastoAnual} className="rv-degradado" /></dd>
        <dd className="text-xs text-white/60 tabular-nums">{euros(gastoMensual)} al mes</dd>
      </div>
      <div className="h-px bg-gradient-to-r from-white/15 to-transparent" />
      <div>
        <dt className="text-[11px] uppercase tracking-[0.18em] text-white/65">Horas al año a mano</dt>
        <dd className={`${grande} font-bold leading-tight text-white`}><NumeroAnimado valor={horasAnuales} formato={horasHoras} /></dd>
        <dd className="text-xs text-white/60 tabular-nums">Valen <NumeroAnimado valor={valorHoras} /></dd>
      </div>
      <div className="h-px bg-gradient-to-r from-white/15 to-transparent" />
      <div>
        <dt className="text-[11px] uppercase tracking-[0.18em] text-white/65">Podrías ahorrar en cuotas</dt>
        <dd className="text-xl font-bold leading-tight text-white tabular-nums">
          <NumeroAnimado valor={ahorroMin} /> <span className="text-white/50 font-normal">–</span> <NumeroAnimado valor={ahorroMax} />
        </dd>
        <dd className="text-xs text-white/60">al año</dd>
      </div>
    </dl>
  );
}

export default function HerramientaRevision({ email, desbloqueada, onIrAlFormulario }) {
  const [pestana, setPestana] = useState("cuotas");
  const [filas, setFilas] = useState([]);
  const [enfocarUid, setEnfocarUid] = useState(null);
  const [horas, setHoras] = useState({});
  const [otra, setOtra] = useState({ nombre: "", horas: "" });
  const [eurosHora, setEurosHora] = useState(String(CONFIG_REVISION.eurosHoraPorDefecto));
  const [sector, setSector] = useState("");
  const [tamano, setTamano] = useState("");
  const [tareaOdia, setTareaOdia] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState(null);
  const [barraAbierta, setBarraAbierta] = useState(false);
  const [enVista, setEnVista] = useState(false);
  const seccionRef = useRef(null);
  const tabsRef = useRef([]);
  // Último paquete enviado: si no ha cambiado nada, no se manda otro email igual.
  const ultimoEnvio = useRef("");

  useEffect(() => {
    const el = seccionRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setEnVista(e.isIntersecting), { rootMargin: "-30% 0px -20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ahorro = useMemo(
    () =>
      calcularAhorro(
        {
          // El precio va ya leído: calcularAhorro tomaría «1.200» por 1,2 €.
          herramientas: filas.map((f) => ({ nombre: f.nombre, categoria: f.categoria, modelo: f.modelo, precio: leerDecimal(f.precio), periodo: f.periodo, usuarios: f.usuarios, crmSectorial: false })),
          preciosIncluyenIva: false,
        },
        CONFIG_CALCULADORA,
      ),
    [filas],
  );

  const tareas = useMemo(() => {
    const lista = CONFIG_REVISION.tareas.map((t) => ({ id: t.id, nombre: t.nombre, automatizable: t.automatizable, horasSemana: horas[t.id] ?? "" }));
    if (leerDecimal(otra.horas) > 0) lista.push({ id: "otra", nombre: otra.nombre.trim() || "Otra tarea", automatizable: CONFIG_REVISION.automatizablePersonalizada, horasSemana: otra.horas });
    return lista;
  }, [horas, otra]);

  const valorHora = Math.max(0, leerDecimal(eurosHora) || 0);
  const horasCalc = useMemo(() => calcularHoras(tareas, { eurosHora: valorHora, semanasLaborables: CONFIG_REVISION.semanasLaborables }), [tareas, valorHora]);

  const calculo = {
    gastoAnual: ahorro.gastoActualAnual,
    gastoMensual: ahorro.gastoActualMensual,
    ahorroMin: ahorro.ahorroAnual.prudente,
    ahorroMax: ahorro.ahorroAnual.optimista,
    horasAnuales: horasCalc.horasAnuales,
    valorHoras: horasCalc.valorAnual,
  };

  const anadirCatalogo = (h) => {
    if (filas.some((f) => f.catalogoId === h.id)) return;
    setFilas((fs) => [...fs, { uid: ++contadorUid, catalogoId: h.id, nombre: h.nombre, categoria: h.categoria, modelo: h.modelo, precio: precioATexto(h.precioOrientativo), periodo: h.periodo || "mes", usuarios: "1", orientativo: h.precioOrientativo !== null }]);
    track("revision-herramienta-anadida", { herramienta: h.id });
  };
  const anadirOtra = () => {
    const uid = ++contadorUid;
    setFilas((fs) => [...fs, { uid, catalogoId: null, nombre: "", categoria: "otra", modelo: "fijo", precio: "", periodo: "mes", usuarios: "1", orientativo: false }]);
    setEnfocarUid(uid);
    track("revision-herramienta-anadida", { herramienta: "otra" });
  };
  const cambiarFila = (uid, c) => setFilas((fs) => fs.map((f) => (f.uid === uid ? { ...f, ...c } : f)));
  const quitarFila = (uid) => setFilas((fs) => fs.filter((f) => f.uid !== uid));

  const teclaTab = (e, i) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const j = (i + d + PESTANAS.length) % PESTANAS.length;
    setPestana(PESTANAS[j].id);
    tabsRef.current[j]?.focus();
  };

  const verResultado = async () => {
    if (enviando) return;
    setEnviando(true);
    setError("");
    const ref = resultado?.ref || idCorto();
    const etiqueta = (lista, id) => lista.find((x) => x.id === id)?.etiqueta || "";
    const resumen = {
      gastoAnual: Math.round(calculo.gastoAnual),
      gastoMensual: Math.round(calculo.gastoMensual),
      ahorroAnualMin: Math.round(calculo.ahorroMin),
      ahorroAnualMax: Math.round(calculo.ahorroMax),
      horasAnuales: Math.round(calculo.horasAnuales),
      valorHorasAnual: Math.round(calculo.valorHoras),
      eurosHora: valorHora,
      sector: etiqueta(CONFIG_CALCULADORA.sectores, sector),
      tamano: etiqueta(CONFIG_CALCULADORA.tamanos, tamano),
      tareaQueMasOdia: tareaOdia.trim().slice(0, 120),
      herramientas: ahorro.herramientas.map((h) => ({ nombre: h.nombre || "Sin nombre", costeAnual: Math.round(h.costeAnual) })),
      tareas: horasCalc.filas.filter((f) => f.horasAnuales > 0).map((f) => ({ nombre: f.nombre, horasAnuales: Math.round(f.horasAnuales) })),
    };
    const firma = JSON.stringify({ email, resumen });
    if (resultado && firma === ultimoEnvio.current) {
      setEnviando(false);
      setBarraAbierta(false);
      setResultado((x) => ({ ...x }));
      return;
    }
    const r = await enviarRevision({ fase: "revision", email, acepta: true, ref, web: "", resumen });
    setEnviando(false);
    if (!r.ok) {
      setError(r.error === "red" ? T.errores.red : T.errores.servidor);
      return;
    }
    track("revision-resultado", {
      gasto: tramoAhorroMensual(calculo.gastoMensual),
      ahorro: tramoAhorroMensual(calculo.ahorroMax / 12),
      horas: tramoHoras(calculo.horasAnuales),
      herramientas: filas.length,
    });
    setBarraAbierta(false);
    ultimoEnvio.current = firma;
    const d = r.datos || {};
    setResultado({ ...resumen, ref, nombreTareaTop: horasCalc.tareaTop?.nombre || "", informe: d.informe === true || d.informeEnviado === true || d.enviado === true });
  };

  const botonResultado = (extra = "") => (
    <button type="button" onClick={verResultado} disabled={enviando || !desbloqueada} className={`${claseBoton} w-full ${extra}`}>
      {enviando && <Loader2 aria-hidden="true" className="w-5 h-5 animate-spin" />}
      {H.botonCalcular}
      {!enviando && <ArrowRight aria-hidden="true" className="w-5 h-5" />}
    </button>
  );
  const indice = PESTANAS.findIndex((p) => p.id === pestana);
  const siguiente = PESTANAS[indice + 1];

  return (
    <section ref={seccionRef} id="herramienta" aria-labelledby="herramienta-titulo" className="relative scroll-mt-4 px-5 py-16 sm:py-24 pb-32 lg:pb-24">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8fb8ff] mb-3">{desbloqueada ? "Desbloqueada" : "Bloqueada"}</p>
          <h2 id="herramienta-titulo" tabIndex={-1} className="text-3xl sm:text-5xl font-bold leading-[1.05] mb-4 focus:outline-none">{H.titulo}</h2>
          <p className="text-lg text-white/75 leading-relaxed">{H.intro}</p>
        </div>

        <div className="relative">
          <AnimatePresence>
            {!desbloqueada && (
              <motion.div
                key="candado"
                initial={false}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0 z-20 flex items-start justify-center pt-16 sm:pt-28 px-4"
              >
                <Marco className="w-full max-w-sm shadow-[0_20px_60px_-20px_rgba(112,0,255,.7)]" interior="p-6 text-center">
                  <span className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-[#0067FD] to-[#7000FF] shadow-[0_0_30px_rgba(0,103,253,.5)]">
                    <Lock aria-hidden="true" className="w-6 h-6 text-white" />
                  </span>
                  <p className="text-white font-semibold mb-1">Se desbloquea con tu email</p>
                  <p className="text-sm text-white/70 mb-5">{T.hero.microcopy}</p>
                  <button type="button" onClick={onIrAlFormulario} className={`${claseBoton} w-full`}>{T.hero.botonEmail}</button>
                </Marco>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            {...(desbloqueada ? {} : { inert: "", "aria-hidden": "true" })}
            className={`grid lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start transition duration-500 motion-reduce:transition-none ${desbloqueada ? "" : "opacity-35 blur-[2px] pointer-events-none select-none"}`}
          >
            <Marco interior="p-4 sm:p-6">
              <div role="tablist" aria-label={H.titulo} className="grid grid-cols-3 gap-1.5 p-1.5 mb-6 rounded-2xl bg-black/30 border border-white/[0.07]">
                {PESTANAS.map((p, i) => {
                  const activa = p.id === pestana;
                  return (
                    <button
                      key={p.id}
                      ref={(el) => (tabsRef.current[i] = el)}
                      id={`rv-tab-${p.id}`}
                      role="tab"
                      type="button"
                      aria-selected={activa}
                      aria-controls={activa ? `rv-panel-${p.id}` : undefined}
                      tabIndex={activa ? 0 : -1}
                      onClick={() => setPestana(p.id)}
                      onKeyDown={(e) => teclaTab(e, i)}
                      className={`relative min-h-[56px] px-1.5 sm:px-3 py-2 rounded-xl text-[13px] sm:text-sm font-medium leading-tight flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] transition motion-reduce:transition-none ${
                        activa ? "text-white" : "text-white/65 hover:text-white hover:bg-white/[0.05]"
                      }`}
                    >
                      {activa && <motion.span layoutId="rv-tab-activa" className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#0067FD]/35 to-[#7000FF]/35 border border-white/15" transition={{ duration: 0.3 }} />}
                      <span className="relative text-[10px] tabular-nums text-[#8fb8ff] sm:hidden">0{i + 1}</span>
                      <p.Icono aria-hidden="true" className="relative hidden sm:block w-4 h-4 flex-shrink-0" />
                      <span className="relative">{p.titulo}</span>
                    </button>
                  );
                })}
              </div>

              <div id={`rv-panel-${pestana}`} role="tabpanel" aria-labelledby={`rv-tab-${pestana}`}>
                <h3 className="text-xl sm:text-2xl font-bold mb-2">{PESTANAS[indice].titulo}</h3>
                {pestana === "cuotas" && (
                  <PasoCuotas filas={filas} costes={ahorro.herramientas.map((h) => h.costeAnual)} onAnadirCatalogo={anadirCatalogo} onAnadirOtra={anadirOtra} onCambiar={cambiarFila} onQuitar={quitarFila} enfocarUid={enfocarUid} />
                )}
                {pestana === "horas" && (
                  <PasoHoras horas={horas} onHoras={(id, v) => setHoras((h) => ({ ...h, [id]: v }))} otra={otra} onOtra={(c) => setOtra((o) => ({ ...o, ...c }))} eurosHora={eurosHora} onEurosHora={setEurosHora} />
                )}
                {pestana === "negocio" && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="rv-sector" className={claseEtiqueta}>{H.pasoNegocio.sector}</label>
                      <Selector id="rv-sector" value={sector} onChange={(e) => setSector(e.target.value)}>
                        <option value="">Elige…</option>
                        {CONFIG_CALCULADORA.sectores.map((s) => <option key={s.id} value={s.id}>{s.etiqueta}</option>)}
                      </Selector>
                    </div>
                    <div>
                      <label htmlFor="rv-tamano" className={claseEtiqueta}>{H.pasoNegocio.tamano}</label>
                      <Selector id="rv-tamano" value={tamano} onChange={(e) => setTamano(e.target.value)}>
                        <option value="">Elige…</option>
                        {CONFIG_CALCULADORA.tamanos.map((s) => <option key={s.id} value={s.id}>{s.etiqueta}</option>)}
                      </Selector>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="rv-odia" className={claseEtiqueta}>{H.pasoNegocio.tareaOdia} <span className="text-white/55">(opcional)</span></label>
                      <input id="rv-odia" type="text" maxLength={120} value={tareaOdia} onChange={(e) => setTareaOdia(e.target.value)} className={claseInput(false)} />
                    </div>
                  </div>
                )}

                <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                  {siguiente ? (
                    <button type="button" onClick={() => { setPestana(siguiente.id); tabsRef.current[indice + 1]?.focus(); }} className={claseBotonSec}>
                      {siguiente.titulo}
                      <ArrowRight aria-hidden="true" className="w-4 h-4" />
                    </button>
                  ) : (
                    <span className="hidden sm:block" />
                  )}
                  <div className="lg:hidden">{botonResultado()}</div>
                </div>
                {error && <p role="alert" className="mt-3 text-sm text-[#ff9aa6] lg:hidden">{error}</p>}
              </div>
            </Marco>

            {/* Panel de resultado: pegajoso en escritorio */}
            <aside aria-label="Resultado en directo" className="hidden lg:block lg:sticky lg:top-6">
              <Marco interior="p-6">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75 mb-5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#5c9dff] rv-pulso shadow-[0_0_10px_#0067FD]" />
                  En directo
                </p>
                <Cifras calculo={calculo} />
                <div className="mt-6">{botonResultado()}</div>
                {error && <p role="alert" className="mt-3 text-sm text-[#ff9aa6]">{error}</p>}
              </Marco>
            </aside>
          </div>
        </div>

        {resultado && <ResultadoRevision datos={resultado} />}
      </div>

      {/* Barra inferior en móvil */}
      <AnimatePresence>
        {desbloqueada && enVista && !resultado && (
          <motion.div
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            exit={{ y: "110%" }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="lg:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          >
            <Marco interior="bg-[#14141b]/95 shadow-[0_-20px_50px_-10px_rgba(0,0,0,.8)]">
              {barraAbierta && (
                <div id="rv-barra-detalle" className="px-4 pt-4 pb-1 max-h-[60vh] overflow-y-auto">
                  <Cifras calculo={calculo} compacto />
                  <div className="mt-4">{botonResultado()}</div>
                </div>
              )}
              <button
                type="button"
                onClick={() => setBarraAbierta((a) => !a)}
                aria-expanded={barraAbierta}
                aria-controls="rv-barra-detalle"
                className="w-full min-h-[60px] px-4 py-2.5 flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5c9dff] rounded-[15px]"
              >
                <span className="flex-1 min-w-0 grid grid-cols-2 gap-3">
                  <span className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-[0.16em] text-white/65">Cuotas/año</span>
                    <span className="block text-lg font-bold leading-tight truncate"><NumeroAnimado valor={calculo.gastoAnual} className="rv-degradado" /></span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-[0.16em] text-white/65">Horas/año</span>
                    <span className="block text-lg font-bold leading-tight truncate"><NumeroAnimado valor={calculo.horasAnuales} formato={horasHoras} /></span>
                  </span>
                </span>
                <span className="flex-shrink-0 w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center">
                  <ChevronUp aria-hidden="true" className={`w-5 h-5 transition-transform motion-reduce:transition-none ${barraAbierta ? "rotate-180" : ""}`} />
                  <span className="sr-only">{barraAbierta ? "Cerrar resultado" : "Ver resultado"}</span>
                </span>
              </button>
            </Marco>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
