import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const library = read('public/modelos/legacy/library.js');
const start = library.indexOf('function specialItemTitle');
const source = library.slice(start, library.indexOf('function renderUnknownSpecialModule'));
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
const uiText = (key, fallback, vars = {}) => String(fallback ?? key).replace(/\{(\w+)\}/g, (_, name) => vars[name]);
const render = new Function('escapeHtml', 'uiText', `${source}; return { cycle:renderSpecialCycle, tree:renderSpecialDecisionTree, continuum:renderSpecialContinuum, genogram:renderSpecialGenogram, taxonomy:renderSpecialTaxonomy, timeline:renderSpecialTimeline };`)(escapeHtml, uiText);

test('los nueve tipos de diagrama tienen nombre legible en los dos idiomas', () => {
  for (const lang of ['es', 'en']){
    const words = JSON.parse(read(`public/modelos/i18n/${lang}.json`));
    for (const type of ['taxonomia', 'matriz', 'mapa', 'ciclo', 'lineaTiempo', 'continuo', 'arbolDecision', 'jerarquia', 'genograma']){
      const key = `architecture.type.${type}`;
      const value = words[key] ?? key.split('.').reduce((node, part) => node?.[part], words);
      assert.ok(value && value !== type, `${lang}: ${type}`);
    }
  }
});

test('la hoja de estilos de los diagramas está enlazada', () => {
  assert.match(read('public/modelos/index.html'), /\/atlas\/architecture\.css/);
});

test('el ciclo une cada paso con su número', () => {
  const html = render.cycle([1, 2, 3, 4].map((n) => ({ titulo:`Paso ${n}`, descripcion:`Texto ${n}` })));
  for (let n = 0; n < 4; n++){
    assert.ok(html.includes(`data-link-from="step-${n}"`) && html.includes(`data-link-key="step-${n}"`));
    assert.ok(html.includes(`Texto ${n + 1}`));
  }
});

test('las lecturas del genograma nombran a las personas y no se dibujan encima', () => {
  const html = render.genogram({
    personas:[{ id:'a', nombre:'PROGENITORA', sexo:'mujer', x:20, y:20 }, { id:'b', nombre:'Hijo', sexo:'hombre', x:40, y:70 }],
    relaciones:[{ desde:'a', hasta:'b', tipo:'parental' }],
    recuadros:[{ id:'n', titulo:'Regla', texto:'Texto completo', x:80, y:20 }],
    flechas:[{ desde:'n', hasta:'a', etiqueta:'Puede organizar' }],
  });
  const [stage, notes] = html.split('<ul class="ed-arch-mapNotes');
  assert.ok(notes.includes('Texto completo') && notes.includes('<b>Puede organizar</b> Progenitora'));
  assert.ok(!stage.includes('Regla') && !stage.includes('data-edge-from="n"'));
});

test('el texto de los datos se escapa', () => {
  const evil = '<img src=x onerror=alert(1)>', item = { titulo:evil, descripcion:evil };
  const all = [render.cycle([item, item, item]), render.timeline([{ ...item, fecha:evil }]), render.taxonomy([item]), render.continuum({ posiciones:[item], extremoIzquierdo:evil }), render.genogram({ personas:[{ id:'a', nombre:evil }], recuadros:[{ titulo:evil, texto:evil }] })];
  all.forEach((html) => assert.ok(!/<img/i.test(html)));
});
