// Escenas de Minuchin (Families and Family Therapy, 1974): la sala como mapa, con sus
// signos para límites y vínculos; la familia de las puertas abiertas; y el conflicto
// que se desvía hacia un hijo (también 1975). Las posiciones de las sillas son ejemplos.
import { accentOf, calm, cite, clamp, credit, esc, heading, live, mix, ours, picture, random, short, say, smooth, text, title } from './figures.js';

const press = (buttons, on) => buttons.forEach((button) => button.setAttribute('aria-pressed', button === on));
const sentence = (value) => value.replace(/\p{Lu}{2,}/gu, (word, at) => at ? word.toLowerCase() : word[0] + word.slice(1).toLowerCase());
const RED = [255, 112, 92], CREAM = [250, 238, 216];

/* ---- Sillas: la estructura se ve en dónde se sienta cada uno, y se cambia moviéndolos ---- */
// Silla: [x, y, hacia quién mira]. Vínculos: over (implicación excesiva), tie, conflict.
// Límites, con la clave de Minuchin: dots difuso, dash claro, line rígido.
const HOME = { seats:{ m:[24, 24, 't'], f:[79, 22, 'm'], t:[36, 44, 'm'], b:[72, 53, [60, 32]] }, ties:[['m', 'f', 'conflict'], ['m', 't', 'over'], ['f', 't', 'conflict']], edges:[] };
const PLANS = [ // en el orden de la taxonomía; row: su fila en la matriz de maniobras
  { row:0, a:{ seats:{ m:[40, 25, 't'], f:[62, 25, 't'], t:[51, 40, 'm'], b:[66, 46, 'm'] }, ties:[['m', 't', 'over'], ['f', 't', 'over'], ['m', 'b', 'over']], edges:[[24, 34, 84, 34, 'dots']] },
    b:{ seats:{ m:[37, 16, 'f'], f:[64, 16, 'm'], t:[38, 49, 'b'], b:[62, 50, 't'] }, ties:[['m', 'f', 'tie'], ['t', 'b', 'tie']], edges:[[20, 33, 84, 33, 'dash']] } },
  { row:1, a:{ seats:{ m:[17, 15, [0, 6]], f:[84, 14, [99, 4]], t:[18, 49, [2, 58]], b:[83, 51, [99, 60]] }, ties:[], edges:[[50, 5, 50, 58, 'line'], [8, 32, 92, 32, 'line']] },
    b:{ seats:{ m:[37, 18, 't'], f:[64, 18, 'b'], t:[39, 45, 'm'], b:[62, 46, 'f'], th:[84, 34, [50, 32]] }, ties:[['m', 't', 'tie'], ['f', 'b', 'tie']], edges:[[24, 32, 76, 32, 'dash']] } },
  { row:5, a:{ seats:{ m:[24, 17, 'f'], f:[48, 16, 't'], t:[36, 42, 'f'], b:[86, 51, [99, 62]] }, ties:[['m', 'f', 'tie'], ['m', 't', 'tie'], ['f', 't', 'tie']], edges:[[67, 6, 67, 58, 'line']] },
    b:{ seats:{ m:[32, 17, 'b'], f:[59, 16, 'b'], t:[32, 47, 'b'], b:[58, 45, 'f'], th:[80, 42, 'b'] }, ties:[['m', 'b', 'tie'], ['f', 'b', 'tie'], ['t', 'b', 'tie']], edges:[[18, 31, 74, 31, 'dash']] } },
  { row:2, a:{ seats:{ m:[21, 19, [4, 10]], f:[82, 18, [98, 8]], t:[51, 27, [51, 60]], b:[66, 52, 't'] }, ties:[['m', 't', 'conflict'], ['f', 't', 'conflict']], edges:[] },
    b:{ seats:{ m:[37, 15, 'f'], f:[64, 15, 'm'], t:[38, 49, [38, 62]], b:[55, 50, [55, 62]], th:[74, 47, [52, 12]] }, ties:[['m', 'f', 'over']], edges:[[20, 32, 86, 32, 'dash']] } },
  { row:4, a:{ seats:{ m:[37, 24, 't'], f:[83, 45, [98, 56]], t:[58, 16, 'm'], b:[52, 48, 't'] }, ties:[['m', 't', 'over'], ['b', 't', 'tie']], edges:[] },
    b:{ seats:{ m:[37, 16, 'f'], f:[64, 16, 'm'], t:[40, 49, 'b'], b:[62, 50, 't'] }, ties:[['m', 'f', 'tie'], ['t', 'b', 'tie']], edges:[[20, 33, 84, 33, 'dash']] } },
  { row:3, a:{ seats:{ m:[25, 23, 'f'], f:[82, 32, 'm'], t:[33, 45, 'f'], b:[62, 53, 't'] }, ties:[['m', 't', 'over'], ['m', 'f', 'conflict'], ['t', 'f', 'conflict']], edges:[] },
    b:{ seats:{ m:[36, 16, 'f'], f:[65, 16, 'm'], t:[36, 49, 'b'], b:[53, 51, 't'], th:[75, 44, [50, 14]] }, ties:[['m', 'f', 'tie'], ['t', 'b', 'tie']], edges:[[20, 32, 86, 32, 'dash']] } },
  { a:{ seats:{ m:[21, 18, 't'], f:[81, 18, 't'], t:[51, 41, [51, 10]], b:[82, 52, 't'] }, ties:[['m', 't', 'conflict'], ['f', 't', 'conflict']], edges:[[51, 5, 51, 28, 'line']] } },
  { a:{ seats:{ m:[34, 18, 't'], f:[68, 18, 't'], t:[51, 29, 'm'], b:[70, 50, 't'] }, ties:[['m', 't', 'over'], ['f', 't', 'over']], edges:[[26, 41, 80, 41, 'line']] } },
];
function sillas(ctx, cfg){
  const family = ctx.get(cfg.module), plans = ctx.get(cfg.plans), moves = ctx.get(cfg.moves), D = family.datos;
  const items = plans.datos.flatMap((group) => group.items), who = { m:D.personas[0], f:D.personas[1], t:D.personas[2], b:D.personas[3] };
  const IMAGES = { m:'madre', f:'padre', t:'adolescente', b:'menor', th:'terapeuta' }, SIZE = { m:15.5, f:15.5, t:15.5, b:15.5, th:14 };
  const names = { ...Object.fromEntries(Object.entries(who).map(([key, person]) => [key, sentence(title(person))])), th:ctx.t('figures.therapist', 'Terapeuta') };
  let index = 0;
  const root = ctx.scene('sillas', `<div class="fig-copy">
      <div data-pane="home">${heading(family)}${say(ctx, 'figures.chairs', 'Para Minuchin, el sitio de cada uno en la sala puede hablar de cercanía y de distancia, y mover una silla ya es intervenir. Arrástralas.')}</div>
      <div data-pane="plans" hidden>${heading(plans)}<div class="fig-forms">${plans.datos.map((group) => `<div><h4>${esc(title(group))}</h4>${group.items.map((item) => `<button type="button" data-plan="${index++}" aria-pressed="false">${esc(title(item))}</button>`).join('')}</div>`).join('')}</div></div></div>
    <div class="fig-stage"><img class="fig-rug" src="/assets/escenas/${ctx.modelId}/${cfg.image}.webp" alt="" width="1482" height="911" loading="lazy" draggable="false"><canvas aria-hidden="true"></canvas>
      ${Object.keys(IMAGES).map((key) => `<button type="button" class="fig-chair" data-chair="${key}"><img src="/assets/escenas/${ctx.modelId}/silla-${IMAGES[key]}.webp" alt="" width="340" height="340" draggable="false"><span>${esc(names[key])}</span></button>`).join('')}
      <div class="fig-turn" role="group" hidden><button type="button" data-turn="a" aria-pressed="true">${esc(title(moves.datos.columnas[0]))}</button><button type="button" data-turn="b" aria-pressed="false">${esc(title(moves.datos.columnas[3]))}</button></div>${credit(ctx)}</div>
    <div class="fig-modes" role="group"><button type="button" data-mode="home" aria-pressed="true">${esc(family.titulo.split(':')[0])}</button><button type="button" data-mode="plans" aria-pressed="false">${esc(plans.titulo.split(/ y | and /)[0])}</button></div>
    <ul class="fig-key">${[['dots', 'figures.boundaryDiffuse', 'Límite difuso'], ['dash', 'figures.boundaryClear', 'Límite claro'], ['line', 'figures.boundaryRigid', 'Límite rígido'], ['tie', 'figures.affiliation', 'Afiliación'], ['over', 'figures.overinvolvement', 'Implicación excesiva'], ['conflict', 'figures.conflict', 'Conflicto']].map(([key, name, fallback]) => `<li><svg viewBox="0 0 46 12" aria-hidden="true">${{ dots:'<path d="M2 6H44" stroke-dasharray=".1 5"/>', dash:'<path d="M2 6H44" stroke-dasharray="8 6"/>', line:'<path d="M2 6H44"/>', tie:'<path d="M2 4H44M2 8H44"/>', over:'<path d="M2 2H44M2 6H44M2 10H44"/>', conflict:'<path class="is-red" d="M2 6h9l3-5 5 10 5-10 5 10 3-5h12"/>' }[key]}</svg>${esc(ctx.t(name, fallback))}</li>`).join('')}</ul>
    <div class="fig-reader" aria-live="polite"></div>`, [family, plans, moves]);
  root.classList.add('fig-tres');
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), turn = root.querySelector('.fig-turn'), copy = root.querySelector('.fig-copy');
  const chairs = new Map([...root.querySelectorAll('.fig-chair')].map((button) => [button.dataset.chair, button]));
  const buttons = [...root.querySelectorAll('[data-plan]')], modes = [...root.querySelectorAll('[data-mode]')], turns = [...turn.querySelectorAll('button')];
  let scene = HOME, plan = -1, half = 'a', box = [0, 0, 1], drag = null, moved = false, fresh = 1, lit = null;
  const now = Object.fromEntries(Object.keys(IMAGES).map((key) => [key, { x:key === 'th' ? 108 : 50, y:32, turn:0, on:0 }])), goal = {};

  const lookAt = (key, target) => { const from = goal[key], to = Array.isArray(target) ? { x:target[0], y:target[1] } : goal[target]; return Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI - 90; };
  function arrange(next){
    scene = next; fresh = 0;
    for (const key of Object.keys(IMAGES)){ const seat = next.seats[key]; goal[key] = seat ? { x:seat[0], y:seat[1], face:seat[2], on:1 } : { x:now[key].x, y:now[key].y, face:[50, 30], on:0 }; if (seat && !now[key].on && key === 'th') Object.assign(now[key], { x:104, y:seat[1] }); }
  }
  const at = (x, y) => [box[0] + x * box[2], box[1] + y * box[2]];

  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    const ease = calm.matches ? 1 : .07;
    fresh += (1 - fresh) * (calm.matches ? 1 : .035);
    for (const [key, button] of chairs){
      const spot = now[key], to = goal[key], own = drag?.key === key ? 1 : ease;
      spot.x += (to.x - spot.x) * own; spot.y += (to.y - spot.y) * own; spot.on += (to.on - spot.on) * ease;
      const angle = lookAt(key, to.face); spot.turn += ((angle - spot.turn + 540) % 360 - 180) * ease;
      const [x, y] = at(spot.x, spot.y);
      button.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; button.style.opacity = spot.on.toFixed(2); button.style.visibility = spot.on < .04 ? 'hidden' : '';
      button.firstElementChild.style.transform = `rotate(${spot.turn.toFixed(2)}deg)`;
    }
    const unit = box[2], show = smooth(clamp(fresh * 1.6 - .6));
    pen.lineCap = 'round'; pen.lineJoin = 'round';
    // Los límites, dibujados en la alfombra.
    for (const [x1, y1, x2, y2, kind] of scene.edges){
      const [ax, ay] = at(x1, y1), [bx, by] = at(x2, y2), px = mix(ax, bx, show), py = mix(ay, by, show);
      pen.strokeStyle = `rgba(${CREAM},.9)`; pen.shadowColor = `rgba(${CREAM},.55)`; pen.shadowBlur = 12; pen.lineWidth = unit * (kind === 'line' ? .55 : .42);
      pen.setLineDash(kind === 'dots' ? [.1, unit * 1.7] : kind === 'dash' ? [unit * 3, unit * 2.2] : []); if (show > .02){ pen.beginPath(); pen.moveTo(ax, ay); pen.lineTo(px, py); pen.stroke(); }
    }
    pen.setLineDash([]);
    // Los vínculos, de asiento a asiento.
    for (const [from, to, kind] of scene.ties){
      const [ax, ay] = at(now[from].x, now[from].y), [bx, by] = at(now[to].x, now[to].y), d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d, nx = -uy, ny = ux;
      const gap = Math.min(unit * 6.4, d * .3), len = d - gap * 2, faded = lit && !lit.includes(from + to) ? .18 : 1, alpha = show * faded;
      if (len < 4) continue;
      const point = (s, o = 0) => [ax + ux * (gap + len * s) + nx * o, ay + uy * (gap + len * s) + ny * o];
      const red = kind === 'conflict', color = red ? RED : CREAM;
      pen.strokeStyle = `rgba(${color},${alpha * .95})`; pen.shadowColor = `rgba(${color},${alpha * .8})`; pen.shadowBlur = red ? 14 + Math.sin(time * 5) * 5 : 10; pen.lineWidth = Math.max(1.3, unit * .2);
      if (red){
        const teeth = Math.max(3, Math.round(len / (unit * 2.6))), jolt = calm.matches ? 1 : .8 + Math.sin(time * 9) * .2;
        pen.beginPath(); pen.moveTo(...point(0)); for (let i = 0; i < teeth; i++){ pen.lineTo(...point((i + .25) / teeth, unit * 1.15 * jolt)); pen.lineTo(...point((i + .75) / teeth, -unit * 1.15 * jolt)); } pen.lineTo(...point(1)); pen.stroke();
      } else for (const o of kind === 'over' ? [-1, 0, 1] : [-.5, .5]){ pen.beginPath(); pen.moveTo(...point(0, o * unit * .95)); pen.lineTo(...point(1, o * unit * .95)); pen.stroke(); }
    }
    pen.shadowBlur = 0;
  }, (w, h) => {
    // La sala mide 100 × 62; en ancho deja sitio al texto de la izquierda.
    const narrow = root.clientWidth <= 900, unit = Math.min((w - (narrow ? 0 : 60)) / 104, h / 64.5);
    box = [(w - unit * 100) / 2, unit * 1.2, unit]; Object.assign(root.querySelector('.fig-rug').style, { left:`${box[0] - unit * 2}px`, top:'0', width:`${unit * 104}px`, height:`${unit * 64}px` });
    chairs.forEach((button, key) => { button.style.width = button.style.height = `${SIZE[key] * unit * 1.12}px`; });
  });

  const block = (name, body) => `<div>${name}${body}</div>`;
  function readHome(key){
    root.dataset.at = key || ''; lit = null;
    const person = who[key];
    reader.innerHTML = person ? block(`<h4>${esc(names[key])}</h4>`, `<p>${esc(text(person))}${cite(person)}</p>`) + D.relaciones.filter((tie) => tie.etiqueta && [tie.desde, tie.hasta].includes(person.id)).map((tie) => block(`<h5>${esc(tie.etiqueta)}</h5>`, `<p>${esc(tie.descripcion)}</p>`)).join('')
      : D.recuadros.map((note, i) => `<div class="is-note" data-note="${i}"><p class="fig-column">${esc(sentence(note.etiqueta))}</p><h4>${esc(note.titulo)}</h4><p>${esc(note.texto)}</p></div>`).join('');
    if (person) lit = scene.ties.filter((tie) => tie.includes(key)).map(([a, b]) => a + b);
    press([...chairs.values()], person ? chairs.get(key) : null);
  }
  // Al pasar por cada lectura del genograma se encienden sus líneas.
  const NOTES = [['mt', 'ft'], ['mf'], ['mt', 'ft', 'mf']];
  reader.addEventListener('pointerover', (event) => { const note = event.target.closest('[data-note]'); if (note){ lit = NOTES[note.dataset.note]; refresh(); } });
  reader.addEventListener('pointerleave', () => { if (root.dataset.mode === 'home' && !root.dataset.at){ lit = null; refresh(); } });
  function readPlan(i, side = 'a'){
    plan = i; half = side; lit = null; const item = items[i], { row, [side]:next } = PLANS[i], { columnas, filas } = moves.datos;
    press(buttons, buttons[i]); turn.hidden = row === undefined; press(turns, turns[side === 'a' ? 0 : 1]);
    const cells = row === undefined ? [] : (side === 'a' ? [0, 1] : [2, 3]).map((c) => block(`<p class="fig-column">${esc(title(columnas[c]))}</p><h4>${esc(title(filas[row].celdas[c]))}</h4>`, `<p>${esc(text(filas[row].celdas[c]))}${cite(filas[row])}</p>`));
    const known = block(`<h4>${esc(title(item))}</h4>`, `<p>${esc(text(item))}${cite(item)}</p>`), example = block(`<h5>${esc(ctx.t('architecture.clinicalExample', 'Ejemplo clínico'))}</h5>`, `<p>${esc(item.ejemploClinico)}${ours(ctx)}</p>`);
    reader.innerHTML = row === undefined ? known + example + block(`<h5>${esc(ctx.t('figures.workWith', 'Se trabaja con'))}</h5>`, `<p>${item.relaciones.map(esc).join(' · ')}</p>`) : side === 'a' ? known + example + cells.join('') : cells.join('');
    root.dataset.half = side; arrange(next); refresh();
  }
  function show(mode){
    root.dataset.mode = mode; press(modes, modes.find((button) => button.dataset.mode === mode)); press([...chairs.values()], null);
    copy.querySelectorAll('[data-pane]').forEach((pane) => { pane.hidden = pane.dataset.pane !== mode; });
    if (mode === 'plans') readPlan(0); else { turn.hidden = true; arrange(HOME); readHome(''); refresh(); }
  }
  modes.forEach((button) => button.addEventListener('click', () => show(button.dataset.mode)));
  turns.forEach((button) => button.addEventListener('click', () => readPlan(plan, button.dataset.turn)));
  buttons.forEach((button, i) => button.addEventListener('click', () => readPlan(i)));
  const put = (key, x, y) => { goal[key].x = clamp(x, 5, 95); goal[key].y = clamp(y, 6, 57); refresh(); };
  chairs.forEach((button, key) => {
    button.addEventListener('pointerdown', (event) => { const frame = stage.getBoundingClientRect(); drag = { key, dx:event.clientX - frame.left - at(goal[key].x, 0)[0], dy:event.clientY - frame.top - at(0, goal[key].y)[1], x:event.clientX, y:event.clientY }; moved = false; button.setPointerCapture(event.pointerId); });
    button.addEventListener('pointermove', (event) => {
      if (drag?.key !== key) return;
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 5) moved = true;
      const frame = stage.getBoundingClientRect(); if (moved) put(key, (event.clientX - frame.left - drag.dx - box[0]) / box[2], (event.clientY - frame.top - drag.dy - box[1]) / box[2]);
    });
    ['pointerup', 'pointercancel'].forEach((name) => button.addEventListener(name, () => { drag = null; }));
    button.addEventListener('keydown', (event) => { const step = { ArrowLeft:[-3, 0], ArrowRight:[3, 0], ArrowUp:[0, -3], ArrowDown:[0, 3] }[event.key]; if (step){ event.preventDefault(); put(key, goal[key].x + step[0], goal[key].y + step[1]); } });
    button.addEventListener('click', () => { if (moved){ moved = false; return; } if (root.dataset.mode === 'home'){ readHome(root.dataset.at === key ? '' : key); refresh(); } });
  });
  show('home');
}

