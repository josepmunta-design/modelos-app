// Escenas de Freud. Las seis parten de imágenes suyas (ver FIGURES en figures.js).
import { accentOf, calm, cite, clamp, credit, esc, heading, live, mix, ours, picture, random, said, short, say, smooth, text, title } from './figures.js';

// De fracción de la foto a píxel de la escena, con object-fit:cover.
const onPhoto = (w, h, ratio, [px, py] = [.5, .5]) => {
  const W = Math.max(w, h * ratio), H = W / ratio;
  return (x, y) => [x * W - (W - w) * px, y * H - (H - h) * py];
};
function glow(pen, x, y, r, [red, green, blue], alpha){
  const light = pen.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, `rgba(${red},${green},${blue},${alpha})`); light.addColorStop(.3, `rgba(${red},${green},${blue},${alpha * .32})`); light.addColorStop(1, `rgba(${red},${green},${blue},0)`);
  pen.fillStyle = light; pen.beginPath(); pen.arc(x, y, r, 0, 6.3); pen.fill();
}
const press = (buttons, on) => buttons.forEach((button) => button.setAttribute('aria-pressed', button === on));
const WARM = [255, 214, 150], COLD = [176, 190, 214], RED = [232, 96, 84];

/* ---- Umbral: la antesala, el salón y el guardián de la puerta ---- */
function umbral(ctx, cfg){
  const levels = ctx.get(cfg.module), forms = ctx.get(cfg.forms);
  const [hall, room, eye] = [...levels.datos].sort((a, b) => a.orden - b.orden);
  const items = forms.datos.flatMap((group) => group.items);
  let index = 0;
  const root = ctx.scene('umbral', `<div class="fig-copy"><div data-pane="rooms">${heading(levels)}${say(ctx, 'figures.freudRooms', 'Así lo imaginó Freud: una gran antesala, un salón más estrecho donde reside la conciencia y, en el umbral, un guardián que decide qué pasa.')}</div>
        <div data-pane="forms" hidden>${heading(forms)}<div class="fig-forms">${forms.datos.map((group) => `<div><h4>${esc(title(group))}</h4>${group.items.map((item) => `<button type="button" data-form="${index++}" aria-pressed="false">${esc(title(item))}</button>`).join('')}</div>`).join('')}</div></div></div>
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image)}</div><canvas aria-hidden="true"></canvas>
      ${[['eye', eye], ['room', room], ['hall', hall]].map(([key, level]) => `<button type="button" class="fig-place is-${key}" data-place="${key}" aria-pressed="false">${esc(title(level))}</button>`).join('')}${credit(ctx)}</div>
    <div class="fig-reader" aria-live="polite"></div>
    <div class="fig-modes" role="group"><button type="button" data-mode="rooms" aria-pressed="true">${esc(short({ titulo:levels.titulo.split(':')[0] }))}</button><button type="button" data-mode="forms" aria-pressed="false">${esc(forms.titulo)}</button></div>`, [levels, forms]);
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), copy = root.querySelector('.fig-copy');
  const places = [...root.querySelectorAll('.fig-place')], buttons = [...root.querySelectorAll('[data-form]')], modes = [...root.querySelectorAll('[data-mode]')];
  const next = random(17), texts = { hall, room, eye };
  let map = () => [0, 0], place = 'hall', guest = null;

  // Mociones: vagan por la antesala, prueban la puerta y casi siempre las devuelven.
  const motes = Array.from({ length:44 }, (_, i) => ({ x:.31 + next() * .56, y:.72 + next() * .26, phase:next() * 6.28, speed:.4 + next() * .8, size:.6 + next(), start:next() * 14, every:9 + next() * 12, passes:i % 7 === 0 }));
  const THRESHOLD = [.5, .765], CHAIR = [.505, .6];
  const along = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const near = (y) => clamp((y - .55) / .4, .12, 1); // tamaño según la profundidad

  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    pen.globalCompositeOperation = 'lighter';
    const unit = Math.max(w, h) / 1440;
    const lit = (key) => place === key ? 1 : .45;
    for (const mote of motes){
      const home = [mote.x + Math.sin(time * mote.speed * .3 + mote.phase) * .035, mote.y + Math.cos(time * mote.speed * .4 + mote.phase) * .02];
      const t = ((time + mote.start) % mote.every) / 6;
      let at = home, tint = COLD, power = lit('hall');
      if (t < 1){
        const reach = along(THRESHOLD, home, .1);
        if (t < .4) at = along(home, reach, smooth(t / .4));
        else if (mote.passes){ const inside = smooth((t - .4) / .6); at = along(reach, CHAIR, inside); tint = [0, 1, 2].map((c) => mix(COLD[c], WARM[c], inside)); power = mix(lit('hall'), inside > .8 ? lit('eye') : lit('room'), inside); if (t > .9) power *= (1 - t) * 10; }
        else { const back = smooth((t - .4) / .6); at = along(reach, home, back); tint = [0, 1, 2].map((c) => mix(RED[c], COLD[c], back)); power += (1 - back) * .5; }
      }
      const [x, y] = map(...at);
      glow(pen, x, y, 26 * unit * mote.size * near(at[1]), tint, .5 * power * (guest ? .5 : 1));
      glow(pen, x, y, 5 * unit * near(at[1]) + 1, [255, 246, 232], .8 * power * (guest ? .5 : 1));
    }
    if (guest){
      // La formación: rechazada en el umbral, vuelve disfrazada y entonces entra.
      const t = calm.matches ? 1 : clamp((time - (guest.born ??= time)) / 6.5);
      const start = [.3, .93], gate = [.5, .8], aside = [.68, .92];
      const at = t < .28 ? along(start, gate, smooth(t / .28)) : t < .55 ? along(gate, aside, smooth((t - .28) / .27)) : t < .74 ? along(aside, gate, smooth((t - .55) / .19)) : along(gate, CHAIR, smooth((t - .74) / .26));
      const veil = smooth(clamp((t - .42) / .16)), tint = [0, 1, 2].map((c) => mix(t < .28 ? COLD[c] : RED[c], WARM[c], veil));
      const [x, y] = map(...at), scale = near(at[1]) * unit;
      glow(pen, x, y, 74 * scale, tint, .8); glow(pen, x, y, 12 * scale + 2, [255, 250, 240], 1);
      if (veil){ pen.strokeStyle = `rgba(255,226,176,${veil * .85})`; pen.lineWidth = 1.2; for (let k = 0; k < 3; k++){ pen.beginPath(); pen.ellipse(x, y, (24 + k * 5) * scale, (12 + k * 4) * scale, time * .7 + k * 1.05, 0, 6.3); pen.stroke(); } }
    }
    pen.globalCompositeOperation = 'source-over';
  }, (w, h) => {
    map = onPhoto(w, h, 1672 / 941);
    for (const [key, x, y] of [['hall', .5, .925], ['room', .5, .245], ['eye', .505, .7]]){ const button = places.find((item) => item.dataset.place === key), [left, top] = map(x, y); button.style.left = `${left}px`; button.style.top = `${top}px`; }
  });

  function see(key){
    place = key; guest = null; press(places, places.find((button) => button.dataset.place === key)); press(buttons, null);
    reader.innerHTML = `<h4>${esc(title(texts[key]))}</h4><p>${esc(text(texts[key]))}${cite(texts[key])}</p>`; refresh();
  }
  function send(i){
    guest = {}; press(buttons, buttons[i]); press(places, null);
    reader.innerHTML = `<h4>${esc(title(items[i]))}</h4><p>${esc(text(items[i]))}${cite(items[i])}</p>${items[i].ejemploClinico ? `<h5>${esc(ctx.t('architecture.clinicalExample', 'Ejemplo clínico'))}</h5><p>${esc(items[i].ejemploClinico)}${ours(ctx)}</p>` : ''}`; refresh();
  }
  function show(mode){
    root.dataset.mode = mode; press(modes, modes.find((button) => button.dataset.mode === mode));
    copy.querySelectorAll('[data-pane]').forEach((pane) => { pane.hidden = pane.dataset.pane !== mode; });
    mode === 'forms' ? send(3) : see('hall');
  }
  places.forEach((button) => button.addEventListener('click', () => { if (root.dataset.mode === 'forms') show('rooms'); see(button.dataset.place); }));
  buttons.forEach((button, i) => button.addEventListener('click', () => send(i)));
  modes.forEach((button) => button.addEventListener('click', () => show(button.dataset.mode)));
  show('rooms');
}

