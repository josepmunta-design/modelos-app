import { modelYear } from '../data.js';

/*
 * Los tres planos de la Genealogía, como geometría pura: todos los árboles, el
 * árbol de una escuela y el de un modelo. Cada plano se calcula para la pantalla
 * que hay, y dice de cada nodo su centro (x), su borde superior (y), el tamaño de
 * la foto (w, h) y dónde sale la línea hacia abajo (bottom).
 */

export const FIRST_YEAR = 1890;
const ORDER = ['psicoanalisis', 'conductismo', 'cognitivo', 'humanista', 'sistemico', 'constructivista', 'integrativo'];
const rank = label => {
  const i = ORDER.indexOf(label.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase());
  return i < 0 ? 99 : i;
};
const sum = list => list.reduce((total, value) => total + value, 0);

// Escuelas en su orden, con sus modelos fechados. Sin año no hay sitio en el eje: no se inventa.
export function schoolsOf(models) {
  const groups = new Map();
  for (const model of models) {
    const year = modelYear(model);
    if (!(year >= FIRST_YEAR)) continue;
    const label = model.grupo || '—';
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push({ ...model, year });
  }
  return [...groups].sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([label, nodes]) => ({ label, nodes, from: Math.min(...nodes.map(n => n.year)), to: Math.max(...nodes.map(n => n.year)) }));
}

// Reparte los nodos en carriles alrededor del tronco. Un carril se reutiliza
// cuando el nodo anterior ya ha dejado sitio; entre los libres gana el más
// cercano a quienes influyen en el modelo, para que las ramas se crucen poco.
export function braid(nodes, { yOf, clear, graph }) {
  const held = new Map([[0, -Infinity]]), lane = new Map();
  const weight = node => graph.children(node.id).length;
  for (const node of [...nodes].sort((a, b) => a.year - b.year || weight(b) - weight(a) || a.label.localeCompare(b.label))) {
    const y = yOf(node.year), parents = graph.parents(node.id).filter(id => lane.has(id)).map(id => lane.get(id));
    const target = parents.length ? sum(parents) / parents.length : 0;
    let best = null;
    for (const [index, last] of held) {
      if (y - last < clear) continue;
      const cost = Math.abs(index - target) + Math.abs(index) * .4;
      if (!best || cost < best.cost) best = { index, cost };
    }
    const used = [...held.keys()], low = Math.min(...used), high = Math.max(...used);
    const index = best ? best.index : -low === high ? (target < 0 ? low - 1 : high + 1) : -low < high ? low - 1 : high + 1;
    held.set(index, y); lane.set(node.id, index);
  }
  const used = [...held.keys()];
  return { lane, low: Math.min(...used), high: Math.max(...used), count: used.length };
}

const decades = (from, to, yOf) => {
  const list = [];
  for (let year = Math.ceil(from / 10) * 10; year <= to; year += 10) list.push({ year, y: yOf(year) });
  return list;
};

// Plano general: todos los árboles a la vez. El tamaño del punto dice en cuántos modelos influye.
const FOREST_HEIGHT = 900; // con menos, los puntos de las décadas llenas se amontonan
export const dotSize = children => 7 + Math.min(13, Math.sqrt(children) * 2.7);
export function forestScene(schools, { width, height, graph }) {
  const top = 74, bottom = 26, axis = 46, last = Math.max(2020, ...schools.map(school => school.to)), tall = Math.max(height, FOREST_HEIGHT);
  // La mitad del alto se reparte por igual entre las décadas; la otra, según sus modelos.
  const all = { from: FIRST_YEAR, to: last, nodes: schools.flatMap(school => school.nodes) }, room = tall - top - bottom;
  const loose = decadeAxis(all, 0, room / 2 / ((last - FIRST_YEAR) / 10), room / 2 / Math.max(1, all.nodes.length)), yOf = year => top + loose(year) * room / loose(last);
  const columns = schools.map(school => ({ school, ...braid(school.nodes, { yOf, clear: 19, graph }) }));
  const needs = columns.map(column => Math.max(86, column.count * 17 + 16));
  const plane = Math.max(width, axis + sum(needs) * .72 + 12), stretch = (plane - axis - 12) / sum(needs);
  const nodes = new Map(), areas = [];
  let left = axis;
  columns.forEach(({ school, lane, low, high, count }, i) => {
    const area = needs[i] * stretch, gap = Math.min(30, (area - 14) / count), center = left + area / 2 - (low + high) / 2 * gap;
    for (const node of school.nodes) {
      const size = dotSize(graph.children(node.id).length), y = yOf(node.year) - size / 2;
      nodes.set(node.id, { x: center + lane.get(node.id) * gap, y, w: size, h: size, bottom: y + size });
    }
    areas.push({ label: school.label, x: left, width: area, trunk: Math.max(area / 2, center), y: yOf(school.from) - 23 });
    left += area;
  });
  // Nombre junto al modelo más influyente de cada escuela, solo si no pisa nada.
  const boxes = [...nodes.values()].map(at => [at.x - at.w / 2 - 2, at.y - 2, at.x + at.w / 2 + 2, at.bottom + 2])
    .concat(areas.map(area => [area.x, area.y - 44, area.x + area.width, area.y + 2]));
  const hubs = [];
  for (const { nodes: list } of schools) {
    const hub = [...list].sort((a, b) => graph.children(b.id).length - graph.children(a.id).length)[0], at = nodes.get(hub.id);
    if (graph.children(hub.id).length < 5) continue;
    const label = hub.templabel || hub.label, long = label.length * 6.1 + 10, y = at.y + at.h / 2;
    for (const x of [at.x + at.w / 2 + 5, at.x - at.w / 2 - 5 - long]) {
      const box = [x, y - 8, x + long, y + 8];
      if (x < axis || x + long > plane || boxes.some(b => b[0] < box[2] && b[2] > box[0] && b[1] < box[3] && b[3] > box[1])) continue;
      boxes.push(box); hubs.push({ label, x, y }); break;
    }
  }
  return { kind: 'forest', nodes, areas, hubs, years: decades(FIRST_YEAR, last, yOf), width: plane, height: tall };
}

