import React from "react";
import { Helmet } from "react-helmet-async";
import FooterMinimal from "@/components/landing/FooterMinimal";
import { Hoja, Titulo, rubik } from "./antiStudioComun";
import Reservar from "./Reservar";

// Página /casos: herramientas que Raúl se ha hecho a medida y lo que se ahorra con cada una.
// Se manda a quien responde a los correos de prospección. Las cifras son las que da Raúl;
// la del editor de vídeo supone su ritmo actual de 3 reels al día (~90 al mes).
const URL = "https://antiagencia.es/casos";
const TITULO = "Casos: herramientas a medida y lo que ahorran | Antiagencia";
const DESCRIPCION =
  "Herramientas a medida que he construido con IA para mi equipo y para clientes, y lo que ahorra cada una: vídeo, agentes, WhatsApp, CRM, apps de Shopify y más.";
const IMAGEN = "https://antiagencia.es/og-image.jpg";

const georgia = { fontFamily: "Georgia, 'Times New Roman', serif" };
const euros = (n) => `${new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(n)}\u00a0€`;

const CASOS = [
  {
    id: "anti-editor",
    nombre: "Anti-Editor",
    sustituye: "CapCut y un editor de vídeo",
    imagen: "/casos/anti-editor.webp",
    alt: "Anti-Editor: plantillas de vídeo como reel con subtítulos, clips de un vídeo largo o versiones con ganchos",
    descripcion:
      "Un editor de vídeo pensado para trabajar con agentes de IA. Le pasas el vídeo en bruto, eliges plantilla (reel con subtítulos, clips de un vídeo largo, versiones con varios ganchos…) y te lo devuelve editado.",
    antes: ["CapCut: unos 200 € al año", "Editor: 15 € por vídeo", "Cada vídeo tardaba días en volver"],
    despues: ["Sin suscripción", "Sin pagar por vídeo", "Los vídeos salen en minutos"],
    ahorroAnual: 16400,
    notaAhorro: "Publicando 3 reels al día (unos 90 al mes): 1.350 € al mes de editor + 200 € al año de CapCut.",
  },
  {
    id: "anti-agente",
    nombre: "Anti-Agente",
    sustituye: "Grok Bot",
    imagen: "/casos/anti-agente.webp",
    alt: "Anti-Agente: chat con el CEO del equipo de agentes y departamentos como Tecnología y Marketing",
    descripcion:
      "Convierte tu suscripción de Claude o ChatGPT en un equipo de agentes por departamentos. Se hablan entre ellos, les delegas tareas y se organizan para sacarlas. Se conectan a casi todas las apps que usas a diario y tienen herramientas como Anti-Editor para hacer todavía más cosas.",
    antes: ["Grok Bot: 100 € al mes", "IA por chat que no trabaja por ti"],
    despues: ["Va con la suscripción que ya pagas", "45 agentes coordinados en mi caso"],
    ahorroAnual: 1200,
    notaAhorro: "Solo cuento la suscripción que dejé de pagar. El trabajo que hacen los 45 agentes valdría miles de euros al mes.",
  },
  {
    id: "grabador",
    nombre: "Grabador de pantalla",
    sustituye: "Loom",
    imagen: "/casos/grabador.webp",
    alt: "Grabador de pantalla: grabar con cámara, capturar la parte visible o la página completa y descargar vídeos",
    descripcion:
      "Graba la pantalla del navegador o del ordenador, con cámara o solo con sonido, y lo guarda directamente en mi Google Drive. También hace capturas de la parte visible, de la página entera o de un área.",
    antes: ["Loom: 15 € al mes"],
    despues: ["0 € al mes", "Las grabaciones, en mi Drive"],
    ahorroAnual: 180,
  },
  {
    id: "calendarios",
    nombre: "Calendarios de reuniones",
    sustituye: "Calendly",
    imagen: "/casos/calendarios.webp",
    alt: "Calendarios de reuniones: lista de tipos de reunión con su duración y su enlace de reserva",
    descripcion:
      "Creo tipos de reunión con su enlace de reserva, conectados a mi Google Calendar. Incluso puedo cobrar la reunión al reservarla.",
    antes: ["Calendly: 20 € al mes"],
    despues: ["0 € al mes", "Reuniones de pago incluidas"],
    ahorroAnual: 240,
  },
  {
    id: "automatizaciones",
    nombre: "Automatizaciones",
    sustituye: "Make y n8n",
    imagen: "/casos/automatizaciones.webp",
    alt: "Panel de automatizaciones: briefing diario, métricas de Meta Ads, recordatorio de tareas y reporte semanal de clientes",
    descripcion:
      "Cualquier cosa que se pueda automatizar, corriendo en un servidor que está siempre encendido: briefing diario, métricas de Meta Ads, tareas, reportes semanales para clientes…",
    antes: ["Make / n8n: más de 120 € al mes"],
    despues: ["5 € al mes (lo que cuesta el servidor)"],
    ahorroAnual: 1380,
  },
  {
    id: "envio-whatsapp",
    nombre: "Envío masivo de WhatsApp",
    sustituye: "WhatsApp de Klaviyo",
    cliente: true,
    imagen: "/casos/envio-whatsapp.webp",
    alt: "Herramienta de envío de WhatsApp: hojas de contactos seleccionadas, plantilla elegida y botón de enviar mensajes",
    descripcion:
      "Una herramienta que envía plantillas de WhatsApp creadas en Meta a la lista de contactos que le conectas (en este caso, hojas de Google Sheets). Eliges las hojas, eliges la plantilla, con imagen o solo texto, y le das a enviar.",
    antes: ["Klaviyo: unos 265 € por envío a 2.459 contactos"],
    despues: ["Solo se paga lo que cobra Meta por mensaje", "Sin plataforma intermedia ni cuota"],
    ahorro: 120,
    ahorroAnual: 1440, // para el total de clientes: un envío al mes
    etiquetaAhorro: "Ahorro por cada envío",
    notaAhorro: "Klaviyo cobra unos 0,11 € por mensaje de marketing en España: unos 265 € por cada envío a 2.459 contactos. Con un envío al mes, unos 1.440 € al año.",
  },
  {
    id: "crm-publicidad",
    nombre: "Web conectada a un CRM en hoja de cálculo",
    sustituye: "Zapier",
    cliente: true,
    imagen: "/casos/crm-publicidad.webp",
    alt: "Esquema: formularios de la web, Meta Ads y Google Ads pasan por un servidor propio y llegan a un CRM en Google Sheets con el coste por lead",
    descripcion:
      "Cada lead que entra por la web llega solo a un CRM en Google Sheets, junto con la campaña de la que viene y lo que se ha gastado en ella. Así se ve el coste por lead de cada campaña sin copiar nada a mano. Todo corre en un servidor propio, sin Zapier de por medio.",
    antes: ["Zapier: unos 100 € al mes"],
    despues: ["Un servidor propio de pocos euros al mes", "Leads y métricas de anuncios en la misma hoja"],
    ahorroAnual: 1200,
  },
  {
    id: "apps-shopify",
    nombre: "Apps a medida para Shopify",
    sustituye: "las apps de pago de la tienda",
    cliente: true,
    clientes: true,
    imagen: "/casos/apps-shopify.webp",
    alt: "Lista de 14 apps de Shopify desinstaladas en la tienda de un cliente: regalos, descuentos, muestras de color, carrito, colecciones y más",
    descripcion:
      "Desarrollo apps a medida para tiendas Shopify que sustituyen las apps que ya pagan cada mes: regalos con la compra, descuentos, muestras de color, carrito deslizante, colecciones automáticas… Lo he hecho para varias tiendas. En la imagen, las 14 apps que dejó de pagar una de ellas.",
    antes: ["14 apps de pago: unos 193 € al mes", "Cada app con su cuota, sus límites y su código en la tienda"],
    despues: ["Funciones a medida, hechas para esa tienda", "Sin cuotas por app"],
    ahorroAnual: 2300,
    notaAhorro: "Sumando el plan de pago más barato de cada app: 224,70 $ al mes (unos 193 €).",
  },
  {
    id: "comprados-juntos",
    nombre: "«Comprados juntos» a medida en Shopify",
    sustituye: "Fether",
    cliente: true,
    imagen: "/casos/comprados-juntos.webp",
    alt: "Ficha de producto de una zapatilla con el bloque «Complétalo con…»: la plantilla extraíble ya marcada y en la misma talla que la zapatilla",
    descripcion:
      "Una app para una tienda de calzado que muestra en la ficha lo que se compra junto (la zapatilla y su plantilla extraíble) y lo añade al carrito a la vez. Si eliges la 38, la plantilla se pone en la 38; si esa talla está agotada, avisa. Bundles ilimitados, descuento opcional con cuenta atrás, y se maneja también con agentes de IA: los 6 bundles que había se pasaron a la app desde un vídeo de pantalla de 2 minutos. Hecha y en marcha en dos días.",
    antes: ["Fether: unos 13 € al mes", "El plan gratis solo deja 3 bundles"],
    despues: ["Sin cuota de app", "Bundles ilimitados y la talla sincronizada"],
    ahorroAnual: 155,
  },
];

