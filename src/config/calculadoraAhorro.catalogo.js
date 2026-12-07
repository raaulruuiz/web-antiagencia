// Catálogo precargado de la calculadora de ahorro. PRECIOS ORIENTATIVOS A REVISAR:
// no son tarifas oficiales. Se contrastaron con la página pública de precios el día de
// `precioRevisadoEl`. `monedaFuente` dice en qué moneda la publica la herramienta: si es USD,
// el importe se usa tal cual como aproximación en euros. `precioOrientativo: null` = no se pudo
// verificar (o depende del volumen): el usuario pone el suyo. Mejor vacío que inventado.
// En pantalla siempre se marcan como «orientativo, pon el tuyo».

const REVISADO = "2026-12-07";
const nota = "precio orientativo a revisar";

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
];
