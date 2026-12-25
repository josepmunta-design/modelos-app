// Escenas de Ellis (REBT). De dónde sale cada imagen: los once dólares son la demostración
// del propio Ellis (The Practice of REBT, 2007, pp. 40-41); la nieve en verano (cap. 10), la
// cesta de fruta (cap. 11) y las dos dimensiones de la emoción (cap. 2, figs. 2.3 y 2.4) son de
// DiGiuseppe et al., A Practitioner's Guide to REBT (2014). El vaho y el espejo son nuestros.
import { calm, cite, clamp, cover, credit, esc, heading, live, mix, picture, press, random, say, smooth, text, title } from './figures.js';

const asset = (ctx, name, done) => { const image = new Image(); image.onload = done; image.src = `/assets/escenas/${ctx.modelId}/${name}.webp`; return image; };
const RED = [255, 92, 66], GOLD = [255, 214, 150], tint = (a, b, t) => a.map((v, i) => Math.round(mix(v, b[i], t)));

/* ---- Dinero: las monedas son las mismas; lo que cambia es la creencia ---- */
function dinero(ctx, cfg){
  const map = ctx.get(cfg.module), node = new Map(map.datos.map((item) => [item.id, item])), [A, B, C, D, E, HEALTHY] = map.datos.map((item) => item.id);
  const pair = (id, key, options) => `<div><h4>${esc(title(node.get(id)))}</h4>${options.map(([value, name, fallback], i) => `<button type="button" data-${key}="${value}" aria-pressed="${!i}">${esc(ctx.t(name, fallback))}</button>`).join('')}</div>`;
  const root = ctx.scene('dinero', `<div class="fig-copy">${heading(map).replace(/(?:\p{L}-){2,}\p{L}/u, '<span class="fig-abc">$&</span>')}${say(ctx, 'figures.ellisMoney', 'Ellis lo enseñaba con dinero: imagina que quieres llevar siempre once dólares encima. Cambia lo que tienes y lo que crees, y mira qué pasa.')}
      <div class="fig-pairs">${pair(A, 'have', [['10', 'figures.ellisTen', 'Llevo 10'], ['15', 'figures.ellisFifteen', 'Llevo 15']])}${pair(B, 'creed', [['prefer', 'figures.ellisPrefer', 'Preferiría llevar 11'], ['must', 'figures.ellisMust', 'Tengo que llevar 11']])}</div></div>
    <div class="fig-stage"><img class="fig-tray" src="/assets/escenas/${ctx.modelId}/${cfg.image}.webp" alt="" width="1444" height="847" loading="lazy" draggable="false"><canvas aria-hidden="true"></canvas><p class="fig-mood" aria-live="polite"></p>${credit(ctx)}</div>
    <div class="fig-path" role="group">${map.datos.map((item) => `<button type="button" data-node="${item.id}" aria-pressed="false">${esc(title(item))}</button>`).join('')}</div>
    <div class="fig-reader" aria-live="polite"></div>`, [map]);
  root.classList.add('fig-tres');
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), mood = root.querySelector('.fig-mood');
  const have = [...root.querySelectorAll('[data-have]')], creeds = [...root.querySelectorAll('[data-creed]')], nodes = [...root.querySelectorAll('[data-node]')];
  const next = random(12), coins = Array.from({ length:15 }, (_, i) => ({ on:i < 10 ? 1 : 0, turn:next() * 6.28, dx:(next() - .5) * .1, dy:(next() - .5) * .1, face:Math.floor(next() * 4), phase:next() * 6.28 }));
  let count = 10, must = 0, goal = 0, box = [0, 0, 1], tray = [0, 0, 1], change = 0, stamp = 0; const holder = root.querySelector('.fig-tray');
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    const [left, top, d] = box; stamp = time; must += (goal - must) * (calm.matches ? 1 : .05);
    const place = (i) => { const coin = coins[i]; return [left + (i % 5 + .5 + coin.dx) * d * 1.12, top + (Math.floor(i / 5) + .5 + coin.dy) * d * 1.12]; };
    const [hx, hy] = place(10), since = time - change;
    // Con la exigencia, la luz se cierra sobre lo que falta, o sobre lo que podría faltar.
    if (must > .02){
      const [tx, ty, tw] = tray; pen.save(); pen.beginPath(); pen.roundRect(tx + tw * .003, ty + tw * .003, tw * .994, tw * .58, tw * .03); pen.clip();
      const cx = count > 10 ? place(12)[0] : hx, dark = pen.createRadialGradient(cx, hy, d * .5, cx, hy, d * 4.6); dark.addColorStop(0, `rgba(60,6,2,${must * .1})`); dark.addColorStop(.35, `rgba(28,3,1,${must * .55})`); dark.addColorStop(1, `rgba(6,1,0,${must * .82})`); pen.fillStyle = dark; pen.fillRect(0, 0, w, h); pen.restore();
    }
    const doubt = count > 10 && must > .5 && (calm.matches || since > 1.6) ? (calm.matches ? .75 : smooth(clamp(Math.sin((since - 1.6) * 1.7 - 1.2) * 1.4 + .4))) : 0;
    coins.forEach((coin, i) => {
      coin.on += ((i < count ? 1 : 0) - coin.on) * (calm.matches ? 1 : .09 - (i % 5) * .009);
      const [x0, y0] = place(i), shake = calm.matches ? 0 : must * d * .014, x = x0 + Math.sin(time * 31 + coin.phase) * shake, y = y0 + Math.cos(time * 37 + coin.phase) * shake, seen = coin.on * (i > 9 ? 1 - doubt * .92 : 1);
      if (i === 10 || (i > 9 && doubt > .05)){ // el sitio de la undécima, y las que se podrían perder
        const alpha = i === 10 ? Math.max(1 - coin.on, doubt) : doubt, beat = calm.matches ? 1 : .75 + Math.sin(time * 5) * .25, color = tint([244, 236, 222], RED, must);
        pen.strokeStyle = `rgba(${color},${alpha * mix(.42, beat, must)})`; pen.lineWidth = mix(1.4, 3.4, must); pen.setLineDash([d * .06, d * .05]); pen.shadowColor = `rgb(${RED})`; pen.shadowBlur = must * 26; pen.beginPath(); pen.arc(x0, y0, d * .49, 0, 6.3); pen.stroke(); pen.setLineDash([]); pen.shadowBlur = 0;
        if (i === 10){ pen.fillStyle = `rgba(${color},${alpha * mix(.55, 1, must)})`; pen.font = `500 ${d * .3}px ${face}`; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillText('11', x0, y0 + d * .02); }
      }
      if (seen < .02 || !images[coin.face].naturalWidth) return;
      const size = d * mix(1.5, 1, smooth(clamp(coin.on)));
      pen.save(); pen.globalAlpha = clamp(seen); pen.translate(x, y); pen.shadowColor = 'rgba(0,0,0,.85)'; pen.shadowBlur = d * .1; pen.shadowOffsetX = -d * .05; pen.shadowOffsetY = d * .06; pen.rotate(coin.turn); pen.drawImage(images[coin.face], -size / 2, -size / 2, size, size); pen.restore();
    });
  }, (w, h) => {
    const wide = root.clientWidth > 900, T = Math.min(w - (wide ? 70 : 20), (h - (wide ? 62 : 8)) * 1.705), x = (w - T) / (wide ? 3 : 2), d = Math.min(T * .85 / 5.6, T / 1.705 * .76 / 3.36);
    tray = [x, 0, T]; Object.assign(holder.style, { left:`${x}px`, width:`${T}px` }); box = [x + (T - d * 5.6) / 2, (T / 1.705 - d * 3.36) / 2, d]; mood.style.left = wide ? `${x + 8}px` : ''; mood.style.top = wide ? `${T / 1.705 + 14}px` : '';
  });
  const face = getComputedStyle(root.querySelector('button')).fontFamily, images = [1, 2, 3, 4].map((n) => asset(ctx, `moneda-${n}`, () => refresh(true)));

  function read(id){
    nodes.forEach((button) => button.setAttribute('aria-pressed', button.dataset.node === id));
    const ties = map.relaciones.filter((tie) => tie.origen === id || (tie.destino === id && ![A, B].includes(id)));
    reader.innerHTML = `<div><h4>${esc(title(node.get(id)))}</h4><p>${esc(text(node.get(id)))}${cite(node.get(id))}</p></div>${ties.map((tie) => `<div><p class="fig-column">${esc(title(node.get(tie.origen)))} → ${esc(title(node.get(tie.destino)))}</p><h5>${esc(tie.etiqueta)}</h5><p>${esc(tie.descripcion)}</p></div>`).join('')}`;
  }
  function show(first){
    const creed = goal ? 'must' : 'prefer', path = goal ? [A, B, C] : [A, B, D, E, HEALTHY]; root.dataset.creed = creed; change = stamp;
    press(have, have.find((button) => button.dataset.have === String(count))); press(creeds, creeds.find((button) => button.dataset.creed === creed));
    nodes.forEach((button) => { button.dataset.on = path.includes(button.dataset.node); });
    const line = goal ? count > 10 ? ctx.t('figures.ellisRelief', 'Alivio… hasta que piensas: ¿y si pierdo cinco?') : ctx.t('figures.ellisPanic', 'Mucha ansiedad, o depresión') : count > 10 ? '' : ctx.t('figures.ellisConcern', 'Frustración o preocupación, pero nada más');
    mood.innerHTML = `<b>${goal ? 'C' : 'C′'}</b> ${esc(line || title(node.get(HEALTHY)).replace(/^\S+\s·\s/, ''))}`;
    read(first ? B : goal ? C : D); refresh();
  }
  have.forEach((button) => button.addEventListener('click', () => { count = Number(button.dataset.have); show(); }));
  creeds.forEach((button) => button.addEventListener('click', () => { goal = button.dataset.creed === 'must' ? 1 : 0; show(); }));
  nodes.forEach((button) => button.addEventListener('click', () => read(button.dataset.node)));
  show(true);
}

