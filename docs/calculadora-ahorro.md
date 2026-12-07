# Calculadora de ahorro en software (`/calculadora-ahorro`)

Estima cuánto podría ahorrar al mes un negocio si sustituye parte de sus suscripciones por herramientas a medida con IA.
No muestra precios, costes de construcción, plazos ni retorno. Todo se calcula en el navegador; no guarda nada
(ni localStorage ni cookies propias) y no envía datos hasta que el usuario pulsa «Agendar una llamada» o «Pedir presupuesto».

## Archivos

| Qué | Dónde |
| --- | --- |
| Porcentajes, escenarios, sectores, tamaños y opciones de «lo que te gustaría tener» | `src/config/calculadoraAhorro.config.js` |
| Catálogo de herramientas con precio orientativo | `src/config/calculadoraAhorro.catalogo.js` |
| Cálculo (función pura) | `src/lib/calculadoraAhorro/calcularAhorro.js` |
| Enlace compartible, payload del lead y resumen para notas | `src/lib/calculadoraAhorro/compartir.js` |
| Envío del lead (variables de entorno) | `src/lib/calculadoraAhorro/leads.js` |
| Componentes | `src/components/calculadora/` (`modo="pagina"` o `modo="bloque"`) |
| Página, SEO, «Cómo lo calculo» y FAQ | `src/pages/CalculadoraAhorro.jsx` |
| Pruebas | `npm run test:calculadora` |

## Cambiar los porcentajes

En `calculadoraAhorro.config.js`, `categorias.<id>.reemplazable` (de 0 a 1). Los escenarios multiplican ese porcentaje
(`escenarios`, con tope 1). **Sube `version`** cada vez que cambies supuestos: viaja en los enlaces compartidos y en los leads.
`mensajeAhorroBajoPorDebajoDe` solo cambia el texto del aviso; el resultado se enseña siempre, aunque sea 0 €.

## Cambiar el catálogo

En `calculadoraAhorro.catalogo.js`, una entrada por herramienta: `{ id, nombre, categoria, modelo: "por_usuario"|"fijo",
precioOrientativo (número o null), periodo: "mes"|"año", monedaFuente, precioRevisadoEl, nota }`. `categoria` tiene que existir
en el config. Con `precioOrientativo: null` el usuario escribe el precio. Los precios se marcan como «orientativo» en la
calculadora hasta que el usuario los toca. Revisados el 07-12-2026 en las páginas públicas; varios solo están en USD.

## Lo que te gustaría tener (wishlist)

`wishlistOpciones` en el config (`{ id, etiqueta }`). No tiene precios ni cambia las cuentas: sale en el resultado y viaja en el lead.

## Destino de los leads (variables de entorno de Vercel)

| Variable | Para qué |
| --- | --- |
| `VITE_CALC_LEAD_ENDPOINT` | URL a la que se manda el lead. Vacía = en local, modo prueba (se ve en consola); en producción, error «sin destino». |
| `VITE_CALC_LEAD_TIPO` | `webhook` (POST JSON, por defecto), `mailerlite` (formulario incrustado: `fields[email]`, `fields[name]`, `fields[company]`, `fields[phone]`, `fields[calculadora]`) o `email` (POST `{ asunto, texto, datos }`). |
| `VITE_CALC_RESERVA_SLUG` | Slug del tipo de reserva de `/reservar/:slug`. Vacío = el botón «Agendar una llamada» avisa y propone pedir presupuesto. |

No reutilizar el grupo ni el formulario de MailerLite de Anti-Agente. Al ser `VITE_`, el endpoint es público: no poner claves ahí.

Al agendar, el resumen del cálculo se añade a las **notas** de la reserva (el backend solo guarda las preguntas configuradas)
y, tras confirmar, se manda el paquete completo al destino de leads con nombre y email.

## Eventos de Umami

Sin importes: solo tramos (`0`, `<100`, `100-500`, `500-2000`, `>2000`).

- `calc-vista` {modo}
- `calc-inicio`
- `calc-herramienta-anadida` {categoria, origen: catalogo|personalizada}
- `calc-crm-sectorial` {marcado: si|no}
- `calc-paso` {paso}
- `calc-wishlist` {n_opciones}
- `calc-resultado` {n_herramientas, tramo_ahorro_mensual, tiene_wishlist}
- `calc-ajustes-abiertos`
- `calc-compartir`
- `calc-cta-reserva` {origen_pantalla}
- `calc-presupuesto-enviado` {sector, tamano}
- `calc-presupuesto-error` {tipo}
- `calc-reserva-confirmada` (en `/reservar`, solo si viene de la calculadora)

## Avisos

- La web es SPA sin prerender ni SSR: el título, la FAQ y «Cómo lo calculo» solo los ven los buscadores que ejecutan JavaScript.
- El enlace compartible (`#c=…`) lleva herramientas, sector, tamaño y wishlist; nunca datos de contacto ni el campo «¿Cuál te irrita más pagar?».
