import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const window = {};
runInNewContext(read('public/modelos/legacy/search.js'), { window });
const { topics, matches } = window.TMPS_SEARCH;
const tagsOf = query => [...topics(query)].sort();

test('un problema lleva a su etiqueta, con o sin acento, en español e inglés', () => {
  for (const query of ['toc', 'TOC', 'obsesión', 'obsesiones', 'Obsesivo-compulsivo', 'trastorno obsesivo compulsivo', 'OCD', 'obses']) {
    assert.deepEqual(tagsOf(query), ['foco:toc'], query);
  }
  for (const query of ['trauma', 'TEPT', 'PTSD', 'estrés postraumático']) assert.deepEqual(tagsOf(query), ['foco:trauma'], query);
  assert.deepEqual(tagsOf('estrés'), ['foco:estres']);
  assert.deepEqual(tagsOf('anorexia'), ['foco:trastorno-alimentario']);
  assert.deepEqual(tagsOf('terapia de pareja'), ['formato:pareja', 'poblacion:parejas']);
  for (const query of ['', 'ob', 'terapia', 'trastorno', 'Beck', 'cognitivo', 'sistémico']) assert.deepEqual(tagsOf(query), [], query);
});

test('encuentra por etiqueta aunque el nombre no diga el problema', () => {
  const erp = { foco: ['toc', 'ansiedad'], poblacion: ['adolescencia'], ola: 'primera' };
  for (const query of ['toc', 'obsesiones', 'terapia para el TOC', 'toc adolescentes', 'toc foa', 'primera ola']) {
    assert.ok(matches('Exposición con prevención de respuesta Foa Conductismo 1966', erp, query), query);
  }
  assert.ok(!matches('Exposición con prevención de respuesta', erp, 'toc parejas'));
  assert.ok(!matches('Exposición con prevención de respuesta', undefined, 'toc'));
});

test('sigue buscando por nombre, autor, escuela y año', () => {
  const name = 'Psicoanálisis clásico Sigmund Freud Psicoanálisis 1895';
  for (const query of ['freud', 'análisis', 'psico', '1895', 'freud 1895', 'sigmund freud', '']) assert.ok(matches(name, undefined, query), query);
  assert.ok(matches('Enhanced CBT (CBT-E) Fairburn', undefined, 'cbt-e'));
  assert.ok(!matches('Protocolo de autocompasión', undefined, 'toc'), 'un trozo corto dentro de otra palabra no cuenta');
});

test('cada tema existe entre las etiquetas que conoce la biblioteca', () => {
  const library = read('public/modelos/legacy/library.js');
  const labels = library.slice(library.indexOf('const TAG_VALUE_LABELS'), library.indexOf('const TAG_FILTER_STATE'));
  const used = [...read('public/modelos/legacy/search.js').matchAll(/^ {4}'(\w+):([\w-]+)':/gm)].map(match => match[2]);
  assert.ok(used.length > 30);
  for (const value of used) assert.ok(labels.includes(`'${value}':`), value);
});

test('la página carga el buscador antes que la biblioteca', () => {
  const page = read('public/modelos/index.html');
  assert.ok(page.indexOf('/modelos/legacy/search.js') > 0 && page.indexOf('/modelos/legacy/search.js') < page.indexOf('/modelos/legacy/library.js'));
});
