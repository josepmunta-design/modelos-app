import { plainStyles } from './critical-css.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import { buildSitemap } from './build-seo.mjs';
import { hasCompletePublicTranslation, isIndexableModel, relatedModelsFor, renderModelPage, renderEnglishLibraryPage, renderSpanishLibraryPage, withoutHidden } from './build-model-pages.mjs';
import { buildSchoolsIndex, renderDirectory, replaceDirectory, schoolFor } from './seo-navigation.mjs';

test('sitemap no hereda fechas globales y excluye EN sin pareja ES', () => {
  const xml = buildSitemap({ modelIdsByLocale: { es: ['a', 'a'], en: ['a', 'orphan'] }, escuelaIds: ['cognitivo', 'cognitivo'], lastModified: '2026-09-11' });
  assert.ok(!xml.includes('lastmod'));
  assert.ok(!xml.includes('orphan'));
  const urls = [...xml.matchAll(/<loc>([^<]+)/g)].map(match => match[1]);
  assert.equal(urls.length, new Set(urls).size);
  assert.ok(!urls.some(url => url.endsWith('/genealogia')));
});

test('una revisión incompleta no publica texto heredado del español', () => {
  const source = { label: 'Modelo', descripcion: 'Descripción', ideasPrincipales: [{id: 'i', titulo: 'Idea', desarrollo: 'Desarrollo'}], influencias: ['Aprendizaje'] };
  const overlay = { label: 'Model', descripcion: 'Description', ideasPrincipales: {i: {titulo: 'Idea', desarrollo: 'Explanation'}}, influencias: {Aprendizaje: 'Learning'} };
  assert.equal(hasCompletePublicTranslation(source, overlay), true);
  assert.equal(hasCompletePublicTranslation(source, {...overlay, ideasPrincipales: {i: {titulo: 'Idea'}}}), false);
  assert.equal(hasCompletePublicTranslation(source, {...overlay, influencias: {}}), false);
  assert.equal(hasCompletePublicTranslation(source, {...overlay, descripcion: ''}), false);
  assert.equal(isIndexableModel({descripcion: 'a'.repeat(200), __seoDetail: false}), false);
});

test('relaciones reproducibles por escuela sin rellenar con modelos ajenos', () => {
  const model = {id:'a', grupo:'Sistémico', year:1980, label:'A'};
  const pool = [model, {id:'b', grupo:'sistemico', year:1981, label:'B'}, {id:'c', grupo:'Cognitivo', year:1980, label:'C'}];
  assert.deepEqual(relatedModelsFor(model, pool, 'es').map(item => item.id), ['b']);
  assert.equal(schoolFor(pool[1]).id, 'sistemico');
  assert.deepEqual(relatedModelsFor(model, pool.toReversed(), 'es'), relatedModelsFor(model, pool, 'es'));
});

test('el directorio enlaza también grupos no reconocidos y no se duplica al regenerar', () => {
  const models = [{id:'a', label:'A & B', grupo:'Cognitivo'}, {id:'b', label:'Otro', grupo:'Nuevo'}];
  const directory = renderDirectory(models);
  assert.ok(directory.includes('href="/modelos/a"') && directory.includes('A &amp; B'));
  assert.ok(directory.includes('href="/modelos/b"'));
  const template = '<!-- ATLAS DIRECTORY START --><!-- ATLAS DIRECTORY END -->';
  const first = replaceDirectory(template, directory);
  assert.equal(replaceDirectory(first, directory), first);
});

test('los hubs del índice existen como tarjetas HTML aun sin JS y se regeneran sin duplicados', async () => {
  const template = '<div class="schools" id="schoolsGrid"></div><!-- SCHOOLS GRID END -->';
  const models = [{id:'a', label:'A', grupo:'Cognitivo'}];
  const first = await buildSchoolsIndex(models, template);
  assert.ok(first.includes('href="/modelos/escuelas/cognitivo/"'));
  assert.ok(!first.includes(' hidden'));
  assert.equal(await buildSchoolsIndex(models, first), first);
});

