import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEscuelasContenido, modelosDeEscuela, rangoDeAnios, schoolStructuredData } from './build-escuela-pages.mjs';
import { schoolFor, normalizeGroup, isMainListModel, renderDirectory, renderSchoolPicker, replaceBlock, replaceDirectory, replaceModelContent, buildSchoolsIndex } from './seo-navigation.mjs';
import { inlineCriticalStyles, plainStyles } from './critical-css.mjs';
import { modelDescription, modelTitle } from './seo-titles.mjs';
import { SHARE_SIZE, shareUrl } from './build-atlas-data.mjs';
import { loadShowcaseData, renderBillboard, renderRows, renderStill, schoolStill } from './build-showcase.mjs';
import { buildGames, PROCESSES } from './build-juegos.mjs';

const ROOT = process.cwd();
const SOURCE_PUBLIC_DIR = path.join(ROOT, 'public');
const PUBLIC_DIR = process.env.MODEL_PAGES_OUTPUT_DIR
  ? path.resolve(process.env.MODEL_PAGES_OUTPUT_DIR)
  : SOURCE_PUBLIC_DIR;
const MODELS_DIR = path.join(PUBLIC_DIR, 'modelos');
const EN_MODELS_DIR = path.join(PUBLIC_DIR, 'en', 'models');
const LOCAL_INDEX_PATH = path.join(SOURCE_PUBLIC_DIR, 'assets', 'Repo', 'modelos-index.json');
const MANIFEST_PATH = path.join(MODELS_DIR, '.generated-pages.json');
const APP_TEMPLATE_PATH = path.join(SOURCE_PUBLIC_DIR, 'modelos', 'index.html');
const GENERATED_ASSETS_DIR = path.join(MODELS_DIR, 'generated-assets');
const MODEL_PAGES_DATA_ROOT = String(process.env.MODEL_PAGES_DATA_ROOT || '').trim();

const BASE_URL = String(process.env.PUBLIC_APP_URL || 'https://apps.tumentorpsicologia.com')
  .replace(/\/+$/, '');
const DATA_API_URL = String(process.env.PUBLIC_DATA_API_URL || `${BASE_URL}/api/data`)
  .replace(/\/+$/, '');
const FORCE_REMOTE = process.env.MODEL_PAGES_SOURCE === 'remote';
const FETCH_CONCURRENCY = Math.max(1, Number(process.env.MODEL_PAGES_CONCURRENCY || 8));
const GITHUB_OWNER = String(process.env.GITHUB_OWNER || '').trim();
const GITHUB_REPO = String(process.env.GITHUB_REPO || '').trim();
const GITHUB_TOKEN = String(process.env.GITHUB_TOKEN || '').trim();
const GITHUB_REF = String(process.env.GITHUB_REF_NAME || process.env.GITHUB_DATA_REF || 'main').trim();
const GITHUB_REQUEST_ATTEMPTS = Math.max(1, Number(process.env.GITHUB_REQUEST_ATTEMPTS || 4));
const GITHUB_REQUEST_TIMEOUT_MS = Math.max(1000, Number(process.env.GITHUB_REQUEST_TIMEOUT_MS || 30000));
const GITHUB_RETRY_BASE_MS = Math.max(100, Number(process.env.GITHUB_RETRY_BASE_MS || 750));

const LOCALES = {
  es: {
    code: 'es',
    path: 'modelos',
    libraryName: 'Modelos',
    home: 'Inicio',
    theory: 'Teoría del cambio',
    ideas: 'Ideas fundamentales',
    influences: 'Influencias',
    references: 'Referencias principales',
    related: 'Modelos relacionados',
    idea: 'Idea principal',
    imageAlt: 'Ficha clínica de un modelo de psicoterapia',
    psychotherapy: 'Psicoterapia'
  },
  en: {
    code: 'en',
    path: 'en/models',
    libraryName: 'Models',
    home: 'Home',
    theory: 'Theory of change',
    ideas: 'Core ideas',
    influences: 'Influences',
    references: 'Key references',
    related: 'Related models',
    idea: 'Core idea',
    imageAlt: 'Clinical psychotherapy model profile',
    psychotherapy: 'Psychotherapy'
  }
};

function compactText(value) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeJsonForHtml(value) {
  return JSON.stringify(value, null, 2)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026');
}

function cleanModelId(value) {
  const id = String(value ?? '').trim();
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(id)) return '';
  return id;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function stableKeyForItem(item) {
  if (!isPlainObject(item)) return null;
  if (typeof item.id === 'string' && item.id.trim()) return ['id', item.id];
  if (typeof item.codigo === 'string' && item.codigo.trim()) return ['codigo', item.codigo];
  return null;
}

export function mergeModelOverlay(source, overlay, pathLabel = '$') {
  if (Array.isArray(source)) {
    if (Array.isArray(overlay)) {
      const translated = new Map();
      for (const item of overlay) {
        const key = stableKeyForItem(item);
        if (!key) throw new Error(`${pathLabel}: translated array item has no id or codigo`);
        translated.set(`${key[0]}:${key[1]}`, item);
      }
      const matched = new Set();
      const merged = source.map((item) => {
        const key = stableKeyForItem(item);
        if (!key) return item;
        const lookup = `${key[0]}:${key[1]}`;
        if (!translated.has(lookup)) return item;
        matched.add(lookup);
        return mergeModelOverlay(item, translated.get(lookup), `${pathLabel}[${lookup}]`);
      });
      const unknown = [...translated.keys()].filter((key) => !matched.has(key));
      if (unknown.length) throw new Error(`${pathLabel}: unknown translated item(s): ${unknown.join(', ')}`);
      return merged;
    }
    if (!isPlainObject(overlay)) throw new Error(`${pathLabel}: translated array requires an array or keyed object`);

    const byStableKey = new Map();
    const byString = new Map();
    source.forEach((item, index) => {
      const key = stableKeyForItem(item);
      if (key) byStableKey.set(key[1], index);
      else if (typeof item === 'string') {
        if (!byString.has(item)) byString.set(item, []);
        byString.get(item).push(index);
      }
    });
    const merged = source.slice();
    for (const [key, value] of Object.entries(overlay)) {
      if (byString.has(key)) {
        if (typeof value !== 'string') throw new Error(`${pathLabel}[${key}]: expected translated string`);
        for (const index of byString.get(key)) merged[index] = value;
      } else if (byStableKey.has(key)) {
        const index = byStableKey.get(key);
        merged[index] = mergeModelOverlay(source[index], value, `${pathLabel}[${key}]`);
      } else {
        throw new Error(`${pathLabel}: unknown translated item ${key}`);
      }
    }
    return merged;
  }

  if (Array.isArray(overlay)) throw new Error(`${pathLabel}: source is not an array`);
  if (!isPlainObject(overlay)) {
    if (isPlainObject(source)) throw new Error(`${pathLabel}: source is an object`);
    return overlay;
  }
  if (!isPlainObject(source)) throw new Error(`${pathLabel}: source is not an object`);

  const merged = { ...source };
  for (const [key, value] of Object.entries(overlay)) {
    if (key === '_translation') continue;
    if (!(key in source)) throw new Error(`${pathLabel}.${key}: field does not exist in source`);
    if (pathLabel === '$' && ['grupo', 'year', 'autores', 'lat', 'lon', 'file'].includes(key)) {
      throw new Error(`${pathLabel}.${key}: canonical field cannot be translated`);
    }
    merged[key] = mergeModelOverlay(source[key], value, `${pathLabel}.${key}`);
  }
  return merged;
}

