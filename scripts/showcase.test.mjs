import { plainStyles } from './critical-css.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { PICKER, portada, renderBillboard, renderRows, schoolStill } from './build-showcase.mjs';
import { renderEnglishLibraryPage, renderSchoolPage, renderSpanishLibraryPage } from './build-model-pages.mjs';
import { escuelas, schoolColor } from './seo-navigation.mjs';

const school = id => escuelas.find(item => item.id === id);
const MODELS = [
  { id: portada.destacados[0], label: 'Uno', grupo: 'Psicoanálisis', year: 1896, importance: 4, autores: 'A; B; C', ciudad: 'Viena', frase: 'Frase <uno>.' },
  { id: portada.destacados[1], label: 'Dos', grupo: 'Humanista', year: 1951, importance: 3, autores: 'D' },
  { id: 'tres', label: 'Tres', grupo: 'Cognitivo', year: 1958, importance: 4, autores: 'E' },
  { id: 'aparte', label: 'Aparte', grupo: 'Fronteras', year: 1960, autores: 'F' },
  { id: 'oculto', label: 'Oculto', grupo: 'Cognitivo', year: 1961, __hidden: true },
];
const DATA = { image: id => `/atlas/generated-data/files/${id}.webp`, tags: id => id === 'tres' ? { foco: ['trauma'] } : {} };
const ids = html => [...html.matchAll(/class="show-card"[^>]*data-model-id="([^"]+)"/g)].map(match => match[1]);

test('la cabecera destaca las fichas elegidas y no adelanta ninguna imagen grande', () => {
  const html = renderBillboard(MODELS, DATA);
  assert.equal((html.match(/<article/g) || []).length, 2);
  const live = html.replace(/<noscript>[\s\S]*?<\/noscript>|<script[\s\S]*?<\/script>/g, '');
  assert.equal((live.match(/ data-srcset=/g) || []).length, 2);
  assert.doesNotMatch(live, / src="|is-active/);
  assert.match(html, /Frase &lt;uno&gt;\./);
  assert.match(html, /<dd>A y B<\/dd>/);
  assert.match(html, /Imagen recreada con IA/);
});

test('la portada abre con una ficha al azar que no repite la anterior', () => {
  const visit = (storage, count = portada.destacados.length) => {
    const element = () => ({ attrs: {}, on: false, dataset: { src: 'a', srcset: 'b' }, setAttribute(name, value) { this.attrs[name] = value; }, removeAttribute() {} });
    const slides = Array.from({ length: count }, () => {
      const slide = element(), img = element();
      return Object.assign(slide, { img, classList: { toggle: (_name, on) => { slide.on = on; } }, querySelector: () => img });
    });
    const frames = slides.map(element);
    vm.runInNewContext(PICKER, { localStorage: storage, document: { querySelectorAll: selector => selector === '.show-slide' ? slides : frames } });
    const active = slides.findIndex(slide => slide.on);
    assert.equal(slides.filter(slide => slide.on).length, 1);
    assert.deepEqual(slides.map(slide => slide.inert), slides.map((_slide, i) => i !== active));
    assert.deepEqual(frames.map(frame => frame.attrs['aria-pressed']), slides.map((_slide, i) => String(i === active)));
    assert.deepEqual(slides.map(slide => !!slide.img.src), slides.map((_slide, i) => i === active));
    return active;
  };
  let saved = null, previous = -1;
  const storage = { getItem: () => saved, setItem: (_key, value) => { saved = String(value); } }, seen = new Set();
  for (let i = 0; i < 300; i++) { const active = visit(storage); assert.notEqual(active, previous); seen.add(previous = active); }
  assert.equal(seen.size, portada.destacados.length);
  saved = '99'; visit(storage);
  saved = '0'; assert.equal(visit(storage, 1), 0);
  // Con el almacenamiento bloqueado también elige.
  visit({ getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } });
});

test('las filas recogen todos los modelos de la lista, y solo esos', () => {
  const html = renderRows(MODELS, DATA);
  assert.deepEqual([...new Set(ids(html))].sort(), MODELS.slice(0, 3).map(model => model.id).sort());
  // Una por década: en los 50 gana el de más peso.
  const decades = html.slice(html.indexOf('data-kind="year"'), html.indexOf('</section>'));
  assert.deepEqual(ids(decades), [MODELS[0].id, 'tres']);
  assert.match(html, new RegExp(portada.temas[0].es));
  assert.match(html, /href="\/modelos\/escuelas\/cognitivo\/" data-library-school="cognitivo"/);
  assert.ok(html.includes(`--schoolColor:${schoolColor('Cognitivo')}`));
});

test('la portada lleva cartelera; las escuelas, su imagen; y sin imágenes queda la lista', async () => {
  const template = plainStyles(await fs.readFile('public/modelos/index.html', 'utf8'));
  const home = renderSpanishLibraryPage(template, MODELS, DATA);
  assert.match(home, /<body class="atlas-list-home atlas-showcase">/);
  assert.equal((home.match(/<h1\b/g) || []).length, 1);
  const plain = renderSpanishLibraryPage(home, MODELS);
  assert.match(plain, /<body class="atlas-list-home">/);
  assert.ok(!plain.includes('show-card'));
  const still = schoolStill(school('cognitivo'), MODELS, DATA);
  assert.equal(still.image, DATA.image('tres'));
  const page = renderSchoolPage(school('cognitivo'), [MODELS[2]], MODELS, plain, still);
  assert.match(page, /<body class="atlas-list-home">/);
  assert.match(page, /id="libraryStill"><img src="[^"]*tres\.webp"/);
});

test('en inglés aparecen todas las escuelas aunque su nombre esté traducido', async () => {
  const template = renderSpanishLibraryPage(await fs.readFile('public/modelos/index.html', 'utf8'), []);
  const names = { 'Psicoanálisis': 'Psychoanalysis', Humanista: 'Humanistic', Cognitivo: 'Cognitive', Fronteras: 'Boundaries' };
  const html = renderEnglishLibraryPage(template, MODELS.map(model => ({ ...model, __canonicalGroup: model.grupo, grupo: names[model.grupo] })), DATA);
  for (const [id, name] of [['psicoanalisis', 'Psychoanalysis'], ['humanista', 'Humanistic'], ['cognitivo', 'Cognitive'], ['fronteras', 'Boundaries']]) {
    assert.match(html, new RegExp(`data-library-school="${id}"[^>]*><span class="library-school-name">${name}<`));
  }
  assert.match(html, /One decade, one model/);
});
