// Reglas comunes de los juegos: azar con semilla, progreso, parecidos y caminos.
// Sin DOM, con pruebas (scripts/juegos.test.mjs).

export function hash(text) {
  let h = 2166136261;
  for (const char of String(text)) { h ^= char.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// Mismo texto, misma partida: así el reto del día es igual para todo el mundo.
export function random(seed) {
  let a = hash(seed);
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function shuffle(list, rng = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
export function pick(list, count, weight = () => 1, rng = Math.random) {
  const pool = [...list], out = [];
  while (pool.length && out.length < count) {
    const weights = pool.map(item => Math.max(0, weight(item))), total = weights.reduce((a, b) => a + b, 0);
    let at = rng() * total, i = 0;
    while (i < pool.length - 1 && (at -= weights[i]) >= 0) i++;
    out.push(...pool.splice(i, 1));
  }
  return out;
}

// ---- Días y rachas ----
export const FIRST_DAY = '2026-12-28';
export const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const serial = key => Math.round(Date.UTC(...key.split('-').map((n, i) => i === 1 ? n - 1 : +n)) / 864e5);
export const dayNumber = key => serial(key) - serial(FIRST_DAY) + 1;
export function streak(days, today) {
  const played = new Set(Object.keys(days).filter(key => Object.keys(days[key]).length).map(serial));
  let at = serial(today), count = 0;
  // Si hoy aún no se ha jugado, la racha de ayer sigue viva.
  if (!played.has(at)) at--;
  while (played.has(at)) { count++; at--; }
  return count;
}

// ---- Lo aprendido ----
export const EMPTY = { v: 1, m: {}, d: {}, best: {}, boards: [], sound: true };
export function readProgress(text) {
  try {
    const saved = JSON.parse(text);
    if (saved?.v !== 1) return structuredClone(EMPTY);
    const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    return { ...structuredClone(EMPTY), ...saved, m: object(saved.m), d: object(saved.d), best: object(saved.best), boards: Array.isArray(saved.boards) ? saved.boards : [] };
  } catch { return structuredClone(EMPTY); }
}
// De 0 (a oscuras) a 3 (encendido del todo). Fallar no apaga: hace que vuelva a salir antes.
export const light = entry => Math.min(3, entry?.[0] || 0);
export function learn(progress, id, right) {
  const [hits = 0, misses = 0] = progress.m[id] || [];
  const before = light(progress.m[id]);
  progress.m[id] = right ? [hits + 1, Math.max(0, misses - 1)] : [hits, misses + 1];
  return light(progress.m[id]) - before;
}
// Lo fallado pesa más, lo dominado menos, y lo que nunca ha salido va por delante.
export function need(entry) {
  if (!entry) return 1.6;
  return (entry[1] ? 2 + Math.min(entry[1], 3) : 1) * [1.4, 1, .7, .35][light(entry)];
}
export const RANKS = [0, 10, 30, 70, 130, 200];
export const rankOf = lit => RANKS.findLastIndex(from => lit >= from);

// ---- Parecidos: la misma medida que la Red de afinidades ----
export const likeness = (a, b) => 1 - a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / (a.length * 4);
// Lo que uno trabaja claramente más que el otro.
export function moreOf(a, b) {
  let best = -1;
  a.forEach((value, i) => { if (value - b[i] >= 1 && (best < 0 || value - b[i] > a[best] - b[best])) best = i; });
  return best;
}
export function clues(guess, secret) {
  return { like: likeness(guess.v, secret.v), school: guess.g === secret.g, when: Math.sign(secret.y - guess.y), country: !!guess.p && guess.p === secret.p, more: moreOf(secret.v, guess.v) };
}
// ¿Puede este retrato ser el secreto, según las pistas dadas?
export const fits = (model, log) => log.every(({ guess, clue }) => model !== guess
  && (model.g === guess.g) === clue.school && Math.sign(model.y - guess.y) === clue.when && (!!guess.p && model.p === guess.p) === clue.country);

// ---- Influencias: quién llevó a quién ----
export function graph(models, edges) {
  const next = models.map(() => []);
  for (const [from, to] of edges) next[from].push(to);
  return next;
}
export function distances(next, target) {
  const back = next.map(() => []), far = next.map(() => Infinity);
  next.forEach((list, from) => list.forEach(to => back[to].push(from)));
  far[target] = 0;
  for (let queue = [target]; queue.length;) { const at = queue.shift(); for (const from of back[at]) if (far[from] === Infinity) { far[from] = far[at] + 1; queue.push(from); } }
  return far;
}
export function shortest(next, from, to) {
  const far = distances(next, to);
  if (far[from] === Infinity) return null;
  const path = [from];
  while (path.at(-1) !== to) path.push(next[path.at(-1)].reduce((best, id) => far[id] < far[best] ? id : best));
  return path;
}
// A dónde se puede ir desde aquí: siempre hay al menos una buena salida, y el resto distrae.
export function exits(next, at, target, models, rng, count = 6) {
  const far = distances(next, target), all = next[at], good = all.filter(id => far[id] < far[at]);
  const sure = shuffle(good, rng).slice(0, 2), rest = all.filter(id => !sure.includes(id));
  return shuffle([...sure, ...pick(rest, count - sure.length, id => 1 + models[id].w, rng)], rng);
}
// Pares de partida: del más antiguo al más nuevo, a la distancia pedida y con salidas entre las que dudar.
export function threads(models, next, steps, rng, count = 1, weight = () => 1) {
  const out = [], ends = pick(models.map((_, i) => i).filter(i => models[i].w >= 2), 60, i => weight(models[i]), rng);
  for (const to of ends) {
    if (out.length === count) break;
    const far = distances(next, to);
    const starts = models.map((_, i) => i).filter(i => far[i] === steps && models[i].w >= 2 && next[i].length >= 3 && !out.some(item => item.from === i));
    if (starts.length) out.push({ from: pick(starts, 1, i => models[i].w ** 2, rng)[0], to, steps });
  }
  return out;
}

// ---- Antes y después ----
// Entre qué dos cartas va un año. Con años iguales valen los dos lados.
export const placeOk = (row, at, year) => (at === 0 || row[at - 1].y <= year) && (at === row.length || year <= row[at].y);
export const placeOf = (row, year) => { const i = row.findIndex(card => card.y > year); return i < 0 ? row.length : i; };

// ---- Mismo gesto, otro nombre ----
export function judge(board, words) {
  const counts = board.grupos.map(group => group.w.filter(word => words.includes(word.n)).length), best = Math.max(...counts);
  return { group: best === 4 ? counts.indexOf(4) : -1, near: best === 3 };
}

// ---- La sala ----
// Rondas de dos tipos: quién lo dijo (cuatro retratos) y qué diría esta persona (cuatro frases).
export function rounds(sala, count, rng, weight = () => 1) {
  const cases = pick(sala, count, item => item.r.reduce((sum, answer) => sum + weight(answer.m), 0) / item.r.length, rng);
  return cases.map((item, n) => {
    const answer = pick(item.r, 1, option => weight(option.m), rng)[0];
    return { kind: n % 3 === 2 ? 'line' : 'face', case: item, answer, options: shuffle([answer, ...shuffle(item.r.filter(option => option !== answer), rng).slice(0, 3)], rng) };
  });
}
