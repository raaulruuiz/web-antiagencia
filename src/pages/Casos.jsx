import React, { useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import FooterMinimal from "@/components/landing/FooterMinimal";
import HerramientaRevision from "@/components/revision/HerramientaRevision";
import { Antetitulo, ESTILOS, Marco, claseBoton, desplazarA, rubik, sinMovimiento } from "@/components/revision/comun";

// Página /casos: herramientas que Raúl se ha hecho a medida y lo que se ahorra con cada una.
// Se manda a quien responde a los correos de prospección. Estilo oscuro de la portada y, al final,
// la misma revisión de cuotas y horas (mismo flujo y misma página /revision/gracias).
// Las cifras son las que da Raúl;
// la del editor de vídeo supone su ritmo actual de 3 reels al día (~90 al mes).
// En inglés está en /cases (Cases.jsx): misma página con los textos de casosDatosEn.js. Al cambiar un texto aquí, cámbialo allí.
const CASOS_ES = {
  idioma: "es",
  url: "https://antiagencia.es/casos",
  locale: "es_ES",
  origen: "casos",
  titulo: "Casos: herramientas a medida y lo que ahorran | Antiagencia",
  descripcion:
    "Herramientas a medida que he construido con IA para mi equipo y para clientes, y lo que ahorra cada una: vídeo, agentes, WhatsApp, CRM, apps de Shopify y más. Y otras cosas que hago con IA: webs dinámicas, videojuegos y vídeo.",
  euros: (n) => `${new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(n)}\u00a0€`,
  hero: {
    antetitulo: "Casos",
    titular: "Lo que he dejado de pagar desde que me hago mis propias herramientas",
    p1: "Antes de ofrecértelo a ti, lo probé conmigo y con mi equipo: ocho herramientas hechas con IA que sustituyen programas por los que pagaba cada mes.",
    p2: "Cuando vi que funcionaba, empecé a hacerlo para clientes: herramientas de WhatsApp, CRMs conectados a la web y apps de Shopify que sustituyen las que ya pagaban. Hacen lo que de verdad se usa, se adaptan a cómo trabaja cada uno y no suben de precio.",
    p3: ["Y no todo es ahorrar: al final tienes ", "otras cosas que hago con IA", ", como webs dinámicas, videojuegos y vídeo."],
    totalPropio: "Lo que me ahorro yo al año",
    notaPropio: "Antiagencia OS no suma: es la evolución de Anti-Agente",
    totalClientes: "Lo que ahorran mis clientes al año",
    notaClientes: "En los cuatro casos de abajo (WhatsApp, con un envío al mes)",
    boton: "¿Cuánto podrías ahorrar tú?",
  },
  propios: { titulo: "Para mí y mi equipo", texto: "Lo que uso cada día en Antiagencia." },
  deClientes: { titulo: "Para clientes", texto: "Algunos de los proyectos a medida que he hecho para tiendas y negocios." },
  tarjeta: {
    cliente: "Para un cliente · ",
    clientes: "Para clientes · ",
    sustituye: "Sustituye a ",
    antes: "Antes",
    ahora: "Ahora",
    ahorro: "Ahorro al año",
    boton: "Lo quiero para mi negocio",
  },
  otras: {
    antetitulo: "Más allá del ahorro",
    titulo: "Otras cosas que desarrollo con IA",
    texto: "Aquí no hay cuotas que dejar de pagar. Son proyectos distintos que también hago con IA, por si tienes una idea en la cabeza.",
  },
  form: {
    titulo: "¿Y en tu negocio?",
    intro:
      "Seguro que pagas alguna herramienta que usas a medias, o haces a mano algo que podría hacerse solo. Apunta lo que pagas y lo que haces a mano, a ojo vale, y te digo cuánto podrías ahorrarte.",
  },
};
const IMAGEN = "https://antiagencia.es/og-image.jpg";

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
    id: "antiagencia-os",
    nombre: "Antiagencia OS",
    sustituye: "Grok Bot",
    imagen: "/casos/antiagencia-os.webp",
    alt: "Antiagencia OS: panel de inicio con tareas, bandeja, proyectos en desarrollo, ingresos previstos y la agenda del día",
    descripcion:
      "La evolución de Anti-Agente. Un panel donde veo de un vistazo cómo va mi negocio (tareas, bandeja, proyectos, clientes, finanzas, prospección…) y donde trabajan todos mis agentes, sean de ChatGPT, Claude, Muse, Dot… Todos con los datos del negocio delante y en el mismo sitio.",
    antes: ["Grok Bot: 100 € al mes", "Cada dato y cada agente en una app distinta"],
    despues: ["Va con las suscripciones que ya pago", "Todo el negocio y todos los agentes en un panel"],
    ahorroAnual: 1200,
    sinSumar: true, // mismo ahorro que Anti-Agente: no se duplica en el total
    notaAhorro: "El mismo que Anti-Agente, del que es la evolución, así que no lo sumo al total.",
  },
  {
    id: "equipo-humano",
    nombre: "Equipo de agentes de IA",
    sustituye: "un equipo humano",
    imagen: "/casos/equipo-humano.webp",
    alt: "Ilustración de un equipo de tres personas: web, email marketing y anuncios",
    descripcion:
      "Sustituí un equipo de 3 personas que se encargaban de la web, el email marketing y los anuncios por agentes de IA que hacen el mismo trabajo, supervisados por mí.",
    antes: ["1.500 € al mes por persona: 4.500 € al mes", "Coordinar y controlar a un equipo humano"],
    despues: ["Va con las suscripciones que ya pago", "Un equipo que trabaja 24 horas sin parar"],
    ahorroAnual: 54000,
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
    id: "japones",
    nombre: "App para aprender japonés",
    sustituye: "Duolingo o una academia",
    imagen: "/casos/japones.webp",
    alt: "App para aprender japonés: temario por bloques como fundamentos y viajar por Japón, con Dot, el profesor de IA",
    descripcion:
      "Una app para aprender japonés que se adapta en tiempo real a mi progreso y a lo que quiero conseguir: hablar y leer, no escribir. No es un curso programado: va cambiando según cómo avanzo. Tiene un profesor de IA con el que puedo hablar, que me corrige, me guía y es el que adapta todo el aprendizaje a mi ritmo.",
    antes: ["Academia: de 70 a 110 € al mes", "Super Duolingo: unos 100 € al año", "Un temario igual para todos"],
    despues: ["Un profesor de IA con el que hablo", "Las lecciones se adaptan a mi progreso"],
    ahorroAnual: 900,
    notaAhorro: "Frente a una academia con 2 horas de clase a la semana (unos 90 € al mes, de septiembre a junio). Frente a Duolingo serían unos 100 € al año.",
  },
  {
    id: "apps-shopify",
    nombre: "Apps a medida para Shopify",
    sustituye: "las apps de pago de la tienda",
    cliente: true,
    imagen: "/casos/apps-shopify.webp",
    alt: "Lista de 14 apps de Shopify desinstaladas en la tienda de un cliente: regalos, descuentos, muestras de color, carrito, colecciones y más",
    descripcion:
      "Apps a medida para una tienda Shopify que sustituyen las apps que pagaba cada mes: regalos con la compra, descuentos, muestras de color, carrito deslizante, colecciones automáticas… En la imagen, las 14 apps que dejó de pagar.",
    antes: ["14 apps de pago: unos 193 € al mes", "Cada app con su cuota, sus límites y su código en la tienda"],
    despues: ["Funciones a medida, hechas para esa tienda", "Sin cuotas por app"],
    ahorroAnual: 2300,
    notaAhorro: "Sumando el plan de pago más barato de cada app: 224,70 $ al mes (unos 193 €).",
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
    id: "comprados-juntos",
    nombre: "«Comprados juntos» a medida en Shopify",
    sustituye: "Fether",
    cliente: true,
    imagen: "/casos/comprados-juntos.webp",
    alt: "Ficha de producto de una zapatilla con el bloque «Complétalo con…»: la plantilla extraíble ya marcada y en la misma talla que la zapatilla",
    descripcion:
      "Muestra en la ficha de producto lo que se suele comprar junto, como la zapatilla y su plantilla, y lo añade al carrito con un solo clic. La talla se sincroniza sola y avisa si está agotada. Bundles ilimitados, descuentos opcionales con cuenta atrás, textos y estilos de la marca, y se puede manejar con agentes de IA.",
    antes: ["Fether: unos 13 € al mes", "El plan gratis solo deja 3 bundles"],
    despues: ["Sin cuota de app", "Bundles ilimitados y la talla sincronizada"],
    ahorroAnual: 155,
  },
];

