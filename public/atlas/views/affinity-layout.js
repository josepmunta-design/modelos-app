// Matemática de la Red de afinidades. Sin DOM, con pruebas.

// Reglas de la red original, tal cual: resortes por semejanza, repulsión, choque,
// atracción al baricentro de los polos y rechazo de los que no se trabajan. El
// cielo de modelos se coloca con ellas. La red original entera sigue en
// `renderNetworkGraph` (legacy/library.js) y se abre con «Red completa».
export const CLASSIC = Object.freeze({
  poleRadius: 490, minSimilarity: .54, linksPerNode: 4,
  linkDistance: w => 126 - w * 42, linkStrength: w => .09 + w * .16,
  charge: -74, collide: 14, pull: .2, repelRadius: 310, repel: .3,
  alpha: .95, alphaDecay: .028, velocity: .6,
});

export const poleAngle = (index, total) => index / total * Math.PI * 2 - Math.PI / 2;

function cosine(a, b) {
  let dot = 0, x = 0, y = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; }
  return x && y ? dot / Math.sqrt(x * y) : 0;
}

// Coincidencia, de 0 a 1. En procesos, cuánto se acercan sus niveles (1: idénticos en
// los ocho). En dimensiones, qué parte del peso reparten igual, como en el comparador.
export function coincidence(kind, a, b) {
  if (kind === 'dimension') return a.reduce((sum, value, i) => sum + Math.min(value, b[i]), 0);
  return 1 - a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / (a.length * 4);
}
// Qué parte del trabajo de un modelo se lleva un proceso o una dimensión.
export function shareOf(values, index) {
  const total = values.reduce((sum, value) => sum + value, 0);
  return total ? values[index] / total : 0;
}
// Hacia qué polo se inclina un perfil respecto a otro: lo que más trabaja tira de él.
export function leaning(from, to, skip = -1) {
  let x = 0, y = 0;
  const total = to.length, gaps = to.map((value, i) => i === skip ? 0 : value - from[i]);
  const mean = gaps.reduce((sum, gap) => sum + gap, 0) / total;
  gaps.forEach((gap, i) => { if (i === skip) return; x += Math.cos(poleAngle(i, total)) * (gap - mean); y += Math.sin(poleAngle(i, total)) * (gap - mean); });
  return Math.hypot(x, y) < 1e-9 ? null : Math.atan2(y, x);
}

// «Fronteras» reúne prácticas controvertidas o dañinas. Un perfil parecido no las hace
// equivalentes a una terapia, así que no se ofrecen como afines si nadie las ha pedido.
export const FRONTIER = 'Fronteras';
export const offered = (rows, asked = false) => asked ? rows : rows.filter(row => row.model.grupo !== FRONTIER);

export function nearest(kind, focus, rows, count) {
  return rows.filter(row => row.id !== focus.id)
    .map(row => ({ row, value: coincidence(kind, focus.values, row.values), tie: cosine(focus.values, row.values) }))
    .sort((a, b) => b.value - a.value || b.tie - a.tie || (a.row.id < b.row.id ? -1 : 1)).slice(0, count);
}
// Los que más peso dan a un proceso, siempre que lo trabajen de verdad.
export function devoted(kind, index, rows, count = Infinity) {
  const enough = values => kind === 'dimension' ? values[index] >= .2 : values[index] >= 2.5;
  return rows.filter(row => enough(row.values)).map(row => ({ row, value: shareOf(row.values, index) }))
    .sort((a, b) => b.value - a.value || b.row.values[index] - a.row.values[index] || (a.row.id < b.row.id ? -1 : 1)).slice(0, count);
}
// En qué se parecen y en qué se separan dos perfiles: índices, de más a menos.
export function contrast(kind, a, b) {
  const strong = kind === 'dimension' ? .15 : 2.5, apart = kind === 'dimension' ? .08 : 1;
  const index = a.map((_, i) => i);
  return {
    shared: index.filter(i => Math.min(a[i], b[i]) >= strong && Math.abs(a[i] - b[i]) < apart).sort((i, j) => Math.min(a[j], b[j]) - Math.min(a[i], b[i])).slice(0, 3),
    apart: index.filter(i => Math.abs(a[i] - b[i]) >= apart).sort((i, j) => Math.abs(a[j] - b[j]) - Math.abs(a[i] - b[i])).slice(0, 3),
  };
}

