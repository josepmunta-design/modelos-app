// Escenas de Rogers. Las imágenes son suyas: las patatas del sótano (A Way of Being, 1980),
// los dos círculos del self y la experiencia con su ejemplo de la mecánica (Client-Centered
// Therapy, 1951, pp. 525-530) y la vida como río que fluye (On Becoming a Person, 1961).
// Las ondas del lago solo ordenan las fechas: no son una imagen de Rogers.
import { accentOf, calm, cite, clamp, credit, esc, heading, live, mix, ours, picture, random, said, say, smooth, text, title } from './figures.js';

const press = (buttons, on) => buttons.forEach((button) => button.setAttribute('aria-pressed', button === on));
const RATIO = 1672 / 941;
// Lleva un punto de la foto (0-1) a la escena, con la foto cubriéndola desde px, py.
const cover = (w, h, px = .5, py = .5) => { const W = Math.max(w, h * RATIO), H = W / RATIO; return (x, y) => [x * W - (W - w) * px, y * H - (H - h) * py, W]; };

/* ---- Sótano: el brote ya empuja; lo que cambia es la luz que recibe ---- */
const LAMPS = ['contacto-psicologico', 'congruencia-terapeuta', 'aceptacion-positiva-incondicional', 'empatia-precisa'];
const START = { 'condiciones-valor':[.33, .5], incongruencia:[.42, .35] };
const CLIMB = { 'percepcion-clima-facilitador':[.325, .55], 'menor-defensividad':[.345, .455], 'simbolizacion-experiencia':[.385, .35], 'congruencia-self':[.47, .255], 'tendencia-actualizante':[.55, .165], 'apertura-confianza-organismica':[.64, .06] };
function sotano(ctx, cfg){
  const map = ctx.get(cfg.module), node = new Map(map.datos.map((item) => [item.id, item])), [before, relation, after] = map.zonas, climb = Object.keys(CLIMB);
  const spot = (id, kind) => `<button type="button" class="fig-spot" data-kind="${kind}" data-node="${id}" aria-pressed="false">${esc(title(node.get(id)))}</button>`;
  const root = ctx.scene('sotano', `<div class="fig-copy">${heading(map)}${say(ctx, 'figures.rogersCellar', 'Rogers recordaba las patatas del sótano de su infancia: en invierno echaban brotes pálidos hacia una ventana pequeña. Así nunca serían plantas, pero no dejaban de intentarlo.')}</div>
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image, '100% 8%')}<div class="fig-light">${picture(ctx, cfg.lit, '100% 8%')}</div><canvas aria-hidden="true"></canvas>${credit(ctx)}</div>
      <div class="fig-spots">${Object.keys(START).map((id) => spot(id, 'start')).join('')}${climb.map((id) => spot(id, 'climb')).join('')}</div></div>
    <div class="fig-lamps" role="group" aria-label="${esc(relation.titulo)}"><h4>${esc(relation.titulo)}</h4>${LAMPS.map((id) => `<button type="button" role="switch" aria-checked="false" data-lamp="${id}"><i></i>${esc(title(node.get(id)))}</button>`).join('')}</div>
    <div class="fig-reader" aria-live="polite"></div>`, [map]);
  root.classList.add('fig-tres');
  const photo = root.querySelector('.fig-photo'), light = root.querySelector('.fig-light'), reader = root.querySelector('.fig-reader');
  const lamps = [...root.querySelectorAll('[data-lamp]')], spots = new Map([...root.querySelectorAll('.fig-spot')].map((button) => [button.dataset.node, button]));
  const next = random(5), motes = Array.from({ length:130 }, () => ({ along:next(), across:next() * 2 - 1, speed:.012 + next() * .03, size:.5 + next() * 1.3, phase:next() * 6.28 }));
  const lit = () => lamps.filter((lamp) => lamp.getAttribute('aria-checked') === 'true').length;
  const REACH = [0, .09, .11, .13, 1.3];
  let reach = 0, glow = 0, grown = 0, drawn = -1, shown = -1, last = 0, at = cover(1, 1), wide = true;

  const refresh = live(photo, photo.querySelector('canvas'), (pen, w, h, time) => {
    const count = lit(), full = count === 4, step = clamp(time - last, 0, .05); last = time;
    reach += (REACH[count] - reach) * (calm.matches ? 1 : full ? .022 : .07); glow += (count / 4 - glow) * (calm.matches ? 1 : .05);
    grown = calm.matches ? (full ? climb.length : 0) : full ? Math.min(climb.length, grown + step * (reach > .35 ? 1.5 : 0)) : Math.max(0, grown - step * 14);
    const [x, y, W] = at(.893, .14);
    if (Math.abs(reach - drawn) > .0015 || (drawn && !reach)){ drawn = reach; light.style.webkitMaskImage = light.style.maskImage = `radial-gradient(circle at ${x}px ${y}px,#000 ${reach * W * .5}px,transparent ${reach * W}px)`; }
    const now = Math.ceil(grown - .001);
    if (now !== shown){ shown = now; climb.forEach((id, i) => { spots.get(id).dataset.on = i < now; }); }
    root.dataset.lit = full ? 'all' : count ? 'some' : 'none';
    // El calor de la ventana crece con cada condición.
    pen.globalCompositeOperation = 'lighter';
    if (glow > .01){ const r = W * (.12 + glow * .2), warm = pen.createRadialGradient(x, y, 0, x, y, r); warm.addColorStop(0, `rgba(255,214,140,${glow * .34})`); warm.addColorStop(1, 'rgba(255,190,110,0)'); pen.fillStyle = warm; pen.fillRect(x - r, y - r, r * 2, r * 2); }
    // Polvo en el haz, de la ventana al suelo.
    const beam = smooth(clamp((reach - .2) / .8)), [ex, ey] = at(.3, .72);
    for (const mote of motes){
      const s = (mote.along + time * mote.speed) % 1, spread = (.02 + s * .2) * W, px = mix(x, ex, s) + mote.across * spread * .6 + Math.sin(time * .4 + mote.phase) * 8, py = mix(y, ey, s) + mote.across * spread + Math.cos(time * .5 + mote.phase) * 8;
      const alpha = Math.sin(s * Math.PI) * (beam * .75 + glow * .12) * (.6 + Math.sin(time * 1.3 + mote.phase) * .4);
      if (alpha > .02){ pen.fillStyle = `rgba(255,226,168,${alpha})`; pen.beginPath(); pen.arc(px, py, mote.size, 0, 6.3); pen.fill(); }
    }
    pen.globalCompositeOperation = 'source-over';
  }, (w, h) => {
    wide = root.clientWidth > 900; at = cover(w, h, 1, .08); drawn = -1;
    for (const [id, place] of Object.entries({ ...START, ...CLIMB })){ const [left, top] = at(...place); spots.get(id).style.cssText = wide ? `left:${left}px;top:${top}px` : ''; }
  });

  const ties = (id, side) => map.relaciones.filter((tie) => side ? tie[side] === id : [tie.origen, tie.destino].includes(id)).map((tie) => {
    const other = node.get(tie.origen === id ? tie.destino : tie.origen);
    return `<div>${tie.etiqueta ? `<p class="fig-column">${esc(title(node.get(tie.origen)))} <b>${esc(tie.etiqueta)}</b></p>${tie.destino === id ? '' : `<h5>${esc(title(node.get(tie.destino)))}</h5>`}` : `<h5>${esc(title(other))}</h5>`}<p>${esc(tie.descripcion)}</p></div>`;
  }).join('');
  function read(id){
    const lamp = LAMPS.includes(id); press([...spots.values()], spots.get(id));
    // El contacto se une a las otras tres sin etiqueta: basta su propio texto y una de cada.
    reader.innerHTML = `<div><h4>${esc(title(node.get(id)))}</h4><p>${esc(text(node.get(id)))}${cite(node.get(id))}</p></div>${ties(id, lamp && id !== LAMPS[0] ? 'origen' : '')}`;
  }
  function rest(){ press([...spots.values()], null); reader.innerHTML = `<div><h4>${esc(before.titulo)}</h4><p>${esc(before.subtitulo)}</p></div>${Object.keys(START).map((id) => `<div><h5>${esc(title(node.get(id)))}</h5><p>${esc(text(node.get(id)))}${cite(node.get(id))}</p></div>`).join('')}`; }
  lamps.forEach((lamp, i) => lamp.addEventListener('click', () => {
    const on = lamp.getAttribute('aria-checked') !== 'true'; lamp.setAttribute('aria-checked', on);
    // Sin contacto no hay nada que percibir: encender otra lo trae; apagarlo las apaga.
    if (on) lamps[0].setAttribute('aria-checked', true); else if (!i) lamps.forEach((other) => other.setAttribute('aria-checked', false));
    if (lit() === 4){ read(climb[0]); reader.firstElementChild.insertAdjacentHTML('afterbegin', `<p class="fig-column">${esc(after.titulo)}. ${esc(after.subtitulo)}</p>`); } else if (lit()) read(on ? lamp.dataset.lamp : LAMPS[0]); else rest();
    refresh();
  }));
  spots.forEach((button, id) => button.addEventListener('click', () => read(id)));
  rest();
}