const suma = (lista) => lista.reduce((s, c) => s + (c.sinSumar ? 0 : c.ahorroAnual), 0);

// Otras cosas que hago con IA, sin ahorro que contar. Los vídeos se reproducen solos, sin sonido y en bucle, como un GIF.
const OTRAS = [
  {
    id: "webs-dinamicas",
    nombre: "Webs dinámicas",
    etiqueta: "Webs",
    video: "/casos/web-dinamica.mp4",
    imagen: "/casos/web-dinamica.webp",
    alt: "Propuesta de web para una tienda de mamparas: al hacer scroll se mide el baño, se monta la mampara pieza a pieza y la escena gira en 3D",
    descripcion:
      "Webs que se mueven y cambian según haces scroll, totalmente distintas a las que estás acostumbrado a ver. En esta propuesta para una tienda de mamparas, el baño se mide, la mampara se monta pieza a pieza y al final puedes configurarla tú.",
  },
  {
    id: "videojuegos",
    nombre: "Videojuegos personalizados",
    etiqueta: "Juegos",
    imagen: "/casos/videojuego.webp",
    alt: "Videojuego de rol en pixel art: un personaje junto a dos carretas, un caballo y una hoguera, con mapa, inventario y barras de vida",
    descripcion:
      "Juegos hechos a medida, con su historia, sus personajes y su mundo: para una marca, una campaña, un evento o simplemente porque te apetece tener el tuyo.",
  },
  {
    id: "contenido-ia",
    nombre: "Contenido con IA",
    etiqueta: "Vídeo",
    video: "/casos/contenido-ia.mp4",
    imagen: "/casos/contenido-ia.webp",
    alt: "Fragmento de anime hecho con IA: una mano en una pared de piedra, un símbolo de fuego y un personaje de espaldas en un túnel",
    descripcion:
      "Vídeos, animaciones e imágenes generados con IA, con el estilo que necesites. Este fragmento de anime está hecho de principio a fin con IA.",
  },
];

