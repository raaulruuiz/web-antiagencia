import React from "react";
import { Helmet } from "react-helmet-async";
import FooterMinimal from "@/components/landing/FooterMinimal";
import CalculadoraAhorroBloque from "@/components/calculadora/CalculadoraAhorro";
import { CONFIG_CALCULADORA } from "@/config/calculadoraAhorro.config";

// Página /calculadora-ahorro. La web es SPA sin prerender: el contenido indexable depende
// de que el buscador ejecute JavaScript (avisado a Raúl).
const URL = "https://antiagencia.es/calculadora-ahorro";
const TITULO = "Calculadora de ahorro en software | Antiagencia";
const DESCRIPCION =
  "Apunta las herramientas que pagas y estima cuánto podrías ahorrar al mes si una parte las tuvieras hechas a medida con IA. Gratis y sin registro.";
const IMAGEN = "https://antiagencia.es/og-image.jpg";

const rubik = { fontFamily: "'Rubik', sans-serif" };
const georgia = { fontFamily: "Georgia, 'Times New Roman', serif" };

const FAQ = [
  ["¿De dónde salen los números?", "Del gasto que me indicas y de unos porcentajes de partida que tú puedes cambiar. No son estadísticas de mercado ni un presupuesto."],
  ["¿Qué significa sustituir una herramienta?", "Construir una versión a medida, con IA, que haga lo que de verdad usas de esa herramienta, y dejar de pagar la suscripción."],
  ["¿Por qué algunas herramientas no cuentan?", "Hay cosas que no tiene sentido sustituir tal cual (por ejemplo, el correo del equipo o la plataforma de tu tienda). Y si tu CRM está muy integrado con un portal o es muy de tu sector, no lo doy por hecho: lo vemos en la llamada."],
  ["¿Y si el ahorro sale bajo?", "Pasa. A veces lo interesante no es dejar de pagar lo de ahora, sino construir lo que te falta. Lo vemos igual."],
  ["¿Guardáis lo que escribo?", "No, a no ser que agendes una llamada o pidas presupuesto. El cálculo se hace en tu navegador."],
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Calculadora de ahorro en software",
    url: URL,
    description: DESCRIPCION,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "es-ES",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    publisher: { "@type": "Organization", name: "Antiagencia", url: "https://antiagencia.es" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  },
];

const porcentaje = (v) => `${Math.round(v * 100)}\u00a0%`;

export default function CalculadoraAhorro() {
  const { categorias, escenarios } = CONFIG_CALCULADORA;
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
        <meta name="twitter:title" content={TITULO} />
        <meta name="twitter:description" content={DESCRIPCION} />
        <meta name="twitter:image" content={IMAGEN} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="min-h-screen bg-gray-100 flex flex-col">
        <main className="flex-1 w-full max-w-4xl mx-auto px-3 md:px-6 pt-8 md:pt-14">
          <section className="bg-white shadow-xl rounded-sm px-5 md:px-12 py-10 md:py-12 mb-10">
            <CalculadoraAhorroBloque modo="pagina" />
          </section>

          <section className="bg-white shadow-xl rounded-sm px-5 md:px-12 py-10 md:py-12 mb-10" aria-labelledby="como-lo-calculo">
            <h2 id="como-lo-calculo" className="text-2xl md:text-3xl font-bold uppercase text-gray-900 mb-5" style={rubik}>Cómo lo calculo</h2>
            <div className="text-lg text-gray-800 leading-loose flex flex-col gap-4" style={georgia}>
              <p>
                Sumo lo que pagas al mes por cada herramienta (si pagas por usuario, multiplico por los usuarios; si pagas al año, lo divido
                entre doce). A cada herramienta le aplico un porcentaje de partida según lo que hace: la parte de ese gasto que podrías dejar de
                pagar si la tuvieras hecha a medida con IA.
              </p>
              <p>
                Te enseño tres escenarios: prudente ({porcentaje(escenarios.prudente)} del porcentaje), base y optimista (
                {porcentaje(escenarios.optimista)}, sin pasar nunca del 100 %). Los porcentajes los puedes cambiar tú en el resultado.
              </p>
            </div>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm md:text-base" style={rubik}>
                <caption className="sr-only">Porcentajes de partida por tipo de herramienta</caption>
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th scope="col" className="py-2 pr-4 font-bold text-gray-900">Tipo de herramienta</th>
                    <th scope="col" className="py-2 font-bold text-gray-900 text-right">% de partida</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(categorias).map(([id, c]) => (
                    <tr key={id} className="border-b border-gray-100">
                      <td className="py-2 pr-4 text-gray-800">{c.etiqueta}</td>
                      <td className="py-2 text-right text-gray-800 tabular-nums">{c.reemplazable === 0 ? "No cuenta" : porcentaje(c.reemplazable)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-gray-600" style={rubik}>
              Son supuestos de partida, no datos de mercado. Los precios del catálogo son orientativos: cámbialos por lo que pagas tú.
            </p>
          </section>

          <section className="bg-white shadow-xl rounded-sm px-5 md:px-12 py-10 md:py-12 mb-14" aria-labelledby="preguntas">
            <h2 id="preguntas" className="text-2xl md:text-3xl font-bold uppercase text-gray-900 mb-6" style={rubik}>Preguntas frecuentes</h2>
            <div className="flex flex-col gap-6">
              {FAQ.map(([q, a]) => (
                <div key={q}>
                  <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2" style={rubik}>{q}</h3>
                  <p className="text-lg text-gray-800 leading-relaxed" style={georgia}>{a}</p>
                </div>
              ))}
            </div>
          </section>
        </main>
        <FooterMinimal />
      </div>
    </>
  );
}
