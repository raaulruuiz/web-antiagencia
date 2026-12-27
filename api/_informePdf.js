// PDF del informe de la «Revisión de cuotas y horas»: mismas tarjetas y datos que /revision/gracias,
// con su estilo (fondo oscuro, azul y morado). Va adjunto al email. Lógica pura: se puede probar sin red.
import { jsPDF } from 'jspdf';
import { CONFIG_REVISION } from '../src/config/revisionCostes.config.js';
import { FORMATOS, TEXTOS } from '../src/lib/revisionCostes/idioma.js';
import { tarjetasResultado } from '../src/lib/revisionCostes/tarjetas.js';
import { LOGO_PNG_BASE64 } from './_logoRevision.js';

const C = {
  fondo: '#121212',
  tarjeta: '#1a1b26',
  borde: '#2c3352',
  texto: '#ffffff',
  suave: '#c9cbd6',
  etiqueta: '#9a9db0',
  azul: '#8fb8ff',
  azulFuerte: '#0067FD',
  morado: '#a87bff',
  moradoFondo: '#241052',
  moradoEtiqueta: '#e3d1ff',
  barra: '#2a2c3a',
};
const ANCHO = 210;
const ALTO = 297;
const MARGEN = 16;
const DENTRO = 8; // relleno de las tarjetas
const ANCHO_TARJETA = ANCHO - MARGEN * 2;

// Helvetica del PDF no tiene los espacios finos de Intl: se cambian por espacios normales.
const limpio = (t) => String(t ?? '').replace(/[\u00a0\u202f]/g, ' ');

