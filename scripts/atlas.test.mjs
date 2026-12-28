import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, readRoute, routeUrl } from '../public/atlas/state.js';
import { arrange, toggleSchool } from '../public/atlas/views/chronology-layout.js';
import { coordinates, createAtlasData, normalizeInfluences, readInfluenceNames } from '../public/atlas/data.js';
import { forestScene, genealogyRelations, graphOf, lineage, modelScene, openingScroll, schoolScene, schoolsOf } from '../public/atlas/views/genealogy-scenes.js';
import { layoutGenealogy } from '../public/atlas/views/genealogy-layout.js';
import { cityKey, cityCoordinates, nodeSize, clusterAppearance } from '../public/atlas/views/map-geometry.js';

test('map city clusters use stable median coordinates without mutating catalog data', () => {
  const models = [
    { id: 'a', ciudad: 'París, Francia', pais: 'Francia', lat: 48, lon: 2 },
    { id: 'b', ciudad: 'Paris', pais: 'FRANCIA', lat: 50, lon: 4 },
    { id: 'c', ciudad: 'Paris', pais: 'Estados Unidos', lat: 33, lon: -95 },
    { id: 'missing', ciudad: 'Paris', pais: 'Francia', lat: null, lon: 2 },
  ];
  const points = cityCoordinates(models);
  assert.equal(cityKey(models[0]), cityKey(models[1]));
  assert.deepEqual(points.get(cityKey(models[0])), [49, 3]);
  assert.deepEqual(points.get(cityKey(models[2])), [33, -95]);
  assert.deepEqual(cityCoordinates([...models].reverse()), points);
  assert.equal(models[0].lat, 48);
  assert.equal(cityKey({ pais: 'Francia' }), '');
});

test('map rings show school proportions and original cluster and node sizes', () => {
  assert.deepEqual(clusterAppearance(['#aabbcc', '#112233', '#aabbcc', '#aabbcc']), {
    size: 40, gradient: '#aabbcc 0.0deg 270.0deg, #112233 270.0deg 360.0deg',
  });
  assert.equal(clusterAppearance(Array(10).fill('#999')).size, 48);
  assert.equal(clusterAppearance(Array(40).fill('#999')).size, 58);
  assert.deepEqual([{}, { importance: -1 }, { importance: 2 }, { importance: 9 }].map(nodeSize), [15, 9, 15, 21]);
});

test('view changes retain classification, query and model; shared URLs round-trip', () => {
  const store = createStore({ group: 'school', target: 'Psicoanálisis', query: 'Freud', modelId: 'freud' });
  store.set({ view: 'map' });
  const url = routeUrl('https://example.test/modelos/freud?theme=light', store.get());
  assert.deepEqual(readRoute(url), store.get());
  assert.match(url, /theme=light/);
  store.set({ view: 'genealogy' });
  assert.equal(store.get().modelId, 'freud');
  assert.throws(() => store.set({ view: '../unsafe' }));
  assert.equal(readRoute('/modelos/?view=unknown').view, 'list');
});

test('missing coordinates cannot become artificial points at zero', () => {
  for (const model of [{ lat: null, lon: 5 }, { lat: '', lon: 5 }, { lat: ' ', lon: 5 }, { lat: 91, lon: 5 }, { lat: 0, lon: 0 }]) assert.equal(coordinates(model), null);
  assert.deepEqual(coordinates({ latitude: '0', longitude: '30' }), [0, 30]);
  assert.deepEqual(coordinates({ lat: 41.2, lng: 2.1 }), [41.2, 2.1]);
});

test('ascending and descending influences have the same direction and deduplicate', () => {
  assert.deepEqual(normalizeInfluences([
    { id: 'b', influenciasAscendentes: [{ id: 'a' }, 'b'], influenciasDescendentes: ['c'] },
    { id: 'a', influyeEn: ['b'] },
  ]), [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }]);
  assert.throws(() => normalizeInfluences({}));
});

const overlaps = (a, b, foot = 0) => a.x - a.w / 2 < b.x + b.w / 2 && a.x + a.w / 2 > b.x - b.w / 2 && a.y < b.y + b.h + foot && a.y + a.h + foot > b.y;
function assertApart(nodes, foot) {
  const list = [...nodes];
  list.forEach(([id, a], i) => list.slice(i + 1).forEach(([other, b]) => assert.equal(overlaps(a, b, foot), false, `${id} overlaps ${other}`)));
}

