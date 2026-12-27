import React, { useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Building2, Clock, CreditCard, Loader2, Mail } from "lucide-react";
import { TEXTOS_REVISION as T } from "@/config/revisionCostes.textos";
import { CONFIG_CALCULADORA } from "@/config/calculadoraAhorro.config";
import { CONFIG_REVISION, eurosHoraDesdeSueldo } from "@/config/revisionCostes.config";
import { calcularAhorro } from "@/lib/calculadoraAhorro/calcularAhorro";
import { calcularHoras } from "@/lib/revisionCostes/calcularHoras";
import { erroresCuotas, erroresHoras, erroresNegocio, leerDecimal } from "@/lib/revisionCostes/validar";
import { AvisoCampo, Marco, Selector, claseBoton, claseBotonSec, claseEtiqueta, claseInput, enviarRevision, guardarResultado, idCorto, leerUtmUrl, rellenar, sinMovimiento } from "./comun";
import PasoCuotas, { precioATexto } from "./PasoCuotas";
import PasoHoras from "./PasoHoras";

// Formulario de la revisión en 4 pasos. El último pide el email: sin él no se ve el resultado.
// Al enviarlo, alta en MailerLite + informe por email (una sola llamada) y salto a /revision/gracias.
const H = T.herramienta;
const PASOS = [
  { id: "cuotas", titulo: H.pasoCuotas.titulo, Icono: CreditCard },
  { id: "horas", titulo: H.pasoHoras.titulo, Icono: Clock },
  { id: "negocio", titulo: H.pasoNegocio.titulo, Icono: Building2 },
  { id: "email", titulo: H.pasoEmail.titulo, Icono: Mail },
];
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
let contadorUid = 0;