/* ---- Ventana: exigir no cambia lo de fuera; empaña el cristal ---- */
function ventana(ctx, cfg){
  const module = ctx.get(cfg.module), items = module.datos.flatMap((group) => group.items), GLASS = [.411, .083, .953, .842]; let index = 0;
  const root = ctx.scene('ventana', `<div class="fig-copy">${heading(module)}${say(ctx, 'figures.ellisSnow', 'En REBT se usa esta comparación: es pleno verano y alguien exige, puño en alto, que fuera esté nevado. Elige una exigencia y mantén pulsado el botón.')}
      <div class="fig-forms">${module.datos.map((group) => `<div><h4>${esc(title(group))}</h4>${group.items.map((item) => `<button type="button" data-item="${index++}" aria-pressed="false">${esc(title(item))}</button>`).join('')}</div>`).join('')}</div></div>
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image, '100% 40%')}</div><div class="fig-pane"><div class="fig-fog">${picture(ctx, cfg.image, '100% 40%')}</div><p class="fig-demand"></p></div><div class="fig-heat"></div><button type="button" class="fig-push">${esc(ctx.t('figures.ellisDemand', 'Exigirlo'))}</button><p class="fig-outside" aria-live="polite"></p>${credit(ctx)}</div>
    <div class="fig-reader" aria-live="polite"></div>`, [module]);
  root.classList.add('fig-tres');
  const stage = root.querySelector('.fig-stage'), pane = root.querySelector('.fig-pane'), fog = root.querySelector('.fig-fog'), demand = root.querySelector('.fig-demand'), heat = root.querySelector('.fig-heat'), pushButton = root.querySelector('.fig-push'), outside = root.querySelector('.fig-outside'), reader = root.querySelector('.fig-reader'), buttons = [...root.querySelectorAll('[data-item]')];
  let level = 0, held = false, until = 0, frame = 0, last = 0, told = false;
  const paint = () => {
    const now = performance.now(), step = Math.min(50, now - last); last = now; const on = held || now < until;
    level = calm.matches ? (on ? 1 : 0) : clamp(level + (on ? step / 2600 : -step / 1500)); const k = smooth(level), shake = calm.matches ? 0 : k * k * 5;
    fog.style.opacity = k.toFixed(3); heat.style.opacity = (k * .9).toFixed(3); pushButton.style.setProperty('--level', level.toFixed(3));
    demand.style.transform = `translate(calc(-50% + ${(Math.sin(now / 21) * shake).toFixed(1)}px),calc(-50% + ${(Math.cos(now / 27) * shake).toFixed(1)}px)) scale(${mix(1, 1.24, k).toFixed(3)})`;
    if (level > .85 && !told){ told = true; outside.textContent = ctx.t('figures.ellisOutside', 'Fuera no ha cambiado nada. Desde dentro, cada vez se ve menos.'); } root.dataset.told = told;
    frame = on || level > 0 ? requestAnimationFrame(paint) : 0;
  };
  const start = () => { last = performance.now(); if (!frame) frame = requestAnimationFrame(paint); };
  const hold = (on) => { held = on; if (on) start(); };
  pushButton.addEventListener('pointerdown', (event) => { pushButton.setPointerCapture(event.pointerId); hold(true); });
  ['pointerup', 'pointercancel', 'blur'].forEach((name) => pushButton.addEventListener(name, () => hold(false)));
  pushButton.addEventListener('contextmenu', (event) => event.preventDefault());
  pushButton.addEventListener('keydown', (event) => { if ([' ', 'Enter'].includes(event.key)){ event.preventDefault(); if (!event.repeat) hold(true); } });
  pushButton.addEventListener('keyup', () => hold(false));
  pushButton.addEventListener('click', () => { if (level < .3){ until = performance.now() + 3200; start(); } }); // un toque breve también lo enseña
  new ResizeObserver(() => {
    const w = stage.clientWidth, h = root.querySelector('.fig-photo').clientHeight, at = cover(w, h, 1, .4), [l, t] = at(GLASS[0], GLASS[1]), [r, b] = at(GLASS[2], GLASS[3]), x = Math.max(0, l), y = Math.max(0, t);
    Object.assign(pane.style, { left:`${x}px`, top:`${y}px`, width:`${Math.min(w, r + 5) - x}px`, height:`${b - y}px` }); Object.assign(fog.style, { left:`${-x}px`, top:`${-y}px`, width:`${w}px`, height:`${h}px` });
  }).observe(stage);
  function read(i){
    const item = items[i]; press(buttons, buttons[i]); demand.textContent = item.ejemploClinico; told = false; outside.textContent = ''; root.dataset.told = false;
    reader.innerHTML = `<div><h4>${esc(title(item))}</h4><p>${esc(text(item))}${cite(item)}</p></div><div><h5>${esc(ctx.t('figures.linkedTo', 'Enlaza con'))}</h5><p>${item.relaciones.map(esc).join(' · ')}</p></div>`;
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => read(i))); read(0);
}

