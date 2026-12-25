import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import sharp from 'sharp';
import { modelDescription, modelTitle, titleKind, TITLE_MAX } from './seo-titles.mjs';
import { renderModelPage } from './build-model-pages.mjs';
import { SHARE_SIZE, shareImage, shareUrl } from './build-atlas-data.mjs';
import { contentFingerprint } from './build-seo.mjs';
import { changedUrls, findKey, submit } from './indexnow.mjs';
import { plainStyles } from './critical-css.mjs';

const model = { id: 'x', label: 'Terapia X', grupo: 'Humanista', descripcion: 'Texto. '.repeat(40), ideasPrincipales: [], influencias: [], refs: [] };

test('el título dice qué ofrece la ficha y cabe en el resultado de búsqueda', () => {
  assert.equal(modelTitle({ ...model, label: 'Terapia Gestalt' }), 'Terapia Gestalt: qué es, técnicas y autores');
  assert.equal(modelTitle({ ...model, label: 'Grupos de Encuentro' }), 'Grupos de Encuentro: qué son, técnicas y autores');
  assert.equal(modelTitle({ ...model, label: 'Teoría X' }), 'Teoría X: qué es, ideas clave y autores');
  assert.equal(modelTitle({ ...model, id: 'cft-gilbert-2009', label: 'Compassion Focused Therapy (CFT)' }), 'Terapia centrada en la compasión (CFT): qué es y técnicas');
  assert.ok(modelTitle({ ...model, label: 'Terapia '.repeat(6).trim() }).length <= TITLE_MAX);
  assert.ok(!/técnicas$/.test(modelTitle({ ...model, label: 'Técnicas de respiración' })));
});

test('una práctica cuestionada no se anuncia como un tratamiento, tampoco en inglés', () => {
  assert.match(modelTitle({ ...model, grupo: 'Fronteras' }), /origen y críticas$/);
  const english = { ...model, label: 'X therapy', grupo: 'Frontiers', __canonicalGroup: 'fronteras' };
  assert.equal(titleKind(english, 'Terapia X'), 'disputed');
  assert.match(modelTitle(english, 'en', 'Terapia X'), /Criticism$/);
});

test('la descripción usa frases enteras y no se corta en las iniciales de un nombre', () => {
  const first = 'La creó Marsha M. Linehan para personas que viven sus emociones con mucha intensidad y no encuentran alivio.';
  assert.equal(modelDescription(`${first} ${'Otra frase bastante más larga que ya no cabe '.repeat(4)}.`), first);
  const cut = modelDescription(`Una sola frase ${'muy larga '.repeat(30)}.`);
  assert.ok(cut.endsWith('larga…') || cut.endsWith('muy…'));
  assert.ok(cut.length <= 158);
});

test('cada ficha se comparte con su imagen y, si no tiene, con la general', async () => {
  const template = plainStyles(await fs.readFile('public/modelos/index.html', 'utf8'));
  const html = renderModelPage(model, [model], template, 'es', new Set(), [], '/atlas/generated-data/files/abc.webp');
  const url = 'https://apps.tumentorpsicologia.com/atlas/generated-data/files/abc-og.jpg';
  assert.ok(html.includes(`property="og:image" content="${url}"`) && html.includes(`name="twitter:image" content="${url}"`));
  assert.ok(html.includes('property="og:image:width" content="1200"') && html.includes('property="og:image:height" content="630"'));
  assert.ok(renderModelPage(model, [model], template).includes('property="og:image" content="https://apps.tumentorpsicologia.com/assets/atlas-home/library.jpg"'));
  assert.equal(shareUrl('/f/abc.webp'), '/f/abc-og.jpg');
  const bytes = await shareImage(sharp, await sharp({ create: { width: 1600, height: 900, channels: 3, background: '#432' } }).webp().toBuffer());
  const info = await sharp(bytes).metadata();
  assert.deepEqual([info.format, info.width, info.height], ['jpeg', SHARE_SIZE.width, SHARE_SIZE.height]);
});

test('en inglés se omiten los bloques sin traducir y se conservan los traducidos', async () => {
  const source = await fs.readFile('public/modelos/legacy/library.js', 'utf8');
  const start = source.indexOf('const OPTIONAL_TRANSLATED_BLOCKS');
  const context = vm.createContext({});
  vm.runInContext(source.slice(start, source.indexOf('function mergeLoadedModelLocaleOverlay')) + ';globalThis.run = withoutUntranslatedBlocks;', context);
  const full = { label: 'Model', descripcion: 'Text', resumenClaro: 'Resumen', funcionamiento: {}, casoIlustrativo: { a: 1 }, modulosEspeciales: [1] };
  assert.deepEqual(Object.keys(context.run(full, { casoIlustrativo: { a: 'x' } })), ['label', 'descripcion', 'casoIlustrativo']);
  assert.equal(full.resumenClaro, 'Resumen');
});

test('espera a que Bing verifique la clave y no insiste con otros errores', async () => {
  const reply = (ok, text) => ({ ok, status: ok ? 202 : 403, text: async () => text });
  const pending = [reply(false, '{"errorCode":"SiteVerificationNotCompleted"}'), reply(true, '')];
  assert.equal((await submit({}, { send: async () => pending.shift(), pause: 0 })).status, 202);
  let calls = 0;
  await assert.rejects(submit({}, { send: async () => { calls++; return reply(false, 'InvalidKey'); }, pause: 0 }), /InvalidKey/);
  assert.equal(calls, 1);
});

test('la huella cambia con el contenido y no con los scripts, y se avisa solo de lo cambiado', async () => {
  const page = (text, script = 'a') => `<title id="t">T</title><body><script>${script}</script><nav>${script}</nav><article class="seo-article" id="seoArticle" data-generated-model="x"><p>${text}</p></article></body>`;
  assert.equal(contentFingerprint(page('uno')), contentFingerprint(page('uno', 'b')));
  assert.notEqual(contentFingerprint(page('uno')), contentFingerprint(page('dos')));
  assert.deepEqual(changedUrls({ '/a': '1', '/b': '1', '/c': '1' }, { '/a': '1', '/b': '2', '/d': '1' }), ['/b', '/c', '/d']);
  assert.match(await findKey(), /^[0-9a-f]{32}$/);
  const empty = await fs.mkdtemp(path.join(os.tmpdir(), 'indexnow-'));
  await assert.rejects(findKey(empty), /Falta/);
  await fs.rmdir(empty);
});
