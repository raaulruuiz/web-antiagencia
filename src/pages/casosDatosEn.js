// Textos en inglés de /cases. Las cifras, imágenes y vídeos salen de Casos.jsx: aquí solo van los textos.
// Si se añade o cambia un caso en Casos.jsx, hay que traducirlo aquí (con el mismo id); si falta, sale en español.
export const CASOS_EN = {
  idioma: "en",
  url: "https://antiagencia.es/cases",
  locale: "en_GB",
  origen: "cases",
  titulo: "Cases: custom-built tools and what they save | Antiagencia",
  descripcion:
    "Custom tools I've built with AI for my team and for clients, and what each one saves: video, agents, WhatsApp, CRM, Shopify apps and more. Plus other things I make with AI: dynamic websites, video games and video.",
  euros: (n) => `€${new Intl.NumberFormat("en-GB").format(n)}`,
  hero: {
    antetitulo: "Cases",
    titular: "What I've stopped paying for since I started building my own tools",
    p1: "Before offering this to you, I tried it on myself and my team: eight tools built with AI that replace software I was paying for every month.",
    p2: "Once I saw it worked, I started doing it for clients: WhatsApp tools, CRMs connected to their website and Shopify apps that replace the ones they were already paying for. They do what actually gets used, they adapt to the way each person works and their price doesn't go up.",
    p3: ["And it's not all about saving: at the end you'll find ", "other things I make with AI", ", like dynamic websites, video games and video."],
    totalPropio: "What I save per year",
    notaPropio: "Antiagencia OS isn't counted: it's the evolution of Anti-Agente",
    totalClientes: "What my clients save per year",
    notaClientes: "Across the four cases below (WhatsApp, with one send a month)",
    boton: "How much could you save?",
  },
  propios: { titulo: "For me and my team", texto: "What I use every day at Antiagencia." },
  deClientes: { titulo: "For clients", texto: "Some of the custom projects I've built for shops and businesses." },
  tarjeta: {
    cliente: "For a client · ",
    clientes: "For clients · ",
    sustituye: "Replaces ",
    antes: "Before",
    ahora: "Now",
    ahorro: "Saved per year",
    boton: "I want this for my business",
  },
  otras: {
    antetitulo: "Beyond saving money",
    titulo: "Other things I build with AI",
    texto: "There are no subscriptions to cancel here. These are different projects I also make with AI, in case you've got an idea in your head.",
  },
  form: {
    titulo: "What about your business?",
    intro:
      "I bet you're paying for some tool you only half use, or doing something by hand that could do itself. Write down what you pay for and what you do by hand, a rough guess is fine, and I'll tell you how much you could save.",
  },
  casos: {
    "anti-editor": {
      sustituye: "CapCut and a video editor",
      alt: "Anti-Editor: video templates such as a reel with subtitles, clips from a long video or versions with different hooks",
      descripcion:
        "A video editor designed to work with AI agents. You give it the raw footage, pick a template (reel with subtitles, clips from a long video, versions with several hooks…) and it hands it back edited.",
      antes: ["CapCut: around €200 a year", "Editor: €15 per video", "Each video took days to come back"],
      despues: ["No subscription", "No paying per video", "Videos are ready in minutes"],
      notaAhorro: "Posting 3 reels a day (around 90 a month): €1,350 a month for the editor + €200 a year for CapCut.",
    },
    "anti-agente": {
      alt: "Anti-Agente: chat with the CEO of the agent team and departments such as Technology and Marketing",
      descripcion:
        "It turns your Claude or ChatGPT subscription into a team of agents organised by department. They talk to each other, you delegate tasks to them and they organise themselves to get them done. They connect to almost every app you use day to day and have tools like Anti-Editor to do even more.",
      antes: ["Grok Bot: €100 a month", "Chat AI that doesn't do the work for you"],
      despues: ["Runs on the subscription you already pay for", "45 coordinated agents in my case"],
      notaAhorro: "I'm only counting the subscription I stopped paying for. The work those 45 agents do would be worth thousands of euros a month.",
    },
    "antiagencia-os": {
      alt: "Antiagencia OS: home dashboard with tasks, inbox, projects in development, expected income and the day's schedule",
      descripcion:
        "The evolution of Anti-Agente. A dashboard where I can see at a glance how my business is doing (tasks, inbox, projects, clients, finances, prospecting…) and where all my agents work, whether they're from ChatGPT, Claude, Muse, Dot… All of them with the business data in front of them, in one place.",
      antes: ["Grok Bot: €100 a month", "Every piece of data and every agent in a different app"],
      despues: ["Runs on the subscriptions I already pay for", "The whole business and every agent in one dashboard"],
      notaAhorro: "The same as Anti-Agente, which it evolved from, so I don't add it to the total.",
    },
    "equipo-humano": {
      nombre: "AI agent team",
      sustituye: "a human team",
      alt: "Illustration of a team of three people: web, email marketing and ads",
      descripcion:
        "I replaced a team of 3 people who handled the website, email marketing and ads with AI agents that do the same work, supervised by me.",
      antes: ["€1,500 a month per person: €4,500 a month", "Coordinating and managing a human team"],
      despues: ["Runs on the subscriptions I already pay for", "A team that works 24 hours a day, non-stop"],
    },
    grabador: {
      nombre: "Screen recorder",
      alt: "Screen recorder: record with camera, capture the visible area or the full page and download videos",
      descripcion:
        "It records the browser or the computer screen, with camera or just with sound, and saves it straight to my Google Drive. It also takes screenshots of the visible area, the whole page or a selected area.",
      antes: ["Loom: €15 a month"],
      despues: ["€0 a month", "Recordings in my own Drive"],
    },
    calendarios: {
      nombre: "Meeting calendars",
      alt: "Meeting calendars: list of meeting types with their duration and booking link",
      descripcion:
        "I create meeting types with their own booking link, connected to my Google Calendar. I can even charge for the meeting at the time of booking.",
      antes: ["Calendly: €20 a month"],
      despues: ["€0 a month", "Paid meetings included"],
    },
    automatizaciones: {
      nombre: "Automations",
      sustituye: "Make and n8n",
      alt: "Automations dashboard: daily briefing, Meta Ads metrics, task reminders and weekly client report",
      descripcion:
        "Anything that can be automated, running on a server that's always on: daily briefing, Meta Ads metrics, tasks, weekly client reports…",
      antes: ["Make / n8n: over €120 a month"],
      despues: ["€5 a month (what the server costs)"],
    },
    japones: {
      nombre: "App for learning Japanese",
      sustituye: "Duolingo or a language school",
      alt: "App for learning Japanese: syllabus in blocks such as basics and travelling around Japan, with Dot, the AI teacher",
      descripcion:
        "An app for learning Japanese that adapts in real time to my progress and to what I want to achieve: speaking and reading, not writing. It isn't a pre-programmed course: it changes as I move forward. It has an AI teacher I can talk to, who corrects me, guides me and adapts all the learning to my pace.",
      antes: ["Language school: €70 to €110 a month", "Super Duolingo: around €100 a year", "The same syllabus for everyone"],
      despues: ["An AI teacher I can talk to", "Lessons adapt to my progress"],
      notaAhorro: "Compared with a language school with 2 hours of class a week (around €90 a month, September to June). Compared with Duolingo it would be around €100 a year.",
    },
    "apps-shopify": {
      nombre: "Custom apps for Shopify",
      sustituye: "the shop's paid apps",
      alt: "List of 14 Shopify apps uninstalled from a client's shop: gifts, discounts, colour swatches, cart, collections and more",
      descripcion:
        "Custom apps for a Shopify store that replace the ones it was paying for every month: gifts with purchase, discounts, colour swatches, slide-out cart, automatic collections… In the image, the 14 apps it stopped paying for.",
      antes: ["14 paid apps: around €193 a month", "Each app with its own fee, its own limits and its own code in the shop"],
      despues: ["Custom features, built for that shop", "No per-app fees"],
      notaAhorro: "Adding up the cheapest paid plan of each app: $224.70 a month (around €193).",
    },
    "envio-whatsapp": {
      nombre: "Bulk WhatsApp messaging",
      sustituye: "Klaviyo's WhatsApp",
      alt: "WhatsApp sending tool: contact sheets selected, template chosen and button to send messages",
      descripcion:
        "A tool that sends WhatsApp templates created in Meta to the contact list you connect to it (in this case, Google Sheets). You choose the sheets, choose the template, with an image or text only, and hit send.",
      antes: ["Klaviyo: around €265 per send to 2,459 contacts"],
      despues: ["You only pay what Meta charges per message", "No middleman platform and no subscription"],
      etiquetaAhorro: "Saved on every send",
      notaAhorro: "Klaviyo charges around €0.11 per marketing message in Spain: around €265 for each send to 2,459 contacts. With one send a month, around €1,440 a year.",
    },
    "crm-publicidad": {
      nombre: "Website connected to a spreadsheet CRM",
      alt: "Diagram: website forms, Meta Ads and Google Ads go through a private server and reach a CRM in Google Sheets with the cost per lead",
      descripcion:
        "Every lead that comes in through the website lands automatically in a CRM in Google Sheets, along with the campaign it came from and what's been spent on it. That way you can see the cost per lead of each campaign without copying anything by hand. It all runs on a private server, with no Zapier in between.",
      antes: ["Zapier: around €100 a month"],
      despues: ["A private server for a few euros a month", "Leads and ad metrics in the same sheet"],
    },
    "comprados-juntos": {
      nombre: "Custom “Bought together” for Shopify",
      alt: "Product page for a trainer with the “Complete it with…” block: the removable insole already ticked and in the same size as the trainer",
      descripcion:
        "It shows on the product page what people usually buy together, like the trainer and its insole, and adds it to the cart in a single click. The size syncs by itself and it warns you if it's sold out. Unlimited bundles, optional discounts with a countdown, the brand's own copy and styles, and it can be run with AI agents.",
      antes: ["Fether: around €13 a month", "The free plan only allows 3 bundles"],
      despues: ["No app fee", "Unlimited bundles and synced sizes"],
    },
  },
  otrasItems: {
    "webs-dinamicas": {
      nombre: "Dynamic websites",
      etiqueta: "Websites",
      alt: "Website proposal for a shower screen shop: as you scroll, the bathroom is measured, the screen is assembled piece by piece and the scene rotates in 3D",
      descripcion:
        "Websites that move and change as you scroll, completely different from what you're used to seeing. In this proposal for a shower screen shop, the bathroom gets measured, the screen is assembled piece by piece and at the end you can configure it yourself.",
    },
    videojuegos: {
      nombre: "Custom video games",
      etiqueta: "Games",
      alt: "Pixel art role-playing game: a character next to two carts, a horse and a campfire, with map, inventory and health bars",
      descripcion:
        "Made-to-measure games, with their own story, characters and world: for a brand, a campaign, an event or simply because you fancy having your own.",
    },
    "contenido-ia": {
      nombre: "AI content",
      etiqueta: "Video",
      alt: "Anime clip made with AI: a hand on a stone wall, a fire symbol and a character seen from behind in a tunnel",
      descripcion:
        "Videos, animations and images generated with AI, in whatever style you need. This anime clip was made from start to finish with AI.",
    },
  },
};
