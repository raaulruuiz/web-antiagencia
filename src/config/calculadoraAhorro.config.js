// Supuestos de la calculadora de ahorro en software (/calculadora-ahorro).
// Solo datos, sin lógica: cambiar un valor aquí cambia el resultado sin tocar componentes.
// Sube `version` cada vez que cambien los supuestos (viaja en los enlaces compartidos y en los leads).
// Aquí NO van tarifas, costes de construcción, mantenimiento, alojamiento, plazos ni nada parecido:
// la calculadora solo estima el ahorro mensual en suscripciones.

export const CONFIG_CALCULADORA = {
  version: "2026-12-07-v2",
  moneda: "EUR",
  locale: "es-ES",

  ivaPct: 0.21, // SUPUESTO EDITABLE: tipo general de IVA en España. Verificar antes de publicar.
  preciosIncluyenIvaPorDefecto: false,

  // Parte del gasto de cada categoría que se podría sustituir por una herramienta a medida (0 a 1).
  categorias: {
    formularios_encuestas:    { etiqueta: "Formularios y encuestas",          reemplazable: 0.70, grupo: "formularios_reservas" }, // SUPUESTO EDITABLE — no es dato de mercado
    reservas_citas:           { etiqueta: "Reservas y citas",                 reemplazable: 0.60, grupo: "formularios_reservas" }, // SUPUESTO EDITABLE — no es dato de mercado
    gestion_proyectos:        { etiqueta: "Gestión de proyectos y tareas",    reemplazable: 0.40, grupo: "proyectos" }, // SUPUESTO EDITABLE — no es dato de mercado
    atencion_cliente:         { etiqueta: "Atención al cliente y chatbots",   reemplazable: 0.40, grupo: "atencion" }, // SUPUESTO EDITABLE — no es dato de mercado
    analitica_informes:       { etiqueta: "Informes y analítica",             reemplazable: 0.50, grupo: "automatizacion_informes" }, // SUPUESTO EDITABLE — no es dato de mercado
    automatizacion:           { etiqueta: "Automatizaciones e integraciones", reemplazable: 0.60, grupo: "automatizacion_informes" }, // SUPUESTO EDITABLE — no es dato de mercado
    email_marketing:          { etiqueta: "Email marketing",                  reemplazable: 0.30, grupo: "email_facturacion" }, // SUPUESTO EDITABLE — no es dato de mercado
    facturacion_contabilidad: { etiqueta: "Facturación y contabilidad",       reemplazable: 0.30, grupo: "email_facturacion" }, // SUPUESTO EDITABLE — no es dato de mercado
    crm_simple:               { etiqueta: "CRM sencillo",                     reemplazable: 0.50, grupo: "crm", permiteFlagSectorial: true }, // SUPUESTO EDITABLE — no es dato de mercado
    comunicacion_equipo:      { etiqueta: "Comunicación interna y vídeo",     reemplazable: 0.00, grupo: "no_sustituible" }, // SUPUESTO EDITABLE — no es dato de mercado
    almacenamiento:           { etiqueta: "Almacenamiento y documentos",      reemplazable: 0.00, grupo: "no_sustituible" }, // SUPUESTO EDITABLE — no es dato de mercado
    ecommerce_plataforma:     { etiqueta: "Plataforma de tienda online",      reemplazable: 0.00, grupo: "no_sustituible" }, // SUPUESTO EDITABLE — no es dato de mercado
    diseno_creatividad:       { etiqueta: "Diseño y creatividad",             reemplazable: 0.10, grupo: "diseno" }, // SUPUESTO EDITABLE — no es dato de mercado
    otra:                     { etiqueta: "Otra",                             reemplazable: 0.30, grupo: "otra" }, // SUPUESTO EDITABLE — no es dato de mercado
  },

  // Multiplicadores sobre el % sustituible (con tope 1). SUPUESTO EDITABLE — no es dato de mercado.
  escenarios: { prudente: 0.6, base: 1.0, optimista: 1.25 },

  // Por debajo de este ahorro mensual (escenario base) se añade el mensaje de «sale bajo».
  // Solo cambia el texto: el resultado se muestra siempre, aunque sea 0 €. SUPUESTO EDITABLE.
  mensajeAhorroBajoPorDebajoDe: 50,

  // Paso 3: lo que le gustaría tener y no tiene. Sin precios.
  wishlistOpciones: [
    { id: "chatbot",          etiqueta: "Chatbot de atención" },
    { id: "reservas_propias", etiqueta: "Sistema de reservas propio" },
    { id: "crm_a_medida",     etiqueta: "CRM a medida" },
    { id: "informes",         etiqueta: "Informes automáticos" },
    { id: "automatizaciones", etiqueta: "Automatizaciones entre herramientas" },
    { id: "portal_clientes",  etiqueta: "Portal de clientes" },
  ],

  // Paso 2: solo personalizan el texto y segmentan el lead; no cambian las cuentas.
  sectores: [
    { id: "ecommerce",     etiqueta: "Ecommerce" },
    { id: "comercio_local", etiqueta: "Comercio local" },
    { id: "servicios",     etiqueta: "Servicios profesionales (gestoría, clínica, abogados…)" },
    { id: "hosteleria",    etiqueta: "Hostelería" },
    { id: "agencia",       etiqueta: "Agencia o freelance" },
    { id: "formacion",     etiqueta: "Infoproductos o formación" },
    { id: "software",      etiqueta: "SaaS o software" },
    { id: "otro",          etiqueta: "Otro" },
  ],
  tamanos: [
    { id: "1",     etiqueta: "Autónomo / solo yo" },
    { id: "2-5",   etiqueta: "2-5 personas" },
    { id: "6-20",  etiqueta: "6-20 personas" },
    { id: "21-50", etiqueta: "21-50 personas" },
    { id: "50+",   etiqueta: "Más de 50" },
  ],
};
