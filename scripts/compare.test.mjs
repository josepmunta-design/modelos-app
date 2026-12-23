import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildPublicComparisonCatalog, renderModelPage } from './build-model-pages.mjs';
import { comparisonPair, comparisonLink, searchable } from '../public/atlas/compare.js';
import { dimensionOverlap, influenceOverlap, overlapLevel, pairColors, processContrast, profileDistance, techniquesByProcess } from '../public/atlas/compare-view.js';

test('los enlaces de comparación conservan dos modelos diferentes y la biblioteca del idioma', () => {
  for (const base of ['/modelos/', '/en/models/']) {
    const url = new URL(comparisonLink('https://apps.tumentorpsicologia.com', base, ['narrativa', 'centrada-en-soluciones']));
    assert.equal(url.pathname, base);
    assert.deepEqual(comparisonPair(url.search), ['narrativa', 'centrada-en-soluciones']);
  }
  for (const invalid of ['', '?compare=a,a', '?compare=a', '?compare=a,b,c', '?compare=a,../private', '?compare=a,%3Cscript%3E']) {
    assert.deepEqual(comparisonPair(invalid), []);
  }
  assert.equal(searchable('Construcción · Epstón'), 'construccion · epston');
});

test('la comparación conserva texto público y no exporta contenido clínico adicional ni fichas no indexables', () => {
  const model = {
    id: 'publica', label: 'Ficha pública', grupo: 'Sistémica', year: 1997, autores: 'Autora',
    descripcion: 'Descripción suficiente. '.repeat(9),
    teoriaCambio: { resumen: 'La formulación publicada.', partes: ['Omitir secciones interactivas'] },
    ideasPrincipales: ['Idea pública', { titulo: 'Título', desarrollo: 'No forma parte del resumen' }],
    influencias: ['Influencia'], refs: [], micros: ['Omitir'], secret: 'Omitir también'
  };
  const expected = {id: 'publica', title: 'Ficha pública', school: 'Sistémica', year: 1997, authors: 'Autora',
    theory: 'La formulación publicada.', ideas: ['Idea pública', 'Título'], influences: ['Influencia']};
  assert.deepEqual(buildPublicComparisonCatalog([model, {...model, id: 'stub', __seoDetail: false}, {...model, id: 'short', descripcion: 'Breve'}]), [expected]);
  assert.match(renderModelPage(model, [], '<html><head></head><body><!-- LIBRARY HOME START --><section id="libraryHome" data-school=""><!-- LIBRARY HEAD START --><!-- LIBRARY HEAD END --><nav><!-- LIBRARY SCHOOLS START --><!-- LIBRARY SCHOOLS END --></nav></section><!-- LIBRARY HOME END --><div id="modelInfo" class="modelPanel"></div></body></html>'), /La formulación publicada/);
});

test('las dos entradas están en la biblioteca y en las acciones de ficha, no en el grupo de vistas', async () => {
  const template = await readFile(new URL('../public/modelos/index.html', import.meta.url), 'utf8');
  assert.match(template, /<script type="module" src="\/atlas\/compare.js"><\/script>/);
  assert.match(template, /id="atlasProfileActions"[\s\S]*?id="atlasCompareProfile"/);
  assert.match(template, /class="modelListHeaderActions"[\s\S]*?id="atlasCompareLibrary"/);
});

test('la coincidencia de perfiles es el peso compartido y no se inventa si falta un perfil', () => {
  const a = [{ id: 'cog', share: .7 }, { id: 'afe', share: .3 }], b = [{ id: 'cog', share: .2 }, { id: 'afe', share: .8 }];
  assert.equal(dimensionOverlap(a, b).toFixed(2), '0.50');
  assert.equal(dimensionOverlap(a, a), 1);
  assert.equal(dimensionOverlap(a, []), null);
  assert.deepEqual([.8, .6, .5, .2].map(overlapLevel), [3, 2, 1, 0]);
  const scores = values => values.map((score, index) => ({ id: `p${index}`, name: `P${index}`, score }));
  const contrast = processContrast(scores([4, 4, 0, 1]), scores([3, 1, 2, 2]));
  assert.deepEqual([contrast.both, contrast.a, contrast.b].map(items => items.map(item => item.id)), [['p0'], ['p1'], ['p2']]);
  assert.equal(processContrast(scores([1]), []), null);
  assert.equal(profileDistance({ dimensions: a, processes: scores([4]) }, { dimensions: a, processes: scores([4]) }), 0);
});

test('las influencias comunes se reconocen aunque cambien tildes o aclaraciones', () => {
  assert.deepEqual(influenceOverlap(['Fenomenología (Husserl)', 'Zen', 'Zen'], ['fenomenologia', 'Estoicismo']),
    { both: ['Fenomenología (Husserl)'], a: ['Zen'], b: ['Estoicismo'] });
  assert.deepEqual(influenceOverlap(undefined, []), { both: [], a: [], b: [] });
});

test('las técnicas se agrupan por macroproceso y las que no lo indican quedan aparte', () => {
  const groups = techniquesByProcess({ procedimientos: [{ nombre: 'Exposición', procesos: ['RF_expo', 'RE_aceptacion', 'RF_resp'] }], micros: [{ nombre: 'Eco' }, { texto: 'sin nombre' }] });
  assert.deepEqual([...groups].map(([code, items]) => [code, items.map(item => item.name)]), [['RF', ['Exposición']], ['RE', ['Exposición']], ['', ['Eco']]]);
});

test('dos modelos de la misma escuela nunca comparten color', () => {
  assert.notEqual(...pairColors('#E15759', '#E15759'));
  assert.deepEqual(pairColors('#76B7B2', '#E15759'), ['#76B7B2', '#E15759']);
  assert.notEqual(pairColors('#f2f2f2', '#f2f2f2')[1], '#efe6d6');
});
