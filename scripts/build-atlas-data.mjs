import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const image = /\.(?:jpe?g|png|webp|gif|svg)$/i;
const raster = /\.(?:jpe?g|png|webp)$/i;
const MAX_WIDTH = 1600;
const THUMB_WIDTH = 160;
const STILL_WIDTHS = { s: 640, m: 1000 };
// Tarjeta al compartir una ficha. JPEG porque no todas las redes aceptan WebP.
export const SHARE_SIZE = { width: 1200, height: 630 };
const json = /\.json$/i;
const graphFields = [
  'graficaProcesos', 'grafica_procesos', 'procesosGrafica', 'procesos_grafica',
  'procesosCambio', 'procesos_cambio', 'procesos', 'dimensionesCambio',
  'dimensiones_cambio', 'graficaDimensiones', 'grafica_dimensiones', 'dimensiones',
];

export function graphProfile(model) {
  return Object.fromEntries(graphFields.filter(key => model[key] && typeof model[key] === 'object' && !Array.isArray(model[key]))
    .map(key => [key, Object.fromEntries(Object.entries(model[key]).filter(([, value]) =>
      (typeof value === 'number' && Number.isFinite(value)) || (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value)))))]));
}

export function shouldPublish(file, published) {
  if (file.includes('..') || file.includes('\\') || !file.startsWith('Core/')) return false;
  if (/^Core\/(?:escuelas|modelos-publicos)\//.test(file) && json.test(file)) return true;
  if (/^Core\/i18n\/[a-z]{2}\/(?:modelos-publicos|escuelas)\//.test(file) && json.test(file)) return true;
  if (/^Core\/i18n\/[a-z]{2}\/taxonomias\.json$/.test(file)) return true;
  if (/^Core\/fotos\//.test(file) && (image.test(file) || file === 'Core/fotos/foto.json')) return true;
  if (['Core/fotos.json', 'Core/foto.json', 'Core/imagenes/vida/index.json', 'Core/Influencias/modelos_influencias.json'].includes(file)) return true;
  if (/^Core\/imagenes\/(?:vida|localizacion)\//.test(file) && image.test(file)) return true;
  if (/^Core\/imagenes\/metamodelos\/[a-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(file)) return true;
  if (file.startsWith('Core/modelos/')) return published.has(file.replace('Core/modelos/', 'Core/modelos-publicos/'));
  if (/^Core\/i18n\/[a-z]{2}\/modelos\//.test(file) && json.test(file)) {
    return published.has(file.replace(/^Core\/i18n\/[a-z]{2}\/modelos\//, 'Core/modelos-publicos/'));
  }
  return (image.test(file) && file.startsWith('Core/imagenes/'))
    || (json.test(file) && /^Core\/(?:Tags|Influencias)\//.test(file))
    || (json.test(file) && /^Core\/i18n\/[a-z]{2}\/documentos\//.test(file));
}

// sharp solo hace falta en el build. Si no está instalado, se publican los
// originales y el navegador no pide miniaturas (manifest.thumbs = false).
async function loadSharp() {
  try { return (await import('sharp')).default; }
  catch { console.warn('[imagenes] sharp no disponible: se publican los originales, sin miniaturas.'); return null; }
}

// Devuelve la versión que se publica: WebP y como máximo MAX_WIDTH, salvo que
// el original ya pese menos. Un archivo ilegible se publica tal cual.
export async function optimizeImage(sharp, bytes, extension) {
  if (!sharp) return { bytes, extension };
  try {
    const output = await sharp(bytes).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    return output.length < bytes.length ? { bytes: output, extension: '.webp' } : { bytes, extension };
  } catch { return { bytes, extension }; }
}

export const shareUrl = url => url.replace(/\.\w+$/, '-og.jpg');

// El aviso va dentro de la imagen: al compartirla viaja sin el texto de la ficha.
// Es un PNG ya dibujado porque el servidor del build puede no tener tipografías.
const NOTICE = new URL('./assets/recreada-con-ia.png', import.meta.url);
export async function shareImage(sharp, bytes) {
  try {
    const { data, info } = await sharp(await fs.readFile(NOTICE)).toBuffer({ resolveWithObject: true });
    return await sharp(bytes).resize({ ...SHARE_SIZE, fit: 'cover', position: 'north' })
      .composite([{ input: data, left: SHARE_SIZE.width - info.width - 20, top: SHARE_SIZE.height - info.height - 20 }])
      .jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  } catch (error) { console.warn(`[imagenes] sin tarjeta para compartir: ${error.message}`); return null; }
}

const isOff = value => value === false || value === 0 || /^(?:off|false|no|0)$/i.test(String(value ?? '').trim());

// El índice de escuelas y la ficha no siempre usan el mismo identificador
// (p. ej. logoterapia-1940 y logoterapia-frankl-1926). La página publicada es la
// de la ficha; `ids` lleva de uno a otro. `hidden` son las fichas que el índice
// saca de la lista.
export async function catalogNotes(selected, read) {
  const ids = {}, hidden = [];
  const json = async file => JSON.parse((await read(file)).toString('utf8'));
  for (const school of await json('Core/escuelas/index.json')) {
    const file = `Core/${String(school.file || '').replace(/^Core\//, '')}`;
    if (!selected.has(file)) continue;
    await Promise.all(((await json(file)).modelos || []).map(async entry => {
      const target = String(entry.file || '').replace(/^(?:Core\/)?modelos\//, 'Core/modelos-publicos/');
      if (!selected.has(target)) return;
      const { id } = await json(target);
      if (id && entry.id && id !== entry.id) ids[entry.id] = id;
      if (id && (entry.hideInModels === true || isOff(entry.modelos) || isOff(entry.models))) hidden.push(id);
    }));
  }
  return { ids: Object.fromEntries(Object.entries(ids).sort()), hidden: hidden.sort() };
}

async function walk(root, prefix = '') {
  const files = [];
  for (const item of await fs.readdir(path.join(root, prefix), { withFileTypes: true })) {
    const file = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.isDirectory()) files.push(...await walk(root, file));
    else if (item.isFile()) files.push(file);
  }
  return files;
}

// GitHub a veces tarda o corta la conexión: se reintenta igual que con un error pasajero del servidor.
export async function githubFetch(url, { headers, what, attempts = 4, pause = 750, timeout = 30000, request = fetch }) {
  for (let attempt = 1; ; attempt++) {
    let problem;
    try {
      const response = await request(url, { headers, signal: AbortSignal.timeout(timeout) });
      if (response.ok) return Buffer.from(await response.arrayBuffer());
      await response.body?.cancel();
      problem = new Error(`GitHub ${response.status}: ${what}`);
      if (![429, 500, 502, 503, 504].includes(response.status)) attempt = attempts;
    } catch (error) { problem = new Error(`GitHub sin respuesta (${error.message}): ${what}`); }
    if (attempt >= attempts) throw problem;
    console.warn(`[reintento ${attempt}/${attempts - 1}] ${problem.message}`);
    await new Promise(resolve => setTimeout(resolve, pause * 2 ** (attempt - 1)));
  }
}
function githubBytes(repoPath, { owner, repo, token, ref }) {
  const encoded = repoPath.split('/').map(encodeURIComponent).join('/');
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encoded}?ref=${encodeURIComponent(ref)}`;
  return githubFetch(url, { what: repoPath, headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.raw', 'User-Agent': 'atlas-static-build' } });
}

export async function buildAtlasData({
  dataRoot = process.env.MODEL_PAGES_DATA_ROOT || process.env.ATLAS_DATA_ROOT,
  publicDir = process.env.MODEL_PAGES_OUTPUT_DIR || path.resolve('public'),
  github = { owner: process.env.GITHUB_OWNER, repo: process.env.GITHUB_REPO, token: process.env.GITHUB_TOKEN,
    ref: process.env.GITHUB_REF_NAME || process.env.GITHUB_DATA_REF || 'main' },
} = {}) {
  let files, read;
  if (dataRoot) {
    const root = path.join(path.resolve(dataRoot), 'data');
    files = (await walk(path.join(root, 'Core'))).map(file => `Core/${file}`);
    read = file => fs.readFile(path.join(root, file));
  } else {
    if (!github.owner || !github.repo || !github.token) throw new Error('Atlas estático necesita MODEL_PAGES_DATA_ROOT o las credenciales GitHub de servidor.');
    const headers = { Authorization: `Bearer ${github.token}`, 'User-Agent': 'atlas-static-build' };
    const base = `https://api.github.com/repos/${encodeURIComponent(github.owner)}/${encodeURIComponent(github.repo)}`;
    const commit = JSON.parse(await githubFetch(`${base}/commits/${encodeURIComponent(github.ref)}`, { headers, what: 'commit' }));
    if (!/^[a-f0-9]{40}$/.test(commit.sha || '')) throw new Error('GitHub no devolvió un commit válido.');
    const url = `${base}/git/trees/${commit.sha}?recursive=1`;
    const tree = JSON.parse(await githubFetch(url, { headers, what: 'árbol de archivos' }));
    if (tree.truncated || !Array.isArray(tree.tree)) throw new Error('El árbol GitHub está incompleto.');
    // Pin every download to the same snapshot, even if main changes mid-build.
    github = { ...github, ref: commit.sha };
    files = tree.tree.filter(entry => entry.type === 'blob' && entry.path.startsWith('data/Core/')).map(entry => entry.path.slice(5));
    read = file => githubBytes(`data/${file}`, github);
  }
  const published = new Set(files.filter(file => file.startsWith('Core/modelos-publicos/') && json.test(file)));
  const selected = files.filter(file => shouldPublish(file, published)).sort();
  if (!selected.includes('Core/escuelas/index.json') || !published.size) throw new Error('Faltan el catálogo de escuelas o las fichas públicas.');
  const output = path.join(path.resolve(publicDir), 'atlas', 'generated-data');
  // Fixed generated subtree only; files removed from the source must not stay published.
  await fs.rm(output, { recursive: true, force: true });
  await fs.mkdir(path.join(output, 'files'), { recursive: true });
  const sharp = selected.some(file => raster.test(file)) ? await loadSharp() : null;
  const cache = new Map(), readOnce = file => { if (!cache.has(file)) cache.set(file, read(file)); return cache.get(file); };
  const manifest = { thumbs: !!sharp, ...await catalogNotes(new Set(selected), readOnce), files: {}, profiles: '' };
  const profiles = {};
  let cursor = 0, total = 0;
  async function write(bytes, extension) {
    // 80 bits bastan para no colisionar y aligeran mucho el manifiesto, que
    // descarga cada visita.
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 20);
    const filename = `${hash}${extension}`;
    await fs.writeFile(path.join(output, 'files', filename), bytes);
    return `/atlas/generated-data/files/${filename}`;
  }
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (cursor < selected.length) {
      const file = selected[cursor++];
      let bytes = await readOnce(file);
      cache.delete(file);
      if (json.test(file)) {
        const data = JSON.parse(bytes.toString('utf8'));
        if (file.startsWith('Core/modelos/')) profiles[file.slice('Core/'.length)] = graphProfile(data);
        bytes = Buffer.from(JSON.stringify(data));
      }
      let extension = path.extname(file).toLowerCase();
      if (raster.test(file)) ({ bytes, extension } = await optimizeImage(sharp, bytes, extension));
      manifest.files[file] = await write(bytes, extension);
      total += bytes.length;
      // Miniatura para las tarjetas de la lista, junto al original: <hash>-t.webp
      if (sharp && raster.test(file) && file.startsWith('Core/fotos/')) {
        const target = path.join(path.resolve(publicDir), manifest.files[file].replace(/\.\w+$/, '-t.webp'));
        try { await sharp(bytes).resize({ width: THUMB_WIDTH, withoutEnlargement: true }).webp({ quality: 78 }).toFile(target); }
        catch { /* la tarjeta usa el original si falta la miniatura */ }
      }
      // Imágenes 16:9 de la portada: fotograma de tarjeta (-s) y cabecera en móvil (-m).
      if (sharp && raster.test(file) && file.startsWith('Core/imagenes/vida/')) {
        await Promise.all(Object.entries(STILL_WIDTHS).map(async ([suffix, width]) => {
          const target = path.join(path.resolve(publicDir), manifest.files[file].replace(/\.\w+$/, `-${suffix}.webp`));
          // Un archivo ilegible se publica tal cual también aquí: nunca falta la URL.
          const still = await sharp(bytes).resize({ width, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer().catch(() => bytes);
          await fs.writeFile(target, still);
        }));
        const share = await shareImage(sharp, bytes);
        if (share) await fs.writeFile(path.join(path.resolve(publicDir), shareUrl(manifest.files[file])), share);
      }
    }
  }));
  // Index by source file so duplicate ids cannot overwrite one another.
  manifest.profiles = await write(Buffer.from(JSON.stringify(profiles)), '.json');
  for (const directory of ['Core/imagenes/vida/landing', 'Core/imagenes/localizacion']) {
    const prefix = `${directory}/`;
    const entries = Object.keys(manifest.files).filter(file => file.startsWith(prefix) && !file.slice(prefix.length).includes('/'))
      .map(file => ({ type: 'file', name: file.slice(prefix.length), path: `data/${file}`, download_url: manifest.files[file] }));
    manifest.files[directory] = await write(Buffer.from(JSON.stringify(entries)), '.json');
  }
  manifest.files = Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => a.localeCompare(b)));
  await fs.writeFile(path.join(output, 'manifest.js'), `window.TMPS_ATLAS_STATIC_DATA=${JSON.stringify(manifest)};\n`);
  console.log(`Atlas estático: ${selected.length} archivos, ${(total / 1e6).toFixed(2)} MB; perfiles ${(JSON.stringify(profiles).length / 1000).toFixed(1)} KB.`);
  return manifest;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  buildAtlasData().catch(error => { console.error(error.message); process.exitCode = 1; });
}
