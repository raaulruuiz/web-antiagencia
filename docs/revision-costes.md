# Revisión de cuotas y horas (`/revision`): backend

Lead magnet de la landing `/revision`. El usuario rellena el form en 4 pasos (cuotas, horas, negocio y email). Al
enviar el último paso, una sola llamada (fase `revision`) lo da de alta en MailerLite con el grupo, le manda el informe
por email y a Raúl le llega una copia con el resumen. Después la página salta a `/revision/gracias`, que enseña el
resultado (llega por el estado del router o, si recarga, por `sessionStorage` `rv-resultado`) y el botón para agendar
la llamada.

**Nada sale hasta que Raúl configure las variables en Vercel y publique.** Sin las de MailerLite la API responde 503 en producción. En los borradores de Vercel (`VERCEL_ENV=preview`) sin MailerLite se salta el alta y el resto funciona: informe al usuario y aviso a Raúl con «PRUEBA» en el asunto; la respuesta lleva `prueba: true`.

## Archivos

| Qué | Dónde |
| --- | --- |
| Ruta (`POST /api/revision-costes`) | `api/revision-costes.js` |
| Validación, campos de MailerLite y plantillas de email (puro) | `api/_revisionCostes.js` |
| Texto del informe (`TEXTOS_REVISION.informe`) | `src/config/revisionCostes.textos.js` |
| Crear grupo y campos en MailerLite | `scripts/mailerlite-revision-setup.mjs` |
| Pruebas (fetch simulado, sin red) | `npm run test:revision` |

## Variables de entorno (Vercel, sin `VITE_`: son secretas)

| Variable | Para qué |
| --- | --- |
| `MAILERLITE_API_KEY` | Clave de la API nueva de MailerLite (Integrations → API). |
| `MAILERLITE_GRUPO_REVISION` | Id del grupo «Revisión de cuotas y horas». Lo imprime el script. |
| `RESEND_API_KEY` | Ya existe (Anti-Agente). Sin ella, el lead se guarda igual y la respuesta lleva `informe: false`. |

## Crear el grupo y los campos

```sh
MAILERLITE_API_KEY=... node scripts/mailerlite-revision-setup.mjs --dry-run   # solo dice lo que haría
MAILERLITE_API_KEY=... node scripts/mailerlite-revision-setup.mjs
```

Busca el grupo por nombre y los campos con `GET /api/fields` antes de crear, así que se puede repetir. Campos:
`revision_completada`, `revision_origen`, `revision_ref`, `revision_sector`, `revision_tamano` (texto) y
`revision_gasto_anual`, `revision_ahorro_min`, `revision_ahorro_max`, `revision_horas_anuales` (número).
Copia la última línea (`MAILERLITE_GRUPO_REVISION=…`) a Vercel.

## Contrato

`POST /api/revision-costes`, JSON, máximo 20 KB. Campo trampa `web`: si viene relleno, responde `{ ok: true }` y no hace nada.

```js
// Lo que manda la landing: todo de una vez, al final del form
{ fase: "revision", email, acepta: true, ref, origen?: "texto", utm?: { source, medium, campaign, content, term }, web: "",
  resumen: { gastoAnual, gastoMensual, ahorroAnualMin, ahorroAnualMax, horasAnuales, valorHorasAnual, eurosHora,
             sector, tamano, tareaQueMasOdia, herramientas: [{ nombre, costeAnual }], tareas: [{ nombre, horasAnuales }] } }
// Solo alta, sin revisión (la landing ya no la usa; se mantiene por compatibilidad)
{ fase: "alta", email, acepta: true, origen?: "texto", utm?: {…}, web: "" }
```

Números en euros u horas al año (finitos, ≥0; se recortan a un tope). Textos ≤120 caracteres. Máximo 40 herramientas
y 20 tareas (el resto se ignora). `ref` solo admite `A-Z a-z 0-9 _ -` (64 como mucho). `utm` se valida pero hoy no se guarda.