function hash(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// El cielo: la simulación original hasta que se asienta. Devuelve posiciones en las
// que 1 es la distancia del centro a un polo. Mismos datos, mismo cielo.
export function sky(kind, rows) {
  const total = rows[0]?.values.length || 0, R = CLASSIC.poleRadius, size = rows.length;
  const poles = Array.from({ length: total }, (_, i) => [Math.cos(poleAngle(i, total)) * R, Math.sin(poleAngle(i, total)) * R]);
  const weights = rows.map(({ values }) => values.map(value => Math.max(0, Math.min(1, kind === 'dimension' ? value : value / 4))));
  const nodes = rows.map(({ id }, n) => {
    const seed = hash(String(id)), angle = seed % 360 / 180 * Math.PI, jitter = 16 + seed % 9 * 2.2;
    let tx = 0, ty = 0, sum = 0;
    weights[n].forEach((w, i) => { tx += poles[i][0] * w; ty += poles[i][1] * w; sum += w; });
    tx = (sum ? tx / sum : 0) + Math.cos(angle) * jitter; ty = (sum ? ty / sum : 0) + Math.sin(angle) * jitter;
    return { x: tx, y: ty, vx: 0, vy: 0, tx, ty };
  });
  settle(nodes, weights, poles);
  return new Map(rows.map((row, n) => [row.id, { x: nodes[n].x / R, y: nodes[n].y / R }]));
}

// La física original. Con `axis`, la posición horizontal es una medida y no se mueve:
// los resortes y los choques solo ordenan en vertical.
function settle(nodes, weights, poles = [], axis = false) {
  const size = nodes.length, keep = new Map(), best = nodes.map(() => []);
  for (let i = 0; i < size; i++) for (let j = i + 1; j < size; j++) {
    const w = cosine(weights[i], weights[j]);
    if (w >= CLASSIC.minSimilarity) { const link = { i, j, w }; best[i].push(link); best[j].push(link); }
  }
  for (const list of best) for (const link of list.sort((a, b) => b.w - a.w).slice(0, CLASSIC.linksPerNode)) keep.set(link.i * size + link.j, link);
  const links = [...keep.values()], degree = new Array(size).fill(0);
  for (const { i, j } of links) { degree[i]++; degree[j]++; }

  for (let alpha = CLASSIC.alpha; alpha > .001; alpha -= alpha * CLASSIC.alphaDecay) {
    for (const { i, j, w } of links) {
      const a = nodes[i], b = nodes[j];
      let dx = b.x + b.vx - a.x - a.vx || 1e-6, dy = b.y + b.vy - a.y - a.vy || 1e-6;
      const d = Math.hypot(dx, dy), pull = (d - CLASSIC.linkDistance(w)) / d * alpha * CLASSIC.linkStrength(w), bias = degree[i] / (degree[i] + degree[j]);
      dx *= pull; dy *= pull;
      b.vx -= dx * bias; b.vy -= dy * bias; a.vx += dx * (1 - bias); a.vy += dy * (1 - bias);
    }
    for (let i = 0; i < size; i++) for (let j = i + 1; j < size; j++) {
      const a = nodes[i], b = nodes[j], dx = b.x - a.x || 1e-6, dy = b.y - a.y || 1e-6, d2 = dx * dx + dy * dy;
      const push = CLASSIC.charge * alpha / Math.max(d2, 1), d = Math.sqrt(d2);
      a.vx += dx * push; a.vy += dy * push; b.vx -= dx * push; b.vy -= dy * push;
      const near = CLASSIC.collide * 2 - d;
      if (near > 0) { const k = near / d / 2; a.vx -= dx * k; a.vy -= dy * k; b.vx += dx * k; b.vy += dy * k; }
    }
    let mx = 0, my = 0;
    nodes.forEach((node, n) => {
      node.vx += (node.tx - node.x) * CLASSIC.pull * alpha; node.vy += (node.ty - node.y) * CLASSIC.pull * alpha;
      poles.forEach(([px, py], i) => {
        const low = 1 - weights[n][i], dx = node.x - px, dy = node.y - py, d = Math.hypot(dx, dy) || 1e-6;
        if (low <= .08 || d > CLASSIC.repelRadius) return;
        const push = alpha * CLASSIC.repel * low * low * (CLASSIC.repelRadius - d) / CLASSIC.repelRadius / d;
        node.vx += dx * push; node.vy += dy * push;
      });
      if (axis) node.vx = 0;
      node.x += node.vx *= CLASSIC.velocity; node.y += node.vy *= CLASSIC.velocity;
      mx += node.x / size; my += node.y / size;
    });
    for (const node of nodes) { if (!axis) node.x -= mx; node.y -= my; }
  }
}

const mean = list => list[0].map((_, i) => list.reduce((sum, values) => sum + values[i], 0) / list.length);
const shares = values => values.map((_, i) => shareOf(values, i));
// Unas escuelas frente a otras: los polos son ellas. Cada escuela es el reparto medio de
// sus modelos y cada modelo se compara con esas medias, la suya sin contarse a sí mismo.
// Con dos, `t` es la medida exacta: 0, igual de cerca de ambas; -0,5 y 0,5, la media de cada una.
// `crossers` son, de cada escuela, los que más se acercan a otra, y `why`, lo que los acerca.
export function versus(rows, groups, groupOf) {
  const items = rows.map(row => ({ row, group: groups.indexOf(groupOf(row)), share: shares(row.values) })).filter(item => item.group >= 0);
  const members = groups.map((_, g) => items.filter(item => item.group === g)), centres = members.map(list => mean(list.map(item => item.share)));
  const total = centres[0].length, gap2 = (a, b) => a.reduce((sum, value, i) => sum + (value - b[i]) ** 2, 0);
  const traits = centres.map((centre, g) => {
    const rest = mean(centres.filter((_, other) => other !== g));
    return centre.map((value, i) => [i, value - rest[i]]).filter(([, gap]) => gap > .012).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([i]) => i);
  });
  let spread = 0, pairs = 0;
  centres.forEach((a, i) => centres.slice(i + 1).forEach(b => { spread += gap2(a, b); pairs++; }));
  spread = spread / pairs || 1e-6;
  for (const item of items) {
    const own = members[item.group].length > 1 ? mean(members[item.group].filter(other => other !== item).map(other => other.share)) : centres[item.group];
    const around = centres.map((centre, g) => g === item.group ? own : centre), far = around.map(centre => gap2(item.share, centre));
    item.other = far.reduce((best, value, g) => g !== item.group && (best < 0 || value < far[best]) ? g : best, -1);
    // Cuánto se inclina hacia la otra escuela, en unidades de la distancia entre las dos.
    const other = around[item.other], between = gap2(own, other) || 1e-6;
    item.lean = (far[item.group] - far[item.other]) / between / 2;
    item.why = item.share.reduce((best, value, i) => { const pull = (value - own[i]) * (other[i] - own[i]); return value > own[i] && pull > best.pull ? { i, pull } : best; }, { i: -1, pull: 0 }).i;
    if (groups.length === 2) item.t = item.group ? -item.lean : item.lean;
    else { const w = far.map(value => Math.exp(-value / spread * 2.4)), sum = w.reduce((a, b) => a + b, 0) || 1; item.pull = w.map(value => value / sum); }
  }
  const quota = groups.length === 2 ? 3 : groups.length === 3 ? 2 : 1;
  const crossers = new Set(members.flatMap(list => [...list].sort((a, b) => b.lean - a.lean).slice(0, Math.min(quota, Math.ceil(list.length / 2)))));
  const R = CLASSIC.poleRadius, reach = Math.max(1, ...items.map(item => Math.abs(item.t || 0)));
  const nodes = items.map(item => {
    const seed = hash(String(item.row.id));
    if (groups.length === 2) return { x: item.t / reach * R, y: (seed % 200 - 100) * 1.6, vx: 0, vy: 0, tx: 0, ty: 0 };
    let tx = 0, ty = 0;
    item.pull.forEach((w, g) => { tx += Math.cos(poleAngle(g, groups.length)) * R * w; ty += Math.sin(poleAngle(g, groups.length)) * R * w; });
    return { x: tx + seed % 13 - 6, y: ty + seed % 11 - 5, vx: 0, vy: 0, tx, ty };
  });
  for (const node of nodes) node.tx = groups.length === 2 ? node.x : node.tx;
  settle(nodes, items.map(item => { const top = Math.max(...item.share) || 1; return item.share.map(value => value / top); }), [], groups.length === 2);
  // En vertical solo importa el orden que deja la física: se reparte por todo el alto.
  const order = nodes.map((_, n) => n).sort((a, b) => nodes[a].y - nodes[b].y), level = new Map(order.map((n, i) => [n, order.length > 1 ? i / (order.length - 1) * 2 - 1 : 0]));
  items.forEach((item, n) => { item.x = nodes[n].x / R; item.y = groups.length === 2 ? level.get(n) : nodes[n].y / R; item.crosses = crossers.has(item); });
  return { items, traits, reach, total };
}