/* ---- Cesta: una pieza podrida no hace podrida la cesta ---- */
function cesta(ctx, cfg){
  const module = ctx.get(cfg.module), { columnas, filas } = module.datos, SPOTS = [[.37, .795, -3], [.525, .845, 2.5], [.68, .795, -2], [.835, .85, 3]];
  const side = (cell, name) => `<span class="fig-side is-${name}"><img src="/assets/escenas/${ctx.modelId}/etiqueta.webp" alt="" width="760" height="374" loading="lazy" draggable="false"><b>${esc(title(cell))}</b></span>`;
  const root = ctx.scene('cesta', `<div class="fig-copy">${heading(module)}${say(ctx, 'figures.ellisBasket', 'Otra comparación de REBT: en una cesta grande hay piezas buenas y alguna podrida. ¿Qué etiqueta le pondrías a la cesta entera? Da la vuelta a cada una.')}</div>
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.rotten, '100% 100%')}<div class="fig-fresh">${picture(ctx, cfg.image, '100% 100%')}</div>${credit(ctx)}</div>
      <div class="fig-tags">${filas.map((row, i) => `<button type="button" class="fig-tag" data-tag="${i}" aria-pressed="false" style="--tilt:${SPOTS[i][2]}deg"><span class="fig-turning">${side(row.celdas[0], 'front')}${side(row.celdas[1], 'back')}</span></button>`).join('')}</div></div>
    <div class="fig-reader" aria-live="polite"></div>`, [module]);
  root.classList.add('fig-tres');
  const photo = root.querySelector('.fig-photo'), fresh = root.querySelector('.fig-fresh'), reader = root.querySelector('.fig-reader'), tags = [...root.querySelectorAll('.fig-tag')];
  const radius = filas.map(() => 0); let frame = 0, at = cover(1, 1);
  const turned = (i) => tags[i].getAttribute('aria-pressed') === 'true';
  const paint = () => {
    const all = tags.every((_, i) => turned(i)); let moving = false;
    radius.forEach((r, i) => { const goal = turned(i) ? all ? 1.15 : .2 : 0; radius[i] = calm.matches ? goal : r + (goal - r) * .055; if (Math.abs(goal - radius[i]) > .003) moving = true; else radius[i] = goal; });
    const mask = radius.map((r, i) => { const [x, y, W] = at(SPOTS[i][0], .55); return `radial-gradient(circle at ${x}px ${y}px,#000 ${r * W * .55}px,transparent ${r * W + .01}px)`; }).join(',');
    fresh.style.webkitMaskImage = fresh.style.maskImage = mask; frame = moving ? requestAnimationFrame(paint) : 0;
  };
  new ResizeObserver(() => {
    const wide = root.clientWidth > 900; at = cover(photo.clientWidth, photo.clientHeight, 1, 1);
    tags.forEach((tag, i) => { const [x, y, W] = at(SPOTS[i][0], SPOTS[i][1]); Object.assign(tag.style, wide ? { left:`${x}px`, top:`${y}px`, width:`${W * .162}px` } : { left:'', top:'', width:'' }); });
    if (!frame) paint();
  }).observe(photo);
  function read(i){
    const on = turned(i), cells = filas[i].celdas, block = (c) => `<div${c === (on ? 1 : 0) ? ' class="is-now"' : ''}><p class="fig-column">${esc(title(columnas[c]))}</p><h5>${esc(title(cells[c]))}</h5><p>${esc(text(cells[c]))}${cite(cells[c])}</p></div>`;
    reader.innerHTML = `<h4>${esc(title(filas[i]))}${cite(filas[i])}</h4>${[0, 1, 2].map(block).join('')}`;
  }
  tags.forEach((tag, i) => tag.addEventListener('click', () => { tag.setAttribute('aria-pressed', !turned(i)); read(i); if (!frame) frame = requestAnimationFrame(paint); }));
  tags.forEach((tag, i) => { const label = () => tag.setAttribute('aria-label', `${title(filas[i])}: ${title(filas[i].celdas[turned(i) ? 1 : 0])}`); label(); tag.addEventListener('click', label); });
  read(filas.length - 1);
}

