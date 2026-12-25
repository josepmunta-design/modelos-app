// Escenas de Kelly (constructos personales). Las imágenes son suyas, de The Psychology of Personal
// Constructs (1955, I): los ejemplos de cada corolario (figures-kelly-bocetos.js), reformar sin quedarse
// sin techo (p. 58), las tres fichas (p. 222) y Procusto (p. 511). La trama es nuestra. Los tres ciclos,
// con sus ejemplos, están en figures-kelly-ciclos.js.
import { accentOf, calm, cite, clamp, credit, esc, heading, live, mix, random, said, say, smooth, text, title } from './figures.js';
import { READER, layout3, listOf, mark, prop, reading } from './figures-tablero.js';
import { PROPS, SKETCHES, board, plan } from './figures-kelly-bocetos.js';
import { CYCLES } from './figures-kelly-ciclos.js';

const cells = (columns, row) => row.celdas.map((cell, i) => `<div><p class="fig-column">${esc(title(columns[i]))}</p><h5>${esc(title(cell))}</h5><p>${esc(text(cell))}${cite(cell)}</p></div>`).join('');

/* ---- Corolarios: un boceto para cada uno.  Propiedades: una foto para cada una ---- */
const patrones = (ctx, cfg) => board(ctx, cfg, 'patrones', SKETCHES, 'boceto');
const calle = (ctx, cfg) => board(ctx, cfg, 'calle', PROPS, 'foto');

