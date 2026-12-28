import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { buildAtlasData } from './build-atlas-data.mjs';

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'atlas-static-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const source = path.join(root, 'source');
  const publicDir = path.join(root, 'public');
  const records = {
    'Core/escuelas/index.json': [{ id: 'school', file: 'escuelas/school.json' }],
    'Core/escuelas/school.json': { modelos: [{ id: 'a', file: 'modelos/school/a.json' }] },
    'Core/modelos-publicos/school/a.json': { id: 'a', descripcion: 'Public text' },
    'Core/modelos/school/a.json': { id: 'a', descripcion: 'Full text', procedimientos: [{ texto: 'Clinical detail' }], graficaProcesos: { RE: 4, I: '2', justificacion: 'Large prose' }, dimensionesCambio: { self: 30 } },
    'Core/modelos/school/unpublished.json': { id: 'unpublished', descripcion: 'Unpublished' },
    'Core/i18n/en/modelos/school/a.json': { id: 'a', descripcion: 'Full English text' },
    'Core/Tags/tags.json': [{ id: 'a', enfoque: ['example'] }],
    'Core/Influencias/modelos_influencias.json': [],
    'Core/imagenes/vida/landing/index.json': { notPublic: true },
  };
  for (const [file, data] of Object.entries(records)) {
    await fs.mkdir(path.dirname(path.join(source, 'data', file)), { recursive: true });
    await fs.writeFile(path.join(source, 'data', file), JSON.stringify(data));
  }
  await fs.writeFile(path.join(source, 'data/Core/imagenes/vida/landing/photo.webp'), Buffer.from([1, 2, 3]));
  return { source, publicDir, records };
}

test('open build serves complete fiches, binary images and compact graph data without API requests', async t => {
  const { source, publicDir, records } = await fixture(t);
  const manifest = await buildAtlasData({ dataRoot: source, publicDir });
  const read = url => fs.readFile(path.join(publicDir, url));
  for (const file of ['Core/modelos/school/a.json', 'Core/modelos-publicos/school/a.json', 'Core/i18n/en/modelos/school/a.json']) {
    assert.deepEqual(JSON.parse(await read(manifest.files[file])), records[file]);
  }
  assert.deepEqual(await read(manifest.files['Core/imagenes/vida/landing/photo.webp']), Buffer.from([1, 2, 3]));
  assert.equal(manifest.files['Core/modelos/school/unpublished.json'], undefined);
  assert.deepEqual(JSON.parse(await read(manifest.profiles)), {
    'modelos/school/a.json': { graficaProcesos: { RE: 4, I: '2' }, dimensionesCambio: { self: 30 } },
  });
  const listing = JSON.parse(await read(manifest.files['Core/imagenes/vida/landing']));
  assert.equal(listing.length, 1);
  assert.equal(listing[0].download_url, manifest.files['Core/imagenes/vida/landing/photo.webp']);
});

test('a rebuild drops files that are no longer in the source', async t => {
  const { source, publicDir } = await fixture(t);
  const before = await buildAtlasData({ dataRoot: source, publicDir });
  await fs.rm(path.join(source, 'data/Core/Tags/tags.json'));
  const after = await buildAtlasData({ dataRoot: source, publicDir });
  assert.equal(after.files['Core/Tags/tags.json'], undefined);
  await assert.rejects(fs.access(path.join(publicDir, before.files['Core/Tags/tags.json'])));
  assert.ok(after.files['Core/modelos-publicos/school/a.json']);
});

test('unchanged source produces stable immutable URLs; changed content gets a new URL', async t => {
  const { source, publicDir } = await fixture(t);
  const first = await buildAtlasData({ dataRoot: source, publicDir });
  const second = await buildAtlasData({ dataRoot: source, publicDir });
  assert.deepEqual(first, second);
  await fs.writeFile(path.join(source, 'data/Core/modelos/school/a.json'), '{"id":"a","descripcion":"Updated"}');
  const third = await buildAtlasData({ dataRoot: source, publicDir });
  assert.notEqual(first.files['Core/modelos/school/a.json'], third.files['Core/modelos/school/a.json']);
});

test('author photos are published lighter and with a thumbnail', async t => {
  const { default: sharp } = await import('sharp');
  const { source, publicDir } = await fixture(t);
  await fs.mkdir(path.join(source, 'data/Core/fotos'), { recursive: true });
  await sharp({ create: { width: 1800, height: 1200, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 40 } } }).png().toFile(path.join(source, 'data/Core/fotos/Autora.png'));
  const manifest = await buildAtlasData({ dataRoot: source, publicDir });
  assert.equal(manifest.thumbs, true);
  const url = manifest.files['Core/fotos/Autora.png'];
  assert.match(url, /\.webp$/);
  assert.equal((await sharp(await fs.readFile(path.join(publicDir, url))).metadata()).width, 1600);
  assert.equal((await sharp(await fs.readFile(path.join(publicDir, url.replace(/\.\w+$/, '-t.webp')))).metadata()).width, 160);
});

