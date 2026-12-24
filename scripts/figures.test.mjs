import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const file = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => fs.readFileSync(file(path), 'utf8');
globalThis.matchMedia ??= () => ({ matches:false });
const { FIGURES } = await import('../public/atlas/figures.js');

test('library.js y figures.js nombran los mismos modelos', () => {
  const list = read('public/modelos/legacy/library.js').match(/const FIGURE_MODELS = new Set\(\[([^\]]*)\]\)/)[1];
  assert.deepEqual([...list.matchAll(/'([^']+)'/g)].map((match) => match[1]).sort(), Object.keys(FIGURES).sort());
});

test('cada escena con imagen tiene sus dos tamaños', () => {
  for (const [model, scenes] of Object.entries(FIGURES)) for (const { image } of scenes){
    if (image) for (const size of ['', '-m']) assert.ok(fs.existsSync(file(`public/assets/escenas/${model}/${image}${size}.webp`)), `${model}/${image}${size}`);
  }
});

test('los textos de las escenas existen en los dos idiomas', () => {
  const keys = [...new Set([...read('public/atlas/figures.js').matchAll(/t\('(figures\.\w+)'/g)].map((match) => match[1]))];
  assert.ok(keys.length > 5);
  for (const lang of ['es', 'en']){
    const words = JSON.parse(read(`public/modelos/i18n/${lang}.json`));
    for (const key of keys) assert.ok(words[key], `${lang}: ${key}`);
  }
});
