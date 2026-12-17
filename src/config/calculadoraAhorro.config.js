// Supuestos del cálculo de ahorro en cuotas que usa la revisión de la portada («/»).
// Solo datos, sin lógica: cambiar un valor aquí cambia el resultado sin tocar componentes.
// Sube `version` cada vez que cambien los supuestos (viaja en los enlaces compartidos y en los leads).
// Aquí NO van tarifas, costes de construcción, mantenimiento, alojamiento, plazos ni nada parecido:
// la calculadora solo estima el ahorro mensual en suscripciones.

export const CONFIG_CALCULADORA = {
  version: "2026-12-17-v3",
  moneda: "EUR",
  locale: "es-ES",

  ivaPct: 0.21, // SUPUESTO EDITABLE: tipo general de IVA en España. Verificar antes de publicar.
  preciosIncluyenIvaPorDefecto: false,

  // Parte del gasto de cada categoría que se podría sustituir por una herramienta a medida (0 a 1).
  // Notas de Raúl: analítica al 70 % porque hay alternativas open source (PostHog, Matomo, Umami);
  // comunicación interna al 15 % por las de código abierto (Mattermost, Rocket.Chat, Zulip);
  // email marketing bajo porque no se ha podido quitar ninguno; cursos al 55 % porque el alojamiento de vídeo cuesta;
  // firma al 55 % por la parte legal; TPV, almacenamiento y la plataforma de la tienda no compensa tocarlos.
  categorias: {
    formularios_encuestas:     { etiqueta: "Formularios y encuestas", reemplazable: 0.90, grupo: "formularios_reservas" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    reservas_citas:            { etiqueta: "Reservas y citas", reemplazable: 0.80, grupo: "formularios_reservas" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    crm_simple:                { etiqueta: "CRM sencillo", reemplazable: 0.50, grupo: "crm", permiteFlagSectorial: true }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    gestion_proyectos:         { etiqueta: "Gestión de proyectos y tareas", reemplazable: 0.80, grupo: "proyectos" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    atencion_cliente:          { etiqueta: "Atención al cliente y chatbots", reemplazable: 0.50, grupo: "atencion" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    analitica_informes:        { etiqueta: "Informes y analítica", reemplazable: 0.70, grupo: "automatizacion_informes" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    automatizacion:            { etiqueta: "Automatizaciones e integraciones", reemplazable: 1.00, grupo: "automatizacion_informes" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    email_marketing:           { etiqueta: "Email marketing", reemplazable: 0.15, grupo: "email_facturacion" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    facturacion_contabilidad:  { etiqueta: "Facturación y contabilidad", reemplazable: 0.60, grupo: "email_facturacion" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    diseno_creatividad:        { etiqueta: "Diseño y creatividad", reemplazable: 0.10, grupo: "diseno" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    comunicacion_equipo:       { etiqueta: "Comunicación interna", reemplazable: 0.15, grupo: "comunicacion" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    almacenamiento:            { etiqueta: "Almacenamiento y documentos", reemplazable: 0.00, grupo: "no_sustituible" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    ecommerce_plataforma:      { etiqueta: "Plataforma de tienda online", reemplazable: 0.00, grupo: "no_sustituible" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    tpv_cobros:                { etiqueta: "TPV y cobros", reemplazable: 0.00, grupo: "no_sustituible" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    web_landing:               { etiqueta: "Webs y landings", reemplazable: 0.90, grupo: "web" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    plugins_wordpress:         { etiqueta: "Plugins de WordPress de pago", reemplazable: 0.90, grupo: "web" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    apps_shopify:              { etiqueta: "Apps de Shopify", reemplazable: 1.00, grupo: "tienda" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    resenas:                   { etiqueta: "Reseñas y opiniones", reemplazable: 1.00, grupo: "tienda" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    stock_inventario:          { etiqueta: "Stock e inventario", reemplazable: 0.75, grupo: "tienda" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    whatsapp_envios:           { etiqueta: "Envíos por WhatsApp", reemplazable: 1.00, grupo: "mensajeria" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    chatbots_ia:               { etiqueta: "Chatbots con IA", reemplazable: 0.65, grupo: "atencion" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    video_contenido:           { etiqueta: "Edición de vídeo y contenido", reemplazable: 0.75, grupo: "contenido" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    redes_sociales:            { etiqueta: "Programar redes sociales", reemplazable: 0.65, grupo: "contenido" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    firma_documentos:          { etiqueta: "Firma de documentos", reemplazable: 0.55, grupo: "documentos" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    cursos_membresias:         { etiqueta: "Cursos y membresías", reemplazable: 0.55, grupo: "formacion" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    software_sector:           { etiqueta: "Software propio del sector", reemplazable: 0.75, grupo: "sector" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
    otra:                      { etiqueta: "Otra", reemplazable: 0.30, grupo: "otra" }, // SUPUESTO EDITABLE — porcentaje fijado por Raúl el 17-12-2026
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
