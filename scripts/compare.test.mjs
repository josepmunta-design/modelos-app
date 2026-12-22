import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildPublicComparisonCatalog, renderModelPage } from './build-model-pages.mjs';
import { comparisonPair, comparisonLink, searchable } from '../public/atlas/compare.js';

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