test('genealogy canvas uses a shared date axis without card overlaps or invented years', () => {
  const models = Array.from({ length: 30 }, (_, i) => ({ id: String(i), label: `Model ${i}`, year: 1900 + i % 8, grupo: i % 2 ? 'A' : 'B' }));
  const layout = layoutGenealogy([...models, { id: 'undated', label: 'No year', grupo: 'A' }]);
  assert.equal(layout.nodes.length, 30);
  for (const a of layout.nodes) for (const b of layout.nodes) {
    if (a.id === b.id) continue;
    if (a.year === b.year) assert.equal(a.y, b.y);
    const overlap = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
    assert.equal(overlap, false, `${a.id} overlaps ${b.id}`);
  }
});

test('each genealogy level and the canvas have their own address', () => {
  const store = createStore({ view: 'genealogy' });
  for (const tree of ['', 'canvas', 'school:Psicoanálisis', 'model:terapia-gestalt-perls-1951', 'lineage:x']) {
    const url = routeUrl('https://example.test/modelos/?view=genealogy&tree=old', { ...store.get(), tree });
    assert.equal(readRoute(url).tree, tree);
    assert.ok(!routeUrl(url, { ...store.get(), view: 'map', tree }).includes('tree='));
  }
});

test('genealogy planes keep the date order without overlaps or invented years', () => {
  const models = Array.from({ length: 40 }, (_, i) => ({ id: String(i), label: `Model ${i}`, year: 1900 + (i * 7) % 90, grupo: i % 2 ? 'A' : 'B' }));
  const graph = graphOf(models.slice(2).map((model, i) => ({ from: String(i), to: model.id })));
  const schools = schoolsOf([...models, { id: 'undated', label: 'No year', grupo: 'A' }]);
  assert.equal(schools.reduce((total, school) => total + school.nodes.length, 0), 40);
  for (const [width, height] of [[1440, 730], [940, 730], [390, 640]]) {
    const forest = forestScene(schools, { width, height, graph });
    assert.equal(forest.nodes.size, 40);
    assertApart(forest.nodes);
    const center = id => { const at = forest.nodes.get(id); return at.y + at.h / 2; };
    for (const a of models) for (const b of models) if (a.year < b.year) assert.ok(center(a.id) < center(b.id));
    for (const school of schools) {
      const scene = schoolScene(school, { width, height, graph });
      assertApart(scene.nodes, 36);
      for (const a of school.nodes) for (const b of school.nodes) {
        const ya = scene.nodes.get(a.id).y, yb = scene.nodes.get(b.id).y;
        if (a.year === b.year) assert.equal(ya, yb); else if (a.year < b.year) assert.ok(ya < yb);
      }
      for (const at of scene.nodes.values()) assert.ok(at.x - at.w / 2 >= 0 && at.x + at.w / 2 <= scene.width && at.y + at.h < scene.height);
    }
  }
});

test('a model tree fits its sources above and its followers below', () => {
  const up = Array.from({ length: 18 }, (_, i) => `up${i}`), down = Array.from({ length: 37 }, (_, i) => `down${i}`);
  for (const [width, height] of [[1440, 730], [940, 730], [390, 640]]) for (const [a, b] of [[up, down], [[], down], [up.slice(0, 1), []], [[], []]]) {
    const scene = modelScene('hero', a, b, { width, height }), hero = scene.nodes.get('hero');
    assert.equal(scene.nodes.size, a.length + b.length + 1);
    assertApart(scene.nodes, 34);
    for (const id of a) assert.ok(scene.nodes.get(id).bottom < hero.y);
    for (const id of b) assert.ok(scene.nodes.get(id).y > hero.bottom);
    for (const [id, at] of scene.nodes) assert.ok(at.x - at.w / 2 >= 0 && at.x + at.w / 2 <= width, `${id} fuera a ${width}`);
    // Las líneas de las filas de detrás no atraviesan ninguna foto.
    for (const path of scene.via.values()) for (const point of path) for (const at of scene.nodes.values()) assert.ok(Math.abs(point.x - at.x) >= at.w / 2 || point.y < at.y || point.y > at.y + at.h);
  }
});

test('photos keep their size when a tree is taller than the screen, which opens on the model', () => {
  const ids = n => Array.from({ length: n }, (_, i) => `n${n}-${i}`);
  for (const [width, height] of [[1440, 730], [940, 730], [390, 640]]) {
    const small = modelScene('hero', ids(2), ids(3), { width, height }), large = modelScene('hero', ids(30), ids(41), { width, height });
    assert.equal(small.nodes.get('n2-0').w, large.nodes.get('n30-0').w);
    assert.ok(large.height > height);
    assert.equal(openingScroll(small, 'absent', height), 0);
    const top = openingScroll(large, 'hero', height), hero = large.nodes.get('hero');
    assert.ok(hero.y >= top && hero.bottom <= top + height && top <= large.height - height);
  }
});