/* ---- Puerta: un límite se entiende por lo que deja pasar ---- */
function puerta(ctx, cfg){
  const module = ctx.get(cfg.module), axis = module.datos, stops = axis.posiciones;
  const HOLE = [.3864, .0818, .6107, .8714], RATIO = 1672 / 941; // hueco de la puerta en la foto
  const root = ctx.scene('puerta', `<div class="fig-copy">${heading(module)}${say(ctx, 'figures.doors', 'Minuchin contaba el caso de una familia en la que nadie podía cerrar una puerta. Una de las tareas fue cerrar la del dormitorio de los padres una hora cada noche.')}</div>
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image, '50% 25%')}</div><div class="fig-dark"><i></i></div><div class="fig-hole"><div class="fig-leaf"><img src="/assets/escenas/${ctx.modelId}/puerta-hoja.webp" alt="" width="560" height="1120" loading="lazy"></div></div><canvas aria-hidden="true"></canvas>${credit(ctx)}</div>
    <div class="fig-reader" aria-live="polite"></div>
    <div class="fig-axis"><strong>${esc(axis.extremoIzquierdo)}</strong><strong>${esc(axis.extremoDerecho)}</strong><div class="fig-track">${stops.map((stop) => `<i style="left:${stop.posicion}%"></i>`).join('')}<input type="range" min="0" max="100" value="${stops[1].posicion}" aria-label="${esc(module.titulo)}"></div></div>`, [module]);
  const stage = root.querySelector('.fig-stage'), range = root.querySelector('input'), reader = root.querySelector('.fig-reader'), hole = root.querySelector('.fig-hole'), leaf = root.querySelector('.fig-leaf'), dark = root.querySelector('.fig-dark i');
  const next = random(9), motes = Array.from({ length:90 }, () => ({ start:next(), speed:.05 + next() * .08, lane:next(), high:next(), drift:next() * 2 - 1, back:next() < .4, size:.5 + next(), phase:next() * 6.28 }));
  let value = calm.matches ? Number(range.value) : 100, near = -1, map = () => [0, 0];
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    value += (Number(range.value) - value) * (calm.matches ? 1 : .08);
    const angle = 90 * (1 - clamp(value / 94)), shut = Math.cos(angle * Math.PI / 180), gap = 1 - shut;
    leaf.style.transform = `rotateY(${angle.toFixed(2)}deg)`; leaf.style.setProperty('--shade', (1 - shut * .45).toFixed(2));
    // La luz del suelo sale solo por la parte abierta.
    const [l, t] = map(HOLE[0], HOLE[1]), [r, b] = map(HOLE[2], HOLE[3]), edge = mix(l, r, clamp(shut * .97)), spread = (h - b) * .75;
    const rim = edge + smooth(clamp(shut * 5 - 4)) * 60; dark.style.clipPath = `polygon(0 ${b - 2}px,${rim}px ${b - 2}px,${mix(l - spread, r + spread, shut) + rim - edge}px 100%,0 100%)`; dark.style.opacity = clamp(shut * 1.25 - .1, 0, .93).toFixed(2);
    // Lo que circula entre dentro y fuera: con la puerta cerrada, nada.
    pen.globalCompositeOperation = 'lighter';
    motes.forEach((mote, i) => {
      if (i / motes.length > gap * 1.02) return;
      const s = (mote.start + time * mote.speed) % 1, go = mote.back ? 1 - s : s, depth = go * go;
      const x0 = mix(edge, r, mote.lane), y0 = mix(t + (b - t) * .45, b - 6, mote.high), x = mix(x0, x0 + (x0 - (l + r) / 2) * 1.6 + mote.drift * w * .09, depth), y = mix(y0, y0 + (h - b) * .9 * mote.high, depth) + Math.sin(time + mote.phase) * 4;
      const alpha = Math.sin(s * Math.PI) * .8, size = mix(1, 2.8, depth) * mote.size;
      const light = pen.createRadialGradient(x, y, 0, x, y, size * 7); light.addColorStop(0, `rgba(255,214,150,${alpha})`); light.addColorStop(.25, `rgba(255,180,100,${alpha * .3})`); light.addColorStop(1, 'rgba(255,170,90,0)');
      pen.fillStyle = light; pen.beginPath(); pen.arc(x, y, size * 7, 0, 6.3); pen.fill();
    });
    pen.globalCompositeOperation = 'source-over';
  }, (w, h) => {
    // La foto cubre la escena, pero nunca tanto como para cortar la puerta: los lados ya son negros.
    const W = Math.min(Math.max(w, h * RATIO), h * RATIO * 1.1), H = W / RATIO; map = (x, y) => [x * W - (W - w) / 2, y * H - (H - h) * .25];
    const [l, t] = map(HOLE[0], HOLE[1]), [r, b] = map(HOLE[2], HOLE[3]), [x, y] = map(0, 0); Object.assign(root.querySelector('.fig-photo').style, { inset:'auto', left:`${x}px`, top:`${y}px`, width:`${W}px`, height:`${H}px` }); Object.assign(hole.style, { left:`${l}px`, top:`${t}px`, width:`${r - l}px`, height:`${b - t}px` });
  });
  function read(){
    const v = Number(range.value), found = stops.reduce((best, stop, i) => Math.abs(stop.posicion - v) < Math.abs(stops[best].posicion - v) ? i : best, 0);
    if (found !== near){ near = found; reader.innerHTML = `<h4>${esc(title(stops[near]))}</h4><p>${esc(text(stops[near]))}${cite(stops[near])}</p>`; }
    range.setAttribute('aria-valuetext', title(stops[near])); refresh();
  }
  range.addEventListener('input', read); read();
}