// Eje por décadas: cada una ocupa según los modelos que tiene, y dentro de ella los
// años van a su distancia. Así no quedan pantallas vacías ni se amontonan las fotos.
function decadeAxis(school, top, base, each) {
  const first = Math.floor(school.from / 10) * 10, starts = [];
  let y = 0;
  for (let decade = first; decade <= school.to + 10; decade += 10) {
    starts.push(y);
    y += base + each * school.nodes.filter(node => node.year >= decade && node.year < decade + 10).length;
  }
  const at = year => { const i = Math.floor((year - first) / 10); return starts[i] + (starts[i + 1] - starts[i]) * (year - first - i * 10) / 10; };
  const origin = at(school.from);
  return year => top + at(year) - origin;
}

// Plano de escuela: el árbol entero con sus fotos, en los carriles que caben a lo
// ancho; si es largo, se recorre hacia abajo.
export function schoolScene(school, { width, height, graph, lines = () => 2 }) {
  const phone = width < 640, tile = phone ? 78 : width < 1100 ? 124 : 140, h = tile * 9 / 16, name = 40;
  const axis = phone ? 34 : 64, gap = phone ? 10 : 24, clear = h + name + (phone ? 28 : 58), top = phone ? 124 : 140, foot = h + name + 34;
  const room = Math.max(1, Math.floor((width - axis - 12 + gap) / (tile + gap)));
  let lanes, yOf;
  for (let each = clear / room * .8, base = 34; ; each *= 1.07, base *= 1.02) {
    yOf = decadeAxis(school, top, base, each);
    lanes = braid(school.nodes, { yOf, clear, graph });
    if (lanes.count <= room || each > clear * (phone ? .9 : 1.4)) break;
  }
  const free = (height - top - foot) / Math.max(1, yOf(school.to) - top);
  if (free > 1) { const tight = yOf; yOf = year => top + (tight(year) - top) * free; }
  const plane = Math.max(width, axis + lanes.count * (tile + gap) + 12);
  const spread = Math.min(tile + gap + 50, (plane - axis - 12) / lanes.count);
  const center = axis + (plane - axis) / 2 - (lanes.low + lanes.high) / 2 * spread;
  const nodes = new Map();
  for (const node of school.nodes) {
    const y = yOf(node.year);
    nodes.set(node.id, { x: center + lanes.lane.get(node.id) * spread, y, w: tile, h, bottom: y + h + 8 + lines(node.id, tile) * 16.5 });
  }
  return { kind: 'school', label: school.label, nodes, areas: [], years: decades(school.from, school.to, yOf), width: plane, height: Math.max(height, yOf(school.to) + foot) };
}

