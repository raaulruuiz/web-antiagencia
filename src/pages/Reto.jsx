import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/lib/supabaseClient";
import {
  CONFIG, REDES, SEMANA, aTexto, corta, larga, diasDelReto, hoy, interpretar,
  INICIO, FIN, EUROS_FALLO, RACHA_COMODIN, resumen,
} from "@/lib/reto";

// /reto: reto de publicar en redes 30 días (Raúl y una amiga). Sin login: cualquiera con el enlace
// se apunta. Las tablas no permiten editar ni borrar a un participante (lo bloquea Supabase, no la página).

const nombreDias = dias => SEMANA.filter(([n]) => dias.includes(n)).map(([, t]) => t).join(", ");

export default function Reto() {
  const [participantes, setParticipantes] = useState(null);
  const [revisiones, setRevisiones] = useState([]);
  const [comodines, setComodines] = useState({});
  const [gastando, setGastando] = useState(null);
  const [error, setError] = useState("");
  const [revisando, setRevisando] = useState(null);

  async function cargar() {
    const [p, r, c] = await Promise.all([
      supabase.from("reto_participantes").select("*").eq("reto", CONFIG.id).order("creado"),
      supabase.from("reto_revisiones").select("participante_id,fecha,resultado,auto,detalle"),
      supabase.from("reto_comodines").select("participante_id,fecha"),
    ]);
    if (!c.error) setComodines(Object.fromEntries(c.data.map(x => [x.participante_id, x.fecha])));
    if (p.error || r.error) { setError("No se han podido cargar los datos. Recarga la página."); setParticipantes([]); return; }
    setParticipantes(p.data);
    setRevisiones(r.data);
  }
  useEffect(() => { cargar(); }, []);

  const porPersona = useMemo(() => {
    const m = {};
    for (const r of revisiones) (m[r.participante_id] ||= {})[r.fecha] = r.resultado;
    return m;
  }, [revisiones]);

  async function gastarComodin() {
    const { error: e } = await supabase.from("reto_comodines")
      .insert({ participante_id: gastando.p.id, fecha: aTexto(gastando.r.ultimoFallo) });
    setGastando(null);
    if (e) { alertaSuave(setError, "No se ha podido usar el comodín."); return; }
    cargar();
  }

  async function marcar(valor) {
    const { id, fecha } = revisando;
    const { error: e } = await supabase.from("reto_revisiones")
      .upsert({ participante_id: id, fecha, resultado: valor, auto: false, detalle: null, actualizado: new Date().toISOString() });
    if (e) { alertaSuave(setError, "No se ha podido guardar la revisión."); return; }
    setRevisando(null);
    cargar();
  }

  const h = hoy();
  let estado = "";
  if (h >= INICIO && h <= FIN) estado = ` Hoy es el día ${Math.round((h - INICIO) / 864e5) + 1}.`;
  else if (h > FIN) estado = " Reto terminado.";

  return (
    <div className="reto">
      <Helmet>
        <title>Reto 30 días</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <style>{CSS}</style>
      <main>
        <h1>Reto de <span>{CONFIG.dias} días</span></h1>
        <p className="sub">Empieza el {larga(INICIO)} y acaba el {larga(FIN)}.{estado}</p>

        {participantes?.length > 0 && <Bote participantes={participantes} porPersona={porPersona} comodines={comodines} />}

        {error && <p className="error">{error}</p>}
        {participantes === null && <p className="sub">Cargando…</p>}
        {participantes?.map(p => (
          <Participante key={p.id} p={p} revisiones={porPersona[p.id] || {}} comodinUsado={comodines[p.id]}
            onGastar={r => setGastando({ p, r })}
            onRevisar={(f, requerido) => setRevisando({
              id: p.id, fecha: aTexto(f), p, f, requerido,
              rev: revisiones.find(x => x.participante_id === p.id && x.fecha === aTexto(f)),
            })} />
        ))}

        {participantes && <Registro participantes={participantes} onGuardado={cargar} />}
      </main>

      {gastando && (
        <div className="velo" onClick={() => setGastando(null)}>
          <div className="dialogo" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2>¿Gastar el comodín de {gastando.p.nombre}?</h2>
            <p className="sub" style={{ marginBottom: 0 }}>
              Se perdona el fallo del {larga(gastando.r.ultimoFallo)} y salen {EUROS_FALLO} € del bote.
              Después ya no perdonará ningún fallo futuro.
            </p>
            <div className="acciones">
              <button className="principal" type="button" onClick={gastarComodin}>★ Sí, gastarlo</button>
              <button type="button" onClick={() => setGastando(null)}>Guardarlo</button>
            </div>
          </div>
        </div>
      )}

      {revisando && (
        <div className="velo" onClick={() => setRevisando(null)}>
          <div className="dialogo" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2>{revisando.p.nombre} · {larga(revisando.f)}</h2>
            <p className="sub" style={{ marginBottom: 8 }}>
              {revisando.requerido > 1
                ? "Ese día le tocaba publicar 2 veces (castigo por el fallo anterior): 2 publicaciones con copy distinto, en la misma red o en otras."
                : "¿Ha publicado ese día en al menos una de sus redes?"}
            </p>
            {revisando.rev?.auto && <p className="sub" style={{ margin: "0 0 8px", fontSize: ".85rem" }}>Revisión automática: {revisando.rev.detalle}</p>}
            <div className="chips">
              {revisando.p.redes.map(r => <a key={r.url} className="chip" href={r.url} target="_blank" rel="noopener noreferrer">Ver {REDES[r.red]?.nombre} ↗</a>)}
            </div>
            <div className="acciones">
              <button className="si" type="button" onClick={() => marcar("ok")}>✓ Ha publicado</button>
              <button className="no" type="button" onClick={() => marcar("no")}>✗ No ha publicado</button>
              <button type="button" onClick={() => setRevisando(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function alertaSuave(setError, texto) {
  setError(texto);
  setTimeout(() => setError(""), 5000);
}

function Participante({ p, revisiones, comodinUsado, onRevisar, onGastar }) {
  const dias = diasDelReto();
  const r = resumen(p.dias, revisiones, comodinUsado);
  const { estados } = r;
  const hueco = (INICIO.getDay() + 6) % 7;
  const hoyTexto = aTexto(hoy());

  return (
    <section className="carta" id={`p-${p.id}`}>
      <h2 style={{ margin: 0 }}>{p.nombre}</h2>
      <div className="candado">🔒 Bloqueado el {corta(new Date(p.creado))} · publica: {nombreDias(p.dias)}</div>
      <div className="chips">
        {p.redes.map(r => <a key={r.url} className="chip" href={r.url} target="_blank" rel="noopener noreferrer">{REDES[r.red]?.nombre} · @{r.usuario}</a>)}
      </div>
      <div className="stats">
        <div className="stat"><b style={{ color: "var(--verde)" }}>{r.cumplidos}</b><span>cumplidos</span></div>
        <div className="stat"><b style={{ color: "var(--rojo)" }}>{r.fallos}</b><span>fallados</span></div>
        <div className="stat"><b>{r.obligatorios}</b><span>días obligatorios</span></div>
        <div className="stat"><b>{r.racha}</b><span>racha actual</span></div>
        <div className="stat"><b style={{ color: r.debe ? "var(--rojo)" : undefined }}>{r.debe} €</b><span>aporta al bote</span></div>
        {r.pendientes > 0 && <div className="stat"><b style={{ color: "var(--ambar)" }}>{r.pendientes}</b><span>por revisar</span></div>}
      </div>
      <Comodin r={r} onGastar={() => onGastar(r)} />
      <div className="cal">
        {SEMANA.map(([, n]) => <div key={n} className="cab">{n}</div>)}
        {Array.from({ length: hueco }, (_, i) => <div key={`v${i}`} className="celda vacia" />)}
        {dias.map((f, i) => {
          const e = estados[i];
          const revisable = ["pendiente", "ok", "no", "perdonado"].includes(e);
          const clases = ["celda", e, aTexto(f) === hoyTexto && "hoy", revisable && "marcable"].filter(Boolean).join(" ");
          return (
            <button key={i} type="button" className={clases} disabled={!revisable}
              title={`Día ${i + 1} · ${larga(f)}`} onClick={() => onRevisar(f, r.requerido[i])}>
              <span className="num">{f.getDate()}</span>
              {r.requerido[i] > 1 && <span className="doble" title="Castigo: 2 publicaciones">×2</span>}
              {e === "libre" && <span className="linea" />}
              {e === "ok" && <span className="ico">✓</span>}
              {e === "no" && <span className="ico">✗</span>}
              {e === "perdonado" && <span className="ico">★</span>}
              {e === "pendiente" && <span className="ico">revisar</span>}
            </button>
          );
        })}
      </div>
      <div className="leyenda">
        <span><i style={{ color: "var(--verde)" }}>✓</i>Cumplido</span>
        <span><i style={{ color: "var(--rojo)" }}>✗</i>No cumplido</span>
        <span><span className="lin" />No tocaba publicar</span>
        <span><i style={{ color: "var(--morado-claro)" }}>★</i>Fallo perdonado con comodín</span>
        <span><i style={{ color: "var(--ambar)" }}>×2</i>Castigo: 2 publicaciones</span>
        <span><i style={{ color: "var(--ambar)" }}>●</i>Por revisar</span>
      </div>
    </section>
  );
}

function Comodin({ r, onGastar }) {
  if (r.comodin === "usado") return <div className="comodin usado">★ Comodín usado: perdonó el fallo del {corta(r.fechaComodin)}.</div>;
  if (r.comodin === "disponible") return (
    <div className="comodin disponible">
      <span>★ Tiene el comodín: perdonará su próximo fallo.</span>
      {r.ultimoFallo && <button type="button" className="peque" onClick={onGastar}>Gastarlo ya y quitar {EUROS_FALLO} € del bote</button>}
    </div>
  );
  return (
    <div className="comodin">
      <span>Comodín: {RACHA_COMODIN - r.faltanComodin} de {RACHA_COMODIN} días seguidos</span>
      <span className="barra"><span style={{ width: `${((RACHA_COMODIN - r.faltanComodin) / RACHA_COMODIN) * 100}%` }} /></span>
    </div>
  );
}

function Bote({ participantes, porPersona, comodines }) {
  const total = participantes.reduce((s, p) => s + resumen(p.dias, porPersona[p.id] || {}, comodines[p.id]).debe, 0);
  return (
    <section className="carta marco bote">
      <span className="sub" style={{ margin: 0 }}>Bote</span>
      <b>{total} €</b>
      <span className="sub" style={{ margin: 0, fontSize: ".8rem" }}>{EUROS_FALLO} € por cada fallo</span>
    </section>
  );
}

let siguienteFila = 1;
const filaNueva = (red = "instagram") => ({ k: siguienteFila++, red, texto: "" });

function Registro({ participantes, onGuardado }) {
  const [nombre, setNombre] = useState("");
  const [filas, setFilas] = useState(() => [filaNueva()]);
  const [dias, setDias] = useState([]);
  const [error, setError] = useState("");
  const [confirmar, setConfirmar] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const cambiarFila = (k, cambios) => setFilas(fs => fs.map(f => {
    if (f.k !== k) return f;
    const nueva = { ...f, ...cambios };
    const r = interpretar(nueva.texto, nueva.red);
    if (r?.red && r.red !== nueva.red) nueva.red = r.red;
    return nueva;
  }));

  function revisar() {
    setError("");
    const redes = [];
    for (const f of filas) {
      if (!f.texto.trim()) continue;
      const r = interpretar(f.texto, f.red);
      if (!r || r.error) return setError(`Revisa la red «${f.texto}»: ${r?.error || "no válida"}.`);
      if (!redes.some(x => x.red === r.red && x.usuario.toLowerCase() === r.usuario.toLowerCase())) redes.push(r);
    }
    const n = nombre.trim();
    if (!n) return setError("Pon tu nombre.");
    if (!redes.length) return setError("Añade al menos una red.");
    if (!dias.length) return setError("Elige al menos un día.");
    if (participantes.some(p => p.nombre.toLowerCase() === n.toLowerCase())) return setError("Ya hay alguien con ese nombre.");
    setConfirmar({ nombre: n, redes, dias: [...dias].sort() });
  }

  async function guardar() {
    setGuardando(true);
    const { data, error: e } = await supabase.from("reto_participantes")
      .insert({ reto: CONFIG.id, ...confirmar }).select("id").single();
    setGuardando(false);
    if (e) {
      setConfirmar(null);
      return setError(e.code === "23505" ? "Ya hay alguien con ese nombre." : "No se ha podido guardar. Prueba otra vez.");
    }
    setConfirmar(null);
    setNombre(""); setFilas([filaNueva()]); setDias([]);
    await onGuardado();
    setTimeout(() => document.getElementById(`p-${data.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  return (
    <section className="carta">
      <h2>Apuntarse al reto</h2>
      <label htmlFor="reto-nombre">Tu nombre</label>
      <input id="reto-nombre" value={nombre} maxLength={40} placeholder="Ej.: Raúl" onChange={e => setNombre(e.target.value)} />

      <label>Tus redes (URL o nombre de usuario, con o sin @)</label>
      {filas.map(f => {
        const r = interpretar(f.texto, f.red);
        return (
          <div key={f.k} className="fila-red">
            <select value={f.red} onChange={e => cambiarFila(f.k, { red: e.target.value })} aria-label="Red">
              {Object.entries(REDES).map(([k, v]) => <option key={k} value={k}>{v.nombre}</option>)}
            </select>
            <input value={f.texto} placeholder="@usuario o https://..." aria-label="Usuario o URL"
              onChange={e => cambiarFila(f.k, { texto: e.target.value })} />
            <button type="button" className="peque" title="Quitar"
              onClick={() => setFilas(fs => fs.length > 1 ? fs.filter(x => x.k !== f.k) : [filaNueva()])}>✕</button>
            <div className={`interpreta${r && !r.error ? " ok" : ""}`}>
              {!r ? "" : r.error ? r.error : `→ ${REDES[r.red].nombre} · @${r.usuario}`}
            </div>
          </div>
        );
      })}
      <button type="button" className="peque" onClick={() => setFilas(fs => [...fs, filaNueva("tiktok")])}>+ Añadir otra red</button>

      <label>¿Qué días te comprometes a publicar?</label>
      <div className="dias">
        {SEMANA.map(([n, t]) => (
          <button key={n} type="button" aria-pressed={dias.includes(n)} className={`dia${dias.includes(n) ? " on" : ""}`}
            onClick={() => setDias(ds => ds.includes(n) ? ds.filter(x => x !== n) : [...ds, n])}>{t}</button>
        ))}
      </div>

      <p className="aviso">Ojo: cuando guardes, tu configuración queda bloqueada hasta el final del reto. Nada de trampas.</p>
      <p className="error">{error}</p>
      <div className="acciones"><button className="principal" type="button" onClick={revisar}>Guardar y bloquear</button></div>

      {confirmar && (
        <div className="velo" onClick={() => setConfirmar(null)}>
          <div className="dialogo" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2>¿Guardar y bloquear?</h2>
            <p><b>{confirmar.nombre}</b></p>
            <div className="chips">{confirmar.redes.map(r => <span key={r.url} className="chip">{REDES[r.red].nombre} · @{r.usuario}</span>)}</div>
            <p className="sub" style={{ margin: "8px 0 0" }}>Publica: {nombreDias(confirmar.dias)}</p>
            <p className="aviso">Después no se podrá cambiar.</p>
            <div className="acciones">
              <button className="principal" type="button" disabled={guardando} onClick={guardar}>{guardando ? "Guardando…" : "Sí, guardar"}</button>
              <button type="button" onClick={() => setConfirmar(null)}>Revisar</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const CSS = `
.reto { --azul:#0067FD; --morado:#7000FF; --fondo:#121212; --carta:#1c1c1e; --borde:#2c2c2e; --texto:#f5f5f7; --suave:#9a9aa0; --verde:#22c55e; --rojo:#ef4444; --ambar:#f59e0b; --morado-claro:#a98bff;
  min-height:100vh; background:var(--fondo); color:var(--texto); font-family:Rubik, system-ui, sans-serif; }
.reto *{ box-sizing:border-box; }
.reto main{ max-width:980px; margin:0 auto; padding:32px 20px 80px; }
.reto h1{ font-size:2rem; font-weight:700; margin:0 0 4px; }
.reto h1 span{ background:linear-gradient(90deg,var(--azul),var(--morado)); -webkit-background-clip:text; background-clip:text; color:transparent; }
.reto h2{ font-size:1.2rem; font-weight:700; margin:0 0 12px; }
.reto .sub{ color:var(--suave); margin:0 0 24px; }
.reto .carta{ background:var(--carta); border:1px solid var(--borde); border-radius:16px; padding:20px; margin-bottom:20px; }
.reto .marco{ border:1px solid transparent; background:linear-gradient(var(--carta),var(--carta)) padding-box, linear-gradient(90deg,var(--azul),var(--morado)) border-box; }
.reto label{ display:block; font-size:.85rem; color:var(--suave); margin:14px 0 6px; }
.reto input,.reto select{ font:inherit; font-size:16px; color:var(--texto); background:#111; border:1px solid var(--borde); border-radius:10px; padding:10px 12px; width:100%; }
.reto input:focus,.reto select:focus{ outline:2px solid var(--azul); outline-offset:-1px; }
.reto button{ font:inherit; cursor:pointer; border-radius:10px; border:1px solid var(--borde); background:#232326; color:var(--texto); padding:10px 14px; }
.reto button:focus-visible{ outline:2px solid var(--azul); outline-offset:2px; }
.reto button.principal{ background:linear-gradient(90deg,var(--azul),var(--morado)); border:0; font-weight:500; }
.reto button.si{ background:var(--verde); border:0; }
.reto button.no{ background:var(--rojo); border:0; }
.reto button.peque{ padding:6px 10px; font-size:.85rem; }
.reto button:disabled{ cursor:default; }
.reto .fila-red{ display:grid; grid-template-columns:150px 1fr auto; gap:8px; margin-bottom:8px; }
.reto .interpreta{ grid-column:1/-1; font-size:.8rem; color:var(--suave); margin:-2px 0 6px 4px; min-height:1em; }
.reto .interpreta.ok{ color:#8ab4ff; }
.reto .dias{ display:flex; flex-wrap:wrap; gap:8px; }
.reto .dia{ width:56px; padding:9px 0; background:#111; }
.reto .dia.on{ background:var(--azul); border-color:var(--azul); }
.reto .aviso{ font-size:.85rem; color:var(--ambar); margin:14px 0 0; }
.reto .error{ color:var(--rojo); font-size:.9rem; margin:10px 0 0; min-height:1em; }
.reto .acciones{ display:flex; gap:8px; flex-wrap:wrap; margin-top:18px; }
.reto .candado{ font-size:.8rem; color:var(--suave); }
.reto .chips{ display:flex; flex-wrap:wrap; gap:6px; margin:8px 0 4px; }
.reto .chip{ font-size:.82rem; background:#161618; border:1px solid var(--borde); border-radius:999px; padding:4px 10px; color:var(--texto); text-decoration:none; }
.reto a.chip:hover{ border-color:var(--azul); }
.reto .stats{ display:flex; gap:18px; flex-wrap:wrap; margin:12px 0 16px; }
.reto .stat b{ font-size:1.4rem; display:block; }
.reto .stat span{ font-size:.8rem; color:var(--suave); }
.reto .cal{ display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:6px; }
.reto .cab{ text-align:center; font-size:.75rem; color:var(--suave); }
.reto .celda{ position:relative; aspect-ratio:1/.85; border-radius:10px; background:#161618; border:1px solid var(--borde); display:flex; align-items:center; justify-content:center; font-size:.75rem; color:var(--suave); padding:0; }
.reto .celda .num{ position:absolute; top:5px; left:7px; font-size:.7rem; }
.reto .celda .ico{ font-size:1.35rem; line-height:1; }
.reto .celda .doble{ position:absolute; top:4px; right:6px; font-size:.68rem; font-weight:700; color:var(--ambar); }
.reto .celda.vacia{ background:transparent; border:0; }
.reto .celda .linea{ width:60%; height:4px; border-radius:2px; background:var(--azul); }
.reto .celda.ok{ background:rgba(34,197,94,.12); border-color:rgba(34,197,94,.5); }
.reto .celda.ok .ico{ color:var(--verde); }
.reto .celda.no{ background:rgba(239,68,68,.12); border-color:rgba(239,68,68,.5); }
.reto .celda.no .ico{ color:var(--rojo); }
.reto .celda.pendiente{ border-color:var(--ambar); }
.reto .celda.pendiente .ico{ color:var(--ambar); font-size:.8rem; }
.reto .celda.marcable{ cursor:pointer; }
.reto .celda.hoy{ outline:2px solid var(--morado); outline-offset:1px; }
.reto .celda.perdonado{ background:rgba(112,0,255,.14); border-color:rgba(160,110,255,.6); }
.reto .celda.perdonado .ico{ color:var(--morado-claro); }
.reto .comodin{ display:flex; align-items:center; gap:12px; flex-wrap:wrap; font-size:.85rem; color:var(--suave); margin:-4px 0 14px; }
.reto .comodin.disponible,.reto .comodin.usado{ color:var(--morado-claro); }
.reto .barra{ flex:1; min-width:120px; max-width:220px; height:6px; border-radius:3px; background:#2a2a2d; overflow:hidden; }
.reto .barra span{ display:block; height:100%; border-radius:inherit; background:linear-gradient(90deg,var(--azul),var(--morado)); }
.reto .bote{ display:flex; flex-direction:column; align-items:flex-start; gap:2px; }
.reto .bote b{ font-size:3rem; line-height:1.1; }
.reto .comodin button{ border-color:var(--morado-claro); color:var(--texto); }
.reto .leyenda{ display:flex; gap:16px; flex-wrap:wrap; font-size:.8rem; color:var(--suave); margin-top:12px; }
.reto .leyenda i{ font-style:normal; margin-right:4px; }
.reto .lin{ display:inline-block; width:16px; height:4px; border-radius:2px; background:var(--azul); vertical-align:middle; margin-right:4px; }
.reto .velo{ position:fixed; inset:0; background:rgba(0,0,0,.6); display:flex; align-items:center; justify-content:center; padding:16px; z-index:50; }
.reto .dialogo{ background:var(--carta); border:1px solid var(--borde); border-radius:16px; padding:20px; max-width:400px; width:100%; }
@media (max-width:560px){
  .reto .fila-red{ grid-template-columns:1fr auto; }
  .reto .fila-red select{ grid-column:1/-1; }
  .reto .celda{ align-items:flex-end; padding-bottom:6px; }
  .reto .celda .num{ top:3px; left:5px; font-size:.62rem; }
  .reto .celda .ico{ font-size:1rem; }
  .reto .celda.pendiente .ico{ font-size:0; }
  .reto .celda.pendiente .ico::after{ content:'●'; font-size:.9rem; }
  .reto .celda .linea{ margin-bottom:6px; }
}
`;