/* ---- Móvil: el conflicto se desvía hacia un hijo y así todo parece en equilibrio ---- */
function movil(ctx, cfg){
  const module = ctx.get(cfg.module), steps = module.datos, last = steps.length - 1;
  const root = ctx.scene('movil', `<div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image).replace('height="941"', 'height="1672"')}</div><canvas aria-hidden="true"></canvas>${credit(ctx)}</div>
    <div class="fig-copy">${heading(module)}<ol class="fig-steps">${steps.map((step, i) => `<li><button type="button" data-step="${i}" aria-pressed="false"><i>${i + 1}</i>${esc(title(step))}</button></li>`).join('')}</ol><div class="fig-reader" aria-live="polite"></div><div class="fig-actions"></div>
      ${say(ctx, 'figures.balance', 'En las familias psicosomáticas que estudió, Minuchin vio que la preocupación por el hijo enfermo desviaba el conflicto y sostenía un equilibrio precario. El móvil es una imagen de esa idea.')}</div>`, [module]);
  root.classList.add('fig-tres');
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), actions = root.querySelector('.fig-actions'), buttons = [...root.querySelectorAll('[data-step]')];
  // Por paso: vaivén de la barra, cuánto se ha colgado el hijo entre ambos, su peso, el calor del conflicto y lo fijado que está todo.
  const STATES = [{ sway:1, hang:0, load:0, heat:1, set:0 }, { sway:.6, hang:1, load:.15, heat:.6, set:0 }, { sway:.24, hang:1, load:1, heat:.25, set:0 }, { sway:.03, hang:1, load:1, heat:0, set:.25 }, { sway:0, hang:1, load:1, heat:0, set:1 }];
  const DISC = { m:['#b0402c', '#5e1a10'], f:['#33518c', '#121f3f'], t:['#e0a81f', '#83570a'], b:['#efe4cc', '#a3967c'] };
  let step = 0, lap = 1, state = { ...STATES[0] };
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    for (const key of Object.keys(state)) state[key] += (STATES[step][key] - state[key]) * (calm.matches ? 1 : .03);
    const u = Math.min(w, h) / 100, cx = w * .5, top = h * .2, motion = calm.matches ? .7 : 1;
    const wave = Math.sin(time * 1.9) * .75 + Math.sin(time * 3.1 + 1) * .25, tilt = (calm.matches ? .75 : wave) * state.sway * .24 * motion, low = calm.matches ? .1 : Math.sin(time * .8) * .1 * (1 - state.set);
    const arm = 31 * u, L = [cx - Math.cos(tilt) * arm, top - Math.sin(tilt) * arm], R = [cx + Math.cos(tilt) * arm, top + Math.sin(tilt) * arm];
    const drop = 22 * u, slack = Math.sin(time * 1.9 + .8) * state.sway * 3.4 * u * (calm.matches ? 0 : 1), M = [L[0] + slack, L[1] + drop], F = [R[0] + slack, R[1] + drop];
    // Barra de los hijos: cuelga del centro; al desviar, el adolescente pasa a colgar de los dos adultos.
    const hub = [cx, top + 41 * u], armB = 14 * u, tB = [hub[0] - Math.cos(low) * armB, hub[1] - Math.sin(low) * armB], bB = [hub[0] + Math.cos(low) * armB, hub[1] + Math.sin(low) * armB];
    const own = [tB[0], tB[1] + 13 * u], mid = [(M[0] + F[0]) / 2, Math.max(M[1], F[1]) + mix(8, 21, smooth(state.load)) * u], T = [mix(own[0], mid[0], smooth(state.hang)), mix(own[1], mid[1], smooth(state.hang))];
    const Bx = mix(bB[0], cx + 15 * u, smooth(state.hang)), B = [Bx, mix(bB[1] + 10 * u, top + 64 * u, smooth(state.hang))], peg = [Bx, top + (Bx - cx) * Math.tan(tilt)];
    const paint = (shadow) => {
      const ox = shadow ? 5.5 * u : 0, oy = shadow ? 6.5 * u : 0, P = ([x, y]) => [x + ox, y + oy];
      const wire = (a, b, width, color, bend = 0) => { pen.strokeStyle = shadow ? 'rgba(6,4,3,.5)' : color; pen.lineWidth = width; pen.beginPath(); const [ax, ay] = P(a), [bx, by] = P(b); pen.moveTo(ax, ay); pen.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + bend, bx, by); pen.stroke(); };
      pen.filter = shadow ? `blur(${(1.1 * u).toFixed(1)}px)` : 'none'; pen.lineCap = 'round';
      const brass = '#c9a566', thick = Math.max(1, .28 * u);
      wire([cx, -10], [cx, top], thick, brass); wire(L, R, .95 * u, brass, -1.6 * u); wire(L, M, thick, brass); wire(R, F, thick, brass);
      const kids = 1 - smooth(state.hang);
      if (kids > .03){ pen.globalAlpha = kids; wire([cx, top], hub, thick, brass); wire(tB, bB, .7 * u, brass, -.8 * u); wire(tB, own, thick, brass); wire(bB, B, thick, brass); }
      if (kids < .97){ pen.globalAlpha = 1 - kids; wire(peg, B, thick, brass); }
      pen.globalAlpha = 1;
      if (state.hang > .05){ pen.globalAlpha = state.hang; const pull = mix(.3, 1.1, state.set) * u; wire(M, T, pull, brass); wire(F, T, pull, brass); if (state.set > .1){ pen.globalAlpha = state.set * state.hang; wire(M, F, pull, brass); } pen.globalAlpha = 1; }
      const piece = ([x, y], key, size, round) => {
        const [px, py] = P([x, y]), r = size * u;
        if (shadow) pen.fillStyle = 'rgba(6,4,3,.62)'; else { const fill = pen.createRadialGradient(px - r * .5, py - r * .6, r * .1, px, py, r * 1.5); fill.addColorStop(0, DISC[key][0]); fill.addColorStop(1, DISC[key][1]); pen.fillStyle = fill; }
        pen.beginPath(); round ? pen.arc(px, py, r, 0, 6.3) : pen.roundRect(px - r * .92, py - r * .92, r * 1.84, r * 1.84, r * .1); pen.fill();
        if (!shadow){ pen.strokeStyle = 'rgba(255,238,210,.28)'; pen.lineWidth = 1; pen.stroke(); }
      };
      piece(M, 'm', 7.4, true); piece(F, 'f', 7.4, false); piece(B, 'b', 3.9, false); piece(T, 't', mix(5, 7.2, smooth(state.load)), true);
    };
    paint(true);
    // El conflicto, entre los dos adultos.
    if (state.heat > .03){ const teeth = 11, glowing = calm.matches ? 1 : .75 + Math.sin(time * 9) * .25; pen.filter = 'none'; pen.strokeStyle = `rgba(${RED},${state.heat * glowing})`; pen.shadowColor = `rgb(${RED})`; pen.shadowBlur = 16; pen.lineWidth = .45 * u; pen.beginPath(); for (let i = 0; i <= teeth; i++){ const s = i / teeth, x = mix(M[0] + 9.5 * u, F[0] - 9.5 * u, s), y = mix(M[1], F[1], s) + (i % 2 ? 1 : -1) * 2.6 * u * (i && i < teeth ? 1 : 0) * glowing; pen[i ? 'lineTo' : 'moveTo'](x, y); } pen.stroke(); pen.shadowBlur = 0; }
    paint(false);
    // Y toda la atención, en el hijo.
    if (state.load > .2){ const light = pen.createRadialGradient(T[0], T[1], 0, T[0], T[1], 24 * u); light.addColorStop(0, `rgba(255,206,120,${.34 * state.load})`); light.addColorStop(1, 'rgba(255,190,100,0)'); pen.globalCompositeOperation = 'lighter'; pen.fillStyle = light; pen.beginPath(); pen.arc(T[0], T[1], 24 * u, 0, 6.3); pen.fill(); pen.globalCompositeOperation = 'source-over'; }
  });
  function go(to){
    step = to; press(buttons, buttons[to]);
    reader.innerHTML = `<p class="fig-lap">${esc(ctx.t('figures.lap', 'Vuelta {number}', { number:lap }))}</p><h4><i>${to + 1}</i>${esc(title(steps[to]))}</h4><p>${esc(text(steps[to]))}${cite(steps[to])}</p>`;
    actions.innerHTML = `<button type="button" class="is-main">${esc(to === last ? ctx.t('figures.repeatLap', 'Repetir otra vuelta') : ctx.t('figures.nextStep', 'Paso siguiente'))}</button>`; refresh();
  }
  actions.addEventListener('click', (event) => { if (!event.target.closest('button')) return; if (step === last) lap++; go((step + 1) % steps.length); actions.querySelector('button').focus({ preventScroll:true }); });
  buttons.forEach((button, i) => button.addEventListener('click', () => go(i)));
  go(0);
}

export const KINDS = { sillas, puerta, movil };
export const GLYPHS = {
  sillas:'<path d="M5 15V7q5-3 10 0v8zM25 15V7q5-3 10 0v8zM15 34V27q5-3 10 0v7z"/><path d="M4 21H36" stroke-dasharray="3 3"/>',
  puerta:'<path d="M9 36V4H31V36M4 36H36M9 4 20 9V33L9 36"/><circle cx="17" cy="21" r="1"/>',
  movil:'<path d="M20 2V10M6 10H34M6 10V17M34 10V16M9 24 20 31 31 23"/><circle cx="6" cy="21" r="4"/><path d="M30 16h8v8h-8z"/><circle cx="20" cy="33.500" r="3.500"/>',
};