// Check the text actually rendered in the public profile. References, IDs,
// authors and taxonomies are canonical or localized separately.
export function hasCompletePublicTranslation(source, overlay) {
  const translated = (value, target) => {
    if (typeof value === 'string') return !value.trim() || (typeof target === 'string' && Boolean(target.trim()));
    if (Array.isArray(value)) return value.every(item => {
      const key = typeof item === 'string' ? item : (item.id || item.codigo);
      const entry = Array.isArray(target) ? target.find(t => (t.id || t.codigo) === key) : target?.[key];
      return translated(item, entry);
    });
    if (isPlainObject(value)) return Object.entries(value).every(([key, child]) => ['id', 'codigo'].includes(key) || translated(child, target?.[key]));
    return true;
  };
  return ['label', 'descripcion', 'frase', 'ideasPrincipales', 'influencias'].every(key => translated(source[key], overlay?.[key]))
    && translated(source.teoriaCambio?.resumen, overlay?.teoriaCambio?.resumen);
}

function applyReviewedOverlay(source, overlay) {
  if (!isPlainObject(overlay) || overlay?._translation?.status !== 'reviewed') return null;
  if (String(overlay.id || '') !== String(source.id || '')) return null;
  if (!hasCompletePublicTranslation(source, overlay)) {
    console.warn(`[en incompleto, omitido] ${source.id}`);
    return null;
  }
  const translated = mergeModelOverlay(source, overlay);
  // El resumen breve es opcional: sin traducir, la ficha inglesa va sin él.
  if (!overlay.resumenClaro) delete translated.resumenClaro;
  return {
    ...translated,
    __locale: 'en',
    __canonicalGroup: source.grupo,
    __translation: overlay._translation
  };
}

function localizedPublicPath(dataPath, locale = 'en') {
  const clean = String(dataPath || '').replace(/^data\//i, '').replace(/^Core\//i, '');
  return clean.startsWith('modelos-publicos/') ? `Core/i18n/${locale}/${clean}` : '';
}

function taxonomyLabel(taxonomies, group, value) {
  const raw = compactText(value);
  const translated = taxonomies?.[group]?.[raw];
  return typeof translated === 'string' && translated.trim() ? translated.trim() : raw;
}

function normalizeModel(raw, school = {}, taxonomies = null) {
  const id = cleanModelId(raw?.id);
  if (!id) return null;

  const label = compactText(raw?.label || raw?.templabel || id);
  const group = taxonomyLabel(taxonomies, 'escuelas', raw?.grupo || school?.label || school?.id || '');
  const description = compactText(
    raw?.descripcion
      || raw?.summary
      || raw?.teoriaCambio?.resumen
      || `${label}: fundamentos, procesos de cambio, técnicas, influencias y referencias clínicas.`
  );

  return {
    ...raw,
    id,
    label,
    grupo: group,
    descripcion: description,
    autores: compactText(raw?.autores || ''),
    ciudad: taxonomyLabel(taxonomies, 'ciudades', raw?.ciudad || ''),
    pais: taxonomyLabel(taxonomies, 'paises', raw?.pais || ''),
    universidad: taxonomyLabel(taxonomies, 'universidades', raw?.universidad || ''),
    frase: compactText(raw?.frase || ''),
    year: Number.isFinite(Number(raw?.year)) ? Number(raw.year) : null,
    ideasPrincipales: Array.isArray(raw?.ideasPrincipales) ? raw.ideasPrincipales : [],
    influencias: Array.isArray(raw?.influencias) ? raw.influencias : [],
    refs: Array.isArray(raw?.refs) ? raw.refs : [],
    teoriaCambio: raw?.teoriaCambio && typeof raw.teoriaCambio === 'object'
      ? raw.teoriaCambio
      : {}
  };
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function fetchJson(dataPath) {
  const url = new URL(DATA_API_URL);
  url.searchParams.set('path', dataPath);
  const response = await fetch(url, { headers: { Accept: 'application/json' } });

  if (!response.ok) {
    throw new Error(`No se pudo leer ${dataPath}: HTTP ${response.status}`);
  }

  return response.json();
}

function isRetryableGitHubStatus(status) {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

function githubRetryDelay(response, attempt) {
  const retryAfter = String(response?.headers?.get?.('retry-after') || '').trim();
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return Math.min(10000, Math.max(0, seconds * 1000));
    const retryDate = Date.parse(retryAfter);
    if (Number.isFinite(retryDate)) return Math.min(10000, Math.max(0, retryDate - Date.now()));
  }
  return Math.min(10000, GITHUB_RETRY_BASE_MS * (2 ** Math.max(0, attempt - 1)));
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export async function githubRequest(repoPath, { raw = false } = {}) {
  const encodedPath = String(repoPath)
    .split('/')
    .map(encodeURIComponent)
    .join('/');
  const url = new URL(`https://api.github.com/repos/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(GITHUB_REPO)}/contents/${encodedPath}`);
  url.searchParams.set('ref', GITHUB_REF);

  let lastError = null;
  let attemptsMade = 0;
  for (let attempt = 1; attempt <= GITHUB_REQUEST_ATTEMPTS; attempt += 1) {
    attemptsMade = attempt;
    let response;
    try {
      response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
          'User-Agent': 'tu-mentor-model-pages/1.0',
          'X-GitHub-Api-Version': '2022-11-28'
        },
        signal: AbortSignal.timeout(GITHUB_REQUEST_TIMEOUT_MS)
      });
    } catch (error) {
      lastError = error;
      if (attempt === GITHUB_REQUEST_ATTEMPTS) break;
      const delay = githubRetryDelay(null, attempt);
      console.warn(`[reintento ${attempt}/${GITHUB_REQUEST_ATTEMPTS - 1}] ${repoPath}: ${error.message}; esperando ${delay} ms`);
      await wait(delay);
      continue;
    }

    if (response.ok) return response.json();

    lastError = new Error(`HTTP ${response.status}`);
    if (!isRetryableGitHubStatus(response.status) || attempt === GITHUB_REQUEST_ATTEMPTS) break;

    const delay = githubRetryDelay(response, attempt);
    await response.body?.cancel?.().catch(() => {});
    console.warn(`[reintento ${attempt}/${GITHUB_REQUEST_ATTEMPTS - 1}] ${repoPath}: HTTP ${response.status}; esperando ${delay} ms`);
    await wait(delay);
  }

  throw new Error(`GitHub no pudo leer ${repoPath} tras ${attemptsMade} intento${attemptsMade === 1 ? '' : 's'}: ${lastError?.message || 'error de red'}`);
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function run() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index], index);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