/* ---- Amos: el Yo, tirado por tres cuerdas; la tensión recorre la cadena del síntoma ---- */
function amos(ctx, cfg){
  const module = ctx.get(cfg.module), byId = new Map(module.datos.map((node) => [node.id.replace(/-freud$/, ''), node]));
  // Posición en la escena [x, y], y papel: amo, centro, cadena o economía.
  const SPOTS = { superyo:[.34, .07, 'master'], realidad:[.05, .5, 'master'], ello:[.34, .93, 'master'], yo:[.34, .5, 'core'],
    'conflicto-psiquico':[.47, .5, 'chain'], 'angustia-senal':[.57, .33, 'chain'], 'defensa-represion':[.67, .43, 'chain'], 'formacion-compromiso':[.77, .56, 'chain'], 'sintoma-repeticion':[.86, .69, 'chain'],
    'superyo-cultural':[.62, .07, 'economy'], 'eros-tanatos':[.62, .93, 'economy'], narcisismo:[.12, .25, 'economy'] };
  const keys = Object.keys(SPOTS), masters = keys.slice(0, 3), chain = keys.slice(4, 9);
  const economy = module.capas.find((layer) => layer.id === 'economia');
  const root = ctx.scene('amos', `<div class="fig-copy"><h3>${esc(module.titulo)}</h3><div class="fig-reader" aria-live="polite"></div></div>
    <div class="fig-stage"><canvas aria-hidden="true"></canvas>${keys.map((key) => `<button type="button" class="fig-knot is-${SPOTS[key][2]}" data-node="${key}" aria-pressed="false"><span>${esc(title(byId.get(key)))}</span></button>`).join('')}</div>
    <div class="fig-modes" role="group"><button type="button" data-economy aria-pressed="false">${esc(economy.titulo)}</button></div>`, [module]);
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), layer = root.querySelector('[data-economy]');
  const buttons = new Map([...root.querySelectorAll('[data-node]')].map((button) => [button.dataset.node, button]));
  const next = random(5), accent = accentOf(root), IVORY = [244, 232, 214];
  const ropes = masters.map(() => Array.from({ length:30 }, () => ({ lane:next() * 2 - 1, phase:next() * 6.28, snap:.45 + next() * .75, curl:next() * 2 - 1, tone:next() })));
  let W = 0, H = 0, small = false, pull = [0, 0], want = [0, 0], level = 0, active = '', touched = false, dragging = false, moved = false, shown = 0;
  const spot = (key) => small ? { superyo:[.5, .08], realidad:[.13, .3], ello:[.5, .52], yo:[.5, .3], 'conflicto-psiquico':[.19, .58], 'angustia-senal':[.5, .66], 'defensa-represion':[.8, .73], 'formacion-compromiso':[.5, .83], 'sintoma-repeticion':[.21, .93], 'superyo-cultural':[.83, .13], 'eros-tanatos':[.83, .46], narcisismo:[.83, .3] }[key] : SPOTS[key];
  const at = (key) => { const [x, y] = spot(key); return [x * W, y * H]; };
  const reach = () => small ? W * .2 : H * .2;

  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    const ease = calm.matches ? 1 : .075;
    if (!touched && !calm.matches){ const k = Math.floor(time / 4) % 3, [tx, ty] = toward(masters[k]), swing = Math.sin((time % 4) / 4 * Math.PI) * .62; want = [tx * swing, ty * swing]; }
    pull = pull.map((v, i) => v + (want[i] - v) * ease);
    const force = clamp(Math.hypot(...pull)), tremble = calm.matches ? 0 : Math.sin(time * 34) * force * 1.6;
    level += (force - level) * (calm.matches ? 1 : .03); shown += ((layer.getAttribute('aria-pressed') === 'true' ? 1 : 0) - shown) * (calm.matches ? 1 : .08);
    const [yx, yy] = at('yo'), kx = yx + pull[0] * reach() + tremble, ky = yy + pull[1] * reach();
    pen.lineCap = 'round'; pen.globalCompositeOperation = 'lighter';
    masters.forEach((key, r) => {
      const [mx, my] = at(key), [ux, uy] = toward(key), gap = ux ? (small ? 38 : 66) : 26, ex = mx - ux * gap, ey = my - uy * gap, length = Math.hypot(ex - kx, ey - ky) || 1, rest = Math.hypot(ex - yx, ey - yy);
      const stretch = clamp((length / rest - 1) * 2.4), slack = clamp((1 - length / rest) * 1.6), nx = -(ey - ky) / length, ny = (ex - kx) / length;
      ropes[r].forEach((strand) => {
        const broken = stretch > strand.snap, heat = clamp(stretch * 1.3), color = [0, 1, 2].map((c) => Math.round(mix(mix(accent[c], IVORY[c], strand.tone * .8), [255, 120, 96][c], heat * .5)));
        pen.strokeStyle = `rgba(${color},${mix(.34, .5, heat)})`; pen.lineWidth = strand.tone > .75 ? 1.7 : 1;
        const point = (s, stray = 0) => { const wide = (small ? 15 : 25) * Math.min(1, s * 5 + .3, (1 - s) * 4 + .25) * (1 - stretch * .45), twist = Math.sin(s * 7 + strand.phase) * wide * (.35 + Math.abs(strand.lane) * .65) + Math.sin(s * Math.PI) * slack * strand.lane * 34 + stray; return [mix(kx, ex, s) + nx * twist, mix(ky, ey, s) + ny * twist]; };
        const run = (from, to, loose) => { pen.beginPath(); for (let i = 0; i <= 22; i++){ const s = mix(from, to, i / 22), away = loose ? (i / 22) ** 2 * strand.curl * 60 * clamp((stretch - strand.snap) * 5) : 0; pen[i ? 'lineTo' : 'moveTo'](...point(s, away)); } pen.stroke(); };
        if (broken){ run(0, .42 + strand.lane * .06, true); run(1, .58 + strand.lane * .06, true); } else run(0, 1);
      });
      glow(pen, mx, my, Math.max(1, Math.min(74, mx, my, H - my)), accent, .3 + stretch * .5);
    });
    // Economía pulsional: hebras finas que alimentan a cada instancia.
    if (shown > .02) [['superyo-cultural', 'superyo'], ['eros-tanatos', 'ello'], ['narcisismo', 'yo']].forEach(([from, to]) => {
      const [ax, ay] = at(from), [bx, by] = to === 'yo' ? [kx, ky] : at(to);
      for (let k = 0; k < 7; k++){ const bend = (k - 3) * 9; pen.strokeStyle = `rgba(214,190,150,${.34 * shown})`; pen.lineWidth = 1; pen.setLineDash([10, 9]); pen.lineDashOffset = -time * 26 - k * 5; pen.beginPath(); pen.moveTo(ax, ay); pen.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + bend, bx, by); pen.stroke(); }
      pen.setLineDash([]);
    });
    // La cadena: cuánta tensión hay decide hasta dónde llega la señal.
    const points = [[kx, ky], ...chain.map(at)], reached = level * (chain.length + .6);
    for (let i = 0; i < points.length - 1; i++){
      const [ax, ay] = points[i], [bx, by] = points[i + 1], on = clamp(reached - i + .25);
      for (let k = 0; k < 6; k++){ pen.strokeStyle = `rgba(${mix(accent[0], 255, on * .4)},${mix(accent[1], 210, on * .5)},${mix(accent[2], 160, on * .4)},${.13 + on * .5})`; pen.lineWidth = 1; pen.beginPath(); pen.moveTo(ax, ay); pen.bezierCurveTo(mix(ax, bx, .5), ay + (k - 2.5) * 5, mix(ax, bx, .5), by + (2.5 - k) * 5, bx, by); pen.stroke(); }
      glow(pen, bx, by, 14 + on * 34, on > .5 ? [255, 206, 150] : accent, .25 + on * .6);
      pen.fillStyle = on > .5 ? '#fff6ea' : 'rgba(244,232,214,.55)'; pen.beginPath(); pen.arc(bx, by, 4.5, 0, 6.3); pen.fill();
      buttons.get(chain[i]).classList.toggle('is-lit', on > .5);
    }
    // Y el síntoma preserva la defensa: el lazo se cierra.
    const loop = clamp(reached - 5); if (loop > .02){ const [ax, ay] = points[5], [bx, by] = points[3]; pen.setLineDash([3, 7]); pen.lineDashOffset = -time * 22; pen.strokeStyle = `rgba(255,206,150,${loop * .9})`; pen.lineWidth = 1.6; pen.beginPath(); pen.moveTo(ax, ay); small ? pen.bezierCurveTo(W * .75, ay + 30, W * 1.12, ay, bx, by) : pen.bezierCurveTo(ax - W * .03, ay + H * .2, bx - W * .02, by + H * .34, bx, by + 8); pen.stroke(); pen.setLineDash([]); }
    glow(pen, kx, ky, 62 + force * 30, [255, 226, 190], .5);
    pen.globalCompositeOperation = 'source-over';
    pen.fillStyle = '#0c0a0d'; pen.beginPath(); pen.arc(kx, ky, small ? 27 : 34, 0, 6.3); pen.fill(); pen.strokeStyle = '#f7f1e8'; pen.lineWidth = 1.5; pen.stroke();
    const yo = buttons.get('yo'); yo.style.left = `${kx}px`; yo.style.top = `${ky}px`;
    stage.style.setProperty('--economy', shown.toFixed(2));
  }, (w, h) => { W = w; H = h; small = w < 620; keys.forEach((key) => { const [x, y] = at(key), button = buttons.get(key); button.style.left = `${x}px`; button.style.top = `${y}px`; }); });

  function read(key){
    active = key; press([...buttons.values()], buttons.get(key));
    if (!key){ reader.innerHTML = `<p>${esc(module.descripcion)}</p><p class="fig-hint">${esc(ctx.t('figures.mastersHint', 'Arrastra el Yo, o pulsa a uno de sus amos, y mira hasta dónde llega la tensión.'))}${said(ctx, 'figures.mastersHint')}</p>`; return; }
    const node = byId.get(key), links = module.relaciones.filter((edge) => edge.origen === node.id || edge.destino === node.id);
    reader.innerHTML = `<h4>${esc(title(node))}</h4><p>${esc(text(node))}${cite(node)}</p><ul class="fig-ties">${links.map((edge) => { const other = byId.get((edge.origen === node.id ? edge.destino : edge.origen).replace(/-freud$/, '')), out = edge.origen === node.id; return `<li><b>${esc(out ? title(node) : title(other))}</b> <i>${esc(edge.etiqueta)}</i> <b>${esc(out ? title(other) : title(node))}</b></li>`; }).join('')}</ul>`;
  }
  const toward = (key) => { const [mx, my] = spot(key), [x, y] = spot('yo'), dx = (mx - x) * W, dy = (my - y) * H, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  buttons.forEach((button, key) => button.addEventListener('click', () => {
    if (key === 'yo' && moved){ moved = false; return; }
    const same = active === key; touched = true;
    if (masters.includes(key)) want = same ? [0, 0] : toward(key);
    else if (key === 'yo') want = [0, 0];
    else if (chain.includes(key)) want = same ? [0, 0] : toward('ello').map((v) => v * clamp((chain.indexOf(key) + 1.1) / 5.6));
    if (SPOTS[key][2] === 'economy') layer.setAttribute('aria-pressed', 'true');
    read(same ? '' : key); refresh();
  }));
  const yo = buttons.get('yo');
  yo.addEventListener('pointerdown', (event) => { dragging = true; moved = false; yo.setPointerCapture(event.pointerId); });
  yo.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const box = stage.getBoundingClientRect(), [x, y] = at('yo'), d = [(event.clientX - box.left - x) / reach(), (event.clientY - box.top - y) / reach()], size = Math.hypot(...d);
    if (size > .12) moved = touched = true;
    if (moved){ want = d.map((v) => v / Math.max(1, size)); refresh(); }
  });
  ['pointerup', 'pointercancel'].forEach((name) => yo.addEventListener(name, () => { dragging = false; }));
  layer.addEventListener('click', () => { layer.setAttribute('aria-pressed', layer.getAttribute('aria-pressed') !== 'true'); refresh(); });
  read('');
}

