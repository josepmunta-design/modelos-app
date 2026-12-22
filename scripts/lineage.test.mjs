import assert from 'node:assert/strict';
import test from 'node:test';
import { renderLineage, shortAuthors, splitNodes } from '../public/atlas/lineage.js';

const node = (id, year, extra = {}) => ({ id, label: id, href: `/modelos/${id}`, year, ...extra });
const text = { up: 'Influenciado por', down: 'Influye en', noUp: 'Sin antecedentes', noDown: 'Sin desarrollos', epistemology: 'Epistemología', why: 'Por qué', more: count => `Ver ${count} más` };
const model = { label: 'El <modelo>', year: 1975, authors: 'A; B; C' };
const render = data => renderLineage({ model, up: [], down: [], epistemologies: [], text, ...data });

test('las influencias se leen en orden cronológico y ninguna se pierde', () => {
  const nodes = [node('c', 1990), { label: 'Estoicismo' }, node('a', 1913), ...Array.from({ length: 8 }, (_, i) => node(`n${i}`, 1950 + i))];
  const { main, rest } = splitNodes(nodes);
  assert.equal(main.length, 6);
  assert.deepEqual(main.map(item => item.year), [1913, 1950, 1951, 1952, 1953, 1990]);
  assert.equal(main.length + rest.length, nodes.length);
  assert.equal(rest.at(-1).label, 'Estoicismo');
  // Siete caben: no se esconde una sola tras un botón.
  assert.equal(splitNodes(nodes.slice(0, 7)).rest.length, 0);
  assert.match(render({ down: nodes }), /Ver 5 más/);
});

test('solo se enlaza lo que tiene ficha', () => {
  const html = render({ up: [node('beck', 1967, { image: '/x-s.webp', authors: 'Aaron T. Beck' }), { label: 'Estoicismo & "otros"' }] });
  assert.equal((html.match(/<a class="lin-node"/g) || []).length, 1);
  assert.match(html, /href="\/modelos\/beck" data-action="open-influence-model" data-id="beck"/);
  assert.match(html, /<div class="lin-node is-plain"><span class="lin-copy"><strong>Estoicismo &amp; &quot;otros&quot;/);
  assert.match(html, /1967 · Aaron T\. Beck/);
  assert.match(html, /El &lt;modelo&gt;/);
});

test('con un solo lado se dice, y sin ninguno no hay linaje', () => {
  assert.match(render({ up: [node('a', 1900)] }), /data-sides="up"[\s\S]*Sin desarrollos/);
  assert.match(render({ down: [node('a', 1900)] }), /data-sides="down"[\s\S]*Sin antecedentes/);
  assert.equal(render({ epistemologies: [node('e')] }), '');
  assert.equal(shortAuthors('A; B; C'), 'A et al.');
  assert.equal(shortAuthors('A; B'), 'A, B');
});