/* ---- Círculos: la idea de sí y lo que se vive, y cuánto coinciden ---- */
function circulos(ctx, cfg){
  const map = ctx.get(cfg.module), node = (id) => map.datos.find((item) => item.id === id), stops = cfg.stops.map(node);
  const lines = [['figures.rogersSelf1', '«Soy un inútil con la mecánica.»', 'figures.rogersSelf2', '«Mis padres me veían torpe con la mecánica.»'], ['figures.rogersBoth1', 'He fallado varias veces con las máquinas.', 'figures.rogersBoth2', '«En varias cosas, mi experiencia lo confirma.»'], ['figures.rogersDenied1', 'He arreglado algo difícil.', 'figures.rogersDenied2', '«Pero algo sí sé hacer.»']];
  const root = ctx.scene('circulos', `<div class="fig-copy"><h3>${esc(title(node(cfg.node)))}</h3><p>${esc(text(node(cfg.node)))}${cite(node(cfg.node))}</p>${say(ctx, 'figures.rogersCircles', 'Rogers la dibujó en 1951 con dos círculos y un ejemplo: alguien convencido de que no sirve para la mecánica. Acércalos y mira adónde va cada frase.')}<div class="fig-reader" aria-live="polite"></div></div>
    <div class="fig-stage"><canvas aria-hidden="true"></canvas><p class="fig-ring">${esc(ctx.t('figures.selfStructure', 'Estructura del self'))}</p><p class="fig-ring">${esc(ctx.t('figures.experience', 'Experiencia'))}</p>
      ${lines.map(([a, one, b, two], i) => `<p class="fig-line"><i>${['II', 'I', 'III'][i]}</i><span>${esc(ctx.t(a, one))}</span><span>${esc(ctx.t(b, two))}</span></p>`).join('')}</div>
    <div class="fig-axis"><strong>${esc(title(stops[0]))}</strong><strong>${esc(title(stops[2]))}</strong><div class="fig-track">${[0, 50, 100].map((x) => `<i style="left:${x}%"></i>`).join('')}<input type="range" min="0" max="100" value="0" aria-label="${esc(title(node(cfg.node)))}"></div></div>
    <ol class="fig-zones">${[['I', 'figures.rogersZone1', 'La idea de sí y la experiencia coinciden.'], ['II', 'figures.rogersZone2', 'Valores tomados de los padres o de otros, que se viven como si fueran experiencia propia.'], ['III', 'figures.rogersZone3', 'Experiencias que no llegan a la conciencia porque no encajan con la idea de sí. A lo sumo asoman deformadas: «fue pura suerte».']].map(([n, key, value]) => `<li><b>${n}</b><p>${esc(ctx.t(key, value))}${said(ctx, key)}</p></li>`).join('')}</ol>`, [map]);
  const stage = root.querySelector('.fig-stage'), range = root.querySelector('input'), reader = root.querySelector('.fig-reader'), rings = [...root.querySelectorAll('.fig-ring')], says = [...root.querySelectorAll('.fig-line')];
  const next = random(23), accent = accentOf(root).map((v) => Math.round(mix(v, 255, .25)));
  const drops = Array.from({ length:1500 }, () => ({ far:Math.sqrt(next()), turn:next() * 6.28, speed:(.05 + next() * .13) * (next() < .85 ? 1 : -1), wave:next() * 6.28, size:next() }));
  const chords = Array.from({ length:70 }, () => [next() * 6.28, next() * 6.28]);
  let value = 0, near = -1, box = [0, 0, 1], held = false;
  const spots = [[0, 0], [0, 0], [0, 0]];
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    value += (Number(range.value) / 100 - value) * (calm.matches ? 1 : .07);
    const [cx, cy, r] = box, k = smooth(clamp(value)), d = mix(1.3, .42, k) * r, sx = cx - d / 2, ex = cx + d / 2;
    // La experiencia: un campo fluido que no se detiene. Fuera del self, casi a oscuras.
    const bright = [[], [], []], dim = [];
    for (const drop of drops){
      const a = drop.turn + time * drop.speed, f = r * .97 * drop.far * (1 + Math.sin(time * .5 + drop.wave + a * 3) * .035), x = ex + Math.cos(a) * f, y = cy + Math.sin(a) * f, len = 3 + drop.size * 9, dir = Math.sign(drop.speed), seg = [x, y, x + Math.sin(a) * len * dir, y - Math.cos(a) * len * dir];
      (Math.hypot(x - sx, y - cy) < r ? bright[Math.floor(drop.size * 2.99)] : dim).push(seg);
    }
    const stroke = (list, color, width) => { pen.strokeStyle = color; pen.lineWidth = width; pen.beginPath(); for (const [a, b, c, e] of list){ pen.moveTo(a, b); pen.lineTo(c, e); } pen.stroke(); };
    pen.lineCap = 'round';
    const pool = pen.createRadialGradient(ex, cy, r * .2, ex, cy, r); pool.addColorStop(0, `rgba(${accent},.1)`); pool.addColorStop(1, `rgba(${accent},.02)`); pen.fillStyle = pool; pen.beginPath(); pen.arc(ex, cy, r, 0, 6.3); pen.fill();
    stroke(dim, 'rgba(142,150,178,.34)', 1.1);
    pen.save(); pen.beginPath(); pen.arc(sx, cy, r, 0, 6.3); pen.clip(); pen.beginPath(); pen.arc(ex, cy, r, 0, 6.3); pen.clip();
    const shared = pen.createRadialGradient(cx, cy, 0, cx, cy, r); shared.addColorStop(0, `rgba(255,214,150,${mix(.2, .3, k)})`); shared.addColorStop(1, `rgba(${accent},.1)`); pen.fillStyle = shared; pen.fillRect(cx - r, cy - r, r * 2, r * 2); pen.restore();
    stroke(bright[0], `rgba(${accent},.75)`, 1.2); stroke(bright[1], 'rgba(255,212,150,.8)', 1.3); stroke(bright[2], 'rgba(255,240,214,.85)', 1.5);
    // La estructura del self: un tejido de hebras, más tenso donde no lo sostiene la experiencia.
    const weave = () => { pen.beginPath(); for (const [a, b] of chords){ pen.moveTo(sx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95); pen.quadraticCurveTo(sx + Math.cos((a + b) / 2) * r * .2, cy + Math.sin((a + b) / 2) * r * .2, sx + Math.cos(b) * r * .95, cy + Math.sin(b) * r * .95); } pen.stroke(); };
    pen.lineWidth = .8; pen.strokeStyle = 'rgba(244,236,222,.07)'; weave();
    pen.save(); pen.beginPath(); pen.rect(0, 0, w, h); pen.arc(ex, cy, r, 0, 6.3, true); pen.clip('evenodd'); pen.strokeStyle = 'rgba(244,236,222,.2)'; weave(); pen.restore();
    for (let i = 0; i < 16; i++){
      pen.strokeStyle = `rgba(244,236,222,${i % 5 ? .2 : .6})`; pen.lineWidth = i % 5 ? .8 : 1.3; pen.beginPath();
      for (let a = 0; a <= 72; a++){ const t = a / 72 * Math.PI * 2, f = r * (.985 + Math.sin(t * 3 + i * 1.7 + time * .22) * .012 + Math.sin(t * 5 - i * 2.3) * .008); pen[a ? 'lineTo' : 'moveTo'](sx + Math.cos(t) * f, cy + Math.sin(t) * f); }
      pen.stroke();
    }
    // Las tres frases: dos empiezan fuera de la zona común y acaban dentro.
    const together = r * .46 * smooth(clamp(value * 2.4)); // se separan en altura antes de cruzarse
    spots[0] = [mix(sx - r * .36, cx, k), cy - together]; spots[1] = [cx, cy]; spots[2] = [mix(ex + r * .36, cx, k), cy + together];
    says.forEach((line, i) => { line.style.transform = `translate(${spots[i][0]}px,${spots[i][1]}px) translate(-50%,-50%)`; line.style.width = `${mix(i === 1 ? .56 : .98, 1.24, k) * r}px`; });
    rings.forEach((ring, i) => { ring.style.transform = `translate(${i ? ex + r * .45 : sx - r * .45}px,${cy - r * .98}px) translate(-50%,-100%)`; });
  }, (w, h) => {
    const wide = root.clientWidth > 900, left = wide ? w * .36 : 0, r = Math.min((w - left) / 3.42, h * .41); box = [left + (w - left) / 2 - (wide ? 10 : 0), h * .5 + r * .07, r];
  });
  function read(){
    const v = Number(range.value), i = v < 30 ? 0 : v < 75 ? 1 : 2; root.dataset.after = v >= 60;
    if (i !== near){ near = i; reader.innerHTML = i ? `<h4>${esc(title(stops[i]))}</h4><p>${esc(text(stops[i]))}${cite(stops[i])}</p>` : `<h4>${esc(title(node(cfg.from)))}</h4><p>${esc(text(node(cfg.from)))}${cite(node(cfg.from))}</p>`; }
    range.setAttribute('aria-valuetext', title(stops[i])); refresh();
  }
  range.addEventListener('input', read); read();
  // También se puede tirar de los propios círculos: acercar la mano al centro los junta.
  const pull = (event) => { const frame = stage.getBoundingClientRect(), far = Math.abs(event.clientX - frame.left - box[0]) / box[2]; range.value = Math.round(clamp((1.15 - far) / .95) * 100); read(); };
  stage.addEventListener('pointerdown', (event) => { if (event.pointerType === 'touch') return; held = true; stage.setPointerCapture(event.pointerId); });
  stage.addEventListener('pointermove', (event) => { if (held) pull(event); });
  ['pointerup', 'pointercancel'].forEach((name) => stage.addEventListener(name, () => { held = false; }));
}

