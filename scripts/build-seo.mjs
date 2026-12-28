import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const PUBLIC_DIR = process.env.MODEL_PAGES_OUTPUT_DIR
  ? path.resolve(process.env.MODEL_PAGES_OUTPUT_DIR)
  : path.join(ROOT, 'public');
const GENERATED_MANIFEST_PATH = path.join(PUBLIC_DIR, 'modelos', '.generated-pages.json');
const BASE_URL = String(process.env.PUBLIC_APP_URL || 'https://apps.tumentorpsicologia.com')
  .replace(/\/+$/, '');

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function cleanModelId(value) {
  const id = String(value ?? '').trim();
  return /^[a-z0-9][a-z0-9_-]*$/i.test(id) ? id : '';
}

async function readJson(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return null;
  }
}

async function readModelIdsByLocale() {
  const manifest = await readJson(GENERATED_MANIFEST_PATH);
  if (!Array.isArray(manifest?.locales?.es?.indexableModels) || !Array.isArray(manifest?.locales?.en?.indexableModels)) {
    throw new Error('Genera primero las páginas: falta el manifiesto con modelos indexables por idioma.');
  }
  return {
    es: manifest.locales.es.indexableModels.map(cleanModelId).filter(Boolean),
    en: manifest.locales.en.indexableModels.map(cleanModelId).filter(Boolean),
    escuelas: (manifest.escuelas || []).map(cleanModelId).filter(Boolean),
    juegos: manifest.juegos || []
  };
}

function alternateLinks(esUrl, enUrl = '') {
  const links = [
    `    <xhtml:link rel="alternate" hreflang="es" href="${escapeXml(esUrl)}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(esUrl)}" />`
  ];
  if (enUrl) links.splice(1, 0, `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enUrl)}" />`);
  return links;
}

function sitemapUrl(url, alternates = null) {
  return [
    '  <url>',
    `    <loc>${escapeXml(url)}</loc>`,
    ...(alternates ? alternateLinks(alternates.es, alternates.en) : []),
    '  </url>'
  ].join('\n');
}

export function buildSitemap({ baseUrl = BASE_URL, modelIdsByLocale, escuelaIds = [], juegos = [] }) {
  const esIds = [...new Set(modelIdsByLocale.es)].sort((a, b) => a.localeCompare(b, 'es'));
  const enIds = [...new Set(modelIdsByLocale.en.filter(id => esIds.includes(id)))].sort((a, b) => a.localeCompare(b, 'en'));
  const enSet = new Set(enIds);
  const libraryAlternates = {
    es: `${baseUrl}/modelos/`,
    en: `${baseUrl}/en/models/`
  };
  const entries = [
    // La raíz redirige a /modelos/, así que no se anuncia.
    sitemapUrl(libraryAlternates.es, libraryAlternates),
    sitemapUrl(libraryAlternates.en, libraryAlternates),
    ...juegos.map(page => sitemapUrl(baseUrl + page, juegos.length > 1 ? { es: `${baseUrl}/juegos/`, en: `${baseUrl}/en/games/` } : null)),
    ...[...new Set(escuelaIds)].map((id) => sitemapUrl(`${baseUrl}/modelos/escuelas/${encodeURIComponent(id)}/`)),
    ...esIds.map((id) => {
      const es = `${baseUrl}/modelos/${encodeURIComponent(id)}`;
      const en = enSet.has(id) ? `${baseUrl}/en/models/${encodeURIComponent(id)}` : '';
      return sitemapUrl(es, en ? { es, en } : null);
    }),
    ...enIds.map((id) => {
      const es = `${baseUrl}/modelos/${encodeURIComponent(id)}`;
      const en = `${baseUrl}/en/models/${encodeURIComponent(id)}`;
      return sitemapUrl(en, { es, en });
    })
  ];

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    ''
  ].join('\n');
}

// Huella de lo que lee un buscador: título, descripción, imagen y texto. No
// cambia por retocar estilos o scripts. En las fichas cuenta solo el artículo,
// porque el resto de la página es común a todas.
export function contentFingerprint(html) {
  const head = [/<title\b[^>]*>[\s\S]*?<\/title>/i, /<meta\b[^>]*id=["']seoDescription["'][^>]*>/i, /<meta\b[^>]*property=["']og:image["'][^>]*>/i].map(pattern => html.match(pattern)?.[0] || '').join('\n');
  const body = html.match(/<article class="seo-article"[^>]*data-generated-model[\s\S]*?<\/article>/)?.[0] || html.slice(html.search(/<body\b/i));
  const text = body.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  return createHash('sha256').update(`${head}\n${text}`).digest('hex').slice(0, 16);
}

async function buildSeoFiles() {
  const modelIdsByLocale = await readModelIdsByLocale();
  // El corpus no ofrece fechas de modificación editorial de estas páginas.
  // generatedAt solo registra la ejecución: no se usa como lastmod.
  const sitemap = buildSitemap({ modelIdsByLocale, escuelaIds: modelIdsByLocale.escuelas, juegos: modelIdsByLocale.juegos });

  // Fail closed: jamás publicar un sitemap con una salida ausente, noindex
  // o cuyo canonical apunta a otra página.
  const fingerprints = {};
  for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(match[1]);
    const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    const target = path.resolve(PUBLIC_DIR, relative, 'index.html');
    if (!target.startsWith(path.resolve(PUBLIC_DIR) + path.sep)) throw new Error(`Ruta insegura: ${url}`);
    const html = await fs.readFile(target, 'utf8');
    if (/<meta\b(?=[^>]*name=["']robots["'])[^>]*content=["'][^"']*noindex/i.test(html)) throw new Error(`Sitemap contiene noindex: ${url}`);
    const canonical = html.match(/<link\b(?=[^>]*rel=["']canonical["'])[^>]*href=["']([^"']+)/i)?.[1];
    if (canonical !== url.href) throw new Error(`Canonical incorrecto: ${url} -> ${canonical}`);
    if (url.pathname.startsWith('/en/models/') && !html.includes('data-translation-status="reviewed"')) throw new Error(`EN sin revisión: ${url}`);
    fingerprints[url.pathname] = contentFingerprint(html);
  }

  // OJO: este archivo se regenera en cada build y pisa cualquier edicion
  // manual de public/robots.txt. Los cambios se hacen aqui.
  //
  // /api/data es el proxy de solo lectura del que cuelga TODO el contenido del
  // Atlas. Mientras estuvo prohibido, Googlebot no podia pedirlo al renderizar
  // y evaluaba fichas vacias: 13 paginas indexadas de 410. Gana la regla mas
  // larga, asi que este Allow tiene prioridad sobre el Disallow de abajo.
  // El resto de /api/ (correos, eventos) sigue fuera del rastreo.
  const robots = [
    'User-agent: *',
    'Allow: /',
    'Allow: /api/data',
    'Disallow: /api/',
    '',
    `Sitemap: ${BASE_URL}/sitemap.xml`,
    ''
  ].join('\n');

  await Promise.all([
    // Lo lee scripts/indexnow.mjs tras cada despliegue.
    fs.writeFile(path.join(PUBLIC_DIR, 'seo-huellas.json'), JSON.stringify(fingerprints), 'utf8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemap, 'utf8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robots, 'utf8')
  ]);

  console.log(`SEO generado: ${modelIdsByLocale.es.length} modelos es, ${modelIdsByLocale.en.length} modelos en.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  buildSeoFiles().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
