// Catálogo precargado de la calculadora de ahorro. PRECIOS ORIENTATIVOS A REVISAR:
// no son tarifas oficiales. Se contrastaron con la página pública de precios el día de
// `precioRevisadoEl`. `monedaFuente` dice en qué moneda la publica la herramienta: si es USD,
// el importe se usa tal cual como aproximación en euros. `precioOrientativo: null` = no se pudo
// verificar (o depende del volumen): el usuario pone el suyo. Mejor vacío que inventado.
// En pantalla siempre se marcan como «orientativo, pon el tuyo».

const REVISADO = "2026-12-07";
const nota = "precio orientativo a revisar";
const R17 = "2026-12-17"; // sin precio: depende del plan o del volumen, el usuario pone el suyo

export const CATALOGO_HERRAMIENTAS = [
  { id: "typeform",       nombre: "Typeform",              categoria: "formularios_encuestas",    modelo: "fijo",        precioOrientativo: 29,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota }, // la página muestra 29 y 39 $ según el bloque
  { id: "calendly",       nombre: "Calendly",              categoria: "reservas_citas",           modelo: "por_usuario", precioOrientativo: 10,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota },
  { id: "acuity",         nombre: "Acuity Scheduling",     categoria: "reservas_citas",           modelo: "fijo",        precioOrientativo: 20,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota },
  { id: "hubspot",        nombre: "HubSpot (CRM de pago)", categoria: "crm_simple",               modelo: "por_usuario", precioOrientativo: 20,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota }, // precio habitual del Starter (hay oferta de 10 $)
  { id: "pipedrive",      nombre: "Pipedrive",             categoria: "crm_simple",               modelo: "por_usuario", precioOrientativo: 14,    periodo: "mes", monedaFuente: "EUR", precioRevisadoEl: REVISADO, nota }, // Lite, facturación anual
  { id: "notion",         nombre: "Notion",                categoria: "gestion_proyectos",        modelo: "por_usuario", precioOrientativo: 9.5,   periodo: "mes", monedaFuente: "EUR", precioRevisadoEl: REVISADO, nota },
  { id: "trello",         nombre: "Trello",                categoria: "gestion_proyectos",        modelo: "por_usuario", precioOrientativo: 6,     periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota },
  { id: "asana",          nombre: "Asana",                 categoria: "gestion_proyectos",        modelo: "por_usuario", precioOrientativo: 13.49, periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota },
  { id: "clickup",        nombre: "ClickUp",               categoria: "gestion_proyectos",        modelo: "por_usuario", precioOrientativo: 12,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota }, // Core, precio sin descuento anual
  { id: "airtable",       nombre: "Airtable",              categoria: "gestion_proyectos",        modelo: "por_usuario", precioOrientativo: 20,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota }, // Team, facturación anual
  { id: "intercom",       nombre: "Intercom",              categoria: "atencion_cliente",         modelo: "por_usuario", precioOrientativo: 29,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota }, // facturación anual
  { id: "zendesk",        nombre: "Zendesk",               categoria: "atencion_cliente",         modelo: "por_usuario", precioOrientativo: 25,    periodo: "mes", monedaFuente: "EUR", precioRevisadoEl: REVISADO, nota },
  { id: "tidio",          nombre: "Tidio",                 categoria: "atencion_cliente",         modelo: "fijo",        precioOrientativo: 33,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota },
  { id: "hotjar",         nombre: "Hotjar",                categoria: "analitica_informes",       modelo: "fijo",        precioOrientativo: null,  periodo: "mes", monedaFuente: null,  precioRevisadoEl: REVISADO, nota }, // su página de precios redirige a Contentsquare
  { id: "zapier",         nombre: "Zapier",                categoria: "automatizacion",           modelo: "fijo",        precioOrientativo: 29.99, periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota },
  { id: "make",           nombre: "Make",                  categoria: "automatizacion",           modelo: "fijo",        precioOrientativo: null,  periodo: "mes", monedaFuente: null,  precioRevisadoEl: REVISADO, nota },
  { id: "mailchimp",      nombre: "Mailchimp",             categoria: "email_marketing",          modelo: "fijo",        precioOrientativo: null,  periodo: "mes", monedaFuente: null,  precioRevisadoEl: REVISADO, nota }, // depende de los contactos
  { id: "klaviyo",        nombre: "Klaviyo",               categoria: "email_marketing",          modelo: "fijo",        precioOrientativo: 20,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota }, // primer escalón (500 perfiles); sube con la lista
  { id: "mailerlite",     nombre: "MailerLite",            categoria: "email_marketing",          modelo: "fijo",        precioOrientativo: 12,    periodo: "mes", monedaFuente: "USD", precioRevisadoEl: REVISADO, nota }, // «desde»; sube con la lista
  { id: "activecampaign", nombre: "ActiveCampaign",        categoria: "email_marketing",          modelo: "fijo",        precioOrientativo: null,  periodo: "mes", monedaFuente: null,  precioRevisadoEl: REVISADO, nota },
  { id: "holded",         nombre: "Holded",                categoria: "facturacion_contabilidad", modelo: "fijo",        precioOrientativo: null,  periodo: "mes", monedaFuente: null,  precioRevisadoEl: REVISADO, nota }, // no se pudo leer su página
  { id: "slack",          nombre: "Slack",                 categoria: "comunicacion_equipo",      modelo: "por_usuario", precioOrientativo: 8.25,  periodo: "mes", monedaFuente: "EUR", precioRevisadoEl: REVISADO, nota },
  { id: "google_workspace", nombre: "Google Workspace",    categoria: "almacenamiento",           modelo: "por_usuario", precioOrientativo: 6.8,   periodo: "mes", monedaFuente: "EUR", precioRevisadoEl: REVISADO, nota }, // Business Starter, sin impuestos
  { id: "dropbox",        nombre: "Dropbox",               categoria: "almacenamiento",           modelo: "por_usuario", precioOrientativo: 14.5,  periodo: "mes", monedaFuente: "EUR", precioRevisadoEl: REVISADO, nota }, // Standard; la página muestra 12 y 14,50 €
  { id: "canva",          nombre: "Canva Pro",             categoria: "diseno_creatividad",       modelo: "por_usuario", precioOrientativo: null,  periodo: "mes", monedaFuente: null,  precioRevisadoEl: REVISADO, nota }, // su página no se dejó leer
  { id: "shopify",        nombre: "Shopify / similar",     categoria: "ecommerce_plataforma",     modelo: "fijo",        precioOrientativo: null,  periodo: "mes", monedaFuente: null,  precioRevisadoEl: null,     nota },
  { id: "apps_shopify_generica", nombre: "Apps de Shopify", categoria: "apps_shopify", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "judgeme", nombre: "Judge.me", categoria: "resenas", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "trustpilot", nombre: "Trustpilot", categoria: "resenas", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "capcut", nombre: "CapCut", categoria: "video_contenido", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "submagic", nombre: "Submagic", categoria: "video_contenido", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "metricool", nombre: "Metricool", categoria: "redes_sociales", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "buffer", nombre: "Buffer", categoria: "redes_sociales", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "manychat", nombre: "ManyChat", categoria: "chatbots_ia", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "whatsapp_masivo", nombre: "Envíos por WhatsApp (WATI, Callbell…)", categoria: "whatsapp_envios", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "wix", nombre: "Wix", categoria: "web_landing", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "squarespace", nombre: "Squarespace", categoria: "web_landing", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "wordpress_web", nombre: "WordPress (hosting y tema)", categoria: "web_landing", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "plugin_wp", nombre: "Plugin de WordPress de pago", categoria: "plugins_wordpress", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "docusign", nombre: "DocuSign", categoria: "firma_documentos", modelo: "por_usuario", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "signaturit", nombre: "Signaturit", categoria: "firma_documentos", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "stock", nombre: "Gestor de stock o almacén", categoria: "stock_inventario", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "hotmart", nombre: "Hotmart", categoria: "cursos_membresias", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "teachable", nombre: "Teachable", categoria: "cursos_membresias", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "kajabi", nombre: "Kajabi", categoria: "cursos_membresias", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "sector", nombre: "Software de tu sector (clínica, gimnasio…)", categoria: "software_sector", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "woocommerce", nombre: "WooCommerce", categoria: "ecommerce_plataforma", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
  { id: "sumup", nombre: "SumUp / TPV", categoria: "tpv_cobros", modelo: "fijo", precioOrientativo: null, periodo: "mes", monedaFuente: null, precioRevisadoEl: R17, nota },
];