/* ---- Giro: la emoción cambia de cualidad sin perder fuerza ---- */
function giro(ctx, cfg){
  const module = ctx.get(cfg.module), { columnas, filas } = module.datos;
  const root = ctx.scene('giro', `<div class="fig-copy">${heading(module)}${say(ctx, 'figures.ellisTwoAxes', 'No es una sola escala de más a menos: son dos dimensiones. Gira la aguja sin acortarla.')}<div class="fig-rows">${filas.map((row, i) => `<button type="button" data-row="${i}" aria-pressed="false">${esc(title(row))}</button>`).join('')}</div></div>
    <div class="fig-stage"><div class="fig-field"><canvas aria-hidden="true"></canvas><button type="button" class="fig-grip" aria-label="${esc(module.titulo)}"></button><p class="fig-arc">${esc(ctx.t('figures.ellisSameStrength', 'la misma fuerza'))}</p></div>
      <div class="fig-poles" aria-live="polite">${[1, 0].map((c) => `<div data-pole="${c}"><h4>${esc(title(columnas[c]))}</h4><p></p></div>`).join('')}</div></div>
    <div class="fig-reader" aria-live="polite"></div>`, [module]);
  root.classList.add('fig-tres');
  const stage = root.querySelector('.fig-field'), grip = root.querySelector('.fig-grip'), arc = root.querySelector('.fig-arc'), reader = root.querySelector('.fig-reader'), buttons = [...root.querySelectorAll('[data-row]')];
  const poles = Object.fromEntries([...root.querySelectorAll('[data-pole]')].map((pole) => [pole.dataset.pole, pole])), next = random(31), HALF = Math.PI / 2;
  const LEAN = [.84, .93, .73, .88, .64], hands = filas.map((_, i) => ({ turn:HALF * LEAN[i], goal:HALF * LEAN[i], size:[.94, .86, .76, .7, .9][i], far:[.94, .86, .76, .7, .9][i], heat:0,
    threads:Array.from({ length:34 }, () => ({ lane:next() * 2 - 1, wave:next() * 6.28, reach:.86 + next() * .2, bend:next() * 2 - 1, tone:next() })), motes:Array.from({ length:46 }, () => ({ a:next() * 6.28, r:Math.sqrt(next()), s:.4 + next(), p:next() * 6.28 })) }));
  let on = 0, box = [0, 0, 1], held = false;
  const tip = (hand, size = hand.size, turn = hand.turn) => [box[0] + Math.cos(turn) * box[2] * size, box[1] - Math.sin(turn) * box[2] * size];
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    const [ox, oy, R] = box, ease = calm.matches ? 1 : held ? .4 : .08;
    hands.forEach((hand, i) => { hand.turn += (hand.goal - hand.turn) * ease; hand.size += (hand.far - hand.size) * ease; hand.heat += ((i === on ? 1 : 0) - hand.heat) * (calm.matches ? 1 : .09); });
    const now = hands[on], bad = clamp(now.turn / HALF);
    // Los dos ejes y el arco de igual fuerza.
    pen.lineCap = 'round'; pen.lineWidth = 1.2;
    for (const [x, y, color, k] of [[ox, oy - R * 1.06, RED, bad], [ox + R * 1.06, oy, GOLD, 1 - bad]]){ const line = pen.createLinearGradient(ox, oy, x, y); line.addColorStop(0, `rgba(${color},.15)`); line.addColorStop(1, `rgba(${color},${mix(.35, .95, k)})`); pen.strokeStyle = line; pen.beginPath(); pen.moveTo(ox, oy); pen.lineTo(x, y); pen.stroke(); }
    const sweep = pen.createLinearGradient(ox, oy - R * now.size, ox + R * now.size, oy); sweep.addColorStop(0, `rgba(${RED},.6)`); sweep.addColorStop(1, `rgba(${GOLD},.6)`); pen.strokeStyle = sweep; pen.setLineDash([2, 9]); pen.lineWidth = 2; pen.beginPath(); pen.arc(ox, oy, R * now.size, -HALF, 0); pen.stroke(); pen.setLineDash([]);
    [...hands.keys()].sort((a, b) => hands[a].heat - hands[b].heat).forEach((i) => {
      const hand = hands[i], k = clamp(hand.turn / HALF), knot = smooth(k), alpha = mix(.2, 1, hand.heat), [tx, ty] = tip(hand), dx = tx - ox, dy = ty - oy, long = Math.hypot(dx, dy) || 1, ux = dx / long, uy = dy / long, color = tint(GOLD, RED, knot), light = tint([255, 244, 222], [255, 190, 170], knot);
      const beat = calm.matches ? 0 : time;
      for (const thread of hand.threads){ // del lado perturbador las hebras se enredan y tiemblan; del otro, corren juntas
        const wide = R * mix(.045, .085, knot), end = long * mix(1, thread.reach, .5 + knot * .5); pen.beginPath();
        for (let s = 0; s <= 18; s++){
          const t = s / 18, swell = Math.sin(t * Math.PI), rough = knot * Math.sin(t * (9 + thread.reach * 14) + thread.wave + beat * (2 + knot * 5)) * R * .034 * swell, flow = Math.sin(t * 4 + thread.wave + beat * .9) * R * .008, off = thread.lane * wide * swell * mix(.7, 1.1, thread.reach) + rough + flow + thread.bend * knot * R * .03 * swell;
          pen[s ? 'lineTo' : 'moveTo'](ox + ux * end * t - uy * off, oy + uy * end * t + ux * off);
        }
        pen.strokeStyle = `rgba(${thread.tone < .3 ? light : color},${alpha * mix(.3, .8, thread.tone)})`; pen.lineWidth = thread.tone < .3 ? 1.5 : .9; pen.stroke();
      }
      pen.globalCompositeOperation = 'lighter';
      const halo = pen.createRadialGradient(tx, ty, 0, tx, ty, R * .16); halo.addColorStop(0, `rgba(${color},${alpha * .5})`); halo.addColorStop(1, `rgba(${color},0)`); pen.fillStyle = halo; pen.beginPath(); pen.arc(tx, ty, R * .16, 0, 6.3); pen.fill();
      for (const mote of hand.motes){ const spin = mote.a + beat * mote.s * mix(.25, 1.1, knot), f = mote.r * R * mix(.07, .12, knot); pen.fillStyle = `rgba(${light},${alpha * mix(.3, .9, Math.abs(Math.sin(beat * mote.s + mote.p)))})`; pen.beginPath(); pen.arc(tx + Math.cos(spin) * f, ty + Math.sin(spin * mix(1, 1.6, knot)) * f, 1.3 * mote.s + .3, 0, 6.3); pen.fill(); }
      pen.globalCompositeOperation = 'source-over';
    });
    const [gx, gy] = tip(now); grip.style.transform = `translate(${gx}px,${gy}px) translate(-50%,-50%)`;
    const [ax, ay] = [ox + Math.cos(HALF * .5) * R * (now.size + .035), oy - Math.sin(HALF * .5) * R * (now.size + .035)]; arc.style.transform = `translate(${ax}px,${ay}px) rotate(45deg) translate(-50%,-50%)`; arc.style.opacity = clamp(Math.abs(now.turn / HALF - .5) * 9 - .8, 0, .9).toFixed(2);
    poles[1].style.opacity = mix(.4, 1, bad).toFixed(2); poles[0].style.opacity = mix(1, .4, bad).toFixed(2);
  }, (w, h) => {
    const wide = root.clientWidth > 900, left = wide ? w * .1 : 24; box = wide ? [left, h * .86, Math.min(h * .76, (w - left) * .8)] : [left, h - 34, Math.min(h - 80, (w - left) / 1.2)];
    if (wide){ Object.assign(poles[1].style, { left:`${left + box[2] * .44}px`, top:`${box[1] - box[2] * 1.12}px` }); Object.assign(poles[0].style, { left:`${left + box[2] * 1.06}px`, top:`${box[1] + 16}px` }); } else for (const pole of Object.values(poles)) pole.style.left = pole.style.top = '';
  });
  function set(turn, far){ const hand = hands[on]; hand.goal = clamp(turn, .04, HALF - .04); hand.far = clamp(far, .3, 1); refresh(); }
  function read(i){
    on = i; press(buttons, buttons[i]); const cells = filas[i].celdas; poles[0].lastElementChild.textContent = text(cells[0]); poles[1].lastElementChild.textContent = text(cells[1]);
    reader.innerHTML = `<h4>${esc(title(columnas[2]))}</h4><p>${esc(text(cells[2]))}${cite(filas[i])}</p>`; refresh();
  }
  const pull = (event) => { const frame = stage.getBoundingClientRect(), x = event.clientX - frame.left - box[0], y = box[1] - (event.clientY - frame.top); set(Math.atan2(Math.max(0, y), Math.max(1, x)), Math.hypot(x, y) / box[2]); };
  grip.addEventListener('pointerdown', (event) => { held = true; grip.setPointerCapture(event.pointerId); });
  grip.addEventListener('pointermove', (event) => { if (held) pull(event); });
  ['pointerup', 'pointercancel'].forEach((name) => grip.addEventListener(name, () => { held = false; }));
  grip.addEventListener('keydown', (event) => { const hand = hands[on], step = { ArrowRight:[-.12, 0], ArrowLeft:[.12, 0], ArrowUp:[0, .06], ArrowDown:[0, -.06] }[event.key]; if (step){ event.preventDefault(); set(hand.goal + step[0], hand.far + step[1]); } });
  buttons.forEach((button, i) => button.addEventListener('click', () => read(i))); read(0);
}

