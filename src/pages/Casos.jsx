import React from "react";
import { Helmet } from "react-helmet-async";
import FooterMinimal from "@/components/landing/FooterMinimal";
import { Hoja, Titulo, Boton, rubik } from "./antiStudioComun";

// Página /casos: herramientas que Raúl se ha hecho a medida y lo que se ahorra con cada una.
// Se manda a quien responde a los correos de prospección. Las cifras son las que da Raúl;
// la del editor de vídeo supone su ritmo actual de 3 reels al día (~90 al mes).
const URL = "https://antiagencia.es/casos";
const TITULO = "Casos: herramientas a medida y lo que ahorran | Antiagencia";
const DESCRIPCION =
  "Cinco herramientas que he construido con IA para mi equipo y lo que me ahorran: edición de vídeo, agentes, grabación de pantalla, calendarios y automatizaciones.";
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
    antes: ["Grok Bot: 100 € al mes", "Un asistente suelto"],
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
    despues: ["Unos 145 € por envío: solo lo que cobra Meta", "Sin plataforma intermedia ni cuota"],
    ahorro: 120,
    etiquetaAhorro: "Ahorro por cada envío",
    notaAhorro: "Para 2.459 contactos en España: Klaviyo cobra unos 0,11 € por mensaje de marketing y Meta, directamente, unos 0,059 €. Si se envía una vez al mes, son unos 1.440 € al año.",
  },
  {
    id: "crm-publicidad",
    nombre: "Web conectada a un CRM en hoja de cálculo",
    sustituye: "Zapier",
    cliente: true,
    imagen: "/casos/crm-publicidad.webp",
    alt: "Esquema: formularios de la web, Meta Ads y Google Ads pasan por un servidor propio y llegan a un CRM en Google Sheets con el coste por lead (datos de ejemplo)",
    descripcion:
      "Cada lead que entra por la web llega solo a un CRM en Google Sheets, junto con la campaña de la que viene y lo que se ha gastado en ella. Así se ve el coste por lead de cada campaña sin copiar nada a mano. Todo corre en un servidor propio, sin Zapier de por medio.",
    antes: ["Zapier: unos 100 € al mes"],
    despues: ["Un servidor propio de pocos euros al mes", "Leads y métricas de anuncios en la misma hoja"],
    ahorroAnual: 1200,
    notaAhorro: "La imagen es un ejemplo con datos inventados.",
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
    notaAhorro: "Sumando el plan de pago más barato de cada app: 224,70 $ al mes (unos 193 €). Cart2Cart no cuenta, porque se paga una sola vez por migración.",
  },
];

const AHORRO_TOTAL = CASOS.filter((c) => !c.cliente).reduce((s, c) => s + c.ahorroAnual, 0);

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

function Caso({ caso }) {
  return (
    <article id={caso.id} className="bg-white shadow-xl rounded-sm overflow-hidden flex flex-col">
      <div className="p-[2px] bg-gradient-to-r from-[#0067FD] to-[#7000FF]">
        <img src={caso.imagen} alt={caso.alt} loading="lazy" className="w-full aspect-[16/10] object-cover object-top bg-gray-900" />
      </div>
      <div className="px-6 md:px-8 py-7 flex flex-col gap-5 flex-1">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#7000FF] mb-1" style={rubik}>{caso.clientes ? "Para clientes · " : caso.cliente ? "Para un cliente · " : ""}Sustituye a {caso.sustituye}</p>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900" style={rubik}>{caso.nombre}</h2>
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
        </div>
      </div>
    </article>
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
            <p className="text-lg text-gray-800 leading-loose mb-8">
              Antes de ofrecértelo a ti, lo he probado conmigo y con mi equipo. Estas son cinco herramientas que he construido con IA para
              sustituir programas por los que pagaba cada mes, y otras que he montado para clientes. Hacen lo que de verdad se usa, se adaptan a cómo se trabaja y no suben de precio.
            </p>
            <div className="rounded-sm p-[2px] bg-gradient-to-r from-[#0067FD] to-[#7000FF]">
              <div className="bg-white rounded-sm px-6 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-2" style={rubik}>
                <p className="text-gray-700 text-lg">Ahorro total al año entre mis cinco herramientas</p>
                <p className="text-4xl md:text-5xl font-bold text-gray-900 tabular-nums">{euros(AHORRO_TOTAL)}</p>
              </div>
            </div>
          </Hoja>

          <div className="grid md:grid-cols-2 gap-8 mb-10">
            {CASOS.map((c) => <Caso key={c.id} caso={c} />)}
          </div>

          <Hoja>
            <Titulo>¿Y en tu negocio?</Titulo>
            <p className="text-lg text-gray-800 leading-loose mb-6">
              Seguro que pagas alguna herramienta que usas a medias, o haces a mano algo que podría hacerse solo. Agenda una llamada, repasamos
              lo que pagas y vemos qué tiene sentido construir y qué no.
            </p>
            <Boton href="/reservar/revisar-mis-costes">Revisar mis costes</Boton>
            <p className="text-sm text-gray-600 mt-3" style={rubik}>Una llamada de 30 minutos, gratis y sin compromiso.</p>
          </Hoja>
        </main>
        <FooterMinimal />
      </div>
    </>
  );
}