test('la plantilla real produce un solo H1, breadcrumb coherente y WebPage sin autor histórico ficticio', async () => {
  const template = plainStyles(await fs.readFile('public/modelos/index.html', 'utf8'));
  const model = {id:'a', label:'Modelo A', grupo:'Cognitivo', descripcion:'Texto '.repeat(40), ideasPrincipales:[], influencias:[], refs:[]};
  const html = renderModelPage(model, [model, {...model, id:'b', label:'Modelo B'}], template);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.ok(html.includes('/modelos/escuelas/cognitivo/'));
  assert.ok(html.includes('<a href="/modelos/b"'));
  assert.ok(!html.includes('"@type": "Article"'));
  assert.ok(!html.includes('"@type": "Person"'));
  assert.ok(!html.includes('hreflang="en"'));
  assert.ok(!html.includes('class="atlas-directory"'), 'No duplicar el directorio completo en cada ficha');
  for (const english of [renderEnglishLibraryPage(template, [model]), renderModelPage(model, [model], template, 'en', new Set(['a']))]) {
    assert.ok(english.includes('href="/en/models/?view=list"'));
    assert.ok(!english.includes('href="/modelos/?view='));
  }
});

test('hidratar conserva schema sin cambiar la vista y navegar no arrastra hreflang EN', async () => {
  const source = await fs.readFile('public/modelos/legacy/bootstrap.js', 'utf8');
  const code = source.slice(source.indexOf('function setSeoMeta'), source.indexOf('  // ✅ evita TDZ'));
  const nodes = new Map();
  const create = () => ({ setAttribute(name,value){this[name]=value;}, remove(){nodes.delete(this.id);} });
  for (const id of ['seoCanonical','seoAlternateEs','seoAlternateEn','seoAlternateDefault','seoDescription','seoStructuredData']) nodes.set(id, {id,...create()});
  const nav = [];
  const panel = { querySelector: () => null, insertAdjacentHTML: (_,html) => nav.push(html) };
  nodes.set('modelInfo',panel);
  const base = 'https://apps.tumentorpsicologia.com';
  const context = {
    document: {getElementById: id => nodes.get(id), querySelector: () => null, createElement: create, head:{append:node => nodes.set(node.id,node)}},
    window: {TMPS_GENERATED_MODEL_SEO: {url:base+'/modelos/a', schema:'{"@type":"WebPage"}', breadcrumb:'<nav>School</nav>', related:'<nav>Related</nav>', english:base+'/en/models/a'}, MODELS_ALL:[]},
    MODELOS_LOCALE:'es', SEO_LOCALE:{shortTitle:'Atlas',language:'es',modelSuffix:'Modelo'}, SEO_LIBRARY_URL:base+'/modelos/', SEO_LIBRARY_TITLE:'Atlas', SEO_LIBRARY_DESCRIPTION:'Atlas',
    compactSeoText: String, truncateSeoText: String, escapeHtml: String, buildModelPath: id => '/modelos/'+id, publicModelId: String
  };
  vm.createContext(context); vm.runInContext(code,context);
  context.setLibrarySeo(); context.setModelSeo({id:'a',label:'A'});
  assert.equal(nodes.get('seoStructuredData').textContent, '{"@type":"WebPage"}');
  assert.equal(nodes.get('seoAlternateEn').href, base+'/en/models/a');
  assert.deepEqual(nav, [], 'No añadir elementos visibles al hidratar');
  context.setModelSeo({id:'b',label:'B'});
  assert.ok(!nodes.has('seoAlternateEn'));
  assert.ok(!nodes.get('seoStructuredData').textContent.includes('Article'));
});

test('la lista general es la portada: enlaza las escuelas y aparta fronteras y epistemología', async () => {
  const template = plainStyles(await fs.readFile('public/modelos/index.html', 'utf8'));
  const models = [{id:'b', label:'B', grupo:'Cognitivo', year:1990}, {id:'a', label:'A', grupo:'Sistémico', year:1950}, {id:'e', label:'E', grupo:'Epistemología', year:1900}];
  models.push({id:'o', label:'Oculto', grupo:'Cognitivo', year:1980});
  const html = renderSpanishLibraryPage(template, withoutHidden(models, new Set(['o'])));
  assert.ok(!html.includes('data-id="o"'));
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /2 modelos, de Freud a hoy/);
  assert.match(html, /href="\/modelos\/escuelas\/cognitivo\/" data-library-school="cognitivo"/);
  assert.ok(html.indexOf('data-id="a"') < html.indexOf('data-id="b"') && html.indexOf('data-id="b"') < html.indexOf('data-id="e"'));
  const { redirects } = JSON.parse(await fs.readFile('vercel.json', 'utf8'));
  assert.equal(redirects.find(rule => rule.source === '/' && !rule.has)?.destination, '/modelos/');
  for (const old of ['/modelosnou', '/modelos/index-tarjes.html', '/index-home-backup-2026-08-30.html']) {
    assert.equal(redirects.find(rule => rule.source === old)?.destination, '/modelos/');
    await assert.rejects(fs.access('public' + old), old);
  }
});