/* ---- Cauces: la represión obstruye el lecho principal y la corriente se desvía ---- */
function cauces(ctx, cfg){
  const module = ctx.get(cfg.module), [first, ...groups] = module.datos, dam = first.items[0];
  const items = groups.flatMap((group, g) => group.items.map((item) => ({ item, g })));
  const root = ctx.scene('cauces', `<div class="fig-copy"><h3>${esc(module.titulo)}</h3><p>${esc(module.descripcion)}</p>${say(ctx, 'figures.freudStream', 'Freud comparó la libido con una corriente: si el lecho principal queda obstruido, llena canales laterales que quizá estaban vacíos.')}</div>
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image, 'var(--from,0) 50%')}</div><canvas aria-hidden="true"></canvas><button type="button" class="fig-dam" aria-pressed="true">${esc(title(dam))}</button>
      ${groups.map((group, g) => `<div class="fig-delta" data-group="${g}"><h4>${esc(title(group))}</h4>${items.map(({ item, g:own }, i) => own === g ? `<button type="button" data-item="${i}" aria-pressed="false">${esc(title(item))}</button>` : '').join('')}</div>`).join('')}${credit(ctx)}</div>
    <div class="fig-reader" aria-live="polite"></div>`, [module]);
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), stone = root.querySelector('.fig-dam'), buttons = [...root.querySelectorAll('[data-item]')];
  const next = random(23), weight = buttons.map(() => 1), lanes = Array.from({ length:12 }, () => ({ lane:next() * 2 - 1, phase:next() * 6.28, speed:40 + next() * 70, tone:next(), dash:18 + next() * 40 }));
  let ends = [], chosen = -1, map = () => [0, 0];
  // Las dos salidas de la foto, por encima y por debajo del dique: una por grupo.
  const OUTLETS = [{ gate:[.222, .372], rim:[.262, .3] }, { gate:[.196, .668], rim:[.262, .738] }];
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round';
    ends.forEach(([ex, ey], i) => {
      weight[i] += ((chosen < 0 ? .7 : chosen === i ? 2.1 : .16) - weight[i]) * (calm.matches ? 1 : .08);
      const { g } = items[i], { gate, rim } = OUTLETS[g], share = weight[i];
      lanes.forEach((lane, k) => {
        const o = lane.lane * (2 + share * 3.6), tint = [0, 1, 2].map((c) => Math.round(mix([120, 176, 232][c], [240, 246, 255][c], lane.tone)));
        const [sx, sy] = map(-.02, .4 + ((i * 5 + k * 3) % 23) / 22 * .24), [gx, gy] = map(...gate), [rx, ry] = map(...rim), sway = Math.sin(time * .6 + lane.phase) * 5;
        const trace = () => { pen.beginPath(); pen.moveTo(sx, sy); pen.bezierCurveTo(mix(sx, gx, .45), sy + sway, mix(gx, rx, -1.3), mix(gy, ry, -1.3) + o, gx, gy + o); pen.bezierCurveTo(mix(gx, rx, 1.3), mix(gy, ry, 1.3) + o, mix(rx, ex, .42), ey + o * 1.4 + sway * .5, ex, ey + o * .5); };
        pen.setLineDash([]); pen.strokeStyle = `rgba(${tint},${.1 * share})`; pen.lineWidth = 1; trace(); pen.stroke();
        pen.setLineDash([lane.dash, lane.dash * 2.2]); pen.lineDashOffset = -time * lane.speed - lane.phase * 30; pen.strokeStyle = `rgba(${tint},${clamp(.34 * share, 0, .8)})`; pen.lineWidth = .8 + share * .45; trace(); pen.stroke();
      });
    });
    pen.setLineDash([]); pen.globalCompositeOperation = 'source-over';
  }, (w, h) => {
    const box = stage.getBoundingClientRect(), small = w <= 900; map = onPhoto(w, h, 1672 / 941, [small ? .26 : 0, .5]);
    ends = buttons.map((button) => { const own = button.getBoundingClientRect(); return [own.left - box.left - 12, own.top - box.top + own.height / 2]; });
    const [x, y] = map(...(small ? [.25, .8] : [.405, .515])); stone.style.left = `${x}px`; stone.style.top = `${y}px`;
  });
  function read(i){
    chosen = i; const item = i < 0 ? dam : items[i].item;
    press([stone, ...buttons], i < 0 ? stone : buttons[i]);
    reader.innerHTML = `<div><h4>${esc(title(item))}</h4><p>${esc(text(item))}${cite(item)}</p></div>${item.ejemploClinico ? `<div><h5>${esc(ctx.t('architecture.clinicalExample', 'Ejemplo clínico'))}</h5><p>${esc(item.ejemploClinico)}${ours(ctx)}</p></div>` : ''}`; refresh();
  }
  stone.addEventListener('click', () => read(-1));
  buttons.forEach((button, i) => { button.addEventListener('click', () => read(i)); });
  read(-1);
}