/* ---- Río: de lo fijo a lo que fluye ---- */
function rio(ctx, cfg){
  const module = ctx.get(cfg.module), items = module.datos.flatMap((group) => group.items), stop = (i) => (i + .5) / items.length * 100;
  const root = ctx.scene('rio', `<div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image, '50% 72%')}<div class="fig-thaw">${picture(ctx, cfg.flow, '50% 72%')}</div><canvas aria-hidden="true"></canvas>${credit(ctx)}</div></div>
    <div class="fig-copy">${heading(module)}${say(ctx, 'figures.rogersRiver', 'Rogers hablaba de la vida como un río que cambia y no como un bloque sólido. Estos rasgos no son etapas: describen una misma corriente. Arrastra el deshielo.')}</div>
    <div class="fig-traits">${items.map((item, i) => `<button type="button" data-trait="${i}" aria-pressed="false">${esc(title(item))}</button>`).join('')}</div>
    <div class="fig-axis"><div class="fig-track">${items.map((_, i) => `<i style="left:${stop(i)}%"></i>`).join('')}<input type="range" min="0" max="100" value="${stop(0)}" aria-label="${esc(module.titulo)}"></div><strong>${esc(ctx.t('figures.fixity', 'Fijeza'))}</strong><strong>${esc(ctx.t('figures.flowing', 'Fluir'))}</strong></div>
    <div class="fig-reader" aria-live="polite"></div>`, [module]);
  const photo = root.querySelector('.fig-photo'), thaw = root.querySelector('.fig-thaw'), range = root.querySelector('input'), reader = root.querySelector('.fig-reader'), buttons = [...root.querySelectorAll('[data-trait]')];
  // Orillas del agua en la foto, de izquierda a derecha.
  const TOP = [[0, .455], [.15, .46], [.3, .5], [.45, .555], [.65, .58], [1, .59]], LOW = [[0, .6], [.1, .69], [.25, .74], [.4, .78], [.6, .84], [.78, .88], [1, .88]];
  const along = (line, x) => { const i = Math.max(1, line.findIndex(([px]) => px >= x)), [ax, ay] = line[i - 1], [bx, by] = line[i]; return mix(ay, by, smooth((x - ax) / (bx - ax))); };
  const next = random(77), threads = Array.from({ length:260 }, () => ({ start:next(), lane:next(), speed:.035 + next() * .05, len:.02 + next() * .05, tone:next(), phase:next() * 6.28 }));
  let front = calm.matches ? stop(0) : -16, drawn = null, near = -1, at = cover(1, 1);
  const edge = (v) => v * 1.15 + 7;
  const refresh = live(photo, photo.querySelector('canvas'), (pen, w, h, time) => {
    front += (Number(range.value) - front) * (calm.matches ? 1 : .05);
    const p = edge(front);
    if (drawn === null || Math.abs(p - drawn) > .04){ drawn = p; thaw.style.webkitMaskImage = thaw.style.maskImage = `linear-gradient(96deg,#000 ${p - 9}%,transparent ${p + 7}%)`; }
    pen.lineCap = 'round'; pen.globalCompositeOperation = 'lighter';
    for (const thread of threads){
      const x = (thread.start + time * thread.speed) % 1.04, [px] = at(x, 0), wet = clamp((p + 1 - px / w * 100) / 9); if (wet < .02) continue;
      const y = (q) => { const c = clamp(q, 0, 1); return mix(along(TOP, c), along(LOW, c), thread.lane * .96 + .02) + Math.sin(q * 34 + thread.phase + time * .7) * .0035; };
      const near01 = clamp((y(x) - .45) / .4), alpha = wet * (.07 + near01 * .2) * (.55 + Math.sin(time * 1.1 + thread.phase) * .45);
      pen.strokeStyle = thread.tone < .35 && x < .45 ? `rgba(255,196,140,${alpha})` : `rgba(206,232,232,${alpha})`; pen.lineWidth = .6 + near01 * 1.5;
      pen.beginPath(); pen.moveTo(...at(x - thread.len, y(x - thread.len)).slice(0, 2)); pen.quadraticCurveTo(...at(x - thread.len / 2, y(x - thread.len / 2)).slice(0, 2), ...at(x, y(x)).slice(0, 2)); pen.stroke();
    }
    pen.globalCompositeOperation = 'source-over';
  }, (w, h) => { at = cover(w, h, .5, .72); drawn = null; });
  function read(){
    const i = Math.min(items.length - 1, Math.floor(Number(range.value) / 100 * items.length)), item = items[i];
    if (i !== near){ near = i; press(buttons, buttons[i]); reader.innerHTML = `<div><h4>${esc(title(item))}</h4><p>${esc(text(item))}${cite(item)}</p></div><div><h5>${esc(ctx.t('architecture.clinicalExample', 'Ejemplo clínico'))}</h5><p>${esc(item.ejemploClinico)}${ours(ctx)}</p><p class="fig-near">${item.relaciones.map(esc).join(' · ')}</p></div>`; }
    buttons.forEach((button, k) => { button.dataset.wet = k <= i; }); range.setAttribute('aria-valuetext', title(item)); refresh();
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => { range.value = i === items.length - 1 ? 100 : stop(i); read(); }));
  range.addEventListener('input', read); read();
}

