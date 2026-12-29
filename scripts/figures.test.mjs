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
  const keys = [...new Set([...code.matchAll(/'(figures\.\w+)'/g)].map((match) => match[1]))];
  assert.ok(keys.length > 5);
  for (const lang of ['es', 'en']){
    const words = JSON.parse(read(`public/modelos/i18n/${lang}.json`));
    for (const key of keys) assert.ok(words[key], `${lang}: ${key}`);
  }
});

test('cada escena dice de qué obra y de qué página sale', async () => {
  globalThis.document ??= { documentElement:{ lang:'es' } };
  const { REFS, citation, imageNote, saidRef } = await import('../public/atlas/figures-refs.js');
  assert.equal(citation('K1 8-9; R61 c6'), 'Kelly, 1955, vol. I, pp. 8-9; Rogers, 1961, cap. 6');
  const code = read('public/atlas/figures.js'), packs = Object.fromEntries([...code.match(/const PACKS = \{([^}]*)\}/)[1].matchAll(/'([^']+)':'([^']+)'/g)].map((match) => match.slice(1)));
  // El genograma se cita entero al pie: es un caso construido, sin textos con página propia.
  const whole = new Set(['genograma-estructural-minuchin']);
  for (const [model, scenes] of Object.entries(FIGURES)){
    assert.ok(REFS[model], `${model}: sin citas`);
    for (const { kind, image, node, ...rest } of scenes){
      assert.ok(imageNote(model, kind), `${model}: ${kind} no dice de dónde sale su imagen`);
      for (const id of Object.values(rest).flat().filter((value) => /^[a-zA-Z]+-.+-/.test(value) || value === rest.module)) if (!whole.has(id) && !fs.existsSync(file(`public/assets/escenas/${model}/${id}.webp`))) assert.ok(REFS[model].items[id]?.length, `${model}: ${id} sin citas`);
    }
    for (const ref of [...Object.values(REFS[model].said || {}), ...Object.values(REFS[model].items).flat()]) assert.ok(citation(ref), `${model}: ${ref}`);
    if (packs[model]) for (const [, key] of read(`public/atlas/figures-${packs[model]}.js`).matchAll(/say\(ctx, '(figures\.\w+)'/g)) assert.ok(saidRef(model, key), `${model}: ${key} sin cita`);
  }
});

test('Kelly: cada corolario y cada propiedad tiene su dibujo o su foto, con página', async () => {
  const { PROPS, SKETCHES } = await import('../public/atlas/figures-kelly-bocetos.js'), { citation } = await import('../public/atlas/figures-refs.js');
  assert.equal(SKETCHES.length, 12); assert.equal(PROPS.length, 10);
  for (const spec of [...SKETCHES, ...PROPS]){
    assert.match(citation(spec.ref), /pp?\. \d/); assert.equal(spec.say.length, 2); assert.ok(spec.states.length > 1);
    for (const name of spec.photo || []) for (const end of ['', '-m']) assert.ok(fs.existsSync(file(`public/assets/escenas/k1kelly55/${name}${end}.webp`)), name);
  }
  // Dos hojas con la misma clase se pisan: lo que oculta una escena no puede ocultar otra.
  const dims = read('public/atlas/figures-kelly.css').match(/^\.fig-(dim|halo)\{/gm); assert.equal(dims, null);
});

test('Fichas de tablero: cada objeto recortado existe en sus dos tamaños y ninguna imagen sobra', () => {
  for (const [model, name] of [['k1kelly55', 'kelly'], ['condicionamiento-operante-skinner-1938', 'skinner'], ['terapia-narrativa-white-epston', 'narrativa'], ['terapia-gestalt-perls-1951', 'gestalt'], ['o1morita', 'morita'], ['terapia-cognitiva-beck-depresion-1967', 'beck'], ['desensibilizacion-sistematica-wolpe-1958', 'wolpe'], ['terapia-dialectica-conductual-linehan-1993', 'linehan'], ['psicologia-individual-adler', 'adler'], ['exposure-response-prevention-erp-meyer-foa-kozak-1966', 'erp']]){
    const code = fs.readdirSync(file('public/atlas/')).filter((one) => one.startsWith(`figures-${name}`)).map((one) => read(`public/atlas/${one}`)).join('\n') + JSON.stringify(FIGURES[model]);
    const files = fs.readdirSync(file(`public/assets/escenas/${model}/`)).filter((one) => !/^(caso|contexto|practica)-/.test(one)), used = [...new Set([...code.matchAll(/\b([a-z]+(?:-[a-z]+)*-alfa)\b/g)].map((match) => match[1]))];
    for (const one of used.filter((one) => !one.startsWith('-'))) for (const end of ['', '-m']) assert.ok(files.includes(`${one}${end}.webp`), `${model}: falta ${one}${end}`);
    if (!['kelly', 'skinner'].includes(name)) for (const one of files) if (!/-m\.webp$/.test(one)) assert.ok(files.includes(one.replace('.webp', '-m.webp')), `${model}: ${one} no tiene tamaño de móvil`);
    for (const one of files){ const base = one.replace(/(-m)?\.webp$/, ''); assert.ok(code.includes(base) || code.includes(base.replace(/-alfa$/, '')) || code.includes(`art:'${base.replace(/^pieza-/, '')}'`), `${model}: ${one} no se usa`); }
  }
});