/* ---- Marcha: cada fase es una parada donde se queda gente; ante un obstáculo se vuelve a ella ---- */
function marcha(ctx, cfg){
  const module = ctx.get(cfg.module), { columnas, filas } = module.datos;
  const root = ctx.scene('marcha', `<div class="fig-copy">${heading(module)}</div>
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image, '50% 78%')}</div><canvas aria-hidden="true"></canvas>
      ${filas.map((row, i) => { const [name, age = ''] = title(row).split(/\s*\((.*)\)/); return `<button type="button" class="fig-camp" data-camp="${i}" aria-pressed="false"><span>${esc(name)}</span><small>${esc(age)}</small></button>`; }).join('')}${credit(ctx)}</div>
    <div class="fig-reader" aria-live="polite"></div>${say(ctx, 'figures.freudMarch', 'La comparación es de Freud: un pueblo en marcha deja destacamentos en sus paradas y, si tropieza con un obstáculo, se repliega hacia ellos. Cuantos más quedan atrás, más fácil es la regresión.')}`, [module]);
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), camps = [...root.querySelectorAll('.fig-camp')];
  // El camino, trazado sobre la fotografía.
  const ROAD = [[0, .73], [.045, .71], [.089, .697], [.132, .689], [.175, .684], [.218, .683], [.261, .674], [.304, .661], [.347, .643], [.39, .631], [.433, .629], [.476, .633], [.519, .634], [.562, .63], [.605, .615], [.648, .583], [.691, .574], [.734, .576], [.778, .579], [.821, .576], [.864, .563], [.907, .535], [.95, .517], [1, .5]];
  const road = (u) => { const k = clamp(u) * (ROAD.length - 1), i = Math.min(ROAD.length - 2, Math.floor(k)); return [mix(ROAD[i][0], ROAD[i + 1][0], k - i), mix(ROAD[i][1], ROAD[i + 1][1], k - i)]; };
  const next = random(31), last = filas.length - 1;
  let stops = [], map = () => [0, 0], now = -1;
  // Uno de cada cinco se queda en cada parada: son los destacamentos (la fijación).
  const people = Array.from({ length:130 }, (_, i) => ({ stays:i % 5 === 0 ? (i / 5) % last : last, at:-.02 - next() * .1, speed:.0011 + next() * .0013, dx:(next() + next() - 1) * .034, dy:(next() - .5) * .03, phase:next() * 6.28, size:.7 + next() * .7 }));
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    pen.globalCompositeOperation = 'lighter';
    const unit = clamp(w / 1440, .6, 1.3), crowd = stops.map(() => 0);
    for (const person of people){
      const camp = Math.min(now, person.stays), goal = stops[camp] + person.dx, step = calm.matches ? 1 : person.speed;
      person.at += clamp(goal - person.at, -step, step);
      const arrived = Math.abs(goal - person.at) < .002; if (arrived) crowd[camp]++;
      const [px, py] = road(person.at), [x, y] = map(px, py + (arrived ? person.dy : person.dy * .3)), flicker = .75 + Math.sin(time * 5 + person.phase) * .25;
      glow(pen, x, y, 10 * unit * person.size, [255, 164, 80], .3 * flicker); glow(pen, x, y, 2.6 * unit, [255, 232, 196], .95);
    }
    stops.forEach((u, i) => { if (!crowd[i]) return; const [x, y] = map(...road(u)); glow(pen, x, y, (52 + Math.min(crowd[i], 70) * 1.1) * unit * (.94 + Math.sin(time * 7 + i) * .06), [255, 138, 58], .26 + Math.min(crowd[i], 60) / 260); });
    pen.globalCompositeOperation = 'source-over';
  }, (w, h) => {
    map = onPhoto(w, h, 1672 / 941, [.5, .78]);
    // En pantallas estrechas se ve solo el centro de la foto: las paradas se ajustan a él.
    const seen = (x) => { for (let u = 0; u <= 1; u += .002) if (map(...road(u))[0] >= x) return u; return 1; };
    stops = filas.map((_, i) => seen(w * (w < 620 ? .12 + i * .75 / last : .1 + i * .8 / last)));
    camps.forEach((button, i) => { const [x, y] = map(...road(stops[i])); button.style.left = `${x}px`; button.style.top = `${y}px`; });
  });
  function go(i){
    now = i; press(camps, camps[i]);
    reader.innerHTML = filas[i].celdas.map((cell, c) => `<div><p class="fig-column">${esc(title(columnas[c]))}</p><h4>${esc(title(cell))}</h4><p>${esc(text(cell))}${cite(cell)}</p></div>`).join('') + cite(filas[i]); refresh();
  }
  camps.forEach((button, i) => button.addEventListener('click', () => go(i)));
  go(last); // la marcha entera pasa ante el lector y deja sus hogueras
}

