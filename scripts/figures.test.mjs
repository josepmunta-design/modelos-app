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

test('cada tipo de escena tiene montaje e icono', async () => {
  const code = read('public/atlas/figures.js'), packs = Object.fromEntries([...code.match(/const PACKS = \{([^}]*)\}/)[1].matchAll(/'([^']+)':'([^']+)'/g)].map((match) => match.slice(1)));
  for (const [model, scenes] of Object.entries(FIGURES)){
    const own = packs[model] ? await import(`../public/atlas/figures-${packs[model]}.js`) : {};
    if (packs[model]) assert.ok(fs.existsSync(file(`public/atlas/figures-${packs[model]}.css`)));
    for (const { kind } of scenes) assert.ok((own.KINDS?.[kind] && own.GLYPHS?.[kind]) || new RegExp(`^function ${kind}\\(`, 'm').test(code), `${model}: ${kind}`);
  }
});

test('las escenas se montan una sola vez y solo en su propia sección', () => {
  assert.match(read('public/modelos/legacy/library.js'), /const figureSection = [^;]*querySelector\('\.ed-architecture'\);\s*if \(figureSection\) import\('\/atlas\/figures\.js'\)/);
  assert.match(read('public/atlas/figures.js'), /section\.dataset\.figures\) return;[^\n]*\n\s*section\.dataset\.figures = modelId/);
});

test('cada escena con imagen tiene sus dos tamaños', () => {
  for (const [model, scenes] of Object.entries(FIGURES)) for (const { image } of scenes){
    if (image) for (const size of ['', '-m']) assert.ok(fs.existsSync(file(`public/assets/escenas/${model}/${image}${size}.webp`)), `${model}/${image}${size}`);
  }
});

test('los textos de las escenas existen en los dos idiomas', () => {
  const code = fs.readdirSync(file('public/atlas/')).filter((name) => /^figures.*\.js$/.test(name)).map((name) => read(`public/atlas/${name}`)).join('\n');
  const keys = [...new Set([...code.matchAll(/(?:\bt|say|label)\((?:ctx, )?'(figures\.\w+)'/g)].map((match) => match[1]))];
  assert.ok(keys.length > 5);
  for (const lang of ['es', 'en']){
    const words = JSON.parse(read(`public/modelos/i18n/${lang}.json`));
    for (const key of keys) assert.ok(words[key], `${lang}: ${key}`);
  }
});