// Reparte cajas sin que se pisen, por orden de importancia. Con `axis` solo se mueven en
// vertical, porque la horizontal es la medida. `fixed` es lo que ya ocupa sitio. Lo que no cabe se queda en su punto, sin rótulo.
export function pack(boxes, { left, top, right, bottom }, axis = false, fixed = []) {
  const taken = [...fixed];
  return boxes.map(box => {
    const fits = (x, y) => x >= left && y >= top && x + box.width <= right && y + box.height <= bottom && !taken.some(other => x < other.x + other.width && other.x < x + box.width && y < other.y + other.height && other.y < y + box.height);
    for (let step = 0; step < 130; step++) {
      const far = step * 5, turns = !step ? [0] : axis ? [Math.PI / 2, -Math.PI / 2] : Array.from({ length: 12 }, (_, i) => i / 6 * Math.PI);
      if (!axis && far > 150) break;
      // `alt`: el mismo rótulo, al otro lado de su punto.
      for (const turn of turns) for (const start of box.alt === undefined ? [box.x] : [box.x, box.alt]) {
        const x = start + (axis ? 0 : Math.cos(turn) * far), y = box.y + Math.sin(turn) * far;
        if (fits(x, y)) { taken.push({ x, y, width: box.width, height: box.height }); return { x, y, fits: true, flip: start !== box.x }; }
      }
    }
    return { x: box.x, y: Math.max(top, Math.min(bottom - box.height, box.y)), fits: false };
  });
}