test('Vercel consolida las copias públicas sin tocar API, assets ni previews', async () => {
  const { redirects } = JSON.parse(await fs.readFile('vercel.json', 'utf8'));
  const base = 'https://apps.tumentorpsicologia.com';
  for (const host of ['modelos.tumentorpsicologia.com', 'modelos-app.vercel.app']) {
    const rules = redirects.filter(rule => rule.has?.some(h => h.type === 'host' && h.value === host));
    assert.deepEqual(rules.slice(-6).map(rule => rule.source), [
      '/', '/modelos', '/modelos/:id([a-z0-9_-]+)', '/modelos/escuelas/:id([a-z0-9_-]+)',
      '/en/models', '/en/models/:id([a-z0-9_-]+)'
    ]);
    assert.ok(!rules.some(rule => rule.source.includes('*') || rule.source.startsWith('/api/')));
    assert.ok(rules.every(rule => rule.destination.startsWith(base + '/') && rule.permanent));
    for (const prefix of ['/modelos', '/en/models']) {
      const file = rules.findIndex(rule => rule.source === prefix + '/:id([a-z0-9_-]+)/index.html');
      const wildcard = rules.findIndex(rule => rule.source === prefix + '/:id([a-z0-9_-]+)');
      assert.ok(file >= 0 && file < wildcard);
      assert.equal(rules[file].destination, base + prefix + '/:id');
    }
  }
  assert.ok(!redirects.some(rule => rule.has?.some(h => h.value === 'apps.tumentorpsicologia.com')));
  for (const prefix of ['/modelos', '/en/models']) {
    assert.ok(redirects.some(rule => !rule.has && rule.source === prefix + '/:id([a-z0-9_-]+)/index.html'
      && rule.destination === prefix + '/:id' && rule.permanent));
  }
});

test('Search Console prioriza fichas canónicas y no confunde falta de datos con falta de indexación', async () => {
  const { makeReport } = await import('./search-console-report.mjs');
  const base = 'https://apps.tumentorpsicologia.com';
  const urls = ['/modelos/a', '/modelos/b', '/modelos/c', '/modelos/'].map(path => base + path);
  const sitemap = urls.map(url => `<loc>${url}</loc>`).join('');
  const calls = [];
  const result = await makeReport({sitemap, token:'test-token', siteUrl:'sc-domain:tumentorpsicologia.com',
    now:new Date('2026-12-11T07:00:00Z'), inspect:[urls[2], urls[2], 'https://example.com/'],
    fetcher:async (url, opts) => {
      calls.push({url, data:JSON.parse(opts.body)});
      return {ok:true, json:async () => calls.length === 1 ? {rows:[
        {keys:[urls[0]], impressions:50, clicks:2, position:9},
        {keys:[urls[1]], impressions:40, clicks:0, position:12},
        {keys:[urls[0] + '/index.html'], impressions:500, clicks:0, position:1}
      ]} : {inspectionResult:{indexStatusResult:{coverageState:'Crawled - currently not indexed'}}}};
    }
  });
  assert.equal(result.period.endDate, '2026-12-06');
  assert.equal(calls[0].data.dataState, 'final');
  assert.deepEqual(result.opportunities.map(item => item.url), [urls[1], urls[0]]);
  assert.deepEqual(result.notReturnedByPerformance, [urls[2]]);
  assert.deepEqual(result.inspections, [{url:urls[2], coverage:'Crawled - currently not indexed',
    googleCanonical:undefined, declaredCanonical:undefined, lastCrawlTime:undefined}]);
  assert.equal(calls.length, 2);
});

