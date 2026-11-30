import React from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import Footer from "@/components/landing/Footer";

// Anexo IV de la subvención de la Diputación de Granada (jóvenes 18-35, edición 2026).
// La convocatoria obliga a tenerlo publicado en la web: no cambiar la ruta (/subvencion) ni los archivos.
const IMAGEN = "/subvencion/anexo-iv-diputacion-granada.jpg";
const PDF = "/subvencion/anexo-iv-diputacion-granada.pdf";

export default function SubvencionDiputacion() {
  return (
    <>
    <Helmet>
      <title>Subvención Diputación de Granada · Anexo IV | Antiagencia</title>
      <meta name="robots" content="noindex" />
    </Helmet>
    <div className="min-h-screen bg-[#121212] text-white flex flex-col">
      <div className="max-w-3xl mx-auto px-6 py-20">
        <Link to={createPageUrl("Home")} className="text-[#0067FD] hover:underline text-sm mb-10 inline-block">
          ← Volver al inicio
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold mb-2">Subvención Diputación de Granada</h1>
        <p className="text-white/40 text-sm mb-10">Anexo IV</p>

        <a href={PDF} target="_blank" rel="noopener noreferrer" className="block">
          <img
            src={IMAGEN}
            alt="Anexo IV de la Diputación de Granada: declaración de actividad beneficiaria de la subvención para fomentar el emprendimiento, el autoempleo y la actividad empresarial desarrollada por jóvenes de 18 a 35 años, edición 2026"
            width={1600}
            height={1131}
            className="w-full h-auto rounded-sm bg-white"
          />
        </a>

        <a href={PDF} download className="text-[#0067FD] hover:underline text-sm mt-6 inline-block">
          Descargar el Anexo IV en PDF
        </a>
      </div>
    </div>
    <Footer />
    </>
  );
}