test('life images get a card still and a mobile header next to the original', async t => {
  const { default: sharp } = await import('sharp');
  const { source, publicDir } = await fixture(t);
  await fs.mkdir(path.join(source, 'data/Core/imagenes/vida'), { recursive: true });
  await sharp({ create: { width: 1800, height: 1012, channels: 3, background: '#432' } }).jpeg().toFile(path.join(source, 'data/Core/imagenes/vida/Autora.jpg'));
  const manifest = await buildAtlasData({ dataRoot: source, publicDir });
  const url = manifest.files['Core/imagenes/vida/Autora.jpg'];
  for (const [size, width] of [['s', 640], ['m', 1000]]) {
    assert.equal((await sharp(await fs.readFile(path.join(publicDir, url.replace(/\.\w+$/, `-${size}.webp`)))).metadata()).width, width);
  }
});

test('the manifest maps catalogue ids to published ids and lists hidden fiches', async t => {
  const { source, publicDir, records } = await fixture(t);
  records['Core/escuelas/school.json'].modelos[0].id = 'a-1940';
  records['Core/escuelas/school.json'].modelos[0].modelos = 'off';
  await fs.writeFile(path.join(source, 'data/Core/escuelas/school.json'), JSON.stringify(records['Core/escuelas/school.json']));
  const manifest = await buildAtlasData({ dataRoot: source, publicDir });
  assert.deepEqual(manifest.ids, { 'a-1940': 'a' });
  assert.deepEqual(manifest.hidden, ['a']);
  const bootstrap = await fs.readFile('public/modelos/legacy/bootstrap.js', 'utf8');
  const start = bootstrap.indexOf('function publicModelId('), end = bootstrap.indexOf('function getModelIdFromPath(', start);
  const context = vm.createContext({ window: { TMPS_ATLAS_STATIC_DATA: manifest } });
  vm.runInContext(bootstrap.slice(start, end), context);
  assert.equal(context.publicModelId('a-1940'), 'a');
  assert.equal(context.indexModelId('a'), 'a-1940');
  assert.equal(context.indexModelId('otro'), 'otro');
});

test('browser routes published data to static URLs and keeps the rest in the API', async () => {
  const source = await fs.readFile('public/modelos/legacy/bootstrap.js', 'utf8');
  const start = source.indexOf('function proxyDataUrl(');
  const end = source.indexOf('function isProxyUrl(', start);
  const context = vm.createContext({ window: { TMPS_ATLAS_STATIC_DATA: { files: { 'Core/modelos/school/a.json': '/atlas/generated-data/files/hash.json' } } }, API_BASE: '' });
  vm.runInContext(source.slice(start, end), context);
  assert.equal(vm.runInContext("proxyDataUrl('data/Core/modelos/school/a.json')", context), '/atlas/generated-data/files/hash.json');
  assert.equal(vm.runInContext("proxyDataUrl('indices/subprocesos/index.json')", context), '/api/data?path=indices%2Fsubprocesos%2Findex.json');
});

test('the library reads data without an account or a token', async () => {
  const source = await fs.readFile('public/modelos/legacy/bootstrap.js', 'utf8');
  const start = source.indexOf('async function privateProxyFetch(');
  const end = source.indexOf('let __ASSET_VER', start);
  const calls = [];
  const context = vm.createContext({ fetch: async (url, options) => { calls.push([url, options]); return { status: 200 }; } });
  vm.runInContext(source.slice(start, end), context);
  await context.privateProxyFetch('/api/data?path=Core%2Fescuelas%2Findex.json');
  assert.equal(calls.length, 1);
  assert.equal(new Headers(calls[0][1].headers).get('Authorization'), null);
});

