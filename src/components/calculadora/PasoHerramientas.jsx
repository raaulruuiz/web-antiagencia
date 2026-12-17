import React, { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Search, Trash2, Pencil } from "lucide-react";
import { formatoEuros } from "@/lib/calculadoraAhorro/compartir";
import { claseBoton, claseInput, claseEnlace, Etiqueta, MensajeError, rubik, leerNumero } from "./ui";

const normalizar = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Errores de una fila (los textos son los del encargo).
export function erroresFila(h) {
  const e = {};
  const precio = leerNumero(h.precio);
  if (!Number.isFinite(precio) || precio < 0) e.precio = "Escribe un precio válido.";
  if (h.modelo === "por_usuario") {
    const u = leerNumero(h.usuarios);
    if (!Number.isInteger(u) || u < 1 || u > 500) e.usuarios = "Indica cuántos usuarios son (mínimo 1).";
  }
  return e;
}

export function pasoHerramientasValido(herramientas) {
  const sinErrores = herramientas.every((h) => Object.keys(erroresFila(h)).length === 0);
  const algunaConPrecio = herramientas.some((h) => leerNumero(h.precio) > 0);
  return { sinErrores, algunaConPrecio, ok: sinErrores && algunaConPrecio };
}

function FilaHerramienta({ h, i, config, resultadoFila, mostrarErrores, dispatch, enfocarNombre }) {
  const id = (c) => `${c}-${h.uid}`;
  const [tocado, setTocado] = useState({});
  const errores = erroresFila(h);
  const ver = (campo) => (mostrarErrores || tocado[campo]) && errores[campo];
  const cambiar = (cambios) => dispatch({ tipo: "actualizar", uid: h.uid, cambios });
  const categoria = config.categorias[h.categoria];
  const nombreRef = useRef(null);

  useEffect(() => {
    if (enfocarNombre) nombreRef.current?.focus();
  }, [enfocarNombre]);

  const ayudaPrecio = [h.precioSinConfirmar && id("orientativo"), ver("precio") && id("error-precio")].filter(Boolean).join(" ") || undefined;

  return (
    <li className="border border-gray-200 rounded-sm p-4 md:p-5 bg-white" aria-labelledby={id("titulo")}>
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        {h.editandoNombre || !h.catalogoId ? (
          <div className="flex-1 min-w-[12rem]">
            <Etiqueta htmlFor={id("nombre")}>Nombre</Etiqueta>
            <input
              ref={nombreRef}
              id={id("nombre")}
              type="text"
              maxLength={80}
              value={h.nombre}
              placeholder="Nombre de la herramienta"
              onChange={(e) => cambiar({ nombre: e.target.value })}
              className={claseInput(false)}
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 flex-wrap">
            <h3 id={id("titulo")} className="text-lg font-bold text-gray-900">{h.nombre}</h3>
            <button type="button" onClick={() => cambiar({ editandoNombre: true })} className={`${claseEnlace} text-sm`}>
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> cambiar<span className="sr-only"> el nombre de {h.nombre}</span>
            </button>
          </div>
        )}
        {(h.editandoNombre || !h.catalogoId) && <span id={id("titulo")} className="sr-only">{h.nombre || `Herramienta ${i + 1}`}</span>}
        <button
          type="button"
          onClick={() => dispatch({ tipo: "quitar", uid: h.uid })}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-sm text-gray-600 hover:text-red-700 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0067FD]"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" /> Quitar<span className="sr-only"> {h.nombre || "esta herramienta"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sm:col-span-2 lg:col-span-2">
          <Etiqueta htmlFor={id("categoria")}>Categoría</Etiqueta>
          <select
            id={id("categoria")}
            value={h.categoria}
            onChange={(e) => {
              const nueva = e.target.value;
              cambiar({ categoria: nueva, crmSectorial: config.categorias[nueva]?.permiteFlagSectorial ? h.crmSectorial : false });
            }}
            className={claseInput(false)}
          >
            {Object.entries(config.categorias).map(([clave, c]) => (
              <option key={clave} value={clave}>{c.etiqueta}</option>
            ))}
          </select>
        </div>

        <fieldset className="sm:col-span-2 lg:col-span-2">
          <legend className="block text-sm font-bold text-gray-900 mb-1">¿Cómo la pagas?</legend>
          <div className="grid grid-cols-2 gap-2">
            {[["por_usuario", "Por usuario"], ["fijo", "Precio fijo"]].map(([valor, texto]) => (
              <label
                key={valor}
                className={`flex items-center gap-2 min-h-[48px] px-3 border rounded-sm cursor-pointer text-base focus-within:ring-2 focus-within:ring-[#0067FD]/40 ${
                  h.modelo === valor ? "border-[#0067FD] bg-[#0067FD]/5 font-bold" : "border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name={id("modelo")}
                  value={valor}
                  checked={h.modelo === valor}
                  onChange={() => cambiar({ modelo: valor })}
                  className="w-4 h-4 accent-[#7000FF]"
                />
                {texto}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <Etiqueta htmlFor={id("precio")}>{h.modelo === "por_usuario" ? "Precio por usuario (€)" : "Precio (€)"}</Etiqueta>
          <input
            id={id("precio")}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={h.precio}
            placeholder="0"
            onChange={(e) => cambiar({ precio: e.target.value, precioSinConfirmar: false })}
            onBlur={() => setTocado((t) => ({ ...t, precio: true }))}
            aria-invalid={ver("precio") ? true : undefined}
            aria-describedby={ayudaPrecio}
            className={claseInput(ver("precio"))}
          />
          {h.precioSinConfirmar && (
            <p id={id("orientativo")} className="text-xs text-gray-600 mt-1">
              <span className="inline-block px-1.5 py-0.5 mr-1 rounded-sm bg-[#7000FF]/10 text-[#7000FF] font-bold">orientativo</span>
              Precio de referencia aproximado. Pon el de tu factura.
            </p>
          )}
          <MensajeError id={id("error-precio")}>{ver("precio")}</MensajeError>
        </div>

        <div>
          <Etiqueta htmlFor={id("periodo")}>Se paga</Etiqueta>
          <select id={id("periodo")} value={h.periodo} onChange={(e) => cambiar({ periodo: e.target.value })} className={claseInput(false)}>
            <option value="mes">al mes</option>
            <option value="año">al año</option>
          </select>
        </div>

        {h.modelo === "por_usuario" && (
          <div>
            <Etiqueta htmlFor={id("usuarios")}>Usuarios</Etiqueta>
            <input
              id={id("usuarios")}
              type="number"
              inputMode="numeric"
              min={1}
              max={500}
              step={1}
              value={h.usuarios}
              onChange={(e) => cambiar({ usuarios: e.target.value })}
              onBlur={() => setTocado((t) => ({ ...t, usuarios: true }))}
              aria-invalid={ver("usuarios") ? true : undefined}
              aria-describedby={ver("usuarios") ? id("error-usuarios") : undefined}
              className={claseInput(ver("usuarios"))}
            />
            <MensajeError id={id("error-usuarios")}>{ver("usuarios")}</MensajeError>
          </div>
        )}
      </div>

      {categoria?.permiteFlagSectorial && (
        <div className="mt-4 flex items-start gap-3">
          <input
            id={id("crm")}
            type="checkbox"
            checked={h.crmSectorial}
            onChange={(e) => cambiar({ crmSectorial: e.target.checked })}
            aria-describedby={id("crm-ayuda")}
            className="w-5 h-5 mt-0.5 accent-[#7000FF] flex-shrink-0"
          />
          <div>
            <label htmlFor={id("crm")} className="text-sm font-bold text-gray-900 cursor-pointer">Es un CRM sectorial o muy integrado</label>
            <p id={id("crm-ayuda")} className="text-sm text-gray-600 leading-relaxed">
              Por ejemplo, un CRM inmobiliario conectado a Idealista u otro portal. Si es así, no lo cuento en el ahorro: lo vemos en la llamada.
            </p>
          </div>
        </div>
      )}

      {resultadoFila && (
        <p className="mt-4 pt-3 border-t border-gray-100 text-sm text-gray-700">
          Esta herramienta te cuesta <strong>{formatoEuros(resultadoFila.costeAnual)}</strong> al año ({formatoEuros(resultadoFila.costeMensual)} al mes).
          {resultadoFila.etiqueta && (
            <span className="ml-1 inline-block px-1.5 py-0.5 rounded-sm bg-gray-100 text-gray-700 font-bold">{resultadoFila.etiqueta}</span>
          )}
        </p>
      )}
    </li>
  );
}

export default function PasoHerramientas({ estado, dispatch, config, catalogo, resultado, mostrarErrores, enfocarUid }) {
  const [busqueda, setBusqueda] = useState("");
  const [anuncio, setAnuncio] = useState("");
  const anadidos = useMemo(() => new Set(estado.herramientas.map((h) => h.catalogoId).filter(Boolean)), [estado.herramientas]);

  const grupos = useMemo(() => {
    const q = normalizar(busqueda.trim());
    const filtrado = catalogo.filter((c) => !q || normalizar(c.nombre).includes(q) || normalizar(config.categorias[c.categoria]?.etiqueta || "").includes(q));
    const porCategoria = new Map();
    filtrado.forEach((c) => {
      if (!porCategoria.has(c.categoria)) porCategoria.set(c.categoria, []);
      porCategoria.get(c.categoria).push(c);
    });
    return [...porCategoria.entries()];
  }, [busqueda, catalogo, config.categorias]);

  const anadir = (item) => {
    dispatch({ tipo: "anadir", item });
    setAnuncio(`${item.nombre} añadida.`);
  };

  const { algunaConPrecio } = pasoHerramientasValido(estado.herramientas);

  return (
    <div style={rubik}>
      <p className="text-gray-700 mb-6 text-lg leading-relaxed" style={{ fontFamily: "'Georgia', serif" }}>
        Busca la tuya o añádela a mano. Pon lo que ves en tu factura, aunque no sea exacto.
      </p>

      <div className="mb-3">
        <Etiqueta htmlFor="calc-buscar">Busca una herramienta</Etiqueta>
        <div className="relative">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            id="calc-buscar"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const libres = grupos.flatMap(([, items]) => items).filter((c) => !anadidos.has(c.id));
                if (libres.length === 1) anadir(libres[0]);
              }
            }}
            placeholder="Busca una herramienta (Notion, Typeform…)"
            aria-describedby="calc-buscar-ayuda"
            className={`${claseInput(false)} pl-9`}
          />
        </div>
        <p id="calc-buscar-ayuda" className="sr-only">Debajo tienes la lista filtrada. Cada herramienta es un botón para añadirla.</p>
      </div>

      <div className="border border-gray-200 rounded-sm p-3 max-h-80 overflow-y-auto mb-4" role="region" aria-label="Herramientas que puedes añadir">
        {grupos.length === 0 && <p className="text-sm text-gray-600 p-2">No la tengo en la lista. Añádela con «Mi herramienta no está».</p>}
        {grupos.map(([cat, items]) => (
          <div key={cat} className="mb-3 last:mb-0">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-1.5">{config.categorias[cat]?.etiqueta}</p>
            <ul className="flex flex-wrap gap-2">
              {items.map((c) => {
                const ya = anadidos.has(c.id);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      disabled={ya}
                      onClick={() => anadir(c)}
                      className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 border rounded-sm text-sm transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0067FD] ${
                        ya ? "border-gray-200 text-gray-500 bg-gray-50 cursor-default" : "border-gray-300 text-gray-900 hover:border-[#0067FD] hover:text-[#0067FD]"
                      }`}
                    >
                      {ya ? <span aria-hidden="true">✓</span> : <Plus className="w-3.5 h-3.5" aria-hidden="true" />}
                      {c.nombre}
                      <span className="sr-only">{ya ? " (ya añadida)" : ", añadir"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <button type="button" onClick={() => dispatch({ tipo: "anadir", item: null })} className={`${claseBoton(true)} mb-8`}>
        <Plus className="w-4 h-4" aria-hidden="true" /> Mi herramienta no está
      </button>

      <p className="sr-only" aria-live="polite">{anuncio}</p>

      <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">Lo que pagas</h3>
      {estado.herramientas.length === 0 ? (
        <p className="text-gray-600 mb-6 border border-dashed border-gray-300 rounded-sm p-6 text-center">
          Aún no has añadido ninguna. Empieza por la que más te duela pagar.
        </p>
      ) : (
        <ul className="flex flex-col gap-4 mb-6">
          {estado.herramientas.map((h, i) => (
            <FilaHerramienta
              key={h.uid}
              h={h}
              i={i}
              config={config}
              resultadoFila={resultado.herramientas[i]}
              mostrarErrores={mostrarErrores}
              dispatch={dispatch}
              enfocarNombre={enfocarUid === h.uid}
            />
          ))}
        </ul>
      )}

      <div className="flex items-start gap-3 mb-6">
        <input
          id="calc-iva"
          type="checkbox"
          checked={estado.ivaIncluido}
          onChange={(e) => dispatch({ tipo: "campo", campo: "ivaIncluido", valor: e.target.checked })}
          className="w-5 h-5 mt-0.5 accent-[#7000FF] flex-shrink-0"
        />
        <label htmlFor="calc-iva" className="text-base text-gray-800 cursor-pointer">Los precios que he puesto ya llevan IVA incluido</label>
      </div>

      {mostrarErrores && !algunaConPrecio && <MensajeError id="calc-error-paso1">Añade al menos una herramienta con precio.</MensajeError>}
    </div>
  );
}