/* ---- Fichas: dos se parecen, una es distinta; de ahí sale tu constructo ---- */
function fichas(ctx, cfg){
  const module = ctx.get(cfg.module), items = module.datos.flatMap((group) => group.items);
  const ROLES = [['kellyMother', 'Mi madre'], ['kellyFriend', 'Mi mejor amistad'], ['kellyBoss', 'Alguien que manda sobre mí'], ['kellyFather', 'Mi padre'], ['kellyTeacher', 'Un maestro que me gustó'], ['kellyHelp', 'A quien más me gustaría ayudar'], ['kellySuccess', 'La persona con más éxito que conozco'], ['kellyDislike', 'Alguien a quien no caigo bien'], ['kellyMe', 'Yo']].map(([key, name]) => ctx.t(`figures.${key}`, name));
  const YO = 8, TRIOS = [[0, 1, 2], [3, 4, 5], [6, 7, 1], [2, 4, 0], [5, 6, 3]];
  const root = ctx.scene('fichas', layout3(`<div>${heading(module)}</div>${say(ctx, 'figures.kellyCards', 'La pregunta de Kelly era esta: «¿En qué se parecen dos de estas personas y en qué se diferencian de la tercera?». Piensa en las tuyas y toca la que sea distinta.')}`, listOf('item', module.datos.map((group) => [title(group), group.items])), READER,
    `<div class="fig-stage">${prop(ctx, 'escritorio-real-alfa', [1408, 925])}
      <svg class="fig-grid" viewBox="0 0 90 50" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length:5 }, (_, r) => `<path d="M0 ${r * 10 + 5}H90"/>`).join('')}${Array.from({ length:9 }, (_, c) => `<path d="M${c * 10 + 5} 0V50"/>`).join('')}</svg><div class="fig-marks" aria-hidden="true">${Array.from({ length:45 }, (_, i) => `<i data-on="${[1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1][(i * 7 + (i / 9 | 0) * 5) % 12]}"></i>`).join('')}</div>
      <div class="fig-cards">${ROLES.map((role, i) => `<button type="button" class="fig-card" data-card="${i}"><img src="/assets/escenas/${ctx.modelId}/ficha-real.webp" alt="" width="560" height="320" loading="lazy" draggable="false"><b>${esc(role)}</b></button>`).join('')}</div>
      <form class="fig-ask"><label>${esc(ctx.t('figures.kellyAlike', '¿En qué se parecen estas dos?'))}<input type="text" name="alike" maxlength="28" autocomplete="off"></label><label>${esc(ctx.t('figures.kellyDifferent', '¿Cómo es la otra?'))}<input type="text" name="other" maxlength="28" autocomplete="off"></label><p class="fig-construct" aria-live="polite"></p><button type="button" class="fig-again">${esc(ctx.t('figures.kellyAnother', 'Otras tres'))}</button></form>${credit(ctx)}</div>`), [module]);
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), buttons = [...root.querySelectorAll('[data-item]')], cards = [...root.querySelectorAll('.fig-card')], ask = root.querySelector('.fig-ask'), result = root.querySelector('.fig-construct');
  let form = 0, trio = TRIOS[0], turn = 0, odd = -1, w = 1, h = 1, visible = false;
  // Cada forma coloca las fichas de una manera: [x, y, tamaño, giro] en la mitad libre de la mesa.
  function layout(i, wide){
    const slot = trio.indexOf(i), piles = [[1, 5, 0], [3, 4], [2, 6, 7]], pile = piles.findIndex((one) => one.includes(i)), deep = pile < 0 ? 0 : piles[pile].indexOf(i);
    if ([0, 3, 4].includes(form)){ if (slot < 0) return [1.35, .3 + i * .05, 1, 14]; if (odd < 0) return [.19 + slot * .31, .33, 1, [-3, 1.5, 3][slot]]; if (slot === odd) return [.83, .36, 1.04, 5]; const first = slot === (odd + 1) % 3 ? 0 : 1; return [.17 + first * .28, .29 + first * .1, 1, first ? 2 : -4]; }
    if (form === 1) return [.17 + (i % 3) * .33, .13 + Math.floor(i / 3) * .225, wide ? .8 : 1, 0];
    if (form === 2) return i === YO ? [1.35, .5, .8, 9] : [.18 + pile * .32, .2 + deep * .15, .92, [-3, 2, 4][deep]];
    if (form === 5) return i === YO ? [.3, .36, 1.08, -5] : i === trio[0] ? [.7, .36, 1.08, 5] : [1.35, .4, .9, 9];
    if (form === 6) return i === YO ? [.18 + (turn % 3) * .32, .73, .92, 0] : [.18 + pile * .32, .13 + deep * .13, .86, [-3, 2, 4][deep]];
    if (form === 7) return wide ? [.11 + (i % 3) * .19 + Math.floor(i / 3) % 2 * .4, .14 + Math.floor(i / 3) * .25, .6, [-3, 1, 3][i % 3]] : [.17 + (i % 3) * .33, .12 + Math.floor(i / 3) * .3, 1, [-3, 1, 3][i % 3]];
    return [.055 + i * .111, .09, .5, 0];
  }
  function place(){
    const wide = root.clientWidth > 900, left = wide ? 24 : 10, room = w - left - (wide ? 24 : 10), base = Math.min(room * .3, h * .5), tall = wide ? h - 60 : h - 190;
    cards.forEach((card, i) => { const [x, y, size, tilt] = layout(i, wide), cw = base * (form === 8 ? room * .108 / base : size); Object.assign(card.style, { width:`${cw}px`, transform:`translate(${left + x * room}px,${y * tall + 14}px) translate(-50%,0) rotate(${tilt}deg)`, zIndex:i === YO ? 9 : [2, 6].includes(form) ? Math.round(y * 9) : i, visibility:x > 1.2 ? 'hidden' : '' });
      const live = trio.includes(i) && asks(); card.dataset.in = live; card.tabIndex = live ? 0 : -1; card.disabled = !live; card.style.fontSize = `${cw * (form === 8 ? .125 : wide ? .088 : .112)}px`; card.setAttribute('aria-pressed', live && trio[odd] === i); });
    root.style.setProperty('--left', `${left}px`); root.style.setProperty('--room', `${room}px`);
  }
  const asks = () => [0, 1, 3, 4].includes(form);
  const settle = () => { root.dataset.form = form; root.dataset.odd = odd >= 0; ask.dataset.on = asks(); place(); };
  const write = () => { const a = ask.elements.alike.value.trim(), b = ask.elements.other.value.trim(); result.innerHTML = a && b ? `<span>${esc(ctx.t('figures.kellyYours', 'Un constructo tuyo'))}</span> ${esc(a)} <i>↔</i> ${esc(b)}` : ''; };
  const deal = () => { turn++; odd = -1; trio = form === 3 ? [trio[1], trio[2], [3, 5, 6, 7, 4, 0, 1, 2].find((i) => !trio.includes(i) && i !== trio[0])] : TRIOS[turn % TRIOS.length]; if (form === 4) trio = [YO, ...trio.slice(0, 2)]; ask.reset(); write(); settle(); };
  function read(n){ form = n; odd = -1; trio = n === 4 ? [YO, 0, 1] : TRIOS[turn % TRIOS.length]; ask.reset(); write(); mark(buttons, buttons[n]); reader.innerHTML = reading(ctx, items[n]); settle(); }
  cards.forEach((card, i) => card.addEventListener('click', () => { const slot = trio.indexOf(i); if (slot < 0 || !asks()) return; odd = slot; settle(); ask.elements.alike.focus({ preventScroll:true }); }));
  ask.addEventListener('input', write); ask.addEventListener('submit', (event) => event.preventDefault()); root.querySelector('.fig-again').addEventListener('click', deal);
  buttons.forEach((button, n) => button.addEventListener('click', () => read(n)));
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(stage);
  setInterval(() => { if (visible && form === 6 && !calm.matches){ turn++; place(); } }, 2200); // tu ficha visita cada grupo
  new ResizeObserver(() => { w = stage.clientWidth; h = stage.clientHeight; place(); }).observe(stage); read(0);
}