test('lineage follows influences at any distance and survives cycles', () => {
  const graph = graphOf([{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'b' }, { from: 'c', to: 'd' }]);
  assert.deepEqual([...lineage('c', graph).up].sort(), ['a', 'b']);
  assert.deepEqual([...lineage('a', graph).down].sort(), ['b', 'c', 'd']);
});

test('views share catalog and ficha cache; failed influence requests can retry', async () => {
  let reads = 0, fichas = 0;
  const models = [{ id: 'a', label: 'A', file: 'a.json' }, { id: 'b', label: 'B', lat: 40, lon: 2 }];
  const data = createAtlasData({
    models: () => models, filteredModels: () => [models[0]], loadCatalog: async () => {},
    mapModels: () => [models[1]],
    publicModel: async model => { fichas++; return { ...model, lat: 10, lon: 20 }; },
    readJson: async () => { reads++; if (reads === 1) throw new Error('offline'); return []; },
  });
  await Promise.all([data.locate(), data.locate()]);
  assert.equal(fichas, 1);
  assert.deepEqual(coordinates(data.filtered()[0]), [10, 20]);
  assert.deepEqual(data.mapFiltered().map(model => model.id), ['b']);
  assert.equal(models[0].lat, undefined, 'view enrichment does not mutate the canonical catalog');
  await assert.rejects(data.influences());
  await Promise.all([data.influences(), data.influences()]);
  assert.equal(reads, 2);
});

test('genealogy retains both directions, other schools and named external references', () => {
  const catalog = [
    { id: 'selected', label: 'Selected', grupo: 'A' },
    { id: 'ancestor', label: 'Ancestor', grupo: 'A' },
    { id: 'other-school', label: 'Other school', grupo: 'B' },
  ];
  const edges = normalizeInfluences([
    { id: 'selected', influenciasAscendentes: ['ancestor', 'external-1950'], influenciasDescendentes: ['other-school', 'named-reference'] },
    { id: 'other-school', influenciasAscendentes: ['selected'] },
  ]);
  const { all, edges: internal } = genealogyRelations(catalog, edges, new Map([['named-reference', 'Named external theory']]));
  assert.equal(all.selected.parent, 'ancestor');
  assert.deepEqual(all.selected.extAsc, ['External · 1950']);
  assert.deepEqual(all.selected.extDesc, ['Named external theory']);
  assert.deepEqual(internal.find(e => e.to === 'other-school'), { from: 'selected', to: 'other-school', fromS: 'A', toS: 'B' });
  assert.equal(internal.length, 2);
  assert.equal(catalog[0].extAsc, undefined, 'interaction metadata does not mutate shared models');
});

test('references without a profile keep the name written where they are cited', () => {
  const names = readInfluenceNames([
    { id: 'a', nombre: 'Model A', influenciasAscendentes: [{ id: 'teoria-campo-goldstein-1934', nombre: 'Teoría organísmica (Kurt Goldstein)' }, 'sin-nombre'] },
    { id: 'b', nombre: 'Model B', influenciasDescendentes: [{ id: 'a', nombre: 'Otro nombre' }] },
  ]);
  assert.equal(names.get('teoria-campo-goldstein-1934'), 'Teoría organísmica (Kurt Goldstein)');
  assert.equal(names.get('a'), 'Model A', 'the profile name wins');
  assert.equal(names.has('sin-nombre'), false);
});

test('references without a profile follow the interface language', async () => {
  const library = { readJson: async () => [{ id: 'a', nombre: 'Modelo', influyeEn: [{ id: 'b', nombre: 'Estoicismo' }, { id: 'c', nombre: 'Sin traducir' }] }] };
  let loaded = false;
  const names = await createAtlasData({ ...library, loadTaxonomies: async () => { loaded = true; }, influenceLabel: name => loaded && name === 'Estoicismo' ? 'Stoicism' : name }).influenceNames();
  assert.equal(names.get('b'), 'Stoicism');
  assert.equal(names.get('c'), 'Sin traducir');
});

test('influence names and edges reuse one in-flight data request', async () => {
  let reads = 0;
  const data = createAtlasData({ readJson: async () => { reads++; return [{ id: 'a', nombre: 'Theory A', influyeEn: ['b'] }]; } });
  const [edges, names] = await Promise.all([data.influences(), data.influenceNames()]);
  assert.deepEqual(edges, [{ from: 'a', to: 'b' }]);
  assert.equal(names.get('a'), 'Theory A');
  assert.equal(reads, 1);
});