// Plano de modelo: arriba, de dónde viene; abajo, en quién influye. `up` y `down`
// llegan ordenados por escuela; se reparten por columnas para que cada escuela
// quede junta, y las filas se intercalan para que las líneas pasen entre fotos.
export function modelScene(id, up, down, { width, height, lines = () => 2 }) {
  const phone = width < 640, side = phone ? 14 : 40, name = 38, usable = width - side * 2;
  const heroW = phone ? 208 : Math.min(300, Math.max(220, width * .21)), heroH = heroW * 9 / 16, heroText = phone ? 122 : 0;
  // Las fotos no se encogen para caber a lo alto: si hay muchas filas, se recorre.
  const tile = phone ? 124 : width < 1100 ? 156 : 176, gap = phone ? 14 : 30, air = phone ? 30 : 44, cell = tile * 9 / 16 + name + air;
  const perRow = Math.max(1, Math.floor((usable + gap) / (tile + gap) - .5)), rowsOf = count => Math.ceil(count / perRow);
  const label = phone ? 26 : 24, link = phone ? 60 : 92;
  const above = up.length ? label + rowsOf(up.length) * cell - air + link : phone ? 20 : 34;
  const total = above + heroH + heroText + (down.length ? link + label + rowsOf(down.length) * cell : 40);
  const spare = Math.max(0, height - total) / 2, heroY = above + spare, nodes = new Map(), via = new Map();
  const place = (ids, startY, upward) => {
    const rows = rowsOf(ids.length); if (!rows) return;
    const columns = Math.ceil(ids.length / rows), step = Math.min(tile + gap + 34, usable / (columns + (rows > 1 ? .5 : 0)));
    const h = tile * 9 / 16, left = width / 2 - (columns - 1 + (rows > 1 ? .5 : 0)) * step / 2;
    ids.forEach((item, i) => {
      const column = Math.floor(i / rows), row = i % rows;
      // En una columna incompleta la fila más cercana al modelo se llena primero.
      const line = upward ? rows - 1 - row : row, x = left + (column + (line % 2 ? .5 : 0)) * step, y = startY + line * cell;
      // Sin foto ni ficha, el nombre ocupa la tarjeta y el hueco del título.
      const rowsOfText = lines(item, tile), full = rowsOfText ? h : h + name;
      nodes.set(item, { x, y, w: tile, h: full, bottom: y + full + (rowsOfText ? 8 + rowsOfText * 16.5 : 0) });
      // Entre el modelo y las filas de detrás, la línea pasa por los huecos.
      const path = [], between = upward ? rows - 1 - line : line;
      for (let k = 0; k < between; k++) {
        const passed = upward ? rows - 1 - k : k, sameSide = passed % 2 === line % 2;
        path.push({ x: x + (sameSide ? (x < width / 2 ? .5 : -.5) * step : 0), y: startY + passed * cell + (h + name) / 2, run: (h + name) / 2 });
      }
      via.set(item, upward ? path.reverse() : path);
    });
  };
  place(up, spare + label, true);
  nodes.set(id, { x: width / 2, y: heroY, w: heroW, h: heroH, bottom: heroY + heroH + heroText });
  place(down, heroY + heroH + heroText + link + label, false);
  return { kind: 'model', id, nodes, via, areas: [], years: [], width, height: Math.max(height, total), hero: { y: heroY, w: heroW, h: heroH }, upY: spare + label, downY: heroY + heroH + heroText + link + label };
}

// Hasta dónde bajar al abrir un plano más alto que la pantalla: nada si el modelo
// ya se ve entero desde arriba; si no, hasta dejarlo en el centro.
export function openingScroll(scene, id, height) {
  const at = scene.nodes.get(id);
  if (!at || at.bottom + 40 <= height) return 0;
  return Math.max(0, Math.min(scene.height - height, (at.y + at.bottom - height) / 2));
}

// Todo lo que lleva a un modelo y todo lo que sale de él, a cualquier distancia.
export function lineage(id, graph) {
  const reach = next => {
    const seen = new Set(), queue = [id];
    while (queue.length) for (const other of next(queue.shift())) if (other !== id && !seen.has(other)) { seen.add(other); queue.push(other); }
    return seen;
  };
  return { up: reach(graph.parents), down: reach(graph.children) };
}

export function graphOf(edges) {
  const up = new Map(), down = new Map(), add = (map, key, value) => { if (!map.has(key)) map.set(key, []); if (!map.get(key).includes(value)) map.get(key).push(value); };
  for (const { from, to } of edges) if (from !== to) { add(up, to, from); add(down, from, to); }
  return { parents: id => up.get(id) || [], children: id => down.get(id) || [] };
}

export function externalLabel(id) {
  const match = /[-_](1[89]\d\d|20\d\d)$/.exec(id);
  const label = (match ? id.slice(0, match.index) : id).replace(/[-_]+/g, ' ').trim();
  return label.charAt(0).toUpperCase() + label.slice(1) + (match ? ' · ' + match[1] : '');
}

// Classify against the complete shared catalog, never just the filtered canvas.
// This retains cross-school navigation and references outside the model library.
export function genealogyRelations(models, edges, names = new Map()) {
  const all = Object.fromEntries(models.map(model => [model.id, { ...model, _school: model.grupo,
    tl: model.templabel || '', aut: model.autores || '', extAsc: [], extDesc: [], asc: [] }]));
  const internal = [];
  for (const edge of edges) {
    const from = all[edge.from], to = all[edge.to];
    if (from && to) { internal.push({ ...edge, fromS: from._school, toS: to._school }); to.asc.push(from.id); }
    else if (to) to.extAsc.push(names.get(edge.from) || externalLabel(edge.from));
    else if (from) from.extDesc.push(names.get(edge.to) || externalLabel(edge.to));
  }
  for (const node of Object.values(all)) {
    node.parent = node.asc.find(id => all[id]._school === node._school) || null;
    node.extAsc = [...new Set(node.extAsc)]; node.extDesc = [...new Set(node.extDesc)];
  }
  return { all, edges: internal };
}