| Respuesta | Cuándo |
| --- | --- |
| `200 { ok: true }` | Alta hecha (o campo trampa relleno). |
| `200 { ok: true, informe: true\|false }` | Revisión guardada; `informe` dice si el email al usuario salió. |
| `400 { error: "cuerpo"\|"fase"\|"email"\|"acepta"\|"resumen" }` | Datos no válidos. |
| `405` · `413` | Método distinto de POST · cuerpo de más de 20 KB. |
| `502 { error: "mailerlite" }` | MailerLite ha fallado: no se manda ningún email. |
| `503 { error: "sin-destino" }` | Faltan `MAILERLITE_API_KEY` o `MAILERLITE_GRUPO_REVISION`. |

MailerLite: `GET` de la ficha y después `POST` (nueva) o `PUT` (ya estaba); el grupo, solo con newsletter. En la revisión, `revision_completada: "si"`, `revision_origen`
y el resto de campos redondeados (los vacíos no se mandan, para no borrar nada). En el alta suelta, `revision_completada: "no"`.

## Permisos (desde el 27-12-2026)

En el paso del email hay **una sola casilla**, obligatoria y sin marcar, que cubre privacidad, contacto comercial de Raúl y
newsletter diaria (decisión de Raúl del 27-12). La landing manda `comercial: true`, `newsletter: true` y `versionPermisos`;
si la versión no es la vigente, se guarda `desconocido`, nunca `si`. La API sigue admitiendo un «no» por separado, aunque
hoy la landing no lo manda. Si cambia el texto de la casilla, hay que cambiar `permisos.version` en `revisionCostes.textos.js`.

La newsletter de MailerLite se envía a **todos los suscriptores activos**, no a un grupo. Por eso:

| Quién | Qué pasa en MailerLite |
| --- | --- |
| Nuevo, sin casilla de newsletter | `unconfirmed` y sin grupo: ni bienvenida ni newsletter |
| Nuevo, con newsletter | `active` y grupo de la revisión, que manda la bienvenida |
| Ya estaba activo | Sigue activo. Entra en el grupo solo si marca la newsletter |
| De baja, rebotado o spam | Recibe el informe, pero no se reactiva |

| Campo de MailerLite | Qué es |
| --- | --- |
| `revision_comercial`, `revision_newsletter` | Lo contestado en la última revisión: `si`, `no` o `desconocido`. Vacío: anterior al cambio, desconocido |
| `revision_permisos_fecha`, `revision_permisos_version` | Cuándo y con qué texto |
| `permiso_comercial` | Permiso en vigor: `si`, `retirado` o vacío (no consta). **Es el que hay que mirar antes de escribir** |
| `permiso_comercial_prueba`, `permiso_newsletter_prueba` | Fecha, versión del texto, origen y ref del último sí |
| `permiso_comercial_retirado` | Fecha de la retirada |

No marcar la casilla en una revisión nueva no borra un permiso anterior ni lo hereda esa revisión: el aviso enseña los dos.
Retirar: `/revision/permiso?e=…&r=…` (enlace del informe si dio permiso) → `{ fase: "retirar", email, ref }`. Solo toca ese permiso.

Pedir presupuesto es otra cosa: no da permiso comercial ni suscribe. Si la persona no está activa en MailerLite, el aviso
lo manda la web por Resend, porque no está comprobado que el webhook del grupo salte con `unconfirmed` (puede llegar doble).

## Informe por email

Sale de `TEXTOS_REVISION.informe` (`asunto`, `parrafos`, `cta`, `despedida`) con los marcadores `{gastoAnual}`,
`{ahorroMin}`, `{ahorroMax}`, `{horasAnuales}`, `{valorHoras}` y `{nombreTareaTop}` (la tarea con más horas; si no hay,
la que más odia). Si un marcador no tiene valor (o vale 0), **se quita la frase entera**. Euros en formato `1.234 €`.
El botón lleva a `https://antiagencia.es/reservar/revisar-mis-costes?origen=revision&ref=<ref>`; debajo, las 8
herramientas más caras y las 5 tareas con más horas. La copia a `raul@antiagencia.es` tiene el asunto
`REVISIÓN DE CUOTAS · {gasto anual} · {sector}` y `reply_to` del usuario.

## Eventos

La revisión queda registrada en MailerLite (`revision_completada`
pasa de `no` a `si`) y el email de aviso a Raúl.