// Órbitas: la distancia al centro es exacta. El ángulo se acerca todo lo posible al
// pedido y solo cede para que dos fotos no se pisen.
export function orbit(items, { width, height, node, centre, margin = 8 }) {
  const rx = (width - node.width) / 2 - margin, ry = (height - node.height) / 2 - margin;
  // El anillo más pequeño rodea la foto del centro sin tocar sus esquinas.
  const inner = Math.min(.76, Math.hypot(((centre.width + node.width) / 2 + margin) / rx, ((centre.height + node.height) / 2 + margin) / ry));
  const reach = t => inner + (1 - inner) * Math.max(0, Math.min(1, t));
  const at = (t, angle) => ({ x: Math.cos(angle) * rx * reach(t), y: Math.sin(angle) * ry * reach(t) });
  const boxes = [{ x: 0, y: 0, width: centre.width, height: centre.height }];
  const overlap = (point, box) => {
    const x = (node.width + box.width) / 2 + margin - Math.abs(point.x - box.x), y = (node.height + box.height) / 2 + margin - Math.abs(point.y - box.y);
    return x > 0 && y > 0 ? x * y : 0;
  };
  const placed = items.map(({ t, angle }) => {
    let best = null;
    for (let step = 0; step <= 60 && best?.cost !== 0; step++) for (const sign of step ? [1, -1] : [1]) {
      const turned = angle + sign * step * Math.PI / 60, point = at(t, turned), cost = boxes.reduce((sum, box) => sum + overlap(point, box), 0);
      if (!best || cost < best.cost) best = { ...point, angle: turned, cost };
    }
    boxes.push({ x: best.x, y: best.y, width: node.width, height: node.height });
    return best;
  });
  return { rx, ry, reach, placed };
}
// Dónde rotular un anillo sin tapar ninguna foto.
export function ringLabel({ rx, ry, reach, placed }, t, node, taken = []) {
  let best = null;
  for (let step = 0; step < 72; step++) {
    const angle = Math.PI / 2 + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * Math.PI / 36;
    const point = { x: Math.cos(angle) * rx * reach(t), y: Math.sin(angle) * ry * reach(t) };
    const room = Math.min(...placed.map(item => Math.max(Math.abs(item.x - point.x) - node.width / 2 - 26, Math.abs(item.y - point.y) - node.height / 2 - 12)), ...taken.map(item => Math.max(Math.abs(item.x - point.x) - 52, Math.abs(item.y - point.y) - 22)), 1e3);
    if (room > 2) return point;
    if (!best || room > best.room) best = { ...point, room };
  }
  return best;
}