test('network uses graph index without fetching full fiches or marking summaries as complete', async () => {
  const source = await fs.readFile('public/modelos/legacy/library.js', 'utf8');
  const start = source.indexOf('async function ensureModelsHydratedForGrouping(');
  const end = source.indexOf('function syncGroupingTargetOptions(', start);
  let fullRequests = 0, indexRequests = 0;
  const context = vm.createContext({
    window: { TMPS_ATLAS_STATIC_DATA: { profiles: '/static/profiles.json' } },
    ENSURE_GROUPING_MODELS_PROMISE: null,
    MODELS: [{ id: 'a', file: 'modelos/school/a.json', label: 'Localized label' }],
    ensureAllSchoolsLoadedForGrouping: async () => {},
    ensureModelFull: async () => { fullRequests++; },
    fetchJson: async url => { assert.equal(url, '/static/profiles.json'); indexRequests++; return { 'modelos/school/a.json': { graficaProcesos: { RE: 4 } } }; },
    isModelVisibleInApp: () => true,
  });
  vm.runInContext(source.slice(start, end), context);
  await Promise.all([vm.runInContext('ensureModelsHydratedForGrouping()', context), vm.runInContext('ensureModelsHydratedForGrouping()', context)]);
  assert.equal(indexRequests, 1);
  assert.equal(fullRequests, 0);
  assert.equal(context.MODELS[0].label, 'Localized label');
  assert.equal(context.MODELS[0].graficaProcesos.RE, 4);
  assert.equal(context.MODELS[0].__fullLoaded, undefined);
});

test('proxy and static JSON requests retain stable URLs even when legacy callers request bust', async () => {
  const source = await fs.readFile('public/modelos/legacy/library.js', 'utf8');
  const start = source.lastIndexOf('async function fetchJson(');
  const end = source.indexOf('async function fetchFirstJson(', start);
  const requested = [];
  const context = vm.createContext({
    window: {}, USE_PRIVATE_PROXY: true, isProxyUrl: url => url.startsWith('/api/data'),
    privateProxyFetch: async url => { requested.push(url); return { ok: true, json: async () => ({}) }; },
  });
  vm.runInContext(source.slice(start, end), context);
  for (const url of ['/api/data?path=Core%2Fescuelas%2Findex.json', '/atlas/generated-data/files/hash.json']) {
    await vm.runInContext(`fetchJson(${JSON.stringify(url)}, {bust:true})`, context);
    await vm.runInContext(`fetchJson(${JSON.stringify(url)}, {bust:true})`, context);
  }
  assert.equal(requested[0], requested[1]);
  assert.equal(requested[2], requested[3]);
  assert.ok(requested.every(url => !url.includes('_v=')));
});

test('GitHub builds download only from the resolved commit and never publish credentials', async t => {
  const { publicDir } = await fixture(t);
  const sha = 'a'.repeat(40);
  const records = {
    'Core/escuelas/index.json': [],
    'Core/modelos-publicos/school/a.json': { id: 'a', descripcion: 'Public' },
    'Core/modelos/school/a.json': { id: 'a', descripcion: 'Full' },
  };
  const calls = [];
  t.mock.method(globalThis, 'fetch', async input => {
    const url = new URL(input); calls.push(url);
    if (url.pathname.endsWith('/commits/main')) return Response.json({ sha });
    if (url.pathname.includes('/git/trees/')) {
      assert.ok(url.pathname.endsWith(sha));
      return Response.json({ sha: 'b'.repeat(40), truncated: false, tree: Object.keys(records).map(file => ({ type: 'blob', path: `data/${file}` })) });
    }
    assert.equal(url.searchParams.get('ref'), sha);
    const key = decodeURIComponent(url.pathname.split('/contents/data/')[1]);
    assert.ok(records[key], key);
    return Response.json(records[key]);
  });
  const manifest = await buildAtlasData({ dataRoot: null, publicDir, github: { owner: 'owner', repo: 'repo', token: 'test-server-secret', ref: 'main' } });
  assert.ok(manifest.files['Core/modelos/school/a.json']);
  assert.equal(calls.length, 5);
  assert.ok(!(await fs.readFile(path.join(publicDir, 'atlas/generated-data/manifest.js'), 'utf8')).includes('test-server-secret'));
});

test('una descarga de GitHub que se corta o tarda se reintenta', async () => {
  const { githubFetch } = await import('./build-atlas-data.mjs');
  const play = async replies => { let calls = 0; const request = async () => { const reply = replies[calls++]; if (reply instanceof Error) throw reply; return new Response('dato', { status: reply }); };
    try { return [String(await githubFetch('https://x', { what: 'archivo', pause: 1, request })), calls]; } catch (error) { return [error.message, calls]; } };
  assert.deepEqual(await play([new Error('timeout'), 503, 200]), ['dato', 3]);
  assert.deepEqual(await play([404]), ['GitHub 404: archivo', 1]);
  assert.deepEqual(await play(Array(4).fill(new Error('timeout'))), ['GitHub sin respuesta (timeout): archivo', 4]);
});
