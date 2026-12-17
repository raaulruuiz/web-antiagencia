// Textos de la landing /revision (Revisión de cuotas y horas).
// Las claves no se cambian: las usan la página (src/pages/RevisionCostes.jsx) y el informe por email (api/revision-costes.js).
// Marcadores {gastoAnual}, {ahorroMin}, {ahorroMax}, {horasAnuales}, {valorHoras}, {nombreTareaTop}: se rellenan en código.
export const TEXTOS_REVISION = {
  meta: {
    titulo: "Revisión de cuotas y horas gratis | Antiagencia",
    descripcion:
      "Suma lo que pagas en apps y cuotas y las horas que se te van en tareas a mano. Mira cuánto podrías dejar de pagar con herramientas a medida que son tuyas.",
  },
  hero: {
    antetitulo: "¿Cuántas apps pagas cada mes?",
    titular: "Pagas cuotas para trabajar menos. ¿Y trabajas menos?",
    subtitular:
      "Para dueños de tiendas online y negocios pequeños que pagan apps cada mes y siguen apagando fuegos a mano. Mira cuánto se te va al año.",
    cuerpo: [
      "Shopify, la app de reseñas, la del carrito, Klaviyo, Calendly, Zapier, la gestoría.",
      "Cada una con su cuota.",
      "Y a las once de la noche sigues pasando pedidos a mano a una hoja de cálculo.",
      "¿Cuánto pagas al año por todo eso? Sin mirar el banco.",
      "Déjame tu email, mete tus cuotas y tus tareas, y lo ves al momento. Lo que pagas, las horas que se te van y lo que podrías dejar de pagar.",
      "El informe te llega también por email, para que lo tengas a mano.",
    ],
    promesas: [
      "Lo que pagas al año en cuotas, sumado de verdad (con los usuarios y todo).",
      "Las horas que se te van en tareas a mano y lo que valen en euros.",
      "Una horquilla de lo que podrías dejar de pagar con herramientas a medida que serían tuyas.",
      "El informe en tu email, para enseñárselo a tu socio. O a tu gestoría.",
    ],
    botonEmail: "Quiero mi revisión",
    microcopy: "Sin spam. Los emails te los escribo yo.",
    suscripcion: "Suscribirse es gratis, darse de baja, también.",
  },
  rgpd:
    "Para cumplir con el RGPD (Reglamento General de Protección de Datos) y que sepas que tus datos están seguros, tienes que leer y aceptar la política de privacidad. Tu email se guarda en MailerLite, el proveedor que uso para mandar emails, y el informe de tu revisión te lo mando por email. MailerLite también cumple con el RGPD, así que todo está protegido y amparado por la ley.",
  altaOk: {
    titulo: "Hecho.",
    texto: "Ahora mete tus números aquí abajo. Es rápido, y no hace falta que sean exactos.",
  },
  herramienta: {
    titulo: "Tu revisión",
    intro: "Lo que pagas y lo que haces a mano. A ojo vale. Con una aproximación ya se ve por dónde se te va el dinero.",
    pasoCuotas: {
      titulo: "Lo que pagas cada mes",
      ayuda:
        "Cada app, programa o suscripción, con su precio al mes y los usuarios que pagas. Si no te acuerdas, abre el extracto del banco (suele haber sorpresas).",
      botonAnadir: "Añadir otra",
      vacio: "Aún no has metido ninguna cuota. Empieza por la que más te escuece.",
    },
    pasoHoras: {
      titulo: "Lo que haces a mano",
      ayuda:
        "Lo que repites cada semana. Pasar pedidos a una hoja, contestar lo mismo de siempre, mandar facturas a la gestoría, preparar informes. Pon las horas a la semana que le dedicas.",
      etiquetaEurosHora: "¿Cuánto vale una hora tuya?",
    },
    pasoNegocio: {
      titulo: "Tu negocio",
      sector: "¿A qué te dedicas?",
      tamano: "¿Cuántos sois?",
      tareaOdia: "La tarea que más odias (sé sincero)",
    },
    botonCalcular: "Ver mis números",
  },
  resultado: {
    titulo: "Tus números",
    lineaCuotas: "Pagas {gastoAnual} al año en cuotas.",
    lineaHoras: "Y se te van {horasAnuales} horas al año en tareas a mano. Contando lo que vale tu hora, son {valorHoras}.",
    lineaAhorro: "Con herramientas a medida, podrías dejar de pagar entre {ahorroMin} y {ahorroMax} al año.",
    cierre:
      "Es una horquilla aproximada. Para saber qué se puede quitar de verdad tengo que ver tu caso, y eso lo hacemos en una llamada gratis. La hago yo.",
    ctaLlamada: "Revisar mis costes",
    avisoEmail: "Te he mandado el informe a tu email. Si no lo ves, mira en promociones o en spam.",
  },
  pruebas: {
    titulo: "Lo que ya he quitado",
    items: [
      {
        titulo: "14 apps menos en una tienda Shopify",
        texto:
          "Regalos con la compra, descuentos, muestras de color, carrito, colecciones automáticas. Cada cosa era una app con su cuota. Ahora son funciones hechas para esa tienda. Unos 2.300 € al año que ya no paga.",
      },
      {
        titulo: "WhatsApp a toda la lista, sin Klaviyo de por medio",
        texto:
          "Eliges la lista de contactos, eliges la plantilla y le das a enviar. Solo se paga lo que cobra Meta por mensaje. Con Klaviyo, cada envío a unos 2.459 contactos salía por unos 265 €. Ahora se ahorran unos 120 € en cada envío.",
      },
      {
        titulo: "Leads y anuncios en la misma hoja, sin Zapier",
        texto:
          "Cada lead que entra por la web llega solo a una hoja de Google, con la campaña de la que viene y lo que se ha gastado en ella. Nadie copia nada a mano. Antes pagaban unos 100 € al mes de Zapier. Ahora, un servidor propio de pocos euros.",
      },
    ],
  },
  objeciones: {
    titulo: "Lo que me suelen preguntar",
    items: [
      {
        p: "¿Cuánto cuesta?",
        r: "La revisión, nada. La llamada, tampoco. Si después quieres que te haga alguna herramienta, te doy un precio cerrado después de la llamada, cuando ya sé qué hay que hacer. Antes me lo estaría inventando.",
      },
      {
        p: "Esto es para empresas grandes, ¿no?",
        r: "Al revés. Las empresas grandes tienen un departamento entero para esto. Yo trabajo con negocios pequeños donde el dueño hace casi todo y no le da la vida.",
      },
      {
        p: "Siempre lo he hecho así y me funciona.",
        r: "Bien. Si de verdad te funciona y no te importa lo que pagas, puedes cerrar esta página tranquilo. Si lo haces así porque nunca has tenido un rato para pararte a mirarlo, quédate.",
      },
      {
        p: "Ya me la colaron una vez con una agencia.",
        r: "Me lo dicen mucho. Te pusieron algo, no sabías muy bien qué, y luego se olvidaron de ti. Aquí sabes lo que vas a pagar antes de empezar. Y las llamadas las hago yo, en persona.",
      },
      {
        p: "¿Y si un día desapareces?",
        r: "La herramienta sigue funcionando. El código y los datos son tuyos, así que cualquier programador puede seguir con ella. (Aunque prefiero que me llames a mí.)",
      },
      {
        p: "No tengo tiempo para explicarte cómo funciona mi negocio.",
        r: "Por eso la revisión va primero. Metes tus cuotas y tus tareas a ojo, sin pensarlo mucho. En la llamada pregunto yo. Tú contestas.",
      },
    ],
  },
  firma: {
    texto: "Disfruta la vida. Raúl.",
    pd: [
      "P.D. Si ya tienes las cuotas controladas y no haces nada a mano, esta página no es para ti. Me alegro mucho, de verdad.",
      "P.D. 2. Abre el extracto del banco del mes pasado y busca las cuotas. Luego vuelve aquí.",
    ],
  },
  informe: {
    asunto: "Tu revisión de cuotas y horas",
    parrafos: [
      "Hola.",
      "Soy Raúl. Aquí tienes tus números, como te prometí.",
      "Pagas {gastoAnual} al año en cuotas.",
      "Y se te van {horasAnuales} horas al año en tareas que haces a mano. Contando lo que vale tu hora, son {valorHoras}.",
      "Con lo que has metido, podrías dejar de pagar entre {ahorroMin} y {ahorroMax} al año con herramientas a medida. Serían tuyas, con tu código y tus datos.",
      "La primera tarea que miraría yo es «{nombreTareaTop}».",
      "Esto es una horquilla. Para saber qué se puede quitar de verdad tengo que ver tu caso.",
      "Lo vemos en una llamada gratis. La hago yo. Me enseñas lo que pagas y lo que haces, y te digo qué quitaría y qué dejaría como está.",
      "Si después quieres que te lo haga, te doy un precio cerrado. Si no, te quedas con la lista y la haces tú. (O no haces nada, que también es una opción.)",
      "Y si estás pensando «ahora no tengo tiempo», justo por eso.",
    ],
    cta: "Revisar mis costes",
    despedida: "Disfruta la vida. Raúl.",
  },
  errores: {
    email: "Ese email tiene pinta de llevar una errata. ¿Lo revisas?",
    privacidad: "Te falta marcar la casilla de privacidad. Lo pide la ley.",
    red: "No ha llegado. Puede ser la conexión. Prueba otra vez.",
    servidor: "Algo ha fallado por mi parte. Prueba en un rato y, si sigue igual, escríbeme.",
  },
};