test('la ficha HTML se mantiene si falla su carga interactiva y se sustituye si llegan datos', async () => {
  const source = await fs.readFile('public/modelos/legacy/library.js', 'utf8');
  const begin = source.indexOf('function hasGeneratedModelFallback');
  const end = source.indexOf('function beginModelInfoPending', begin);
  const open = source.indexOf('async function openModel(id, options');
  const tail = source.indexOf("window.addEventListener('popstate'", open);
  const handlers = source.slice(begin, end) + source.slice(open, tail);
  for (const [name, models, mode, hydrate, expected] of [
    ['sin catálogo', [], true, null, false],
    ['sin ficha completa', [{ id:'a', descripcion:'Resumen del índice' }], true, null, false],
    ['modo público con ficha completa', [{ id:'a', descripcion:'Resumen' }], true, { id:'a', descripcion:'Ficha', __fullLoaded:true }, true],
    ['modo con acceso limitado sin ficha pública', [{ id:'a', descripcion:'Resumen' }], false, null, false],
    ['modo con acceso limitado con ficha pública', [{ id:'a', descripcion:'Resumen' }], false, { id:'a', descripcion:'Ficha', ideasPrincipales:[{}] }, true],
  ]) {
    const rendered = [];
    const idle = () => {};
    const scope = {
      document:{getElementById: () => ({dataset:{generatedModel:'a'}})},
      publicModelId:String, window:{HAS_SUBSCRIPTION_ACCESS:mode}, MODELS:models, PUBLIC_LIBRARY_ACCESS:mode,
      currentModelId:null, console:{warn:idle,error:err => {throw err;}},
      beginModelInfoPending:idle, updateModelUrl:idle, setModelInfoOpen:idle, setActiveModelInList:idle,
      openMobileModelFullscreen:idle, resetModelPanelToTop:idle, endModelInfoPending:idle,
      infoFadeIn:idle, setModelSeo:idle, setTimeout:(f)=>f(), markModelAsPublicView:m=>m,
      ensureModelFull:async m=>hydrate || m, ensureModelPublic:async m=>hydrate || m,
      renderModelInfo:m=>rendered.push(m),
    };
    vm.createContext(scope);
    vm.runInContext(handlers, scope);
    await scope.openModel('a');
    assert.equal(rendered.length, expected ? 1 : 0, name);
  }
  const css = await fs.readFile('public/atlas/atlas.css', 'utf8');
  assert.match(css, /\.panel\.right:has\(#seoArticle\[data-generated-model\]\)\s*\{\s*opacity:\s*1/);
  assert.match(css, /\.panel\.right:has\(#seoArticle\[data-generated-model\]\)\s*\{\s*display:\s*block !important/);
});

test('la ficha generada identifica su modelo sin alterar el artículo ni los metadatos de la biblioteca', async () => {
  const template = plainStyles(await fs.readFile('public/modelos/index.html', 'utf8'));
  const model = {id:'a', label:'Modelo A', grupo:'Cognitivo', descripcion:'Texto '.repeat(40),
    ideasPrincipales:[], influencias:[], refs:[]};
  const page = renderModelPage(model, [model], template);
  assert.match(page, /id="seoArticle" data-generated-model="a"/);
  assert.match(page, /<h1>Modelo A<\/h1>/);
  assert.match(page, /rel="canonical" href="https:\/\/apps\.tumentorpsicologia\.com\/modelos\/a"/);
  assert.doesNotMatch(renderEnglishLibraryPage(template, []), /data-generated-model/);
});

test('las fichas renombradas llevan a su dirección actual en un solo paso', async () => {
  const { redirects } = JSON.parse(await fs.readFile('vercel.json', 'utf8'));
  const find = source => redirects.find(rule => rule.source === source && !rule.has);
  for (const id of ['s21nardone', 'terapia-existencial-may-yalom-1961', 'pe-prolonged-exposure-1986', 'pst-solucion-problemas-dzurilla-goldfried-1971', 'terapia-dialectico-conductual-linehan-1993']) {
    for (const base of ['/modelos/', '/en/models/']) {
      const rule = find(base + id);
      assert.ok(rule, base + id);
      assert.equal(find(rule.destination), undefined);
    }
  }
});