/* ---- Ondas: de la consulta a la comunidad ---- */
function ondas(ctx, cfg){
  const module = ctx.get(cfg.module), marks = module.datos, count = marks.length;
  const root = ctx.scene('ondas', `<div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image, '50% 0')}</div><canvas aria-hidden="true"></canvas>
      <div class="fig-dates">${marks.map((mark, i) => `<button type="button" data-mark="${i}" aria-pressed="false" aria-label="${esc(`${mark.periodo || mark.year}. ${title(mark)}`)}">${esc(mark.periodo || mark.year)}</button>`).join('')}</div>${credit(ctx)}</div>
    <div class="fig-copy">${heading(module)}</div><div class="fig-reader" aria-live="polite"></div>`, [module]);
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), buttons = [...root.querySelectorAll('[data-mark]')];
  let on = 0, spread = calm.matches ? 1 : 0, last = 0, wave = 9, box = [0, 0, 1, 1];
  const heat = marks.map(() => 0), size = (i) => mix(.13, 1, i / (count - 1));
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    const step = clamp(time - last, 0, .05); last = time; spread = Math.min(1, spread + step / 3.4); wave += step;
    const [cx, cy, rx, ry] = box, open = 1 - (1 - spread) ** 3;
    // Cada onda: cresta clara y valle oscuro, más fina y apagada a lo lejos.
    const ring = (f, alpha, width, color) => {
      for (const [shift, tone, k] of [[2.6, [2, 10, 14], .75], [0, color, 1]]){
        const fade = pen.createLinearGradient(0, cy - ry * f, 0, cy + ry * f); fade.addColorStop(0, `rgba(${tone},${alpha * k * .45})`); fade.addColorStop(1, `rgba(${tone},${alpha * k})`);
        pen.strokeStyle = fade; pen.lineWidth = width * (shift ? 1.8 : 1.1); pen.beginPath(); pen.ellipse(cx, cy + shift, rx * f, ry * f, 0, 0, Math.PI * 2); pen.stroke();
      }
    };
    for (let i = 0; i < 26; i++){ const f = ((i / 26 + time * .012) % 1) * 1.25; if (f < open * 1.25) ring(f, .09 * Math.sin(f / 1.25 * Math.PI), 1, [190, 210, 220]); }
    marks.forEach((_, i) => {
      heat[i] += ((i === on ? 1 : 0) - heat[i]) * (calm.matches ? 1 : .08);
      const f = Math.min(size(i), open), born = clamp((open - size(i) * .86) / .1), breathe = calm.matches ? 1 : 1 + Math.sin(time * .8 - i * .7) * .006, color = [mix(214, 255, heat[i]), mix(222, 206, heat[i]), mix(226, 150, heat[i])].map(Math.round);
      if (heat[i] > .05){ pen.shadowColor = `rgba(255,180,110,${heat[i] * .9})`; pen.shadowBlur = 16; }
      ring(f * breathe, (.34 + heat[i] * .6) * (i ? clamp(open * 6 - .3) : 1), 1.4 + heat[i] * 1.6, color); pen.shadowBlur = 0;
      buttons[i].style.opacity = root.clientWidth > 900 ? born.toFixed(2) : '';
    });
    // Al elegir una fecha, una onda sale del centro y llega hasta ella.
    const w1 = wave * .75; if (w1 < size(on) + .12) ring(Math.max(.01, w1), .7 * (1 - clamp((w1 - size(on)) / .12)), 2.2, [255, 226, 186]);
    const drop = pen.createRadialGradient(cx, cy, 0, cx, cy, ry * .2); drop.addColorStop(0, 'rgba(255,222,176,.5)'); drop.addColorStop(1, 'rgba(255,200,150,0)'); pen.save(); pen.translate(cx, cy); pen.scale(2.6, .7); pen.translate(-cx, -cy); pen.fillStyle = drop; pen.fillRect(cx - ry, cy - ry, ry * 2, ry * 2); pen.restore();
  }, (w, h) => {
    const wide = root.clientWidth > 900; box = wide ? [w * .5, h * .65, Math.min(w * .455, h * 1.05), h * .27] : [w * .5, h * .62, w * .47, h * .26];
    // Las fechas se abren hacia quien mira, una a cada lado.
    buttons.forEach((button, i) => { const a = (i % 2 ? 28 : 152) * Math.PI / 180, f = size(i); button.style.cssText = wide ? `left:${box[0] + Math.cos(a) * box[2] * f}px;top:${box[1] + Math.sin(a) * box[3] * f}px` : ''; });
  });
  function go(i){ on = i; wave = 0; press(buttons, buttons[i]); reader.innerHTML = `<p class="fig-date">${esc(marks[i].periodo || marks[i].year)}</p><h4>${esc(title(marks[i]))}</h4><p>${esc(text(marks[i]))}${cite(marks[i])}</p>`; refresh(); }
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => go(i));
    button.addEventListener('keydown', (event) => { const step = { ArrowRight:1, ArrowLeft:-1 }[event.key]; if (step){ event.preventDefault(); const to = clamp(i + step, 0, count - 1); buttons[to].focus({ preventScroll:true }); go(to); } });
  });
  go(0);
}

export const KINDS = { sotano, circulos, rio, ondas };
export const GLYPHS = {
  sotano:'<path d="M26 4H37V15H26ZM31.500 4V15M26 9.500H37M8 35V28q0-6 6-7t6-6M8 28q-5-1-5-6 5 0 5 6M14 21q-5-2-4-7 5 2 4 7M3 35H28"/>',
  circulos:'<circle cx="14.500" cy="20" r="11"/><circle cx="25.500" cy="20" r="11"/>',
  rio:'<path d="M3 12h8l3 4 5-5 3 5M3 12v8M22 16q4-4 8 0t7 0M3 24q5-4 10 0t10 0 10 0 4-1M3 31q5-4 10 0t10 0 10 0 4-1"/>',
  ondas:'<ellipse cx="20" cy="20" rx="4" ry="1.800"/><ellipse cx="20" cy="20" rx="10.500" ry="5"/><ellipse cx="20" cy="20" rx="17" ry="8.500"/>',
};