/* ---- Surco: repetir ahonda el círculo; elaborar abre la salida ---- */
function surco(ctx, cfg){
  const module = ctx.get(cfg.module), steps = module.datos, exit = steps.length - 1;
  const C = [.4875, .496], R = .347, OUT = -140.5, TRAIL = [[.212, .272], [.176, .245], [.138, .207], [.107, .132], [.063, .069], [.006, .025], [-.05, -.01]];
  const angle = (i) => OUT + 60 * (i + 1), spot = (deg) => [C[0] + Math.cos(deg * Math.PI / 180) * R, C[1] + Math.sin(deg * Math.PI / 180) * R];
  const root = ctx.scene('surco', `<div class="fig-stage"><div class="fig-field">${picture(ctx, cfg.image).replace('height="941"', 'height="1672"')}<svg viewBox="0 0 1000 1000" aria-hidden="true"><circle class="is-worn" cx="${C[0] * 1000}" cy="${C[1] * 1000}" r="${R * 1000}"></circle><path class="is-way"></path><path class="is-out" pathLength="1" d="M212 272${TRAIL.slice(1, -1).map(([x, y], i) => `Q${x * 1000} ${y * 1000} ${(x + TRAIL[i + 2][0]) * 500} ${(y + TRAIL[i + 2][1]) * 500}`).join('')}"></path><circle class="is-halo" r="34"></circle><circle class="is-walker" r="9"></circle></svg>
      ${steps.map((step, i) => { const [x, y] = spot(angle(i)), side = Math.cos(angle(i) * Math.PI / 180); return `<button type="button" class="fig-mark" data-step="${i}" data-side="${side < -.3 ? 'left' : side > .3 ? 'right' : y < .5 ? 'top' : 'bottom'}" style="left:${x * 100}%;top:${y * 100}%" aria-pressed="false"><i>${i + 1}</i><span>${esc(title(step))}</span></button>`; }).join('')}</div>${credit(ctx)}</div>
    <div class="fig-copy">${heading(module)}<div class="fig-reader" aria-live="polite"></div><div class="fig-actions"></div></div>`, [module]);
  root.classList.add('fig-tres');
  const field = root.querySelector('.fig-field'), reader = root.querySelector('.fig-reader'), actions = root.querySelector('.fig-actions'), marks = [...root.querySelectorAll('.fig-mark')];
  const walker = root.querySelector('.is-walker'), halo = root.querySelector('.is-halo'), way = root.querySelector('.is-way');
  let at = 0, lap = 1, walked = angle(0), frame = 0;
  const put = (x, y) => [walker, halo].forEach((dot) => { dot.setAttribute('cx', x * 1000); dot.setAttribute('cy', y * 1000); });
  const trace = () => { const from = angle(0), to = Math.min(walked, from + 359.9), [ax, ay] = spot(from), [bx, by] = spot(to); way.setAttribute('d', to - from < .5 ? '' : `M${ax * 1000} ${ay * 1000}A${R * 1000} ${R * 1000} 0 ${to - from > 180 ? 1 : 0} 1 ${bx * 1000} ${by * 1000}`); };
  function walk(target, leaving){
    cancelAnimationFrame(frame);
    const from = walked, begun = performance.now(), span = calm.matches ? 1 : 1100;
    const tick = (now) => {
      const t = clamp((now - begun) / span), out = leaving ? clamp((now - begun - span) / (span * 1.6)) : 0;
      walked = mix(from, target, smooth(t)); trace(); put(...spot(walked));
      if (leaving && t === 1){ const k = smooth(out) * (TRAIL.length - 1), i = Math.min(TRAIL.length - 2, Math.floor(k)); put(mix(TRAIL[i][0], TRAIL[i + 1][0], k - i), mix(TRAIL[i][1], TRAIL[i + 1][1], k - i)); }
      if (t < 1 || (leaving && out < 1)) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  function go(to, turn = lap){
    const again = turn > lap; lap = turn; at = to;
    if (again) walked -= 360; // sigue andando hacia delante en la vuelta nueva
    field.classList.toggle('is-open', at === exit); field.style.setProperty('--worn', clamp((lap - 1) / 4 + .12));
    press(marks, marks[at]); walk(angle(at), at === exit);
    reader.innerHTML = `<p class="fig-lap">${esc(ctx.t('figures.lap', 'Vuelta {number}', { number:lap }))}</p><h4><i>${at + 1}</i>${esc(title(steps[at]))}</h4><p>${esc(text(steps[at]))}${cite(steps[at])}</p>`;
    const label = (key, fallback, name, main) => `<button type="button" data-do="${name}"${main ? ' class="is-main"' : ''}>${esc(ctx.t(key, fallback))}</button>`;
    actions.innerHTML = at === exit ? label('figures.restart', 'Volver a empezar', 'restart') : at === exit - 1 ? label('figures.repeatLap', 'Repetir otra vuelta', 'repeat') + label('figures.workThrough', 'Elaborar', 'next', true) : label('figures.nextStep', 'Paso siguiente', 'next', true);
  }
  actions.addEventListener('click', (event) => {
    const name = event.target.closest('[data-do]')?.dataset.do; if (!name) return;
    if (name === 'next') go(at + 1); else if (name === 'repeat') go(0, lap + 1); else { walked = angle(0); lap = 1; go(0); }
    actions.querySelector('.is-main,button').focus({ preventScroll:true });
  });
  marks.forEach((button, i) => button.addEventListener('click', () => go(i)));
  go(0);
}

/* ---- Estratos: se excava desde la superficie hasta lo más antiguo, con una linterna ---- */
function estratos(ctx, cfg){
  const module = ctx.get(cfg.module), layers = [...module.datos].reverse();
  const root = ctx.scene('estratos', `<div class="fig-copy">${heading(module)}</div>${say(ctx, 'figures.freudDig', 'Freud comparó su trabajo con una excavación. Aquí la superficie es el último hito y el fondo, el primero.')}
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image).replace('height="941"', 'height="1672"')}</div><div class="fig-photo is-lit">${picture(ctx, cfg.image).replace('height="941"', 'height="1672"')}</div>
      <ol>${layers.map((layer) => `<li><p class="fig-date">${esc(layer.year || layer.periodo || layer.fecha)}</p><h4>${esc(title(layer))}</h4><p>${esc(text(layer))}${cite(layer)}</p></li>`).join('')}</ol>${credit(ctx)}</div>`, [module]);
  const stage = root.querySelector('.fig-stage'), lit = root.querySelector('.is-lit');
  const light = (x, y) => { lit.style.setProperty('--mx', `${x}px`); lit.style.setProperty('--my', `${y}px`); };
  stage.addEventListener('pointermove', (event) => { if (event.pointerType !== 'mouse') return; const box = stage.getBoundingClientRect(); light(event.clientX - box.left, event.clientY - box.top); });
  // Sin ratón, la linterna sigue la lectura.
  const follow = () => { const box = stage.getBoundingClientRect(); if (box.bottom > 0 && box.top < innerHeight && !stage.matches(':hover')) light(box.width * .34, innerHeight * .5 - box.top); };
  document.addEventListener('scroll', () => { if (stage.isConnected) follow(); }, { passive:true, capture:true });
  requestAnimationFrame(follow);
}

export const KINDS = { umbral, amos, cauces, marcha, surco, estratos };
export const GLYPHS = {
  umbral:'<path d="M4 34V6H36V34M14 34V13H26V34M14 34 4 38M26 34 36 38"/><circle cx="20" cy="25" r="1.6"/>',
  amos:'<circle cx="20" cy="20" r="4.5"/><path d="M20 15.500V4M20 24.500V36M15.500 20H4M24.500 20Q30 14 36 20"/>',
  cauces:'<path d="M3 20H15M18 13V27M15 17Q22 8 36 7M15 18Q24 14 36 15M15 22Q24 26 36 25M15 23Q22 32 36 33"/>',
  marcha:'<path d="M3 29Q12 28 17 24T28 19 37 12"/><circle cx="8" cy="28.500" r="2.500"/><circle cx="20" cy="22" r="2.500"/><circle cx="32" cy="16.500" r="2.500"/>',
  surco:'<circle cx="22" cy="22" r="13"/><path d="M12.500 13 4 4"/>',
  estratos:'<path d="M4 7q8 3 16 0t16 0M4 15q8 3 16 0t16 0M4 23q8 3 16 0t16 0M4 31q8 3 16 0t16 0"/>',
};