export function construirPdf(resumen, { urlPresupuesto, idioma = 'es' } = {}) {
  const G = TEXTOS[idioma].gracias;
  const { euros, numero } = FORMATOS[idioma];
  const t = tarjetasResultado(resumen, CONFIG_REVISION, idioma);
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  doc.setProperties({ title: TEXTOS[idioma].informe.asunto, author: 'Antiagencia' });

  const fondo = () => {
    doc.setFillColor(C.fondo);
    doc.rect(0, 0, ANCHO, ALTO, 'F');
  };
  fondo();
  let y = MARGEN;

  // Si una tarjeta no cabe, página nueva (también oscura).
  const espacio = (alto) => {
    if (y + alto > ALTO - MARGEN) {
      doc.addPage();
      fondo();
      y = MARGEN;
    }
  };
  const fuente = (tam, estilo = 'normal', color = C.texto, espaciado = 0) => {
    doc.setFont('helvetica', estilo);
    doc.setFontSize(tam);
    doc.setTextColor(color);
    doc.setCharSpace(espaciado);
  };
  const escribir = (texto, x, yy, opciones) => doc.text(Array.isArray(texto) ? texto.map(limpio) : limpio(texto), x, yy, { lineHeightFactor: 1.35, ...opciones });
  const lineas = (texto, ancho) => doc.splitTextToSize(limpio(texto), ancho);
  const tarjeta = (alto, { relleno = C.tarjeta, borde = C.borde, grosor = 0.3 } = {}) => {
    doc.setFillColor(relleno);
    doc.setDrawColor(borde);
    doc.setLineWidth(grosor);
    doc.roundedRect(MARGEN, y, ANCHO_TARJETA, alto, 4, 4, 'FD');
  };
  const etiqueta = (texto, yy, color = C.etiqueta) => {
    fuente(7.5, 'bold', color, 0.6);
    escribir(String(texto).toUpperCase(), MARGEN + DENTRO, yy);
    doc.setCharSpace(0);
  };

  // Cabecera: logo X + ANTIAGENCIA.
  doc.addImage(LOGO_PNG_BASE64, 'PNG', MARGEN, y, 7, 7);
  fuente(10, 'bold', C.texto, 1.2);
  escribir('ANTIAGENCIA', MARGEN + 10, y + 5.2);
  y += 20;
  fuente(8, 'bold', C.azul, 1);
  escribir(String(G.antetitulo).toUpperCase(), MARGEN, y);
  y += 11;
  fuente(30, 'bold', C.azul);
  escribir(G.titulo, MARGEN, y);
  y += 10;

  const anchoTexto = ANCHO_TARJETA - DENTRO * 2;
  const derecha = MARGEN + ANCHO_TARJETA - DENTRO;

  // 1. Lo que te cuesta al año: cuotas + horas = total.
  if (t.filasCoste.length) {
    fuente(10.5);
    const filas = t.filasCoste.map((f) => ({ ...f, texto: lineas(f.etiqueta, anchoTexto - 45) }));
    const fraseL = t.fraseCoste ? lineas(t.fraseCoste, anchoTexto) : [];
    const alto = 16 + filas.reduce((s, f) => s + 5 + f.texto.length * 4.6, 0) + 20 + fraseL.length * 5.5 + 4;
    espacio(alto);
    tarjeta(alto);
    let yy = y + 10;
    etiqueta(G.tarjetaCoste.etiqueta, yy);
    yy += 9;
    filas.forEach((f, i) => {
      fuente(10.5, 'normal', C.suave);
      if (i > 0) {
        fuente(10.5, 'bold', C.azul);
        escribir('+', MARGEN + DENTRO, yy);
        fuente(10.5, 'normal', C.suave);
      }
      escribir(f.texto, MARGEN + DENTRO + (i > 0 ? 5 : 0), yy);
      fuente(15, 'bold', C.texto);
      escribir(euros(f.valor), derecha, yy + 0.5, { align: 'right' });
      yy += 5 + f.texto.length * 4.6;
    });
    doc.setDrawColor('#3a3f5c');
    doc.setLineWidth(0.4);
    doc.setLineDashPattern([1.2, 1.2], 0);
    doc.line(MARGEN + DENTRO, yy - 2, derecha, yy - 2);
    doc.setLineDashPattern([], 0);
    yy += 8;
    fuente(12, 'bold', C.azul);
    escribir('=', MARGEN + DENTRO, yy);
    fuente(12, 'bold', C.texto);
    escribir(G.tarjetaCoste.total, MARGEN + DENTRO + 5, yy);
    fuente(24, 'bold', C.azul);
    escribir(euros(t.totalCoste), derecha, yy + 1, { align: 'right' });
    yy += 9;
    if (fraseL.length) {
      fuente(10.5, 'normal', C.suave);
      escribir(fraseL, MARGEN + DENTRO, yy);
    }
    y += alto + 6;
  }

  // 2. Horas al año en tareas a mano.
  if (t.conHoras) {
    fuente(10.5);
    const frases = t.frasesHoras.flatMap((f) => lineas(f, anchoTexto));
    const alto = 32 + frases.length * 5.5;
    espacio(alto);
    tarjeta(alto);
    etiqueta(G.tarjetaHoras.etiqueta, y + 10);
    fuente(26, 'bold', C.texto);
    escribir(`${numero(resumen.horasAnuales)} h`, MARGEN + DENTRO, y + 22);
    fuente(10.5, 'normal', C.suave);
    if (frases.length) escribir(frases, MARGEN + DENTRO, y + 30);
    y += alto + 6;
  }

  // 3. Podrías ahorrar al año: la tarjeta morada.
  if (t.conAhorro) {
    fuente(12);
    const frase = t.fraseAhorro ? lineas(t.fraseAhorro, anchoTexto) : [];
    const altoCambio = t.cambioCuotas ? 9 : 0;
    const alto = 34 + altoCambio + frase.length * 6.2;
    espacio(alto);
    tarjeta(alto, { relleno: C.moradoFondo, borde: C.morado, grosor: 0.8 });
    etiqueta(G.tarjetaAhorro.etiqueta, y + 11, C.moradoEtiqueta);
    fuente(28, 'bold', C.texto);
    escribir(t.rangoAhorro, MARGEN + DENTRO, y + 24);
    // En pequeño: lo que paga hoy en cuotas, tachado, y lo que pagaría.
    if (t.cambioCuotas) {
      const yy = y + 33;
      let x = MARGEN + DENTRO;
      const trozo = (texto, estilo, color) => {
        fuente(11, estilo, color);
        escribir(texto, x, yy);
        const ancho = doc.getTextWidth(limpio(texto));
        x += ancho + 2;
        return ancho;
      };
      trozo(`${G.tarjetaAhorro.pagas}:`, 'normal', C.moradoEtiqueta);
      const xAntes = x;
      const anchoAntes = trozo(t.cambioCuotas.antes, 'bold', C.moradoEtiqueta);
      doc.setDrawColor('#ff9aa6');
      doc.setLineWidth(0.5);
      doc.line(xAntes - 0.5, yy - 1.3, xAntes + anchoAntes + 0.5, yy - 1.3);
      x += 4;
      trozo(`${G.tarjetaAhorro.pagarias}:`, 'normal', C.moradoEtiqueta);
      trozo(t.cambioCuotas.despues, 'bold', C.texto);
    }
    if (frase.length) {
      fuente(12, 'normal', C.texto);
      escribir(frase, MARGEN + DENTRO, y + 33 + altoCambio);
    }
    y += alto + 6;
  }

  // 4. Lo que más pagas / dónde más horas se te van: dos columnas con barras, como en la web.
  const bloques = [
    t.cuotas.length && { titulo: G.tituloCuotas, filas: t.cuotas, valor: (n) => `${euros(n)}${G.porAno}` },
    t.tareas.length && { titulo: G.tituloTareas, filas: t.tareas, valor: (n) => `${numero(n)} h${G.porAno}` },
  ].filter(Boolean);
  if (bloques.length) {
    const hueco = 8;
    const anchoCol = bloques.length > 1 ? (anchoTexto - hueco) / 2 : anchoTexto;
    const alto = 18 + Math.max(...bloques.map((b) => b.filas.length)) * 9.5;
    espacio(alto);
    tarjeta(alto);
    bloques.forEach((b, i) => {
      const x = MARGEN + DENTRO + i * (anchoCol + hueco);
      fuente(7.5, 'bold', C.etiqueta, 0.6);
      escribir(String(b.titulo).toUpperCase(), x, y + 10);
      doc.setCharSpace(0);
      const max = b.filas[0].n || 1;
      let yy = y + 18;
      for (const f of b.filas) {
        fuente(8.5, 'bold', C.texto);
        const valor = b.valor(f.n);
        const anchoValor = doc.getTextWidth(limpio(valor)) + 3;
        escribir(valor, x + anchoCol, yy, { align: 'right' });
        fuente(8.5, 'normal', C.texto);
        let nombre = limpio(f.nombre);
        while (nombre.length > 4 && doc.getTextWidth(nombre) > anchoCol - anchoValor) nombre = `${nombre.slice(0, -2).trimEnd()}…`.replace(/……$/, '…');
        escribir(nombre, x, yy);
        doc.setFillColor(C.barra);
        doc.roundedRect(x, yy + 2, anchoCol, 1.3, 0.65, 0.65, 'F');
        doc.setFillColor('#5b5cff');
        doc.roundedRect(x, yy + 2, Math.max(2, (anchoCol * f.n) / max), 1.3, 0.65, 0.65, 'F');
        yy += 9.5;
      }
    });
    y += alto + 6;
  }

  // 5. Cierre y botón para pedir presupuesto.
  fuente(11);
  const cierre = lineas(G.cierre, anchoTexto);
  const alto = 18 + cierre.length * 5.6 + 14;
  espacio(alto);
  tarjeta(alto);
  fuente(11, 'normal', C.suave);
  escribir(cierre, MARGEN + DENTRO, y + 11);
  const yBoton = y + 11 + cierre.length * 5.6 + 2;
  doc.setFillColor(C.azulFuerte);
  doc.roundedRect(MARGEN + DENTRO, yBoton, 62, 11, 2.5, 2.5, 'F');
  fuente(11, 'bold', C.texto);
  escribir(G.ctaPresupuesto, MARGEN + DENTRO + 31, yBoton + 7.2, { align: 'center' });
  if (urlPresupuesto) doc.link(MARGEN + DENTRO, yBoton, 62, 11, { url: urlPresupuesto });

  return Buffer.from(doc.output('arraybuffer'));
}