const aparecer = (retraso = 0) =>
  sinMovimiento()
    ? {}
    : { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.55, delay: retraso } };

// Los botones de cada caso bajan a la revisión del final y ponen el foco en el primer paso.
const irAlFormulario = (e) => {
  e?.preventDefault();
  desplazarA("form");
  setTimeout(() => document.getElementById("rv-paso-titulo")?.focus({ preventScroll: true }), sinMovimiento() ? 0 : 450);
};

function BotonForm({ children, className = "" }) {
  return (
    <a href="#form" onClick={irAlFormulario} className={`${claseBoton} ${className}`}>
      {children}
      <ArrowDown aria-hidden="true" className="w-5 h-5" />
    </a>
  );
}

function Columna({ titulo, items, ahora }) {
  return (
    <div className={`rounded-xl border p-4 ${ahora ? "border-[#5c9dff]/30 bg-[#0067FD]/10" : "border-white/10 bg-white/[0.03]"}`}>
      <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] mb-2 ${ahora ? "text-[#8fb8ff]" : "text-white/55"}`}>{titulo}</p>
      <ul className="flex flex-col gap-1.5">
        {items.map((t) => (
          <li key={t} className={`flex gap-2 leading-snug ${ahora ? "text-white" : "text-white/80"}`}>
            <span aria-hidden="true" className={ahora ? "text-[#8fb8ff] font-bold" : "text-white/40"}>{ahora ? "✓" : "✕"}</span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ancho: la última tarjeta de una sección impar ocupa toda la fila, con la imagen a la izquierda.
function Caso({ t, caso, ancho, indice }) {
  return (
    <motion.article id={caso.id} {...aparecer(Math.min(indice % 2, 1) * 0.06)} className={`min-w-0 scroll-mt-6 ${ancho ? "md:col-span-2" : ""}`}>
      <Marco className="h-full" interior={`flex flex-col overflow-hidden ${ancho ? "md:flex-row" : ""}`}>
        <div className={`relative bg-[#0d0d12] overflow-hidden ${ancho ? "md:w-1/2 md:flex-none" : ""}`}>
          <img src={caso.imagen} alt={caso.alt} loading="lazy" decoding="async" className={`w-full aspect-[16/10] object-cover object-top ${ancho ? "md:aspect-auto md:h-full md:object-left-top" : ""}`} />
        </div>
        <div className="px-5 sm:px-7 py-6 sm:py-7 flex flex-col gap-5 flex-1 min-w-0">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8fb8ff] mb-1.5">
              {caso.clientes ? t.tarjeta.clientes : caso.cliente ? t.tarjeta.cliente : ""}{t.tarjeta.sustituye}{caso.sustituye}
            </p>
            <h3 className="text-2xl md:text-3xl font-bold text-white">{caso.nombre}</h3>
          </div>
          <p className="text-lg text-white/75 leading-relaxed">{caso.descripcion}</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <Columna titulo={t.tarjeta.antes} items={caso.antes} />
            <Columna titulo={t.tarjeta.ahora} items={caso.despues} ahora />
          </div>
          <div className="mt-auto pt-4 border-t border-white/10">
            <p className="text-sm text-white/60">{caso.etiquetaAhorro || t.tarjeta.ahorro}</p>
            <p className="text-3xl font-bold tabular-nums rv-degradado">{t.euros(caso.ahorro ?? caso.ahorroAnual)}</p>
            {caso.notaAhorro && <p className="text-sm text-white/60 mt-1">{caso.notaAhorro}</p>}
            {t.form && <BotonForm className="mt-5 w-full">{t.tarjeta.boton}</BotonForm>}
          </div>
        </div>
      </Marco>
    </motion.article>
  );
}

