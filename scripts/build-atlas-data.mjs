import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const image = /\.(?:jpe?g|png|webp|gif|svg)$/i;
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

export function shouldPublish(file, open, published) {
  if (file.includes('..') || file.includes('\\') || !file.startsWith('Core/')) return false;
  if (/^Core\/(?:escuelas|modelos-publicos)\//.test(file) && json.test(file)) return true;
  if (/^Core\/i18n\/[a-z]{2}\/(?:modelos-publicos|escuelas)\//.test(file) && json.test(file)) return true;
  if (/^Core\/i18n\/[a-z]{2}\/taxonomias\.json$/.test(file)) return true;
  if (/^Core\/fotos\//.test(file) && (image.test(file) || file === 'Core/fotos/foto.json')) return true;
  if (['Core/fotos.json', 'Core/foto.json', 'Core/imagenes/vida/index.json', 'Core/Influencias/modelos_influencias.json'].includes(file)) return true;
  if (/^Core\/imagenes\/(?:vida|localizacion)\//.test(file) && image.test(file)) return true;
  if (/^Core\/imagenes\/metamodelos\/[a-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(file)) return true;
  if (!open) return false;
  if (file.startsWith('Core/modelos/')) return published.has(file.replace('Core/modelos/', 'Core/modelos-publicos/'));
  if (/^Core\/i18n\/[a-z]{2}\/modelos\//.test(file) && json.test(file)) {
    return published.has(file.replace(/^Core\/i18n\/[a-z]{2}\/modelos\//, 'Core/modelos-publicos/'));
  }
  return (image.test(file) && file.startsWith('Core/imagenes/'))
    || (json.test(file) && /^Core\/(?:Tags|Influencias)\//.test(file))
    || (json.test(file) && /^Core\/i18n\/[a-z]{2}\/documentos\//.test(file));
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

async function githubBytes(repoPath, { owner, repo, token, ref }) {
  const encoded = repoPath.split('/').map(encodeURIComponent).join('/');
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encoded}?ref=${encodeURIComponent(ref)}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.raw', 'User-Agent': 'atlas-static-build' },
      signal: AbortSignal.timeout(30000),
    });
    if (response.ok) return Buffer.from(await response.arrayBuffer());
    await response.body?.cancel();
    if (attempt === 3 || ![429, 500, 502, 503, 504].includes(response.status)) throw new Error(`GitHub ${response.status}: ${repoPath}`);
    await new Promise(resolve => setTimeout(resolve, 750 * 2 ** attempt));
  }
}

export async function buildAtlasData({
  dataRoot = process.env.MODEL_PAGES_DATA_ROOT || process.env.ATLAS_DATA_ROOT,
  publicDir = process.env.MODEL_PAGES_OUTPUT_DIR || path.resolve('public'),
  open = process.env.PUBLIC_LIBRARY_ACCESS !== '0',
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
    const commitResponse = await fetch(`${base}/commits/${encodeURIComponent(github.ref)}`, { headers, signal: AbortSignal.timeout(30000) });
    if (!commitResponse.ok) throw new Error(`GitHub commit: HTTP ${commitResponse.status}`);
    const commit = await commitResponse.json();
    if (!/^[a-f0-9]{40}$/.test(commit.sha || '')) throw new Error('GitHub no devolvió un commit válido.');
    const url = `${base}/git/trees/${commit.sha}?recursive=1`;
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`GitHub tree: HTTP ${response.status}`);
    const tree = await response.json();
    if (tree.truncated || !Array.isArray(tree.tree)) throw new Error('El árbol GitHub está incompleto.');
    // Pin every download to the same snapshot, even if main changes mid-build.
    github = { ...github, ref: commit.sha };
    files = tree.tree.filter(entry => entry.type === 'blob' && entry.path.startsWith('data/Core/')).map(entry => entry.path.slice(5));
    read = file => githubBytes(`data/${file}`, github);
  }
  const published = new Set(files.filter(file => file.startsWith('Core/modelos-publicos/') && json.test(file)));
  const selected = files.filter(file => shouldPublish(file, open, published)).sort();
  if (!selected.includes('Core/escuelas/index.json') || !published.size) throw new Error('Faltan el catálogo de escuelas o las fichas públicas.');
  const output = path.join(path.resolve(publicDir), 'atlas', 'generated-data');
  // Fixed generated subtree only; clear old open data when building private mode.
  await fs.rm(output, { recursive: true, force: true });
  await fs.mkdir(path.join(output, 'files'), { recursive: true });
  const manifest = { open, files: {}, profiles: '' };
  const profiles = {};
  let cursor = 0, total = 0;
  async function write(bytes, extension) {
    const hash = createHash('sha256').update(bytes).digest('hex');
    const filename = `${hash}${extension}`;
    await fs.writeFile(path.join(output, 'files', filename), bytes);
    return `/atlas/generated-data/files/${filename}`;
  }
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (cursor < selected.length) {
      const file = selected[cursor++];
      let bytes = await read(file);
      if (json.test(file)) {
        const data = JSON.parse(bytes.toString('utf8'));
        if (file.startsWith('Core/modelos/')) profiles[file.slice('Core/'.length)] = graphProfile(data);
        bytes = Buffer.from(JSON.stringify(data));
      }
      manifest.files[file] = await write(bytes, path.extname(file).toLowerCase());
      total += bytes.length;
    }
  }));
  if (open) {
    // Index by source file so duplicate ids cannot overwrite one another.
    manifest.profiles = await write(Buffer.from(JSON.stringify(profiles)), '.json');
  }
  for (const directory of ['Core/imagenes/vida/landing', 'Core/imagenes/localizacion']) {
    const prefix = `${directory}/`;
    const entries = Object.keys(manifest.files).filter(file => file.startsWith(prefix) && !file.slice(prefix.length).includes('/'))
      .map(file => ({ type: 'file', name: file.slice(prefix.length), path: `data/${file}`, download_url: manifest.files[file] }));
    manifest.files[directory] = await write(Buffer.from(JSON.stringify(entries)), '.json');
  }
  manifest.files = Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => a.localeCompare(b)));
  await fs.writeFile(path.join(output, 'manifest.js'), `window.TMPS_ATLAS_STATIC_DATA=${JSON.stringify(manifest)};\n`);
  console.log(`Atlas estático: ${selected.length} archivos, ${(total / 1e6).toFixed(2)} MB; perfiles ${(JSON.stringify(profiles).length / 1000).toFixed(1)} KB; acceso ${open ? 'abierto' : 'privado'}.`);
  return manifest;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  buildAtlasData().catch(error => { console.error(error.message); process.exitCode = 1; });
}
