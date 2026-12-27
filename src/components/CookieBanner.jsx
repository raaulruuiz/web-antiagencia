import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  leerConsentimiento,
  aceptarCookies,
  rechazarCookies,
  EVENTO_CONFIGURAR,
} from "@/lib/consentimiento";

// Banner de cookies. Hasta que se pulsa «Aceptar» no se carga Meta Pixel,
// Google Tag Manager, Google Ads ni Hotjar (ver src/lib/consentimiento.js).
// Se reabre desde el enlace «Configurar cookies» del pie.
const TEXTOS = {
  es: {
    titulo: "Configuración de cookies",
    texto:
      "Usamos cookies propias, necesarias para que la web funcione, y, solo si las aceptas, cookies de terceros (Meta, Google y Hotjar) para medir campañas, mostrarte publicidad y ver cómo se usa la web. Puedes cambiar de opinión cuando quieras en «Configurar cookies», al pie de la página. Más información en la",
    cookies: "Política de Cookies",
    y: "y la",
    privacidad: "Política de Privacidad",
    aceptadas: "Ahora mismo las tienes aceptadas.",
    rechazadas: "Ahora mismo las tienes rechazadas.",
    rechazar: "Rechazar",
    aceptar: "Aceptar",
  },
  en: {
    titulo: "Cookie settings",
    texto:
      "We use our own cookies, which the website needs to work, and, only if you accept them, third-party cookies (Meta, Google and Hotjar) to measure campaigns, show you ads and see how the website is used. You can change your mind at any time in “Cookie settings”, at the bottom of the page. More information in the",
    cookies: "Cookie Policy",
    y: "and the",
    privacidad: "Privacy Policy",
    aceptadas: "You have currently accepted them.",
    rechazadas: "You have currently rejected them.",
    rechazar: "Reject",
    aceptar: "Accept",
  },
};
// Páginas en inglés (y las de la revisión con ?idioma=en): el banner sale en inglés.
const RUTAS_EN = ["/cases"];

export default function CookieBanner() {
  const { pathname, search } = useLocation();
  const enIngles = RUTAS_EN.includes(pathname.toLowerCase().replace(/\/$/, "")) || new URLSearchParams(search).get("idioma") === "en";
  const t = TEXTOS[enIngles ? "en" : "es"];
  const [visible, setVisible] = useState(false);
  const [actual, setActual] = useState(null);

  useEffect(() => {
    if (!leerConsentimiento()) setVisible(true);
    const abrir = () => {
      setActual(leerConsentimiento());
      setVisible(true);
    };
    window.addEventListener(EVENTO_CONFIGURAR, abrir);
    return () => window.removeEventListener(EVENTO_CONFIGURAR, abrir);
  }, []);

  const accept = () => {
    aceptarCookies();
    setVisible(false);
  };

  const reject = () => {
    setVisible(false);
    rechazarCookies();
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label={t.titulo}
      className="fixed bottom-0 left-0 right-0 z-50 bg-[#1a1a1a] border-t border-white/10 px-6 py-5 shadow-2xl"
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <p className="font-body text-white/70 text-sm leading-relaxed flex-1">
          {t.texto}{" "}
          <Link to="/PoliticaCookies" className="text-[#0067FD] hover:text-[#7000FF] underline underline-offset-2 transition-colors">
            {t.cookies}
          </Link>{" "}
          {t.y}{" "}
          <Link to="/politica-privacidad" className="text-[#0067FD] hover:text-[#7000FF] underline underline-offset-2 transition-colors">
            {t.privacidad}
          </Link>.
          {actual && (
            <span className="block mt-1 text-white/50">
              {actual === "accepted" ? t.aceptadas : t.rechazadas}
            </span>
          )}
        </p>
        <div className="flex gap-3 flex-shrink-0">
          <button
            onClick={reject}
            className="font-body text-sm font-semibold text-white border border-white/60 hover:border-white px-5 py-2 rounded-lg transition-colors"
          >
            {t.rechazar}
          </button>
          <button
            onClick={accept}
            className="font-body text-sm font-semibold text-white bg-[#0067FD] hover:bg-[#7000FF] border border-[#0067FD] hover:border-[#7000FF] px-5 py-2 rounded-lg transition-colors"
          >
            {t.aceptar}
          </button>
        </div>
      </div>
    </div>
  );
}
