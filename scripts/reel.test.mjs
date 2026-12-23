import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { renderModelPage } from './build-model-pages.mjs';

const template = await fs.readFile(new URL('../public/modelos/index.html', import.meta.url), 'utf8');

test('cada ficha llega ya a pantalla completa y con los estilos de la tira', () => {
  const model = { id: 'modelo-a', label: 'Modelo A', grupo: 'Humanista', year: 1951, autores: 'Autora', descripcion: 'Texto. '.repeat(40), ideasPrincipales: [], influencias: [], refs: [], teoriaCambio: {} };
  const html = renderModelPage(model, [], template);
  assert.match(html, /<body class="atlas-ficha">/);
  assert.match(html, /href="\/atlas\/reel\.css"/);
  assert.doesNotMatch(html, /<body[^>]*atlas-list-home/);
});

test('la tira pide al adaptador de la biblioteca solo lo que este ofrece', async () => {
  const [reel, library] = await Promise.all(['atlas/reel.js', 'modelos/legacy/library.js'].map(file => fs.readFile(new URL(`../public/${file}`, import.meta.url), 'utf8')));
  const adapter = library.slice(library.indexOf('const atlasLibrary = {'), library.indexOf('window.TMPS_ATLAS_LIBRARY'));
  const used = new Set([...reel.matchAll(/\blibrary\.(\w+)/g)].map(match => match[1]));
  for (const name of used) assert.match(adapter, new RegExp(`^  ${name}[:,]`, 'm'), name);
});