test('the clean library URL opens the list; every view stays addressable', () => {
  const store = createStore({});
  assert.equal(routeUrl('https://example.test/modelos/', store.get()), '/modelos/');
  assert.equal(routeUrl('https://example.test/modelos/', { ...store.get(), view: 'map' }, '/en/models/'), '/en/models/?view=map');
  assert.equal(readRoute('/modelos/').view, 'list');
  assert.equal(readRoute('/modelos/').group, 'all');
  for (const view of ['list', 'chronology', 'network', 'map', 'genealogy']) {
    assert.equal(readRoute(routeUrl('/modelos/', { ...store.get(), view })).view, view);
  }
});

test('an open fiche in the list has its own address and filters stay out of it', () => {
  const state = { ...createStore({}).get(), group: 'school', target: 'Cognitivo', query: 'beck', modelId: 'terapia-cognitiva-beck' };
  const url = routeUrl('https://example.test/modelos/?group=school&target=Cognitivo&q=beck&open=x&theme=light', state, '/modelos/', '/modelos/escuelas/cognitivo/');
  assert.equal(url, '/modelos/terapia-cognitiva-beck?theme=light');
  assert.equal(readRoute(url).modelId, 'terapia-cognitiva-beck');
  assert.equal(routeUrl(url, state, '/en/models/'), '/en/models/terapia-cognitiva-beck?theme=light');
  assert.equal(readRoute('/modelos/?open=antiguo').modelId, 'antiguo', 'Los enlaces viejos siguen abriendo la ficha');
  assert.equal(readRoute('/modelos/index.html').modelId, '');
  assert.equal(readRoute('/en/models/schools/cognitivo/').modelId, '');
});

test('school routes open the filtered app', () => {
  const route = readRoute('/modelos/escuelas/psicoanalisis/');
  assert.equal(route.schoolId, 'psicoanalisis');
  assert.equal(route.target, 'psicoanalisis');
  assert.equal(route.modelId, '');
  assert.equal(routeUrl('/modelos/escuelas/psicoanalisis/', route, '/modelos/', '/modelos/escuelas/psicoanalisis/'), '/modelos/escuelas/psicoanalisis/');
});

test('the timeline keeps its own schools in the URL, one or several', () => {
  const state = { ...createStore({}).get(), view: 'chronology', group: 'school', target: 'Humanista', schools: 'humanista,sistemico' };
  const url = routeUrl('https://example.test/modelos/', state, '/modelos/', '/modelos/escuelas/humanista/');
  assert.equal(url, '/modelos/?view=chronology&schools=humanista,sistemico');
  assert.equal(readRoute(url).schools, 'humanista,sistemico');
  assert.equal(routeUrl(url, { ...state, view: 'list' }, '/modelos/', '/modelos/escuelas/humanista/'), '/modelos/escuelas/humanista/');
});

test('timeline schools: the first one isolates, the rest add up, none or all means everything', () => {
  const all = ['a', 'b', 'c'];
  assert.deepEqual(toggleSchool([], 'b', all), ['b']);
  assert.deepEqual(toggleSchool(['b'], 'a', all), ['a', 'b']);
  assert.deepEqual(toggleSchool(['a', 'b'], 'c', all), []);
  assert.deepEqual(toggleSchool(['b'], 'b', all), []);
  assert.deepEqual(toggleSchool(['b'], '', all), []);
});

test('the timeline places every model once, in order, without overlaps', () => {
  const years = [1896, 1951, 1951, 1953, 1955, 1958, 1959, 1967, 1967, null];
  const models = years.map((year, i) => ({ id: `m${i}`, label: `M${i}`, year, grupo: i % 2 ? 'A' : 'B', importance: i === 8 ? 3 : 1 })).reverse();
  const { decades, range } = arrange(models, model => model.id === 'm3');
  assert.deepEqual(range, [1896, 1967]);
  assert.deepEqual(decades.map(item => item.decade), [1890, 1950, 1960, null]);
  assert.equal(decades[1].gap, 55, 'El hueco entre décadas se cuenta desde el último modelo');
  assert.deepEqual(decades.flatMap(item => item.items).map(item => item.model.id), models.map(item => item.id).reverse());
  assert.deepEqual(decades[2].items.map(item => item.wide), [false, true], 'Sin obra de referencia, la más importante de la década');
  for (const { items } of decades) {
    const taken = new Set();
    for (const { wide, side, row } of items) for (const cell of wide ? [`${row}/0`, `${row}/1`] : [`${row}/${side}`, `${row + 1}/${side}`]) {
      assert.ok(!taken.has(cell), `${cell} ocupada dos veces`); taken.add(cell);
    }
  }
});
