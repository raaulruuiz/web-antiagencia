#!/usr/bin/env node
// Crea en MailerLite el grupo y los campos de la «Revisión de cuotas y horas» (api/revision-costes.js).
// Se puede repetir: busca antes de crear. Uso:
//   MAILERLITE_API_KEY=... node scripts/mailerlite-revision-setup.mjs [--dry-run]
// Al final imprime el id del grupo para MAILERLITE_GRUPO_REVISION. Nunca imprime la clave.

const API = 'https://connect.mailerlite.com/api';
const GRUPO = 'Revisión de cuotas y horas';
// MailerLite deriva la clave del campo de su nombre; con estos nombres la clave es la misma.
const CAMPOS = [
  ['revision_completada', 'text'],
  ['revision_origen', 'text'],
  ['revision_ref', 'text'],
  ['revision_gasto_anual', 'number'],
  ['revision_ahorro_min', 'number'],
  ['revision_ahorro_max', 'number'],
  ['revision_horas_anuales', 'number'],
  ['revision_sector', 'text'],
  ['revision_tamano', 'text'],
  ['revision_detalle', 'text'],
  ['revision_comercial', 'text'],
  ['revision_newsletter', 'text'],
  ['revision_permisos_fecha', 'text'],
  ['revision_permisos_version', 'text'],
  ['permiso_comercial', 'text'],
  ['permiso_comercial_prueba', 'text'],
  ['permiso_comercial_retirado', 'text'],
  ['permiso_newsletter_prueba', 'text'],
];

const prueba = process.argv.includes('--dry-run');
const clave = process.env.MAILERLITE_API_KEY;
if (!clave) {
  console.error('Falta MAILERLITE_API_KEY en el entorno.');
  process.exit(1);
}

async function api(metodo, ruta, cuerpo) {
  const r = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers: { authorization: `Bearer ${clave}`, 'content-type': 'application/json', accept: 'application/json' },
    ...(cuerpo && { body: JSON.stringify(cuerpo) }),
  });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${metodo} ${ruta} → ${r.status} ${datos.message || ''}`.trim());
  return datos;
}

// Recorre todas las páginas de un listado.
async function todos(ruta) {
  const salida = [];
  for (let pagina = 1; ; pagina++) {
    const separador = ruta.includes('?') ? '&' : '?';
    const { data = [], meta } = await api('GET', `${ruta}${separador}limit=100&page=${pagina}`);
    salida.push(...data);
    if (!meta?.last_page || pagina >= meta.last_page || !data.length) return salida;
  }
}

async function main() {
  if (prueba) console.log('Modo prueba: solo leo, no creo nada.\n');

  const grupos = await todos(`/groups?filter[name]=${encodeURIComponent(GRUPO)}`);
  let grupo = grupos.find((g) => g.name === GRUPO);
  if (grupo) console.log(`Grupo «${GRUPO}» ya existe.`);
  else if (prueba) console.log(`Crearía el grupo «${GRUPO}».`);
  else {
    grupo = (await api('POST', '/groups', { name: GRUPO })).data;
    console.log(`Grupo «${GRUPO}» creado.`);
  }

  const existentes = new Set((await todos('/fields')).map((f) => f.key));
  for (const [nombre, tipo] of CAMPOS) {
    if (existentes.has(nombre)) console.log(`Campo ${nombre} ya existe.`);
    else if (prueba) console.log(`Crearía el campo ${nombre} (${tipo}).`);
    else {
      await api('POST', '/fields', { name: nombre, type: tipo });
      console.log(`Campo ${nombre} (${tipo}) creado.`);
    }
  }

  console.log(grupo ? `\nMAILERLITE_GRUPO_REVISION=${grupo.id}` : '\nSin grupo todavía (modo prueba).');
}

main().catch((e) => {
  console.error(`Error: ${e.message}`);
  process.exit(1);
});