/* ---- Espejo: el malestar por el propio malestar, y la salida ---- */
function espejo(ctx, cfg){
  const module = ctx.get(cfg.module), steps = module.datos, last = steps.length - 1, GLASS = [.2135, .1647, .787, .694], RATIO = 1672 / 941, SHRINK = GLASS[2] - GLASS[0];
  const root = ctx.scene('espejo', `<div class="fig-stage"><canvas aria-hidden="true"></canvas>${credit(ctx)}</div>
    <div class="fig-copy">${heading(module)}<ol class="fig-steps">${steps.map((step, i) => `<li><button type="button" data-step="${i}" aria-pressed="false"><i>${i + 1}</i>${esc(title(step))}</button></li>`).join('')}</ol><div class="fig-reader" aria-live="polite"></div><div class="fig-actions"></div>
      ${say(ctx, 'figures.ellisMirror', 'Ellis hablaba de síntomas secundarios: ansiedad por la ansiedad, depresión por la depresión. El espejo es una imagen de esa idea.')}</div>`, [module]);
  root.classList.add('fig-tres');
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), actions = root.querySelector('.fig-actions'), buttons = [...root.querySelectorAll('[data-step]')];
  // Por paso: cuántos reflejos se ven, cuánto enrojecen, a qué velocidad se cae hacia dentro y cuánto arde la llama.
  const STATES = [{ depth:.35, heat:0, fall:0, burn:.75 }, { depth:1, heat:.25, fall:0, burn:.6 }, { depth:2.6, heat:.6, fall:0, burn:.8 }, { depth:9, heat:.9, fall:.3, burn:1.15 }, { depth:9, heat:1.2, fall:.09, burn:1.35 }, { depth:.35, heat:0, fall:0, burn:1.15 }];
  let step = 0, lap = 1, zoom = 0, before = 0, state = { ...STATES[0] };
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    if (!room.naturalWidth) return;
    const delta = clamp(time - before, 0, .05); before = time; for (const key of Object.keys(state)) state[key] += (STATES[step][key] - state[key]) * (calm.matches ? 1 : key === 'depth' ? .035 : .05);
    // La caída es infinita: al llegar a un reflejo, ese pasa a ser la habitación.
    if (calm.matches) zoom = 0; else if (STATES[step].fall) zoom = (zoom + delta * state.fall) % 1; else if (zoom) zoom = zoom > .5 ? Math.min(1, zoom + delta * .9) % 1 : Math.max(0, zoom - delta * .9);
    const W0 = Math.max(w * 1.32, h * .86 * RATIO), H0 = W0 / RATIO, x0 = w * .5 - W0 / 2, y0 = (h - H0) / 2;
    const inside = ([x, y, W]) => { const gx = x + GLASS[0] * W, gy = y + GLASS[1] * W / RATIO, gw = SHRINK * W, gh = (GLASS[3] - GLASS[1]) * W / RATIO; return { glass:[gx, gy, gw, gh], next:[gx, gy - (gw / RATIO - gh) * .72, gw] }; };
    const first = [x0, y0, W0], one = inside(first).next, fx = (one[0] - x0 * one[2] / W0) / (1 - one[2] / W0), fy = (one[1] - y0 * one[2] / W0) / (1 - one[2] / W0), grow = SHRINK ** -zoom; // punto fijo hacia el que se cae
    let place = [fx + (x0 - fx) * grow, fy + (y0 - fy) * grow, W0 * grow];
    pen.save();
    for (let level = 0; level < 11; level++){
      const seen = level ? clamp(state.depth - level + 1 + zoom * (state.depth > 6 ? 1 : 0)) : 1; if (seen < .01 || place[2] < 6) break;
      const [x, y, W] = place, H = W / RATIO, red = clamp((level + zoom) * .13 * state.heat, 0, .62);
      pen.globalAlpha = seen; pen.drawImage(room, x, y, W, H);
      if (red){ pen.globalCompositeOperation = 'overlay'; pen.fillStyle = `rgba(255,34,8,${Math.min(1, red * 1.5)})`; pen.fillRect(x, y, W, H); pen.globalCompositeOperation = 'source-over'; }
      const flick = calm.matches ? 1 : .9 + Math.sin(time * 9 + level * 2) * .05 + Math.sin(time * 23 + level) * .05, size = W * (.1 + state.burn * .13) * flick, lx = x + W * .4995, ly = y + H * .815, fire = pen.createRadialGradient(lx, ly, 0, lx, ly, size), color = tint([255, 176, 92], [255, 62, 26], clamp(red * 1.7));
      fire.addColorStop(0, `rgba(${color},${.34 * state.burn})`); fire.addColorStop(.4, `rgba(${color},${.13 * state.burn})`); fire.addColorStop(1, `rgba(${color},0)`); pen.globalCompositeOperation = 'lighter'; pen.fillStyle = fire; pen.fillRect(lx - size, ly - size, size * 2, size * 2); pen.globalCompositeOperation = 'source-over';
      const deeper = inside(place); pen.beginPath(); pen.rect(...deeper.glass); pen.clip(); place = deeper.next;
    }
    pen.restore();
  });
  const room = asset(ctx, cfg.image, () => refresh(true));
  const act = (to, name, main) => `<button type="button" data-to="${to}"${main ? ' class="is-main"' : ''}>${esc(name)}</button>`;
  function go(to){
    step = to; press(buttons, buttons[to]);
    reader.innerHTML = `${to === last ? '' : `<p class="fig-lap">${esc(ctx.t('figures.lap', 'Vuelta {number}', { number:lap }))}</p>`}<h4>${esc(title(steps[to]))}</h4><p>${esc(text(steps[to]))}${cite(steps[to])}</p>`;
    // En el penúltimo paso se elige: otra vuelta o la salida. La aceptación no reinicia el ciclo.
    actions.innerHTML = to === last ? act(0, ctx.t('figures.restart', 'Volver a empezar')) : to === last - 1 ? act(1, ctx.t('figures.repeatLap', 'Repetir otra vuelta')) + act(last, title(steps[last]), true) : act(to + 1, ctx.t('figures.nextStep', 'Paso siguiente'), true);
    refresh();
  }
  actions.addEventListener('click', (event) => { const button = event.target.closest('[data-to]'); if (!button) return; const to = Number(button.dataset.to); if (step === last - 1 && to === 1) lap++; if (!to) lap = 1; go(to); actions.querySelector('.is-main,button').focus({ preventScroll:true }); });
  buttons.forEach((button, i) => button.addEventListener('click', () => go(i))); go(0);
}

export const KINDS = { dinero, ventana, cesta, giro, espejo };
export const GLYPHS = {
  dinero:'<circle cx="11" cy="12" r="7"/><circle cx="28" cy="12" r="7"/><circle cx="11" cy="29" r="7"/><circle cx="28" cy="29" r="7" stroke-dasharray="3 3"/>',
  ventana:'<path d="M6 5H34V32H6ZM3 36H37M6 26l8-9 6 6 5-6 9 9"/><circle cx="27" cy="11" r="2.500"/>',
  cesta:'<path d="M5 20H35L31 35H9ZM9 20Q12 4 20 4T31 20"/><circle cx="15" cy="16" r="4"/><circle cx="24" cy="16" r="4"/>',
  giro:'<path d="M7 4V33H36M7 33 24 13M7 10Q29 11 30 33" /><circle cx="24" cy="13" r="2.500"/>',
  espejo:'<path d="M3 7H37V33H3ZM10 12H30V28H10ZM15 16H25V24H15Z"/>',
};
