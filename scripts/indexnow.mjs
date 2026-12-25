import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/*
 * Avisa a Bing y a los demás buscadores de IndexNow de las páginas que han
 * cambiado. Google no participa: se entera por el sitemap y los enlaces.
 * Lo ejecuta .github/workflows/indexnow.yml tras cada despliegue de producción.
 *
 *   node scripts/indexnow.mjs <huellas-anteriores.json> [--dry-run]
 *
 * La clave es pública por diseño: demuestra que el sitio es nuestro porque está
 * en public/<clave>.txt. No da acceso a nada.
 */

const BASE_URL = String(process.env.PUBLIC_APP_URL || 'https://apps.tumentorpsicologia.com').replace(/\/+$/, '');
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const LIMIT = 10000;

// También las retiradas: así el buscador descubre antes la redirección o el 404.
export function changedUrls(previous, current) {
  return [...new Set([...Object.keys(current), ...Object.keys(previous)])].filter(url => previous[url] !== current[url]).sort();
}

export async function findKey(publicDir = path.resolve('public')) {
  const file = (await fs.readdir(publicDir)).find(name => /^[0-9a-f]{32}\.txt$/.test(name));
  if (!file) throw new Error('Falta public/<clave>.txt de IndexNow.');
  const key = path.basename(file, '.txt');
  if ((await fs.readFile(path.join(publicDir, file), 'utf8')).trim() !== key) throw new Error('El archivo de IndexNow no contiene su propia clave.');
  return key;
}

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'Cache-Control': 'no-cache' } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
}

// Con una clave nueva responde 403 «SiteVerificationNotCompleted» mientras la
// comprueba: se espera y se repite. Cualquier otro error se da por definitivo.
export async function submit(body, { send = fetch, pause = 60000, attempts = 6 } = {}) {
  for (let attempt = 1; ; attempt++) {
    const response = await send(ENDPOINT, {
      method: 'POST', signal: AbortSignal.timeout(30000),
      headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body)
    });
    if (response.ok) return response;
    const detail = await response.text();
    if (attempt >= attempts || !detail.includes('SiteVerificationNotCompleted')) throw new Error(`IndexNow: HTTP ${response.status} ${detail}`);
    console.log(`IndexNow: verificando la clave, intento ${attempt} de ${attempts}.`);
    await new Promise(resolve => setTimeout(resolve, pause));
  }
}

async function main([stateFile, ...flags]) {
  if (!stateFile) throw new Error('Uso: node scripts/indexnow.mjs <huellas-anteriores.json> [--dry-run]');
  const current = await (await get(`${BASE_URL}/seo-huellas.json`)).json();
  const previous = await fs.readFile(stateFile, 'utf8').then(JSON.parse).catch(() => ({}));
  const urls = changedUrls(previous, current).map(url => `${BASE_URL}${url}`);
  console.log(`IndexNow: ${urls.length} de ${Object.keys(current).length} páginas con cambios.`);
  if (flags.includes('--dry-run')) return;
  if (urls.length) {
    const key = await findKey();
    const keyLocation = `${BASE_URL}/${key}.txt`;
    if ((await (await get(keyLocation)).text()).trim() !== key) throw new Error('La clave publicada no coincide.');
    for (let i = 0; i < urls.length; i += LIMIT) {
      const response = await submit({ host: new URL(BASE_URL).host, key, keyLocation, urlList: urls.slice(i, i + LIMIT) });
      console.log(`IndexNow: aceptado (HTTP ${response.status}).`);
    }
  }
  // Solo si se ha aceptado: si falla, el próximo despliegue lo vuelve a intentar.
  await fs.writeFile(stateFile, JSON.stringify(current));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