const SLUG_RESERVA = "revisar-mis-costes";
const PROPIOS = CASOS.filter((c) => !c.cliente);
const DE_CLIENTES = CASOS.filter((c) => c.cliente);
const suma = (lista) => lista.reduce((s, c) => s + c.ahorroAnual, 0);

// Los botones de cada caso bajan al calendario incrustado al final.
function irAReservar(e) {
  const destino = document.getElementById("reservar");
  if (!destino) return;
  e.preventDefault();
  destino.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Columna({ titulo, items, ahora }) {
  return (
    <div className={`rounded-sm p-4 ${ahora ? "bg-[#7000FF]/5 border border-[#7000FF]/30" : "bg-gray-50 border border-gray-200"}`}>
      <p className={`text-xs font-bold uppercase tracking-widest mb-2 ${ahora ? "text-[#7000FF]" : "text-gray-500"}`} style={rubik}>{titulo}</p>
      <ul className="flex flex-col gap-1.5 text-gray-800" style={rubik}>
        {items.map((t) => (
          <li key={t} className="flex gap-2 leading-snug">
            <span aria-hidden="true" className={ahora ? "text-[#7000FF] font-bold" : "text-gray-400"}>{ahora ? "✓" : "✕"}</span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ancho: la última tarjeta de una sección impar ocupa toda la fila, con la imagen a la izquierda.
function Caso({ caso, ancho }) {
  return (
    <article id={caso.id} className={`bg-white shadow-xl rounded-sm overflow-hidden flex flex-col ${ancho ? "md:col-span-2 md:flex-row" : ""}`}>
      <div className={`p-[2px] bg-gradient-to-r from-[#0067FD] to-[#7000FF] ${ancho ? "md:w-1/2 md:flex-none" : ""}`}>
        <img src={caso.imagen} alt={caso.alt} loading="lazy" className={`w-full aspect-[16/10] object-cover object-top bg-gray-900 ${ancho ? "md:aspect-auto md:h-full md:object-left-top" : ""}`} />
      </div>
      <div className="px-6 md:px-8 py-7 flex flex-col gap-5 flex-1">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#7000FF] mb-1" style={rubik}>{caso.clientes ? "Para clientes · " : caso.cliente ? "Para un cliente · " : ""}Sustituye a {caso.sustituye}</p>
          <h3 className="text-2xl md:text-3xl font-bold text-gray-900" style={rubik}>{caso.nombre}</h3>
        </div>
        <p className="text-lg text-gray-800 leading-relaxed" style={georgia}>{caso.descripcion}</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <Columna titulo="Antes" items={caso.antes} />
          <Columna titulo="Ahora" items={caso.despues} ahora />
        </div>
        <div className="mt-auto pt-4 border-t border-gray-200" style={rubik}>
          <p className="text-sm text-gray-500">{caso.etiquetaAhorro || "Ahorro al año"}</p>
          <p className="text-3xl font-bold text-gray-900 tabular-nums">{euros(caso.ahorro ?? caso.ahorroAnual)}</p>
          {caso.notaAhorro && <p className="text-sm text-gray-600 mt-1">{caso.notaAhorro}</p>}
          <a href="#reservar" onClick={irAReservar}
            className="mt-5 flex w-full items-center justify-center rounded-sm bg-[#7000FF] px-6 py-3.5 font-bold text-white transition-colors hover:bg-[#0067FD]">
            Lo quiero para mi negocio
          </a>
        </div>
      </div>
    </article>
  );
}

function Total({ etiqueta, valor, nota }) {
  return (
    <div className="rounded-sm p-[2px] bg-gradient-to-r from-[#0067FD] to-[#7000FF]">
      <div className="bg-white rounded-sm px-6 py-5 h-full" style={rubik}>
        <p className="text-gray-700">{etiqueta}</p>
        <p className="text-4xl md:text-5xl font-bold text-gray-900 tabular-nums mt-1">{euros(valor)}</p>
        {nota && <p className="text-sm text-gray-500 mt-1">{nota}</p>}
      </div>
    </div>
  );
}

function Seccion({ titulo, texto, casos }) {
  return (
    <section className="mb-12">
      <div className="px-1 mb-6">
        <h2 className="text-2xl md:text-3xl font-bold uppercase text-gray-900" style={rubik}>{titulo}</h2>
        <p className="text-lg text-gray-700 mt-2" style={georgia}>{texto}</p>
      </div>
      <div className="grid md:grid-cols-2 gap-8">
        {casos.map((c, i) => <Caso key={c.id} caso={c} ancho={casos.length % 2 === 1 && i === casos.length - 1} />)}
      </div>
    </section>
  );
}

export default function Casos() {
  return (
    <>
      <Helmet>
        <html lang="es" />
        <title>{TITULO}</title>
        <meta name="description" content={DESCRIPCION} />
        <link rel="canonical" href={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="es_ES" />
        <meta property="og:site_name" content="Antiagencia" />
        <meta property="og:title" content={TITULO} />
        <meta property="og:description" content={DESCRIPCION} />
        <meta property="og:url" content={URL} />
        <meta property="og:image" content={IMAGEN} />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen bg-gray-100 flex flex-col">
        <main className="flex-1 w-full max-w-6xl mx-auto px-3 md:px-6 pt-8 md:pt-14">
          <Hoja>
            <p className="text-xs font-bold uppercase tracking-widest text-[#7000FF] mb-3" style={rubik}>Casos</p>
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 leading-tight mb-6" style={rubik}>
              Lo que he dejado de pagar desde que me hago mis propias herramientas
            </h1>
            <p className="text-lg text-gray-800 leading-loose mb-4">
              Antes de ofrecértelo a ti, lo probé conmigo y con mi equipo: cinco herramientas hechas con IA que sustituyen programas por los
              que pagaba cada mes.
            </p>
            <p className="text-lg text-gray-800 leading-loose mb-8">
              Cuando vi que funcionaba, empecé a hacerlo para clientes: herramientas de WhatsApp, CRMs conectados a la web y apps de Shopify
              que sustituyen las que ya pagaban. Hacen lo que de verdad se usa, se adaptan a cómo trabaja cada uno y no suben de precio.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <Total etiqueta="Lo que me ahorro yo al año" valor={suma(PROPIOS)} nota="Con mis cinco herramientas" />
              <Total etiqueta="Lo que ahorran mis clientes al año" valor={suma(DE_CLIENTES)} nota="En los cuatro casos de abajo (WhatsApp, con un envío al mes)" />
            </div>
          </Hoja>

          <Seccion titulo="Para mí y mi equipo" texto="Lo que uso cada día en Antiagencia." casos={PROPIOS} />
          <Seccion titulo="Para clientes" texto="Algunos de los proyectos a medida que he hecho para tiendas y negocios." casos={DE_CLIENTES} />

          <section id="reservar" className="scroll-mt-6 mb-14">
            <Hoja>
              <Titulo>¿Y en tu negocio?</Titulo>
              <p className="text-lg text-gray-800 leading-loose">
                Seguro que pagas alguna herramienta que usas a medias, o haces a mano algo que podría hacerse solo. Elige un hueco, repasamos
                lo que pagas y vemos qué tiene sentido construir y qué no. Son 30 minutos, gratis y sin compromiso.
              </p>
            </Hoja>
            <div className="max-w-2xl mx-auto -mt-4">
              <Reservar slug={SLUG_RESERVA} incrustado />
            </div>
          </section>
        </main>
        <FooterMinimal />
      </div>
    </>
  );
}