/* ---- Casa: qué se puede quitar sin que se caiga el techo. Es un plano, y cada pieza se mueve sola ---- */
function casa(ctx, cfg){
  const parts = ctx.get(cfg.module), axes = ctx.get(cfg.axes), rows = [...parts.datos.filas.map((row) => [parts, row]), ...axes.datos.filas.map((row) => [axes, row])];
  // estado de la casa y piezas señaladas en cada lectura
  const VIEWS = [['bones', 'roof'], ['bones', 'low'], ['fallen', 'core'], ['bones', 'front'], ['whole', 'open shut'], ['bones', 'roof low scale'], ['bones', 'core front'], ['whole', 'open shut'], ['whole', 'range']];
  const root = ctx.scene('casa', layout3(`<div>${heading(parts)}</div>${say(ctx, 'figures.kellyHouse', 'Quien reforma su sistema, escribió Kelly, tiene que preguntarse cuánto puede derribar y seguir teniendo un techo sobre la cabeza.')}`, listOf('row', [[parts.titulo, parts.datos.filas], [axes.titulo, axes.datos.filas]]), READER,
    `<div class="fig-stage"><div class="fig-sheet">${prop(ctx, 'plano-real-alfa', [1324, 940])}${plan()}<p class="fig-verdict fig-hand" aria-live="polite"></p>${credit(ctx)}</div></div><div class="fig-states"><button type="button" data-take="3" aria-pressed="false">${esc(ctx.t('figures.kellyTakeFront', 'Quitar la fachada'))}</button><button type="button" data-take="2" aria-pressed="false">${esc(ctx.t('figures.kellyTakePost', 'Quitar el pilar central'))}</button></div>`), [parts, axes]);
  const svg = root.querySelector('.fig-plan'), reader = root.querySelector('.fig-reader'), verdict = root.querySelector('.fig-verdict'), buttons = [...root.querySelectorAll('[data-row]')], tools = [...root.querySelectorAll('[data-take]')]; let now = 0;
  function read(n){
    now = n; const [module, row] = rows[n]; svg.dataset.view = VIEWS[n][0]; svg.dataset.on = VIEWS[n][1]; mark(buttons, buttons[n]); tools.forEach((tool) => tool.setAttribute('aria-pressed', Number(tool.dataset.take) === n));
    verdict.textContent = n === 3 ? ctx.t('figures.kellyStands', 'La casa sigue en pie.') : n === 2 ? ctx.t('figures.kellyFalls', 'Sin él, se hunde el techo.') : '';
    reader.innerHTML = `<h4>${esc(title(row))}</h4>${cite(row)}<div class="fig-cells">${cells(module.datos.columnas, row)}</div>`;
  }
  buttons.forEach((button, n) => button.addEventListener('click', () => read(n)));
  tools.forEach((tool) => tool.addEventListener('click', () => read(now === Number(tool.dataset.take) ? 4 : Number(tool.dataset.take)))); read(4);
}