function Total({ etiqueta, valor, nota }) {
  return (
    <Marco interior="px-6 py-5">
      <p className="text-white/75">{etiqueta}</p>
      <p className="text-4xl md:text-5xl font-bold tabular-nums mt-1 rv-degradado">{valor}</p>
      {nota && <p className="text-sm text-white/55 mt-1">{nota}</p>}
    </Marco>
  );
}

function Seccion({ t, titulo, texto, casos }) {
  return (
    <section className="px-5 pb-14 sm:pb-20">
      <div className="max-w-6xl mx-auto">
        <motion.div {...aparecer()} className="mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold leading-[1.05] mb-3">{titulo}</h2>
          <p className="text-lg text-white/75">{texto}</p>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-5">
          {casos.map((c, i) => <Caso key={c.id} t={t} caso={c} indice={i} ancho={casos.length % 2 === 1 && i === casos.length - 1} />)}
        </div>
      </div>
    </section>
  );
}

// Vídeo en bucle que solo se descarga y se reproduce cuando está a la vista.
// Con movimiento reducido no arranca solo: se muestran los controles.
function VideoBucle({ src, poster, alt }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || sinMovimiento() || !("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    obs.observe(v);
    return () => obs.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="none"
      controls={sinMovimiento()}
      className="w-full aspect-video object-cover object-top"
    />
  );
}

