import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { isAllowedPath, isPublicModelDataPath } from '../api/data.js';
import { buildSitemap } from './build-seo.mjs';
import { mergeModelOverlay, renderEnglishLibraryPage, renderModelPage } from './build-model-pages.mjs';

const TEMPLATE = `<!doctype html>
<html lang="es">
<head>
  <title id="seoTitle">Modelos</title>
  <meta id="seoDescription" name="description" content="">
  <link id="seoCanonical" rel="canonical" href="">
  <link id="seoAlternateEs" rel="alternate" hreflang="es" href="">
  <link id="seoAlternateEn" rel="alternate" hreflang="en" href="">
  <link id="seoAlternateDefault" rel="alternate" hreflang="x-default" href="">
  <meta property="og:locale" content="es_ES">
  <meta id="seoOgTitle" property="og:title" content="">
  <meta id="seoOgDescription" property="og:description" content="">
  <meta id="seoOgUrl" property="og:url" content="">
  <meta id="seoTwitterTitle" name="twitter:title" content="">
  <meta id="seoTwitterDescription" name="twitter:description" content="">
  <meta id="seoOgImageAlt" property="og:image:alt" content="">
  <meta property="og:type" content="website">
  <meta name="robots" content="index,follow">
  <script id="seoStructuredData" type="application/ld+json">{}</script>
</head>
<body><!-- LIBRARY HOME START --><section id="libraryHome" data-school=""><!-- LIBRARY BILLBOARD START --><!-- LIBRARY BILLBOARD END --><!-- LIBRARY STILL START --><!-- LIBRARY STILL END --><!-- LIBRARY HEAD START --><!-- LIBRARY HEAD END --><!-- LIBRARY ROWS START --><!-- LIBRARY ROWS END --><nav><!-- LIBRARY SCHOOLS START --><!-- LIBRARY SCHOOLS END --></nav></section><!-- LIBRARY HOME END --><div id="modelInfo" class="modelPanel"></div></body>
</html>`;

const MODEL = {
  id: 'example-model',
  label: 'Example model',
  grupo: 'Cognitivo',
  year: 2020,
  autores: 'Example Author',
  frase: 'A sufficiently clear English quotation.',
  descripcion: 'This reviewed English description is intentionally longer than one hundred and sixty characters so that the generated psychotherapy model page is indexable and exercises the complete SEO branch.',
  teoriaCambio: { resumen: 'Change follows a clear and testable process.' },
  ideasPrincipales: [{ id: 'idea_1', titulo: 'Core mechanism', desarrollo: 'Description.' }],
  influencias: ['Learning theory'],
  refs: ['Example (2020).']
};

test('la página inglesa genera metadatos, hreflang y el artículo indexable localizado', () => {
  const html = renderModelPage(MODEL, [MODEL], TEMPLATE, 'en', new Set([MODEL.id]));

  assert.match(html, /<html lang="en" data-translation-status="reviewed">/);
  assert.match(html, /Example model: Techniques, Theory and Authors/);
  assert.match(html, /rel="canonical" href="https:\/\/apps\.tumentorpsicologia\.com\/en\/models\/example-model"/);
  assert.match(html, /hreflang="es"/);
  assert.match(html, /hreflang="en"/);
  assert.match(html, /hreflang="x-default"/);
  assert.match(html, /property="og:locale" content="en_GB"/);
  assert.equal((html.match(/property="og:locale"/g) || []).length, 1);
  assert.match(html, /name="translation-status" content="reviewed"/);
  assert.match(html, /Clinical psychotherapy model profile: Example model/);
  assert.match(html, /<h2>Theory of change<\/h2>/);
  assert.match(html, /<h2>Core ideas<\/h2>/);
  assert.doesNotMatch(html, /Teoría del cambio|Ideas fundamentales|Modelos relacionados/);
  assert.match(html, /"inLanguage": "en"/);

  // El contenido tiene que llegar en el HTML y dentro del panel de la ficha.
  // Estuvo dentro de <noscript>, donde ningun buscador lo veia porque todos
  // ejecutan JavaScript; ese fue el motivo de que no se indexara nada.
  assert.match(html, /<div id="modelInfo" class="modelPanel">\s*<article class="seo-article" id="seoArticle" data-generated-model="example-model">/);
  assert.doesNotMatch(html, /<noscript>/);
});