function publicModelPath(modelFile, school, modelId) {
  const clean = String(modelFile || '')
    .replaceAll('\\', '/')
    .replace(/^\/+/, '')
    .replace(/^data\//i, '')
    .replace(/^Core\//i, '');

  if (clean.startsWith('modelos/')) {
    return `Core/${clean.replace(/^modelos\//, 'modelos-publicos/')}`;
  }

  if (clean.startsWith('modelos-publicos/')) return `Core/${clean}`;

  const schoolId = cleanModelId(school?.id)?.toLowerCase();
  const id = cleanModelId(modelId);
  return schoolId && id ? `Core/modelos-publicos/${schoolId}/${id}.json` : '';
}

async function loadRemoteModels() {
  const schools = await fetchJson('Core/escuelas/index.json');
  if (!Array.isArray(schools)) throw new Error('El índice remoto de escuelas no es válido.');
  let taxonomies = {};
  try {
    taxonomies = await fetchJson('Core/i18n/en/taxonomias.json');
  } catch {
    // El build español puede continuar aunque falte el vocabulario inglés.
  }

  const entries = [];
  for (const school of schools) {
    const schoolFile = String(school?.file || '').replace(/^\/+/, '');
    if (!schoolFile) continue;
    const schoolData = await fetchJson(`Core/${schoolFile}`);
    for (const model of Array.isArray(schoolData?.modelos) ? schoolData.modelos : []) {
      const dataPath = publicModelPath(model?.file, school, model?.id);
      if (cleanModelId(model?.id)) entries.push({ school, summary: model, dataPath });
    }
  }

  const loaded = await mapWithConcurrency(entries, FETCH_CONCURRENCY, async (entry) => {
    try {
      const detail = await fetchJson(entry.dataPath);
      const source = { ...entry.summary, ...detail, __seoDetail: true };
      const es = normalizeModel(source, entry.school);
      let en = null;
      const overlayPath = localizedPublicPath(entry.dataPath);
      if (overlayPath) {
        try {
          const overlay = await fetchJson(overlayPath);
          const localized = applyReviewedOverlay(source, overlay);
          if (localized) en = normalizeModel(localized, entry.school, taxonomies);
        } catch {
          // Una traducción ausente o no revisada no genera una página inglesa.
        }
      }
      return { es, en };
    } catch (error) {
      console.warn(`[resumen] ${entry.summary?.id || entry.dataPath}: ${error.message}`);
      return { es: normalizeModel({ ...entry.summary, __seoDetail: false }, entry.school), en: null };
    }
  });

  return {
    es: loaded.map((entry) => entry?.es).filter(Boolean),
    en: loaded.map((entry) => entry?.en).filter(Boolean)
  };
}

async function loadGitHubPublicModels() {
  const rootPath = 'data/Core/modelos-publicos';
  const schools = await githubRequest(rootPath);
  if (!Array.isArray(schools)) throw new Error('GitHub no devolvió el directorio de modelos públicos.');

  let taxonomies = {};
  try {
    taxonomies = await githubRequest('data/Core/i18n/en/taxonomias.json', { raw: true });
  } catch {
    // La ausencia del vocabulario solo impide localizar taxonomías, no el build español.
  }

  const files = [];
  for (const school of schools.filter((entry) => entry?.type === 'dir')) {
    const entries = await githubRequest(school.path);
    if (!Array.isArray(entries)) continue;
    for (const entry of entries) {
      if (entry?.type === 'file' && String(entry.name || '').toLowerCase().endsWith('.json')) {
        files.push(entry.path);
      }
    }
  }

  const loaded = await mapWithConcurrency(files, FETCH_CONCURRENCY, async (filePath) => {
    try {
      const detail = await githubRequest(filePath, { raw: true });
      const source = { ...detail, __seoDetail: true };
      const es = normalizeModel(source);
      let en = null;
      const relative = String(filePath).replace(/^data\/Core\//i, '');
      const overlayPath = relative.startsWith('modelos-publicos/')
        ? `data/Core/i18n/en/${relative}`
        : '';
      if (overlayPath) {
        try {
          const overlay = await githubRequest(overlayPath, { raw: true });
          const localized = applyReviewedOverlay(source, overlay);
          if (localized) en = normalizeModel(localized, {}, taxonomies);
        } catch {
          // GitHub responde 404 para modelos todavía no traducidos.
        }
      }
      return { es, en };
    } catch (error) {
      console.warn(`[omitido] ${filePath}: ${error.message}`);
      return null;
    }
  });

  return {
    es: loaded.map((entry) => entry?.es).filter(Boolean),
    en: loaded.map((entry) => entry?.en).filter(Boolean)
  };
}

async function loadLocalModels() {
  const raw = await fs.readFile(LOCAL_INDEX_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  const list = Array.isArray(parsed) ? parsed : parsed?.models;
  if (!Array.isArray(list)) throw new Error('El índice local de modelos no es válido.');
  return {
    es: list.map((model) => normalizeModel(model)).filter(Boolean),
    en: []
  };
}

async function listJsonFiles(directory) {
  const files = [];
  let entries;
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return files;
    throw error;
  }
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listJsonFiles(fullPath));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.json')) files.push(fullPath);
  }
  return files;
}

async function loadDataRepositoryModels() {
  const coreRoot = path.join(path.resolve(MODEL_PAGES_DATA_ROOT), 'data', 'Core');
  const publicRoot = path.join(coreRoot, 'modelos-publicos');
  const files = await listJsonFiles(publicRoot);
  if (!files.length) throw new Error(`No hay modelos públicos en ${publicRoot}.`);
  let taxonomies = {};
  try {
    taxonomies = await readJsonFile(path.join(coreRoot, 'i18n', 'en', 'taxonomias.json'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const loaded = await mapWithConcurrency(files, FETCH_CONCURRENCY, async (filePath) => {
    const source = { ...await readJsonFile(filePath), __seoDetail: true };
    const es = normalizeModel(source);
    const relative = path.relative(publicRoot, filePath);
    const overlayPath = path.join(coreRoot, 'i18n', 'en', 'modelos-publicos', relative);
    let en = null;
    try {
      const localized = applyReviewedOverlay(source, await readJsonFile(overlayPath));
      if (localized) en = normalizeModel(localized, {}, taxonomies);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    return { es, en };
  });

  return {
    es: loaded.map((entry) => entry.es).filter(Boolean),
    en: loaded.map((entry) => entry.en).filter(Boolean)
  };
}

async function readJsonFile(filePath) {
  return JSON.parse(await fs.readFile(filePath, 'utf8'));
}

// Fichas que el índice de escuelas marca como ocultas (las anota build-atlas-data):
// no tienen página, ni entrada en el sitemap, ni enlaces desde otras fichas.
async function loadHiddenIds() {
  try {
    const source = await fs.readFile(path.join(PUBLIC_DIR, 'atlas', 'generated-data', 'manifest.js'), 'utf8');
    return new Set(JSON.parse(source.replace(/^[^=]*=/, '').replace(/;\s*$/, '')).hidden || []);
  } catch { return new Set(); }
}

export const withoutHidden = (models, hidden) => models.filter(model => !hidden.has(model.id));

async function loadModels() {
  if (MODEL_PAGES_DATA_ROOT) {
    console.log(`Fuente: repositorio de datos local ${path.resolve(MODEL_PAGES_DATA_ROOT)}.`);
    return loadDataRepositoryModels();
  }
  if (GITHUB_OWNER && GITHUB_REPO && GITHUB_TOKEN) {
    console.log(`Fuente: JSON públicos del repositorio privado ${GITHUB_OWNER}/${GITHUB_REPO}.`);
    return loadGitHubPublicModels();
  }

  if (!FORCE_REMOTE && await fileExists(LOCAL_INDEX_PATH)) {
    console.log('Fuente: índice local de modelos.');
    return loadLocalModels();
  }

  console.log(`Fuente: API pública de modelos (${DATA_API_URL}).`);
  return loadRemoteModels();
}

function renderIdea(idea, locale) {
  if (typeof idea === 'string') {
    return `<li><p>${escapeHtml(compactText(idea))}</p></li>`;
  }

  const title = compactText(idea?.titulo || idea?.title || locale.idea);
  const body = compactText(idea?.desarrollo || idea?.descripcion || idea?.text || '');
  return [
    '<li>',
    `  <h3>${escapeHtml(title)}</h3>`,
    body ? `  <p>${escapeHtml(body)}</p>` : '',
    '</li>'
  ].filter(Boolean).join('\n');
}

function renderSimpleList(items, className = '') {
  const values = items.map(compactText).filter(Boolean);
  if (!values.length) return '';
  return `<ul${className ? ` class="${className}"` : ''}>${values
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('')}</ul>`;
}

export function relatedModelsFor(model, models, localeCode) {
  return models
    .filter((candidate) => candidate.id !== model.id && normalizeGroup(candidate.__canonicalGroup || candidate.grupo) === normalizeGroup(model.__canonicalGroup || model.grupo))
    .sort((a, b) => {
      const yearA = a.year ?? 9999;
      const yearB = b.year ?? 9999;
      const distanceA = model.year ? Math.abs(yearA - model.year) : yearA;
      const distanceB = model.year ? Math.abs(yearB - model.year) : yearB;
      return distanceA - distanceB || a.label.localeCompare(b.label, localeCode);
    })
    .slice(0, 6);
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function replaceElementTextById(html, tagName, id, value) {
  const pattern = new RegExp(
    `(<${tagName}\\b[^>]*\\bid=["']${escapeRegExp(id)}["'][^>]*>)[\\s\\S]*?(<\\/${tagName}>)`,
    'i'
  );
  return html.replace(pattern, `$1${escapeHtml(value)}$2`);
}

function replaceAttributeById(html, tagName, id, attribute, value) {
  const pattern = new RegExp(
    `<${tagName}\\b[^>]*\\bid=["']${escapeRegExp(id)}["'][^>]*>`,
    'i'
  );
  return html.replace(pattern, (tag) => {
    const attributePattern = new RegExp(`\\s${escapeRegExp(attribute)}\\s*=\\s*(["']).*?\\1`, 'i');
    const nextAttribute = ` ${attribute}="${escapeHtml(value)}"`;
    return attributePattern.test(tag)
      ? tag.replace(attributePattern, nextAttribute)
      : tag.replace(/>$/, `${nextAttribute}>`);
  });
}

function replaceMetaByProperty(html, property, value) {
  const pattern = new RegExp(
    `<meta\\b(?=[^>]*\\bproperty=["']${escapeRegExp(property)}["'])[^>]*>`,
    'i'
  );
  return html.replace(pattern, (tag) => {
    const contentPattern = /\scontent\s*=\s*(["']).*?\1/i;
    const nextContent = ` content="${escapeHtml(value)}"`;
    return contentPattern.test(tag)
      ? tag.replace(contentPattern, nextContent)
      : tag.replace(/>$/, `${nextContent}>`);
  });
}

function removeElementById(html, tagName, id) {
  const pattern = new RegExp(
    `<${tagName}\\b[^>]*\\bid=["']${escapeRegExp(id)}["'][^>]*>`,
    'i'
  );
  return html.replace(pattern, '');
}

async function prepareInteractiveTemplate() {
  // La plantilla es también la portada ya generada: ni sus estilos incrustados
  // ni la cartelera se heredan.
  let html = plainStyles(await fs.readFile(APP_TEMPLATE_PATH, 'utf8'));
  for (const block of ['LIBRARY BILLBOARD', 'LIBRARY ROWS']) html = replaceBlock(html, block, '');
  const assets = [];
  let styleIndex = 0;
  let scriptIndex = 0;

  const bootstrap = html.includes('/modelos/legacy/bootstrap.js')
    ? await fs.readFile(path.join(SOURCE_PUBLIC_DIR, 'modelos', 'legacy', 'bootstrap.js'), 'utf8')
    : html;
  if (!bootstrap.includes('getModelIdFromPath')) {
    throw new Error('La plantilla de la biblioteca no reconoce las rutas individuales de modelos.');
  }

  html = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_match, _attributes, content) => {
    const filename = `app-${++styleIndex}.css`;
    assets.push({ filename, content: `${content.trim()}\n` });
    return `<link rel="stylesheet" href="/modelos/generated-assets/${filename}">`;
  });

  html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (match, attributes, content) => {
    const normalizedAttributes = String(attributes || '').trim();
    // data-inline: arranque mínimo que debe ejecutarse antes de pintar.
    if (!content.trim() || /\bdata-inline\b/i.test(normalizedAttributes) || /\bsrc\s*=/i.test(normalizedAttributes) || /application\/ld\+json/i.test(normalizedAttributes)) {
      return match;
    }

    const filename = `app-${++scriptIndex}.js`;
    assets.push({ filename, content: `${content.trim()}\n` });
    return `<script${normalizedAttributes ? ` ${normalizedAttributes}` : ''} src="/modelos/generated-assets/${filename}"></script>`;
  });

  await fs.rm(GENERATED_ASSETS_DIR, { recursive: true, force: true });
  await fs.mkdir(GENERATED_ASSETS_DIR, { recursive: true });
  await Promise.all(assets.map(({ filename, content }) => (
    fs.writeFile(path.join(GENERATED_ASSETS_DIR, filename), content, 'utf8')
  )));

  return html;
}

function modelUrl(modelId, locale) {
  return `${BASE_URL}/${locale.path}/${encodeURIComponent(modelId)}`;
}

// El contenido de la ficha se escribe en el HTML, dentro del panel donde el
// Atlas pintara despues la ficha viva. No va en <noscript>: los buscadores
// ejecutan JavaScript, de modo que ese bloque nunca lo veian, y todo el
// contenido dependia de peticiones a /api/data desde el navegador.
// Al montarse, la app reemplaza el innerHTML de #modelInfo y este articulo
// desaparece solo. Es el mismo contenido en el mismo sitio: no hay cloaking.
// El grupo enlaza a la pagina de su escuela. Es el enlace interno que le da
// jerarquia al Atlas: sin el, las 260 fichas cuelgan del sitemap y de nada mas.
// Solo en espanol: las paginas de escuela todavia no estan traducidas.
function renderGrupoLink(model, locale) {
  const partes = [];

  if (model.grupo) {
    const slug = schoolFor(model)?.id;
    partes.push(slug && locale.code === 'es'
      ? `<a href="/modelos/escuelas/${encodeURIComponent(slug)}/">${escapeHtml(model.grupo)}</a>`
      : escapeHtml(model.grupo));
  }

  if (model.year) partes.push(escapeHtml(String(model.year)));
  return partes.join(' · ');
}

function modelBreadcrumbs(model, locale) {
  const school = schoolFor(model);
  return [
    { name: locale.code === 'es' ? 'Atlas de la psicoterapia' : 'Atlas of psychotherapy', item: `${BASE_URL}/${locale.path}/` },
    ...(school ? [{ name: school.titulo, item: `${BASE_URL}/modelos/escuelas/${school.id}/` }] : []),
    { name: model.label, item: modelUrl(model.id, locale) }
  ];
}

function renderSeoArticle(model, related, locale) {
  const theory = compactText(model?.teoriaCambio?.resumen || '');
  const ideas = model.ideasPrincipales.slice(0, 10);
  const references = model.refs.map(compactText).filter(Boolean).slice(0, 20);

  return `    <article class="seo-article" id="seoArticle" data-generated-model="${escapeHtml(model.id)}">
      <p>${renderGrupoLink(model, locale)}</p>
      <h1>${escapeHtml(model.label)}</h1>
      ${model.frase ? `<blockquote>${escapeHtml(model.frase)}</blockquote>` : ''}
      ${model.resumenClaro ? `<p>${escapeHtml(model.resumenClaro)}</p>` : ''}
      <p>${escapeHtml(model.descripcion)}</p>
      ${theory ? `<section><h2>${escapeHtml(locale.theory)}</h2><p>${escapeHtml(theory)}</p></section>` : ''}
      ${ideas.length ? `<section><h2>${escapeHtml(locale.ideas)}</h2><ol>${ideas.map((idea) => renderIdea(idea, locale)).join('')}</ol></section>` : ''}
      ${model.influencias.length ? `<section><h2>${escapeHtml(locale.influences)}</h2>${renderSimpleList(model.influencias)}</section>` : ''}
      ${references.length ? `<section><h2>${escapeHtml(locale.references)}</h2>${renderSimpleList(references)}</section>` : ''}
      ${related.length ? `<nav class="model-related" aria-label="${escapeHtml(locale.related)}"><h2>${escapeHtml(locale.related)}</h2><ul>${related.map((item) => `<li><a href="/${item.__locale === 'es' ? 'modelos' : locale.path}/${encodeURIComponent(item.id)}"${item.__locale === 'es' && locale.code === 'en' ? ' lang="es"' : ''}>${escapeHtml(item.label)}</a>${item.__locale === 'es' && locale.code === 'en' ? ' (Spanish)' : ''}</li>`).join('')}</ul></nav>` : ''}
    </article>`;
}

// Cada página se comparte con su propia imagen. Las que no tienen conservan la
// de la biblioteca, que es la de la plantilla.
export function replaceShareImage(html, image) {
  const url = `${BASE_URL}${shareUrl(image)}`;
  html = replaceMetaByProperty(html, 'og:image', url);
  html = replaceMetaByProperty(html, 'og:image:width', String(SHARE_SIZE.width));
  html = replaceMetaByProperty(html, 'og:image:height', String(SHARE_SIZE.height));
  return html.replace(/<meta\b(?=[^>]*\bname=["']twitter:image["'])[^>]*>/i, () => `<meta name="twitter:image" content="${escapeHtml(url)}">`);
}

export function renderModelPage(model, allModels, interactiveTemplate, localeCode = 'es', englishModelIds = new Set(), canonicalModels = [], image = '') {
  const locale = LOCALES[localeCode];
  if (!locale) throw new Error(`Locale no soportado: ${localeCode}`);
  const url = modelUrl(model.id, locale);
  const description = modelDescription(model.resumenClaro || model.descripcion);
  const title = modelTitle(model, localeCode, canonicalModels.find(item => item.id === model.id)?.label);
  const related = relatedModelsFor(model, allModels, localeCode);
  if (localeCode === 'en' && related.length < 4) {
    const translatedIds = new Set(allModels.map(item => item.id));
    related.push(...relatedModelsFor(model, canonicalModels.filter(item => !translatedIds.has(item.id)), 'es').slice(0, 6 - related.length).map(item => ({ ...item, __locale: 'es' })));
  }
  const indexable = isIndexableModel(model);
  const spanishUrl = modelUrl(model.id, LOCALES.es);
  const englishUrl = modelUrl(model.id, LOCALES.en);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: locale.code,
        isPartOf: { '@id': `${BASE_URL}/#website` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        about: { '@type': 'Thing', name: model.label }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: modelBreadcrumbs(model, locale).map((item, i) => ({ '@type': 'ListItem', position: i + 1, ...item }))
      }
    ]
  };

  // La ficha no arrastra la cabecera de la lista: su único H1 es el modelo.
  let html = replaceBlock(replaceDirectory(interactiveTemplate), 'LIBRARY HOME', '')
    .replace(LIST_BODY, '<body class="atlas-ficha">');
  html = html.replace(/<html\b([^>]*)\blang=(['"])[^'"]*\2/i, `<html$1lang="${locale.code}"`);
  if (localeCode === 'en') {
    html = html.replaceAll('href="/modelos/?view=', 'href="/en/models/?view=').replace('<a href="/juegos/" id="atlasGamesLink">Juegos</a>', '<a href="/en/games/" id="atlasGamesLink">Games</a>');
    html = html.replace(/<html\b([^>]*)>/i, '<html$1 data-translation-status="reviewed">');
  }
  html = replaceElementTextById(html, 'title', 'seoTitle', title);
  html = replaceAttributeById(html, 'meta', 'seoDescription', 'content', description);
  html = replaceAttributeById(html, 'link', 'seoCanonical', 'href', url);
  html = replaceAttributeById(html, 'link', 'seoAlternateEs', 'href', spanishUrl);
  html = replaceAttributeById(html, 'link', 'seoAlternateDefault', 'href', spanishUrl);
  html = englishModelIds.has(model.id)
    ? replaceAttributeById(html, 'link', 'seoAlternateEn', 'href', englishUrl)
    : removeElementById(html, 'link', 'seoAlternateEn');
  html = replaceAttributeById(html, 'meta', 'seoOgTitle', 'content', title);
  html = replaceAttributeById(html, 'meta', 'seoOgDescription', 'content', description);
  html = replaceAttributeById(html, 'meta', 'seoOgUrl', 'content', url);
  html = replaceAttributeById(html, 'meta', 'seoTwitterTitle', 'content', title);
  html = replaceAttributeById(html, 'meta', 'seoTwitterDescription', 'content', description);
  html = replaceAttributeById(html, 'meta', 'seoOgImageAlt', 'content', `${locale.imageAlt}: ${model.label}`);
  if (image) html = replaceShareImage(html, image);
  html = replaceMetaByProperty(html, 'og:type', 'website');
  html = replaceMetaByProperty(html, 'og:locale', localeCode === 'en' ? 'en_GB' : 'es_ES');
  html = html.replace(
    /<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/i,
    `<meta name="robots" content="${indexable ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1' : 'noindex,follow'}">`
  );
  html = html.replace(
    /<script\b[^>]*\bid=["']seoStructuredData["'][^>]*>[\s\S]*?<\/script>/i,
    `<script id="seoStructuredData" type="application/ld+json">${safeJsonForHtml(structuredData)}</script>`
  );
  const localeMetadata = [
    ...(localeCode === 'en' ? ['<meta name="translation-status" content="reviewed">'] : []),
    ...(englishModelIds.has(model.id)
      ? [`<meta property="og:locale:alternate" content="${localeCode === 'en' ? 'es_ES' : 'en_GB'}">`]
      : [])
  ].join('\n  ');
  if (localeMetadata) html = html.replace('</head>', `  ${localeMetadata}\n</head>`);
  const modelPanelTag = '<div id="modelInfo" class="modelPanel">';
  if (!html.includes(modelPanelTag)) {
    throw new Error('No se encontro #modelInfo en la plantilla: el articulo indexable no se puede insertar');
  }
  html = replaceModelContent(html, renderSeoArticle(model, related, locale));
  return html;
}

// Cabecera de la Lista. `more` queda plegado: está en el HTML y a un clic.
export function renderLibraryHead({ eyebrow, title, lead, more = [] }, locale = 'es') {
  return `<p class="library-eyebrow" id="libraryEyebrow">${escapeHtml(eyebrow)}</p>
          <h1 class="library-title" id="libraryTitle">${escapeHtml(title)}</h1>
          <p class="library-lead" id="libraryLead">${escapeHtml(lead)}</p>
          <details class="library-more" id="libraryMore"${more.length ? '' : ' hidden'}><summary>${locale === 'en' ? 'About this tradition' : 'Sobre esta tradición'}</summary><div id="libraryMoreText">${more.map(text => `<p>${escapeHtml(text)}</p>`).join('')}</div></details>`;
}

export function libraryHeadCopy(count, locale = 'es') {
  return locale === 'en'
    ? { eyebrow: '', title: 'Psychotherapy models', lead: `${count} models, from Freud to today: how each one explains suffering, how it understands change and what it does in session.` }
    : { eyebrow: '', title: 'Modelos de psicoterapia', lead: `${count} modelos, de Freud a hoy: cómo explica cada uno el sufrimiento, cómo entiende el cambio y qué hace en sesión.` };
}

function schoolEyebrow(modelos) {
  const rango = rangoDeAnios(modelos);
  return [`${modelos.length} ${modelos.length === 1 ? 'modelo' : 'modelos'}`, rango && (rango.desde === rango.hasta ? String(rango.desde) : `${rango.desde}–${rango.hasta}`)].filter(Boolean).join(' · ');
}

// La Lista ya filtrada por una escuela, con su texto, su canonical y su schema.
// Antes esta URL devolvía la biblioteca genérica y Google la descartaba.
export function renderSchoolPage(escuela, modelos, allModels, interactiveTemplate, still = null) {
  const url = `${BASE_URL}/modelos/escuelas/${escuela.id}/`;
  const title = `${escuela.titulo} | Atlas de la psicoterapia`;
  let html = replaceDirectory(interactiveTemplate, renderDirectory(modelos))
    .replace(LIST_BODY, '<body class="atlas-list-home">')
    .replace('id="libraryHome" data-school=""', `id="libraryHome" data-school="${escuela.id}"`);
  html = replaceBlock(html, 'LIBRARY STILL', renderStill(still));
  html = replaceBlock(html, 'LIBRARY HEAD', renderLibraryHead({ eyebrow: schoolEyebrow(modelos), title: escuela.titulo, lead: escuela.entradilla, more: escuela.intro }));
  html = replaceBlock(html, 'LIBRARY SCHOOLS', renderSchoolPicker(allModels, { current: escuela.id }));
  html = replaceElementTextById(html, 'title', 'seoTitle', title);
  html = replaceAttributeById(html, 'link', 'seoCanonical', 'href', url);
  html = replaceAttributeById(html, 'link', 'seoAlternateEs', 'href', url);
  html = replaceAttributeById(html, 'link', 'seoAlternateDefault', 'href', url);
  html = removeElementById(html, 'link', 'seoAlternateEn');
  for (const id of ['seoDescription', 'seoOgDescription', 'seoTwitterDescription']) html = replaceAttributeById(html, 'meta', id, 'content', escuela.descripcionMeta);
  for (const id of ['seoOgTitle', 'seoTwitterTitle']) html = replaceAttributeById(html, 'meta', id, 'content', title);
  if (still) html = replaceShareImage(html, still.image);
  html = replaceAttributeById(html, 'meta', 'seoOgUrl', 'content', url);
  html = html.replace(
    /<script\b[^>]*\bid=["']seoStructuredData["'][^>]*>[\s\S]*?<\/script>/i,
    () => `<script id="seoStructuredData" type="application/ld+json">${safeJsonForHtml(schoolStructuredData(escuela, modelos, url))}</script>`
  );
  return html;
}

// Sin imágenes publicadas no hay cartelera: queda la lista de siempre.
const LIST_BODY = /<body class="atlas-list-home(?: atlas-showcase)?">/;
function renderShowcase(html, models, data, locale = 'es', labels = {}) {
  const billboard = data ? renderBillboard(models, data, locale) : '';
  html = html.replace(LIST_BODY, `<body class="atlas-list-home${billboard ? ' atlas-showcase' : ''}">`);
  return replaceBlock(replaceBlock(html, 'LIBRARY BILLBOARD', billboard), 'LIBRARY ROWS', billboard ? renderRows(models, data, locale, labels) : '');
}

export function renderSpanishLibraryPage(template, models = [], data = null) {
  let html = replaceDirectory(template, renderDirectory(models));
  html = replaceBlock(html, 'LIBRARY HEAD', renderLibraryHead(libraryHeadCopy(models.filter(isMainListModel).length)));
  html = renderShowcase(html, models, data);
  return replaceBlock(html, 'LIBRARY SCHOOLS', renderSchoolPicker(models));
}

// Las fichas no llevan la cabecera de la Lista en su HTML (sería texto repetido
// en cientos de páginas). La app la pide aquí si el lector cierra la ficha.
export function libraryHomeFragment(html) {
  return html.match(/<!-- LIBRARY HOME START -->([\s\S]*?)<!-- LIBRARY HOME END -->/)?.[1].trim() || '';
}

async function buildSchoolPages(models, interactiveTemplate, data) {
  const generadas = [], vacias = [];
  const total = models.filter(isMainListModel).length;
  // La clave '' es la cabecera general, sin filtro.
  const textos = { es: { '': { ...libraryHeadCopy(total), more: [] } }, en: { '': { ...libraryHeadCopy(total, 'en'), more: [] } }, imagenes: {} };
  for (const escuela of await loadEscuelasContenido()) {
    const modelos = modelosDeEscuela(escuela, models);
    // Una escuela sin modelos daría una página vacía: mejor no publicarla.
    if (!modelos.length) { vacias.push(escuela.id); continue; }
    const dir = path.join(MODELS_DIR, 'escuelas', escuela.id);
    await fs.mkdir(dir, { recursive: true });
    const still = schoolStill(escuela, models, data);
    if (still) textos.imagenes[escuela.id] = still;
    await fs.writeFile(path.join(dir, 'index.html'), await inlineCriticalStyles(renderSchoolPage(escuela, modelos, models, interactiveTemplate, still), SOURCE_PUBLIC_DIR), 'utf8');
    textos.es[escuela.id] = { eyebrow: schoolEyebrow(modelos), title: escuela.titulo, lead: escuela.entradilla, description: escuela.descripcionMeta, more: escuela.intro };
    generadas.push(escuela.id);
  }
  // La app lee estos textos al cambiar de escuela sin recargar.
  await fs.writeFile(path.join(GENERATED_ASSETS_DIR, 'escuelas.json'), JSON.stringify(textos), 'utf8');
  return { generadas, vacias };
}

// En inglés las escuelas se llaman como en las fichas ya traducidas.
// Las dos que faltan en la taxonomía traducida de tmps-data se nombran aquí.
const EN_GROUPS = { 'Terapias Expresivas y Creativas': 'Expressive and creative therapies', 'Epistemologías': 'Epistemologies' };
const groupLabelsFor = models => Object.fromEntries(models.map(model => [schoolFor(model)?.grupo, model.grupo]).filter(([group]) => group)
  .map(([group, label]) => [group, EN_GROUPS[group] || label]));

export function renderEnglishLibraryPage(interactiveTemplate, models = [], data = null) {
  const url = `${BASE_URL}/en/models/`;
  const spanishUrl = `${BASE_URL}/modelos/`;
  const title = 'Atlas of psychotherapy | Tu Mentor Psicología';
  const description = 'Explore psychotherapy models through a shared library, world map, genealogy, and affinity network.';
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': `${BASE_URL}/#website` }
  };

  let html = replaceDirectory(interactiveTemplate);
  html = html.replaceAll('href="/modelos/?view=', 'href="/en/models/?view=').replace('<a href="/juegos/" id="atlasGamesLink">Juegos</a>', '<a href="/en/games/" id="atlasGamesLink">Games</a>');
  html = html.replace(/<html\b([^>]*)\blang=(['"])[^'"]*\2/i, '<html$1lang="en"');
  html = html.replace(/<html\b([^>]*)>/i, '<html$1 data-translation-status="reviewed">');
  html = replaceElementTextById(html, 'title', 'seoTitle', title);
  html = replaceAttributeById(html, 'meta', 'seoDescription', 'content', description);
  html = replaceAttributeById(html, 'link', 'seoCanonical', 'href', url);
  html = replaceAttributeById(html, 'link', 'seoAlternateEs', 'href', spanishUrl);
  html = replaceAttributeById(html, 'link', 'seoAlternateEn', 'href', url);
  html = replaceAttributeById(html, 'link', 'seoAlternateDefault', 'href', spanishUrl);
  html = replaceAttributeById(html, 'meta', 'seoOgTitle', 'content', title);
  html = replaceAttributeById(html, 'meta', 'seoOgDescription', 'content', description);
  html = replaceAttributeById(html, 'meta', 'seoOgUrl', 'content', url);
  html = replaceAttributeById(html, 'meta', 'seoTwitterTitle', 'content', title);
  html = replaceAttributeById(html, 'meta', 'seoTwitterDescription', 'content', description);
  html = replaceAttributeById(html, 'meta', 'seoOgImageAlt', 'content', 'Psychotherapy Model Library');
  html = replaceMetaByProperty(html, 'og:type', 'website');
  html = replaceMetaByProperty(html, 'og:locale', 'en_GB');
  html = html.replace(
    /<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/i,
    '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">'
  );
  html = html.replace(
    /<script\b[^>]*\bid=["']seoStructuredData["'][^>]*>[\s\S]*?<\/script>/i,
    `<script id="seoStructuredData" type="application/ld+json">${safeJsonForHtml(structuredData)}</script>`
  );
  html = html.replace('</head>', '  <meta name="translation-status" content="reviewed">\n  <meta property="og:locale:alternate" content="es_ES">\n</head>');
  const groupLabels = groupLabelsFor(models);
  html = replaceBlock(html, 'LIBRARY HEAD', renderLibraryHead(libraryHeadCopy(models.filter(isMainListModel).length, 'en'), 'en'));
  html = replaceBlock(html, 'LIBRARY SCHOOLS', renderSchoolPicker(models, { locale: 'en', labels: groupLabels }));
  html = renderShowcase(html, models, data, 'en', groupLabels);
  html = replaceModelContent(html, `<article class="seo-article"><h2>Atlas of psychotherapy</h2><p>${escapeHtml(description)}</p></article>`);
  html = replaceDirectory(html, renderDirectory(models, 'en'));
  return html;
}

function assertGeneratedPath(id, outputDir = MODELS_DIR) {
  const target = path.resolve(outputDir, id);
  const base = `${path.resolve(outputDir)}${path.sep}`;
  if (!target.startsWith(base)) throw new Error(`Ruta de salida no segura: ${id}`);
  return target;
}

async function readPreviousManifest() {
  try {
    const raw = await fs.readFile(MANIFEST_PATH, 'utf8');
    const manifest = JSON.parse(raw);
    return {
      es: Array.isArray(manifest?.locales?.es?.models)
        ? manifest.locales.es.models
        : (Array.isArray(manifest?.models) ? manifest.models : []),
      en: Array.isArray(manifest?.locales?.en?.models) ? manifest.locales.en.models : []
    };
  } catch {
    return { es: [], en: [] };
  }
}

async function removePreviousGeneratedPages(ids, outputDir) {
  await Promise.all(ids.map(async (id) => {
    const cleanId = cleanModelId(id);
    if (!cleanId) return;
    await fs.rm(assertGeneratedPath(cleanId, outputDir), { recursive: true, force: true });
  }));
}

export function isIndexableModel(model) {
  return model.__seoDetail !== false && model.descripcion.length >= 160;
}

function uniqueModels(models, localeCode) {
  return [...new Map(models.map((model) => [model.id, model])).values()]
    .sort((a, b) => a.label.localeCompare(b.label, localeCode));
}

async function writeLocalePages(models, outputDir, interactiveTemplate, localeCode, englishModelIds, canonicalModels = [], imageOf = () => '') {
  await fs.mkdir(outputDir, { recursive: true });
  for (const model of models) {
    const modelDir = assertGeneratedPath(model.id, outputDir);
    await fs.mkdir(modelDir, { recursive: true });
    await fs.writeFile(
      path.join(modelDir, 'index.html'),
      renderModelPage(model, models, interactiveTemplate, localeCode, englishModelIds, canonicalModels, imageOf(model.id)),
      'utf8'
    );
  }
}

// Include only already public, indexable model data. Use the same strings as
// the rendered public fiches; never export interactive data.
export function buildPublicComparisonCatalog(models) {
  return models.filter(isIndexableModel).map(model => ({
    id: model.id, title: model.label, school: model.grupo, year: model.year,
    authors: model.autores,
    theory: compactText(model?.teoriaCambio?.resumen || ''),
    ideas: model.ideasPrincipales.slice(0, 3).map(idea => compactText(
      typeof idea === 'string' ? idea : (idea?.titulo || idea?.title || '')
    )).filter(Boolean),
    influences: model.influencias.slice(0, 3).map(compactText).filter(Boolean)
  }));
}

export async function build() {
  await fs.mkdir(MODELS_DIR, { recursive: true });
  const loaded = await loadModels();
  const hidden = await loadHiddenIds();
  const modelsByLocale = {
    es: withoutHidden(uniqueModels(loaded.es, 'es'), hidden),
    en: withoutHidden(uniqueModels(loaded.en, 'en'), hidden)
  };


  if (!modelsByLocale.es.length) throw new Error('No hay modelos válidos para generar.');

  const previous = await readPreviousManifest();
  await Promise.all([
    removePreviousGeneratedPages(previous.es, MODELS_DIR),
    removePreviousGeneratedPages(previous.en, EN_MODELS_DIR)
  ]);
  const interactiveTemplate = await prepareInteractiveTemplate();
  const spanishIndexable = new Set(modelsByLocale.es.filter(isIndexableModel).map(model => model.id));
  modelsByLocale.en = modelsByLocale.en.filter(model => isIndexableModel(model) && spanishIndexable.has(model.id));
  const englishModelIds = new Set(modelsByLocale.en.map((model) => model.id));

  const withPicker = (models, options) => replaceBlock(interactiveTemplate, 'LIBRARY SCHOOLS', renderSchoolPicker(models, options));
  const showcase = await loadShowcaseData(PUBLIC_DIR);
  await writeLocalePages(modelsByLocale.es, MODELS_DIR, withPicker(modelsByLocale.es), 'es', englishModelIds, [], showcase.image);
  await writeLocalePages(modelsByLocale.en, EN_MODELS_DIR, withPicker(modelsByLocale.en, { locale: 'en', labels: groupLabelsFor(modelsByLocale.en) }), 'en', englishModelIds, modelsByLocale.es, showcase.image);
  const englishLibrary = renderEnglishLibraryPage(interactiveTemplate, modelsByLocale.en, showcase);
  await fs.writeFile(path.join(EN_MODELS_DIR, 'index.html'), await inlineCriticalStyles(englishLibrary, SOURCE_PUBLIC_DIR), 'utf8');
  await fs.writeFile(path.join(GENERATED_ASSETS_DIR, 'library-home-en.html'), libraryHomeFragment(englishLibrary), 'utf8');

  await Promise.all([['es', MODELS_DIR], ['en', EN_MODELS_DIR]].map(([locale, dir]) =>
    fs.writeFile(path.join(dir, 'compare-catalog.json'), JSON.stringify(buildPublicComparisonCatalog(modelsByLocale[locale])), 'utf8')
  ));

  const manifestFor = (models) => ({
    count: models.length,
    models: models.map((model) => model.id),
    indexableModels: models
      .filter(isIndexableModel)
      .map((model) => model.id)
  });

  const manifest = {
    version: 2,
    generatedAt: new Date().toISOString(),
    source: MODEL_PAGES_DATA_ROOT ? 'local-data-repository' : GITHUB_OWNER && GITHUB_REPO && GITHUB_TOKEN
      ? `github:${GITHUB_OWNER}/${GITHUB_REPO}:modelos-publicos`
      : (!FORCE_REMOTE && await fileExists(LOCAL_INDEX_PATH) ? 'local-index' : DATA_API_URL),
    count: modelsByLocale.es.length,
    models: modelsByLocale.es.map((model) => model.id),
    indexableModels: manifestFor(modelsByLocale.es).indexableModels,
    locales: {
      es: manifestFor(modelsByLocale.es),
      en: manifestFor(modelsByLocale.en)
    }
  };


  // Las paginas de escuela reutilizan el corpus ya cargado aqui: asi no hay
  // dos fuentes de verdad ni un listado que se quede atras al crecer el Atlas.
  const escuelas = await buildSchoolPages(modelsByLocale.es, interactiveTemplate, showcase);
  manifest.escuelas = escuelas.generadas;
  manifest.ocultas = [...hidden];
  const libraryTemplate = plainStyles(await fs.readFile(APP_TEMPLATE_PATH, 'utf8'));
  const spanishLibrary = renderSpanishLibraryPage(libraryTemplate, modelsByLocale.es, showcase);
  await fs.writeFile(path.join(MODELS_DIR, 'index.html'), await inlineCriticalStyles(spanishLibrary, SOURCE_PUBLIC_DIR), 'utf8');
  await fs.writeFile(path.join(GENERATED_ASSETS_DIR, 'library-home-es.html'), libraryHomeFragment(spanishLibrary), 'utf8');
  const schoolsTemplate = await fs.readFile(path.join(SOURCE_PUBLIC_DIR, 'escuelas', 'index.html'), 'utf8');
  await fs.mkdir(path.join(PUBLIC_DIR, 'escuelas'), { recursive: true });
  await fs.writeFile(path.join(PUBLIC_DIR, 'escuelas', 'index.html'), await buildSchoolsIndex(modelsByLocale.es, schoolsTemplate), 'utf8');
  const words = async locale => JSON.parse(await fs.readFile(path.join(SOURCE_PUBLIC_DIR, 'modelos', 'i18n', `${locale}.json`), 'utf8'));
  const labelsOf = messages => PROCESSES.map(id => messages[`taxonomy.process.${id}`] || id);
  manifest.juegos = await buildGames({ publicDir: PUBLIC_DIR, models: modelsByLocale, image: showcase.image, processLabels: { es: labelsOf(await words('es')), en: labelsOf(await words('en')) } });
  await fs.writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log(`Páginas HTML generadas: ${modelsByLocale.es.length} es, ${modelsByLocale.en.length} en.`);
  console.log(`Páginas de escuela: ${escuelas.generadas.length}${escuelas.vacias.length ? ` (sin modelos, omitidas: ${escuelas.vacias.join(', ')})` : ''}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  build().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