function Otras({ t, items }) {
  return (
    <section id="otras" aria-labelledby="otras-h2" className="px-5 pb-14 sm:pb-20 scroll-mt-6">
      <div className="max-w-6xl mx-auto">
        <motion.div {...aparecer()} className="mb-8 max-w-3xl">
          <Antetitulo className="mb-4">{t.otras.antetitulo}</Antetitulo>
          <h2 id="otras-h2" className="text-3xl sm:text-4xl font-bold leading-[1.05] mb-3">{t.otras.titulo}</h2>
          <p className="text-lg text-white/75">{t.otras.texto}</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-5">
          {items.map((o, i) => (
            <motion.article key={o.id} id={o.id} {...aparecer(i * 0.06)} className="min-w-0 scroll-mt-6">
              <Marco className="h-full" interior="flex flex-col overflow-hidden">
                <div className="relative bg-[#0d0d12] overflow-hidden">
                  {o.video ? (
                    <VideoBucle src={o.video} poster={o.imagen} alt={o.alt} />
                  ) : (
                    <img src={o.imagen} alt={o.alt} loading="lazy" decoding="async" className="w-full aspect-video object-cover" />
                  )}
                </div>
                <div className="px-5 sm:px-6 py-6 flex flex-col gap-3 flex-1 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8fb8ff]">{o.etiqueta}</p>
                  <h3 className="text-2xl font-bold text-white">{o.nombre}</h3>
                  <p className="text-white/75 leading-relaxed">{o.descripcion}</p>
                </div>
              </Marco>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Casos() {
  return <CasosPagina t={CASOS_ES} />;
}

// t: textos de la página en un idioma. Sin t.form no hay formulario ni botones que lleven a él. t.casos y t.otrasItems (por id) sustituyen a los textos en español de cada tarjeta.
export function CasosPagina({ t }) {
  const casos = CASOS.map((c) => ({ ...c, ...t.casos?.[c.id] }));
  const propios = casos.filter((c) => !c.cliente);
  const deClientes = casos.filter((c) => c.cliente);
  const otras = OTRAS.map((o) => ({ ...o, ...t.otrasItems?.[o.id] }));
  const { hash } = useLocation();
  // Enlaces directos a un caso (/casos#anti-editor) o a la revisión (/casos#form).
  useEffect(() => {
    if (hash) requestAnimationFrame(() => desplazarA(hash.slice(1)));
  }, [hash]);

  return (
    <>
      <Helmet>
        <html lang={t.idioma} />
        <title>{t.titulo}</title>
        <meta name="description" content={t.descripcion} />
        <link rel="canonical" href={t.url} />
        <link rel="alternate" hrefLang="es" href="https://antiagencia.es/casos" />
        <link rel="alternate" hrefLang="en" href="https://antiagencia.es/cases" />
        <meta name="theme-color" content="#121212" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content={t.locale} />
        <meta property="og:site_name" content="Antiagencia" />
        <meta property="og:title" content={t.titulo} />
        <meta property="og:description" content={t.descripcion} />
        <meta property="og:url" content={t.url} />
        <meta property="og:image" content={IMAGEN} />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>
      <style>{ESTILOS}</style>

      <div className="rv-raiz relative min-h-screen overflow-x-clip selection:bg-[#7000FF] selection:text-white" style={rubik}>
        {/* Fondo: rejilla y halos, como la portada */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1100px] overflow-hidden">
          <div className="absolute inset-0 rv-rejilla" />
          <div className="absolute -top-56 -left-40 w-[620px] h-[620px] rounded-full opacity-40 blur-3xl rv-flota" style={{ background: "radial-gradient(closest-side, #0067FD, transparent)" }} />
          <div className="absolute top-40 -right-56 w-[680px] h-[680px] rounded-full opacity-35 blur-3xl rv-flota" style={{ background: "radial-gradient(closest-side, #7000FF, transparent)", animationDelay: "-4s" }} />
        </div>

        <header className="relative z-10 px-5 pt-5 sm:pt-7">
          <div className="max-w-6xl mx-auto">
            <Link to="/" className="inline-flex items-center gap-2.5 min-h-[44px] font-bold tracking-[0.22em] text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5c9dff] rounded-md">
              <img src="/images/9563e10d2_AALogo.png" alt="" aria-hidden="true" width="28" height="28" className="w-7 h-7 object-contain" />
              ANTIAGENCIA
            </Link>
          </div>
        </header>

        <main className="relative">
          <section aria-labelledby="casos-h1" className="px-5 pt-6 sm:pt-12 pb-14 sm:pb-20">
            <motion.div {...aparecer()} className="max-w-6xl mx-auto">
              <div className="max-w-3xl">
                <Antetitulo className="mb-4">{t.hero.antetitulo}</Antetitulo>
                <h1 id="casos-h1" className="text-[2.15rem] leading-[1.05] sm:text-5xl xl:text-[3.6rem] font-bold tracking-tight text-white mb-6 break-words">
                  {t.hero.titular}
                </h1>
                <div className="space-y-4 text-lg sm:text-xl text-white/80 leading-relaxed mb-8">
                  <p>{t.hero.p1}</p>
                  <p>{t.hero.p2}</p>
                  <p>
                    {t.hero.p3[0]}<a href="#otras" onClick={(e) => { e.preventDefault(); desplazarA("otras"); }} className="underline decoration-white/30 underline-offset-4 hover:decoration-white">{t.hero.p3[1]}</a>{t.hero.p3[2]}
                  </p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <Total etiqueta={t.hero.totalPropio} valor={t.euros(suma(propios))} nota={t.hero.notaPropio} />
                <Total etiqueta={t.hero.totalClientes} valor={t.euros(suma(deClientes))} nota={t.hero.notaClientes} />
              </div>
              {t.form && <BotonForm className="mt-8 w-full sm:w-auto sm:min-w-[16rem]">{t.hero.boton}</BotonForm>}
            </motion.div>
          </section>

          <Seccion t={t} titulo={t.propios.titulo} texto={t.propios.texto} casos={propios} />
          <Seccion t={t} titulo={t.deClientes.titulo} texto={t.deClientes.texto} casos={deClientes} />

          <Otras t={t} items={otras} />

          {/* La misma revisión de la portada: el último paso pide el email y lleva a /revision/gracias. Sin t.form (/cases) no sale. */}
          {t.form && (
            <div className="relative border-y border-white/[0.06] bg-[#0f0f13]">
              <div aria-hidden="true" className="absolute inset-0 rv-rejilla opacity-50" />
              <HerramientaRevision
                origen={t.origen}
                titulo={t.form.titulo}
                intro={t.form.intro}
              />
            </div>
          )}
        </main>

        <FooterMinimal idioma={t.idioma} />
      </div>
    </>
  );
}