test('el resumen claro aparece solo en modelos que lo incluyen', () => {
  const summary = 'A plain-language introduction to this model and what it proposes.';
  const withSummary = renderModelPage({ ...MODEL, resumenClaro: summary }, [MODEL], TEMPLATE, 'en', new Set([MODEL.id]));
  const withoutSummary = renderModelPage(MODEL, [MODEL], TEMPLATE, 'en', new Set([MODEL.id]));

  assert.match(withSummary, new RegExp(`<p>${summary}</p>`));
  assert.match(withSummary, /name="description" content="A plain-language introduction/);
  assert.doesNotMatch(withoutSummary, /A plain-language introduction/);
  assert.match(withoutSummary, /name="description" content="This reviewed English description/);
});

test('la portada inglesa se genera como página estática indexable', () => {
  const html = renderEnglishLibraryPage(TEMPLATE);
  assert.match(html, /<html lang="en" data-translation-status="reviewed">/);
  assert.match(html, /Atlas of psychotherapy \| Tu Mentor Psicología/);
  assert.match(html, /rel="canonical" href="https:\/\/apps\.tumentorpsicologia\.com\/en\/models\/"/);
  assert.match(html, /hreflang="es" href="https:\/\/apps\.tumentorpsicologia\.com\/modelos\/"/);
  assert.match(html, /hreflang="en" href="https:\/\/apps\.tumentorpsicologia\.com\/en\/models\/"/);
  assert.match(html, /"@type": "CollectionPage"/);
  assert.match(html, /id="libraryTitle">Psychotherapy models<\/h1>/);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
});

test('la fusión usada por el build conserva orden y claves canónicas', () => {
  const source = {
    id: 'example-model',
    year: 2020,
    ideasPrincipales: [
      { id: 'idea_1', titulo: 'Primera' },
      { id: 'idea_2', titulo: 'Segunda' }
    ],
    influencias: ['Conductismo']
  };
  const merged = mergeModelOverlay(source, {
    id: 'example-model',
    _translation: { status: 'reviewed' },
    ideasPrincipales: [{ id: 'idea_2', titulo: 'Second' }],
    influencias: { Conductismo: 'Behaviourism' }
  });

  assert.equal(merged.year, 2020);
  assert.deepEqual(merged.ideasPrincipales.map((idea) => idea.titulo), ['Primera', 'Second']);
  assert.deepEqual(merged.influencias, ['Behaviourism']);
});

test('el sitemap solo añade URLs inglesas para modelos revisados', () => {
  const xml = buildSitemap({
    baseUrl: 'https://example.test',
    lastModified: '2026-09-02',
    modelIdsByLocale: {
      es: ['translated', 'spanish-only'],
      en: ['translated']
    }
  });

  assert.match(xml, /xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/);
  assert.match(xml, /<loc>https:\/\/example\.test\/en\/models\/translated<\/loc>/);
  assert.doesNotMatch(xml, /\/en\/models\/spanish-only/);
  assert.match(xml, /hreflang="x-default" href="https:\/\/example\.test\/modelos\/translated"/);
});

test('los diccionarios ES y EN conservan exactamente las mismas claves', async () => {
  const localeRoot = path.join(process.cwd(), 'public', 'modelos', 'i18n');
  const [es, en] = await Promise.all([
    fs.readFile(path.join(localeRoot, 'es.json'), 'utf8').then(JSON.parse),
    fs.readFile(path.join(localeRoot, 'en.json'), 'utf8').then(JSON.parse)
  ]);
  assert.deepEqual(Object.keys(en).sort(), Object.keys(es).sort());
});

test('todos los valores de tag declarados por la app tienen etiqueta localizada', async () => {
  const [html, es, en] = await Promise.all([
    fs.readFile(path.join(process.cwd(), 'public', 'modelos', 'legacy', 'library.js'), 'utf8'),
    fs.readFile(path.join(process.cwd(), 'public', 'modelos', 'i18n', 'es.json'), 'utf8').then(JSON.parse),
    fs.readFile(path.join(process.cwd(), 'public', 'modelos', 'i18n', 'en.json'), 'utf8').then(JSON.parse)
  ]);
  const match = html.match(/const TAG_VALUE_LABELS = (\{[\s\S]*?\n\s*\});\s*\n\s*const TAG_FILTER_STATE/);
  assert.ok(match, 'No se ha encontrado TAG_VALUE_LABELS en la plantilla');
  const labels = vm.runInNewContext(`(${match[1]})`);
  const missing = Object.keys(labels).filter((value) => (
    !Object.hasOwn(es, `taxonomy.tagValue.${value}`) ||
    !Object.hasOwn(en, `taxonomy.tagValue.${value}`)
  ));
  assert.deepEqual(missing, []);
});

test('la ficha lleva el formulario de lista de espera y vuelve a engancharlo al repintarse', async () => {
  const [library, es, en] = await Promise.all([
    fs.readFile(path.join(process.cwd(), 'public', 'modelos', 'legacy', 'library.js'), 'utf8'),
    fs.readFile(path.join(process.cwd(), 'public', 'modelos', 'i18n', 'es.json'), 'utf8').then(JSON.parse),
    fs.readFile(path.join(process.cwd(), 'public', 'modelos', 'i18n', 'en.json'), 'utf8').then(JSON.parse)
  ]);

  // El bloque se pinta dentro de `.ed-ficha`, que se reescribe entera con cada
  // ficha: sin la llamada a `iniciar()` el formulario quedaria inerte.
  assert.match(library, /\$\{renderFichaListaEspera\(m\)\}/,
    'La plantilla de la ficha no invoca renderFichaListaEspera');
  assert.match(library, /window\.listaEspera\?\.iniciar\?\.\(\)/,
    'La ficha no vuelve a enganchar el formulario tras repintarse');

  const bloque = library.slice(library.indexOf('function renderFichaListaEspera('));
  assert.match(bloque, /data-lista-espera="ficha"/);
  assert.match(bloque, /data-modelo="\$\{escapeHtml\(modelId\)\}"/,
    'El formulario debe declarar de que ficha sale, o no se sabra que modelo capta');

  // Toda cadena visible pasa por uiText, y sus claves tienen que existir en los
  // dos idiomas: la ficha inglesa usa el mismo renderizador.
  const claves = [...bloque.matchAll(/uiText\('([^']+)'/g)].map((m) => m[1]);
  assert.ok(claves.length >= 10, `Se esperaban las claves del formulario, hay ${claves.length}`);
  const faltan = claves.filter((k) => !Object.hasOwn(es, k) || !Object.hasOwn(en, k));
  assert.deepEqual(faltan, []);
});

test('los scripts de la plantilla y sus archivos externos mantienen sintaxis válida', async () => {
  const html = await fs.readFile(path.join(process.cwd(), 'public', 'modelos', 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attributes, body]) => !/\bsrc\s*=/i.test(attributes) && !/application\/ld\+json/i.test(attributes) && body.trim())
    .map((match) => match[2]);
  for (const match of html.matchAll(/<script\b[^>]*src="(\/modelos\/legacy\/[^"?]+)(?:\?[^"]*)?"[^>]*><\/script>/g)) {
    scripts.push(await fs.readFile(path.join(process.cwd(), 'public', match[1]), 'utf8'));
  }
  assert.ok(scripts.length >= 4);
  for (const script of scripts) assert.doesNotThrow(() => new Function(script));
});

test('Vercel sirve las fichas inglesas desde el árbol estático revisado', async () => {
  const config = JSON.parse(await fs.readFile(path.join(process.cwd(), 'vercel.json'), 'utf8'));
  const route = config.rewrites.find((rewrite) => rewrite.source === '/en/models/:id');
  assert.equal(route?.destination, '/en/models/:id/index.html');
  const libraryRoutes = config.rewrites.filter((rewrite) => ['/en/models', '/en/models/'].includes(rewrite.source));
  assert.equal(libraryRoutes.length, 2);
  libraryRoutes.forEach((rewrite) => assert.equal(rewrite.destination, '/en/models/index.html'));
});

test('la API expone solo overlays cuya fuente española ya es pública', () => {
  const publicPaths = [
    'Core/i18n/en/modelos-publicos/cognitivo/example.json',
    'Core/i18n/en/escuelas/cognitivo.json',
    'Core/i18n/en/taxonomias.json'
  ];
  const privatePaths = [
    'Core/i18n/en/modelos/cognitivo/example.json',
    'Core/i18n/en/documentos/modelos/epistemologia/tabla-comparativa.json'
  ];

  publicPaths.forEach((dataPath) => assert.equal(isPublicModelDataPath(dataPath), true));
  privatePaths.forEach((dataPath) => assert.equal(isPublicModelDataPath(dataPath), false));
  assert.equal(isAllowedPath('../Core/i18n/en/taxonomias.json'), false);
});

test('los enlaces de idioma conservan la ficha en enlaces directos y al navegar por el historial', async () => {
  const source = await fs.readFile(path.join(process.cwd(), 'public', 'modelos', 'i18n', 'runtime.js'), 'utf8');
  const listeners = new Map();
  const attributes = new Map();
  const links = ['es', 'en'].map((locale) => ({
    dataset: { localeLink: locale },
    href: '',
    setAttribute(name, value) { attributes.set(`${locale}:${name}`, value); },
    removeAttribute(name) { attributes.delete(`${locale}:${name}`); }
  }));
  const location = { pathname: '/en/models/model%20one' };
  const document = {
    readyState: 'complete',
    documentElement: { lang: '', dataset: { translationStatus: 'reviewed' } },
    querySelector: () => null,
    querySelectorAll: (selector) => selector === '[data-locale-link]' ? links : [],
    addEventListener() {},
    dispatchEvent() {}
  };
  const window = {
    addEventListener(type, handler) { listeners.set(type, handler); }
  };

  vm.runInNewContext(source, {
    console,
    URLSearchParams,
    CustomEvent: class CustomEvent {},
    document,
    fetch: async () => ({ ok: true, json: async () => ({}) }),
    location,
    window
  });
  await window.TMPS_MODELOS_I18N.ready;

  assert.equal(window.TMPS_MODELOS_I18N.getModelId(), 'model one');
  assert.equal(links[0].href, '/modelos/model%20one');
  assert.equal(links[1].href, '/en/models/model%20one');
  assert.equal(attributes.get('en:aria-current'), 'page');

  location.pathname = '/modelos/second-model';
  listeners.get('popstate')();
  assert.equal(links[0].href, '/modelos/second-model');
  assert.equal(links[1].href, '/en/models/second-model');

  location.pathname = '/modelos/escuelas/cognitivo/';
  listeners.get('popstate')();
  assert.equal(window.TMPS_MODELOS_I18N.getModelId(), '');
  assert.equal(window.TMPS_MODELOS_I18N.getSchoolId(), 'cognitivo');
  assert.equal(links[0].href, '/modelos/escuelas/cognitivo/');
  assert.equal(links[1].href, '/en/models/schools/cognitivo/');
  location.pathname = '/modelos/';
  location.search = '?view=map&open=freud&group=school&target=Psicoan%C3%A1lisis';
  listeners.get('popstate')();
  assert.equal(links[1].href, '/en/models/freud?view=map&open=freud&group=school&target=Psicoan%C3%A1lisis');
});

test('una traducción vale aunque la escuela dé otro id al modelo', async () => {
  const source = await fs.readFile(path.join(process.cwd(), 'public', 'modelos', 'legacy', 'library.js'), 'utf8');
  const start = source.indexOf('function overlayBelongsTo');
  const overlayBelongsTo = new Function(`${source.slice(start, source.indexOf('\n}', start) + 2)}; return overlayBelongsTo;`)();
  const overlay = { id: 'terapia-dialectica-conductual-linehan-1993' };
  assert.equal(overlayBelongsTo(overlay, 'terapia-dialectico-conductual-linehan-1993', 'terapia-dialectica-conductual-linehan-1993'), true);
  assert.equal(overlayBelongsTo(overlay, 'otro-modelo', 'otro-modelo'), false);
  assert.equal(overlayBelongsTo({}, '', undefined), false);
  assert.match(source, /applyModelLocaleOverlay\(merged, file, fullFast\.id\)/);
  assert.match(source, /overlayBelongsTo\(localeOverlay, id, publicData\.id\)/);
});