/* ---- Trama: seis transiciones vistas desde dentro del sistema ---- */
function trama(ctx, cfg){
  const module = ctx.get(cfg.module), { columnas, filas } = module.datos;
  const root = ctx.scene('trama', layout3(`<div>${heading(module)}</div>${say(ctx, 'figures.kellyNet', 'Kelly definió estas palabras desde dentro, por lo que le pasa al sistema de quien las vive. La trama es ese sistema; la luz del centro, uno mismo; los puntos sueltos, lo que ocurre.')}`, listOf('row', [['', filas]]), READER,
    '<div class="fig-stage"><canvas aria-hidden="true"></canvas><p class="fig-aside"></p></div>'), [module]);
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), aside = root.querySelector('.fig-aside'), buttons = [...root.querySelectorAll('[data-row]')], next = random(23);
  const RINGS = [1, 6, 11, 16, 20], nodes = [];
  RINGS.forEach((count, ring) => { for (let i = 0; i < count; i++) nodes.push({ ring, a:(i + (next() - .5) * .5) / count * 6.283, r:ring / 4 * (1 + (next() - .5) * .16), a2:next() * 6.283, seed:next() * 6.283, x:0, y:0 }); });
  const links = []; nodes.forEach((one, i) => nodes.forEach((two, j) => { if (j <= i) return; const d = Math.hypot(Math.cos(one.a) * one.r - Math.cos(two.a) * two.r, Math.sin(one.a) * one.r - Math.sin(two.a) * two.r); if (d < (one.ring + two.ring < 3 ? .34 : .37)) links.push([i, j]); }));
  const events = Array.from({ length:46 }, (_, i) => ({ a:i * 2.399, r:.25 + (i % 23) / 23 * .95, seed:next() * 6.283, x:0, y:0 }));
  const KEYS = ['reach', 'out', 'threat', 'fear', 'gone', 'pull'], STATES = [[.78, 1, 0, 0, 0, 0], [1, 0, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0], [1, 0, 0, 0, 1, 0], [1, .35, 0, 0, 0, 1], [1.38, 0, 0, 0, 0, 0]], state = Object.fromEntries(KEYS.map((key, i) => [key, STATES[0][i]]));
  let now = 0, box = [0, 0, 1], accent = [217, 100, 95];
  const HOT = '255,92,66', LIGHT = '255,240,214', GOLD = '255,214,150';
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    const [cx, cy, R] = box, t = calm.matches ? 1.4 : time; KEYS.forEach((key, i) => { state[key] += (STATES[now][i] - state[key]) * (calm.matches ? 1 : .045); }); const { reach, out, threat, fear, gone, pull } = state;
    const swing = (Math.sin(t * 1.6) * .5 + .5) * threat, HIT = nodes[3];
    for (const one of nodes){
      const core = one.ring < 2, sway = Math.sin(t * .7 + one.seed) * .014; let a = one.a, r = one.r * mix(reach, 1, core ? .7 : 0) + sway;
      a += swing * (core ? 1.15 : .42 / one.ring) ; r *= 1 + swing * (core ? .75 : .1) * Math.sin(one.seed * 3); // amenaza: el centro entero está a punto de reordenarse
      one.x = cx + Math.cos(a) * r * R; one.y = cy + Math.sin(a) * r * R * .92;
      if (one === HIT && fear > .01){ one.x += Math.sin(t * 7) * R * .035 * fear; one.y += Math.cos(t * 6) * R * .035 * fear; }
    }
    // Hostilidad: una respuesta que ya ha salido fuera y a la que se obliga a encajar.
    const tug = (t * .28) % 1, drag = tug < .7 ? smooth(tug / .7) * .62 : (1 - smooth((tug - .7) / .3)) * .62, stray = { x:cx + R * mix(1.34, .98, drag), y:cy - R * mix(.62, .42, drag) };
    const pulling = pull > .02 ? nodes.map((one, i) => [Math.hypot(one.x - stray.x, one.y - stray.y), i]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(([, i]) => i) : [];
    for (const i of pulling){ const one = nodes[i], k = drag * .42 * pull; one.x += (stray.x - one.x) * k; one.y += (stray.y - one.y) * k; }
    const glow = pen.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25); glow.addColorStop(0, `rgba(${threat > .5 ? '120,24,12' : accent},${.17 + threat * .2})`); glow.addColorStop(1, 'rgba(0,0,0,0)'); pen.fillStyle = glow; pen.fillRect(0, 0, w, h);
    pen.lineCap = 'round';
    for (const [i, j] of links){
      const one = nodes[i], two = nodes[j], core = one.ring < 2 && two.ring < 2, hurt = Math.max(core ? threat : threat * .2, one === HIT || two === HIT ? fear : 0, pulling.includes(i) && pulling.includes(j) ? pull * drag * 1.4 : 0), cut = i === 0 ? 1 - gone : 1;
      pen.strokeStyle = hurt > .25 ? `rgba(${HOT},${clamp(.35 + hurt * .55) * cut})` : `rgba(${reach > 1.15 && one.ring > 2 ? GOLD : accent.map((c) => Math.round(mix(c, 255, .25)))},${(core ? .85 : .5 - one.ring * .045) * cut})`; pen.lineWidth = core ? 2.2 : 1.1; pen.beginPath(); pen.moveTo(one.x, one.y); pen.lineTo(two.x, two.y); pen.stroke();
    }
    nodes.forEach((one, i) => { if (!i) return; const hot = one === HIT ? fear : one.ring < 2 ? threat : 0; pen.fillStyle = hot > .3 ? `rgb(${HOT})` : 'rgba(255,240,226,.9)'; pen.beginPath(); pen.arc(one.x, one.y, one.ring < 2 ? 4.2 : 2.2, 0, 6.3); pen.fill(); });
    for (const event of events){ // lo que ocurre: dentro del alcance se entiende; fuera, no
      const r = mix(event.r, 1.02 + (event.seed / 6.283) * .55, out * (event.seed > 1.2 ? 1 : 0)) + Math.sin(t * .4 + event.seed) * .03, a = event.a + t * .02; event.x = cx + Math.cos(a) * r * R; event.y = cy + Math.sin(a) * r * R * .92;
      const held = r < reach * .97, beat = .55 + Math.sin(t * (held ? 1 : 3.4) + event.seed) * .45, color = held ? GOLD : out > .5 ? HOT : '214,206,196', size = held ? 13 : 9 + out * 9, light = pen.createRadialGradient(event.x, event.y, 0, event.x, event.y, size); light.addColorStop(0, `rgba(${color},${held ? .8 : .3 + beat * .5})`); light.addColorStop(1, `rgba(${color},0)`); pen.fillStyle = light; pen.fillRect(event.x - size, event.y - size, size * 2, size * 2);
    }
    if (pull > .02){ for (const i of pulling){ pen.strokeStyle = `rgba(${HOT},${pull * (.35 + drag)})`; pen.lineWidth = 1.6; pen.beginPath(); pen.moveTo(nodes[i].x, nodes[i].y); pen.lineTo(stray.x, stray.y); pen.stroke(); } const s = R * .055, q = 1 + drag * .9; pen.fillStyle = `rgba(${LIGHT},${pull})`; pen.beginPath(); pen.ellipse(stray.x, stray.y, s * q, s / q, 2.6, 0, 6.3); pen.fill(); }
    const self = { x:cx + gone * R * .66, y:cy + gone * R * 1.02 * .72 }; // culpa: uno mismo queda fuera de su sitio
    if (gone > .02){ pen.strokeStyle = `rgba(${LIGHT},${gone * .8})`; pen.setLineDash([3, 6]); pen.lineWidth = 1.6; pen.beginPath(); pen.arc(cx, cy, R * .075, 0, 6.3); pen.stroke(); pen.setLineDash([]); }
    const size = R * (.2 + Math.sin(t * 1.4) * .012), me = pen.createRadialGradient(self.x, self.y, 0, self.x, self.y, size); me.addColorStop(0, `rgba(${LIGHT},1)`); me.addColorStop(.16, `rgba(${LIGHT},.85)`); me.addColorStop(.3, `rgba(${GOLD},.3)`); me.addColorStop(1, `rgba(${GOLD},0)`); pen.fillStyle = me; pen.beginPath(); pen.arc(self.x, self.y, size, 0, 6.3); pen.fill();
  }, (w, h) => { box = [w / 2, h * .5, Math.min(w / 3.05, h / 2.95)]; accent = accentOf(root); });
  function read(n){ now = n; mark(buttons, buttons[n]); aside.innerHTML = n === 4 ? esc(ctx.t('figures.kellyProcrustes', 'Kelly la comparaba con Procusto, que estiraba o recortaba a sus huéspedes para que cupieran en la cama.')) + said(ctx, 'figures.kellyProcrustes') : ''; reader.innerHTML = `<h4>${esc(title(filas[n]))}</h4>${cite(filas[n])}<div class="fig-cells">${cells(columnas, filas[n])}</div>`; refresh(); }
  buttons.forEach((button, n) => button.addEventListener('click', () => read(n))); read(0);
}