// origen: de qué página viene (campo revision_origen en MailerLite). titulo/intro: para otras páginas.
export default function HerramientaRevision({ origen = "revision", titulo = H.titulo, intro = H.intro }) {
  const { search } = useLocation();
  const navegar = useNavigate();
  const [paso, setPaso] = useState(0);
  const [filas, setFilas] = useState([]);
  const [enfocarUid, setEnfocarUid] = useState(null);
  const [horas, setHoras] = useState({});
  const [otra, setOtra] = useState({ nombre: "", horas: "" });
  const [sueldo, setSueldo] = useState("");
  const [horasDia, setHorasDia] = useState(String(CONFIG_REVISION.horasDiaPorDefecto));
  const [sector, setSector] = useState("");
  const [tamano, setTamano] = useState("");
  const [tareaOdia, setTareaOdia] = useState("");
  const [email, setEmail] = useState("");
  const [acepta, setAcepta] = useState(false);
  // Permisos opcionales: siempre empiezan sin marcar.
  const [comercial, setComercial] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [web, setWeb] = useState("");
  const [errores, setErrores] = useState({});
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);
  // Pasos en los que ya ha pulsado «Siguiente»: a partir de ahí se enseña lo que falta.
  const [revisados, setRevisados] = useState({});
  const formRef = useRef(null);
  const tituloRef = useRef(null);
  const emailRef = useRef(null);
  const aceptaRef = useRef(null);
  const refRevision = useRef(null);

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

  const horasDiaN = leerDecimal(horasDia);
  const horasDiaValidas = horasDiaN > 0 && horasDiaN <= 24 ? horasDiaN : CONFIG_REVISION.horasDiaPorDefecto;
  const desdeSueldo = eurosHoraDesdeSueldo(leerDecimal(sueldo), horasDiaValidas);
  // Redondeado a céntimos: es lo que se enseña y lo que se manda.
  const valorHora = Math.round((desdeSueldo ?? CONFIG_REVISION.eurosHoraPorDefecto) * 100) / 100;
  const horasCalc = useMemo(() => calcularHoras(tareas, { eurosHora: valorHora, semanasLaborables: CONFIG_REVISION.semanasLaborables }), [tareas, valorHora]);

  const anadirCatalogo = (h) => {
    if (filas.some((f) => f.catalogoId === h.id)) return;
    setFilas((fs) => [...fs, { uid: ++contadorUid, catalogoId: h.id, nombre: h.nombre, categoria: h.categoria, modelo: h.modelo, precio: precioATexto(h.precioOrientativo), periodo: h.periodo || "mes", usuarios: "1", orientativo: h.precioOrientativo !== null }]);
  };
  const anadirOtra = () => {
    const uid = ++contadorUid;
    setFilas((fs) => [...fs, { uid, catalogoId: null, nombre: "", categoria: "otra", modelo: "fijo", precio: "", periodo: "mes", usuarios: "1", orientativo: false }]);
    setEnfocarUid(uid);
  };
  const cambiarFila = (uid, c) => setFilas((fs) => fs.map((f) => (f.uid === uid ? { ...f, ...c } : f)));
  const quitarFila = (uid) => setFilas((fs) => fs.filter((f) => f.uid !== uid));

  const irAPaso = (i) => {
    setPaso(i);
    setErrorEnvio("");
    // Al cambiar de paso: arriba del formulario y foco en el título, para teclado y lector de pantalla.
    requestAnimationFrame(() => {
      document.getElementById("form")?.scrollIntoView({ behavior: sinMovimiento() ? "auto" : "smooth", block: "start" });
      tituloRef.current?.focus({ preventScroll: true });
    });
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (enviando) return;
    const limpio = email.trim();
    const nuevos = {};
    if (!EMAIL_OK.test(limpio)) nuevos.email = T.errores.email;
    if (!acepta) nuevos.privacidad = T.errores.privacidad;
    setErrores(nuevos);
    setErrorEnvio("");
    if (nuevos.email) return emailRef.current?.focus();
    if (nuevos.privacidad) return aceptaRef.current?.focus();
    if (ahorro.gastoActualAnual <= 0 && horasCalc.horasAnuales <= 0) {
      setErrorEnvio(T.errores.vacio);
      return;
    }

    const etiqueta = (lista, id) => lista.find((x) => x.id === id)?.etiqueta || "";
    const resumen = {
      gastoAnual: Math.round(ahorro.gastoActualAnual),
      gastoMensual: Math.round(ahorro.gastoActualMensual),
      ahorroAnualMin: Math.round(ahorro.ahorroAnual.prudente),
      ahorroAnualMax: Math.round(ahorro.ahorroAnual.optimista),
      horasAnuales: Math.round(horasCalc.horasAnuales),
      valorHorasAnual: Math.round(horasCalc.valorAnual),
      eurosHora: valorHora,
      // Para las equivalencias del PDF del email (meses de su sueldo, días de trabajo). No van a MailerLite.
      horasDia: horasDiaValidas,
      sueldoMensual: desdeSueldo !== null ? leerDecimal(sueldo) : null,
      sector: etiqueta(CONFIG_CALCULADORA.sectores, sector),
      tamano: etiqueta(CONFIG_CALCULADORA.tamanos, tamano),
      tareaQueMasOdia: tareaOdia.trim().slice(0, 120),
      herramientas: ahorro.herramientas.map((h) => ({ nombre: h.nombre || "Sin nombre", costeAnual: Math.round(h.costeAnual) })),
      tareas: horasCalc.filas.filter((f) => f.horasAnuales > 0).map((f) => ({ nombre: f.nombre, horasAnuales: Math.round(f.horasAnuales) })),
    };
    // Misma referencia si reintenta tras un fallo: así el aviso a Raúl no se duplica con otra ref.
    const ref = (refRevision.current ||= idCorto());

    setEnviando(true);
    const r = await enviarRevision({ fase: "revision", email: limpio, acepta: true, comercial, newsletter, versionPermisos: H.pasoEmail.permisos.version, ref, origen, utm: leerUtmUrl(search), web, resumen });
    setEnviando(false);
    if (!r.ok) {
      // El servidor valida el email más estricto que aquí: se marca el campo, no «ha fallado algo».
      if (r.error === "email") {
        setErrores({ email: T.errores.email });
        emailRef.current?.focus();
        return;
      }
      setErrorEnvio(r.error === "red" ? T.errores.red : T.errores.servidor);
      return;
    }

    const d = r.datos || {};
    const resultado = { ...resumen, ref, email: limpio, nombreTareaTop: horasCalc.tareaTop?.nombre || "", informe: d.informe === true };
    guardarResultado(resultado);
    navegar("/revision/gracias", { state: { resultado } });
  };

  const actual = PASOS[paso];
  // Lo que falta en el paso actual (el del email se valida al enviar). Se recalcula al escribir: el aviso se va solo.
  const faltan =
    actual.id === "cuotas" ? erroresCuotas(filas)
    : actual.id === "horas" ? erroresHoras({ idsTareas: CONFIG_REVISION.tareas.map((t) => t.id), horas, otra, sueldo, horasDia })
    : actual.id === "negocio" ? erroresNegocio({ sector, tamano })
    : {};
  const erroresPaso = revisados[actual.id] ? faltan : {};
  const siguiente = (e) => {
    e.preventDefault();
    if (Object.keys(faltan).length === 0) return irAPaso(paso + 1);
    setRevisados((r) => ({ ...r, [actual.id]: true }));
    // Foco en el primer campo que falta, ya marcado.
    requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());
  };
  const ultimo = paso === PASOS.length - 1;
  const textoPaso = rellenar(H.paso, { n: paso + 1, total: PASOS.length });
  const id = (c) => `rv-form-${c}`;

  return (
    <section id="form" aria-labelledby="rv-form-titulo" className="relative scroll-mt-4 px-5 py-16 sm:py-24">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <h2 id="rv-form-titulo" tabIndex={-1} className="focus:outline-none text-3xl sm:text-5xl font-bold leading-[1.05] mb-4">{titulo}</h2>
          <p className="text-lg text-white/75 leading-relaxed">{intro}</p>
        </div>

        <Marco className="shadow-[0_30px_90px_-40px_rgba(112,0,255,.8)]" interior="p-4 sm:p-7">
          {/* Progreso: 4 tramos, el actual iluminado */}
          <div className="mb-6">
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8fb8ff] tabular-nums">{textoPaso}</p>
              <p className="hidden sm:flex items-center gap-2 text-sm text-white/65">
                <actual.Icono aria-hidden="true" className="w-4 h-4" />
                {actual.titulo}
              </p>
            </div>
            <ol className="grid grid-cols-4 gap-1.5" aria-label={textoPaso}>
              {PASOS.map((p, i) => (
                <li key={p.id} className="min-w-0">
                  <span className="sr-only">{`${p.titulo}${i < paso ? " (hecho)" : i === paso ? " (ahora)" : ""}`}</span>
                  <span
                    aria-hidden="true"
                    className={`block h-1.5 rounded-full transition-colors motion-reduce:transition-none ${
                      i < paso ? "bg-[#5c9dff]" : i === paso ? "bg-gradient-to-r from-[#0067FD] to-[#7000FF] shadow-[0_0_12px_rgba(0,103,253,.7)]" : "bg-white/10"
                    }`}
                  />
                </li>
              ))}
            </ol>
          </div>

          <form
            ref={formRef}
            onSubmit={ultimo ? enviar : siguiente}
            // Intro en un campo de los pasos 1 a 3 (p. ej. el buscador) no salta de paso: solo el botón.
            onKeyDown={(e) => { if (!ultimo && e.key === "Enter" && e.target.tagName === "INPUT") e.preventDefault(); }}
            noValidate
          >
            {/* Título fuera de la animación: es el mismo elemento en cada paso y no pierde el foco */}
            <h3 id="rv-paso-titulo" ref={tituloRef} tabIndex={-1} className="text-xl sm:text-2xl font-bold mb-2 focus:outline-none">{actual.titulo}</h3>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={actual.id}
                initial={sinMovimiento() ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={sinMovimiento() ? undefined : { opacity: 0, x: -24 }}
                transition={{ duration: 0.25 }}
              >
                {actual.id === "cuotas" && (
                  <PasoCuotas filas={filas} costes={ahorro.herramientas.map((h) => h.costeAnual)} onAnadirCatalogo={anadirCatalogo} onAnadirOtra={anadirOtra} onCambiar={cambiarFila} onQuitar={quitarFila} enfocarUid={enfocarUid} errores={erroresPaso} />
                )}
                {actual.id === "horas" && (
                  <PasoHoras horas={horas} onHoras={(k, v) => setHoras((h) => ({ ...h, [k]: v }))} otra={otra} onOtra={(c) => setOtra((o) => ({ ...o, ...c }))} sueldo={sueldo} onSueldo={setSueldo} horasDia={horasDia} onHorasDia={setHorasDia} eurosHora={valorHora} conSueldo={desdeSueldo !== null} errores={erroresPaso} />
                )}
                {actual.id === "negocio" && (
                  <div className="grid sm:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label htmlFor="rv-sector" className={claseEtiqueta}>{H.pasoNegocio.sector}</label>
                      <Selector id="rv-sector" error={Boolean(erroresPaso.sector)} aria-required="true" aria-describedby={erroresPaso.sector ? "rv-error-sector" : undefined} value={sector} onChange={(e) => setSector(e.target.value)}>
                        <option value="">Elige…</option>
                        {CONFIG_CALCULADORA.sectores.map((s) => <option key={s.id} value={s.id}>{s.etiqueta}</option>)}
                      </Selector>
                      <AvisoCampo id="rv-error-sector">{erroresPaso.sector}</AvisoCampo>
                    </div>
                    <div>
                      <label htmlFor="rv-tamano" className={claseEtiqueta}>{H.pasoNegocio.tamano}</label>
                      <Selector id="rv-tamano" error={Boolean(erroresPaso.tamano)} aria-required="true" aria-describedby={erroresPaso.tamano ? "rv-error-tamano" : undefined} value={tamano} onChange={(e) => setTamano(e.target.value)}>
                        <option value="">Elige…</option>
                        {CONFIG_CALCULADORA.tamanos.map((s) => <option key={s.id} value={s.id}>{s.etiqueta}</option>)}
                      </Selector>
                      <AvisoCampo id="rv-error-tamano">{erroresPaso.tamano}</AvisoCampo>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="rv-odia" className={claseEtiqueta}>{H.pasoNegocio.tareaOdia} <span className="text-white/55">(opcional)</span></label>
                      <input id="rv-odia" type="text" maxLength={120} value={tareaOdia} onChange={(e) => setTareaOdia(e.target.value)} className={claseInput(false)} />
                    </div>
                  </div>
                )}
                {actual.id === "email" && (
                  <div className="mt-2">
                    <p className="text-white/75 leading-relaxed mb-5">{H.pasoEmail.texto}</p>
                    {/* Campo trampa: los humanos no lo ven */}
                    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
                      <label htmlFor={id("web")}>Web</label>
                      <input id={id("web")} name="web" type="text" tabIndex={-1} autoComplete="off" value={web} onChange={(e) => setWeb(e.target.value)} />
                    </div>
                    <label htmlFor={id("email")} className={claseEtiqueta}>Tu email</label>
                    <input
                      ref={emailRef}
                      id={id("email")}
                      type="email"
                      name="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="tu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-required="true"
                      aria-invalid={errores.email ? "true" : undefined}
                      aria-describedby={errores.email ? id("error-email") : undefined}
                      className={claseInput(errores.email)}
                    />
                    {errores.email && <p id={id("error-email")} className="mt-2 text-sm text-[#ff9aa6]">{errores.email}</p>}
                    <div className="mt-2">
                      <label htmlFor={id("acepta")} className="inline-flex items-center gap-3 min-h-[44px] cursor-pointer text-sm text-white/80">
                        <input
                          ref={aceptaRef}
                          id={id("acepta")}
                          type="checkbox"
                          checked={acepta}
                          onChange={(e) => setAcepta(e.target.checked)}
                          aria-required="true"
                          aria-invalid={errores.privacidad ? "true" : undefined}
                          aria-describedby={errores.privacidad ? id("error-privacidad") : undefined}
                          className="w-5 h-5 flex-shrink-0 rounded accent-[#0067FD] cursor-pointer"
                        />
                        <span>
                          Acepto la{" "}
                          <a href="/politica-privacidad" target="_blank" rel="noopener" className="underline underline-offset-2 text-[#8fb8ff] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-sm">
                            política de privacidad
                          </a>
                        </span>
                      </label>
                      {errores.privacidad && <p id={id("error-privacidad")} className="text-sm text-[#ff9aa6]">{errores.privacidad}</p>}
                      {[
                        ["comercial", comercial, setComercial],
                        ["newsletter", newsletter, setNewsletter],
                      ].map(([clave, marcada, cambiar]) => (
                        <label key={clave} htmlFor={id(clave)} className="flex items-start gap-3 min-h-[44px] py-2 cursor-pointer text-sm leading-relaxed text-white/80">
                          <input
                            id={id(clave)}
                            type="checkbox"
                            checked={marcada}
                            onChange={(e) => cambiar(e.target.checked)}
                            className="mt-0.5 w-5 h-5 flex-shrink-0 rounded accent-[#0067FD] cursor-pointer"
                          />
                          <span>
                            {H.pasoEmail.permisos[clave]} <span className="text-white/55">{H.pasoEmail.permisos.opcional}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 pt-5 border-t border-white/10 flex flex-col-reverse sm:flex-row gap-3 sm:items-center sm:justify-between">
              {paso > 0 ? (
                <button type="button" onClick={() => irAPaso(paso - 1)} className={claseBotonSec}>
                  <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                  {H.anterior}
                </button>
              ) : (
                <span className="hidden sm:block" />
              )}
              <button type="submit" disabled={enviando} className={`${claseBoton} w-full sm:w-auto sm:min-w-[14rem]`}>
                {enviando && <Loader2 aria-hidden="true" className="w-5 h-5 animate-spin" />}
                {ultimo ? T.hero.botonEmail : H.siguiente}
                {!enviando && <ArrowRight aria-hidden="true" className="w-5 h-5" />}
              </button>
            </div>
            {errorEnvio && <p role="alert" className="mt-3 text-sm text-[#ff9aa6]">{errorEnvio}</p>}
            {ultimo && (
              <div className="mt-4 space-y-1.5">
                <p className="text-sm text-white/65">{T.hero.suscripcion}</p>
                <p className="text-xs leading-relaxed text-white/55">{T.rgpd}</p>
              </div>
            )}
          </form>
        </Marco>
      </div>
    </section>
  );
}
