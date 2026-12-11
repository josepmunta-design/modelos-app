import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const API = 'https://searchconsole.googleapis.com';
const ATLAS = 'https://apps.tumentorpsicologia.com';
const FIXED_DAY = 864e5;

export function settledWindow(now = new Date(), days = 90) {
  // Search Console reports date boundaries in Pacific time. Avoid incomplete days.
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles' }).format(now);
  const end = Date.parse(day + 'T00:00:00Z') - 4 * FIXED_DAY;
  const iso = timestamp => new Date(timestamp).toISOString().slice(0, 10);
  return { startDate: iso(end - (days - 1) * FIXED_DAY), endDate: iso(end) };
}

export function classifyPages(sitemap, rows) {
  const valid = new Set([...sitemap.matchAll(/<loc>\s*([^<>]+?)\s*<\/loc>/g)].map(m => m[1])
    .filter(url => url.startsWith(ATLAS + '/') && /^\/(?:modelos|en\/models)\/[a-z0-9_-]+$/.test(new URL(url).pathname)));
  const reported = new Set();
  const candidates = [];
  for (const row of rows) {
    const url = row.keys?.[0];
    if (!valid.has(url)) continue;
    reported.add(url);
    if (row.impressions >= 30 && row.position <= 20) {
      candidates.push({ url, impressions: row.impressions, clicks: row.clicks, ctr: row.ctr, position: row.position });
    }
  }
  candidates.sort((a, b) => Number(a.clicks > 0) - Number(b.clicks > 0) || b.impressions - a.impressions);
  return {
    modelUrlsInSitemap: valid.size,
    modelUrlsInReport: reported.size,
    opportunities: candidates.slice(0, 15),
    notReturnedByPerformance: [...valid].filter(url => !reported.has(url)),
    note: 'Ausencia en Rendimiento no prueba exclusión del índice. Las oportunidades se revisan; no se editan fichas.'
  };
}

async function googlePost(fetcher, url, token, body) {
  const response = await fetcher(url, { method: 'POST', headers: { authorization: `Bearer ${token}`,
    'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Search Console respondió HTTP ${response.status}. Verifica OAuth y acceso de lectura a la propiedad.`);
  return response.json();
}

export async function makeReport({ sitemap, token, siteUrl = ATLAS + '/', now, inspect = [], fetcher = fetch }) {
  const period = settledWindow(now);
  const search = await googlePost(fetcher,
    `${API}/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, token,
    { ...period, dimensions: ['page'], rowLimit: 25000, dataState: 'final', type: 'web',
      dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'includingRegex',
        expression: '^https://apps[.]tumentorpsicologia[.]com/' }] }] });
  const result = classifyPages(sitemap, search.rows ?? []);
  const allowed = new Set([...result.notReturnedByPerformance, ...[...sitemap.matchAll(/<loc>\s*([^<>]+?)\s*<\/loc>/g)]
    .map(m => m[1]).filter(url => url.startsWith(ATLAS + '/'))]);
  const inspections = [];
  for (const inspectionUrl of [...new Set(inspect)].filter(url => allowed.has(url)).slice(0, 10)) {
    const response = await googlePost(fetcher, `${API}/v1/urlInspection/index:inspect`, token, { siteUrl, inspectionUrl, languageCode: 'es' });
    const data = response.inspectionResult?.indexStatusResult ?? {};
    inspections.push({ url: inspectionUrl, coverage: data.coverageState, googleCanonical: data.googleCanonical,
      declaredCanonical: data.userCanonical, lastCrawlTime: data.lastCrawlTime });
  }
  return { property: siteUrl, period, ...result, inspections };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file = 'public/sitemap.xml', ...inspect] = process.argv.slice(2);
  const token = process.env.GSC_ACCESS_TOKEN;
  if (!token) {
    console.error('Falta GSC_ACCESS_TOKEN de OAuth de solo lectura (webmasters.readonly). No lo guardes en el repositorio.');
    process.exitCode = 1;
  } else {
    try {
      const sitemap = await fs.readFile(file, 'utf8');
      const report = await makeReport({ sitemap, token, siteUrl: process.env.GSC_SITE_URL, inspect });
      console.log(JSON.stringify(report, null, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