export const KINDS = { patrones, calle, fichas, casa, trama, ...CYCLES };
export const GLYPHS = {
  patrones:'<path d="M4 8H26V28H4ZM14 14H36V34H14Z"/>',
  calle:'<path d="M3 17H37M3 24H37M8 17V8L12 4 16 8V17M24 17V8L28 4 32 8V17M10 24V35H18V24M24 24V35H32V24"/>',
  fichas:'<path d="M3 12 16 9 18 18 5 21ZM12 23 25 20 27 29 14 32ZM28 6 38 9 35 18 26 15Z"/>',
  casa:'<path d="M4 17 20 5 36 17M8 17V35H32V17M20 9V35M8 26H32"/>',
  vuelta:'<path d="M20 7A14 14 0 1 1 7 16"/><path d="M20 7Q9 14 11 30" stroke-dasharray="2 3"/><path d="M4 8 7 16 15 14"/>',
  trama:'<path d="M20 4 34 13V28L20 36 6 28V13ZM20 4V36M6 13 34 28M34 13 6 28"/>',
  encrucijada:'<path d="M20 36 4 8M20 36 14 6M20 36 26 6M20 36 36 8"/>',
  boceto:'<path d="M36 12 4 5 11 16ZM36 12 11 16 14 27ZM5 32Q14 26 22 33T36 30"/>',
};
