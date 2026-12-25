// Escenas de Skinner (condicionamiento operante).
// - Caja: la cámara experimental (The Behavior of Organisms, 1938, p. 49) y los tres términos de la
//   contingencia (Science and Human Behavior, 1953, p. 108). Aquí quien pulsa la palanca es quien lee.
// - Paloma: el moldeamiento por aproximaciones sucesivas (1953, pp. 91-93). Quien lee abre el comedero.
// - Carta: el viajero que se marea y cada vez se da la vuelta antes (1953, p. 178).
// - Registro: el registro acumulativo (1938, pp. 59-60). Los tiempos del primer registro son los reales
//   (1938, pp. 67-68); las demás curvas las dibuja el atlas según lo que Skinner describe de cada caso.
import { calm, cite, clamp, credit, esc, heading, live, mix, ours, quote, random, say, smooth, text, title } from './figures.js';
import { L, READER, SIDE, hand, layout3, listOf, mark, photo, prop, stepList, story, told } from './figures-tablero.js';

const INK = '38,32,44', RED = '178,44,30', BLUE = '28,58,110';

/* ---- Caja: lo que se ve de una conducta ---- */
const CAGE = [ // lo que ilumina cada nodo en la caja, y el ejemplo de Skinner
  { hungry:true, light:false, on:'tray', say:['Quien lleva mucho tiempo sin beber no solo acepta antes un vaso de agua: también va a la cocina, busca una fuente o lo pide.', 'Someone who has gone without water for a long time not only drinks more readily: they also go to the kitchen, look for a fountain, or ask for a glass.'], ref:'S53 143', link:'S53 149; CO 372-373' },
  { hungry:true, light:true, on:'lamp', say:['Una sonrisa es la ocasión en la que acercarse a alguien será bien recibido. La luz de la caja hace lo mismo con la palanca.', 'A smile is an occasion on which social approach will meet with approval. The light in the box does the same for the lever.'], ref:'S53 107-108', link:'S53 108' },
  { hungry:true, light:true, press:1, on:'lever', say:['Skinner eligió la palabra «operante» para subrayar que la conducta opera sobre el entorno y produce consecuencias.', 'Skinner chose the word “operant” to stress that behavior operates upon the environment to generate consequences.'], ref:'S53 65', link:'S53 64-65' },
  { hungry:true, light:true, press:1, on:'tray', say:['Solo hay una manera de saber si algo refuerza a alguien: hacer la prueba y ver si la conducta aumenta.', 'There is only one way to tell whether something is reinforcing to someone: make a direct test and see whether the behavior increases.'], ref:'S53 72-73', link:'S53 65, 70' },
  { hungry:true, light:true, press:7, on:'tape', say:['Tras años de buenas comidas en un restaurante hacen falta varias malas para dejar de ir. Si solo hubo una buena, basta una mala.', 'After years of excellent meals in a restaurant, it takes several poor ones to stop going. If there was only one good meal, a single bad one is enough.'], ref:'S53 70', link:'S53 70, 72' },
  { hungry:true, light:true, press:7, on:'odds', say:['Nunca vemos una probabilidad. Decimos que a alguien le entusiasma el bridge porque lo vemos jugar a menudo.', 'We never observe a probability as such. We say someone is enthusiastic about bridge when we see them play it often.'], ref:'S53 62' },
];
function caja(ctx, cfg){
  const module = ctx.get(cfg.module), nodes = module.datos, zones = module.zonas, links = module.relaciones;
  const root = ctx.scene('caja', layout3(`<div>${heading(module)}</div>${say(ctx, 'figures.skinnerBox', 'Una ocasión, una respuesta y lo que viene después: hay que precisar los tres términos, decía Skinner. En su caja eran una luz, una palanca y comida. Pruébala.')}`, listOf('node', zones.map((zone) => [title(zone), nodes.filter((node) => node.zona === zone.id)])), READER,
    `<div class="fig-stage"><div class="fig-sheet fig-cage">${prop(ctx, 'caja-apagada-alfa', [1195, 1056])}${prop(ctx, 'caja-luz-alfa', [1195, 1056], 'data-part="lamp"')}${prop(ctx, 'caja-comida-alfa', [1195, 1056], 'data-part="lever"')}${prop(ctx, 'caja-comida-alfa', [1195, 1056], 'data-part="tray"')}
        <i class="fig-ring" aria-hidden="true"></i><button type="button" class="fig-touch is-lamp" data-do="light" aria-label="${esc(ctx.t('figures.skinnerLight', 'Luz'))}"></button><button type="button" class="fig-touch is-lever" data-do="press" aria-label="${esc(ctx.t('figures.skinnerPress', 'Pulsar la palanca'))}"></button>${credit(ctx)}</div>
      <div class="fig-tape"><canvas aria-hidden="true"></canvas><p class="fig-hand" aria-live="polite"></p></div>
      <div class="fig-odds"><span>${esc(ctx.t('figures.skinnerOdds', 'Probabilidad de que se vuelva a pulsar'))}</span><b><i></i></b></div></div>
      <div class="fig-states"><button type="button" data-do="hungry" aria-pressed="true">${esc(ctx.t('figures.skinnerHungry', 'Horas sin comer'))}</button><button type="button" data-do="light" aria-pressed="false">${esc(ctx.t('figures.skinnerLight', 'Luz'))}</button><button type="button" class="is-main" data-do="press">${esc(ctx.t('figures.skinnerPress', 'Pulsar la palanca'))}</button></div>`), [module]);
  const cage = root.querySelector('.fig-cage'), tape = root.querySelector('.fig-tape'), note = tape.querySelector('p'), odds = root.querySelector('.fig-odds i'), reader = root.querySelector('.fig-reader'), buttons = [...root.querySelectorAll('[data-node]')], order = zones.flatMap((zone) => nodes.map((node, i) => node.zona === zone.id ? i : -1).filter((i) => i >= 0));
  let hungry = true, light = false, strong = 0, weak = 0, marks = [], timers = [], moving = 0;
  // Cada respuesta sube un escalón; la que recibe comida lleva una raya, como en los registros de Skinner.
  const refresh = live(tape, tape.querySelector('canvas'), (pen, w, h) => {
    const step = Math.min(13, (h - 26) / 14), wide = 21, all = marks.length, from = Math.max(0, all - Math.floor((w - 70) / wide)); let x = 18, y = h - 12, base = 0; moving += (all - moving) * (calm.matches ? 1 : .2);
    const top = (all - from) * step; if (top > h - 26) base = top - (h - 26); pen.lineWidth = 2; pen.lineJoin = 'round'; pen.strokeStyle = `rgba(${INK},.85)`; pen.save(); pen.beginPath(); pen.rect(0, 0, w, h); pen.clip(); pen.beginPath(); pen.moveTo(x, y + base); const food = [];
    for (let i = from; i < all; i++){ const go = i === all - 1 ? clamp(moving - all + 1) : 1; x += wide * go; pen.lineTo(x, y + base); y -= step * go; pen.lineTo(x, y + base); if (marks[i]) food.push([x, y + base]); }
    pen.lineTo(x + 9, y + base); pen.stroke(); pen.strokeStyle = `rgba(${RED},.9)`; for (const [a, b] of food){ pen.beginPath(); pen.moveTo(a, b); pen.lineTo(a + 8, b + 9); pen.stroke(); } pen.restore();
  });
  const likely = () => .05 + (hungry ? 1 : .12) * (light ? strong : weak) * .93;
  function show(){ cage.dataset.light = light; odds.style.width = `${likely() * 100}%`; root.querySelectorAll('.fig-states [data-do="light"]').forEach((one) => one.setAttribute('aria-pressed', light)); root.querySelector('[data-do="hungry"]').setAttribute('aria-pressed', hungry); refresh(); }
  function press(){
    cage.dataset.press = true; timers.push(setTimeout(() => { cage.dataset.press = false; }, 260));
    if (light){ timers.push(setTimeout(() => { cage.dataset.food = true; }, 200), setTimeout(() => { cage.dataset.food = false; }, 1500)); strong = clamp(strong + (hungry ? .15 : .03)); } else { weak = Math.max(0, weak - .1); }
    marks.push(light); if (marks.length > 60) marks = marks.slice(-60);
    note.textContent = light ? ctx.t('figures.skinnerFood', 'llega la comida') : ctx.t('figures.skinnerNothing', 'no llega nada'); show();
  }
  function read(i){
    timers.forEach(clearTimeout); timers = []; const one = CAGE[i], node = nodes[i], link = links.find((edge) => edge.origen === node.id); cage.dataset.press = cage.dataset.food = false; root.dataset.on = one.on; hungry = one.hungry; light = one.light;
    mark(buttons, buttons[order.indexOf(i)]); reader.innerHTML = `<h4>${esc(title(node))}</h4><p>${esc(text(node))}${cite(node)}</p>${told(one.say, one.ref)}${link ? `<h5>${esc(link.etiqueta[0].toUpperCase() + link.etiqueta.slice(1))}: ${esc(title(nodes.find((other) => other.id === link.destino)).toLowerCase())}</h5><p>${esc(link.descripcion)}${quote(one.link)}</p>` : ''}`;
    if (i === 0) note.textContent = ''; show(); for (let k = 0; k < (one.press || 0); k++) timers.push(setTimeout(press, 700 + k * 420));
  }
  root.addEventListener('click', (event) => { const hit = event.target.closest('[data-do]')?.dataset.do; if (!hit) return; if (hit === 'press') press(); else { if (hit === 'light') light = !light; else hungry = !hungry; show(); } });
  buttons.forEach((button, n) => button.addEventListener('click', () => read(order[n])));
  marks = [false, false]; read(0);
}

/* ---- Paloma: se refuerza lo que ya se parece un poco a lo que se busca ---- */
// Lo que hace la paloma en cada nivel: sitio (% de la caja), postura en la tira de fotos y hacia dónde mira.
const DOVE = [
  { x:[24, 52], pose:[0, 1], turn:'any' }, { x:[25, 34], pose:[0], turn:1 }, { x:[36, 44], pose:[1], turn:1 }, { x:[50, 56], pose:[1, 0], turn:1 }, { x:[61, 62], pose:[2], turn:1 }, { x:[69, 69], pose:[3], turn:1 },
];
const CENTER = [.08, .27, .46, .64, .82, .97], EDGE = [.18, .37, .55, .73, .9]; // de «otra cosa» a «toca la mancha»
const SHAPED = [
  [['Esperar a que pique la mancha por su cuenta puede llevar muchas horas, días o semanas.', 'Waiting for it to peck the spot on its own may take many hours, days or weeks.'], 'S53 92'],
  [['«El condicionamiento operante moldea la conducta como un escultor moldea un trozo de barro».', '“Operant conditioning shapes behavior as a sculptor shapes a lump of clay.”'], 'S53 91'],
  [['Así aprende un niño a incorporarse, a ponerse de pie, a andar y a coger objetos.', 'This is how a child learns to raise himself, to stand, to walk and to grasp objects.'], 'S53 93'],
  [['Al principio, la respuesta final tiene una probabilidad muy baja. A veces es cero.', 'At first the final response has a very low probability. Sometimes it is zero.'], 'S53 92'],
  [['Más adelante, por el mismo camino, el niño aprende a hablar, a cantar, a bailar y a jugar.', 'Later on, by the same process, the child learns to talk, to sing, to dance and to play games.'], 'S53 93'],
];
function paloma(ctx, cfg){
  const module = ctx.get(cfg.module), next = random(17), names = [['otra cosa', 'something else'], ['se vuelve', 'turns'], ['da un paso', 'steps'], ['se acerca', 'closer'], ['cabeza', 'head'], ['pico', 'beak']];
  let mu = .1, need = 1, level = 0, hits = 0, meals = 0, waiting = 0, eating = 0, timer = 0, seen = false;
  const scene = story(ctx, 'paloma', module, {
    intro:told(['Abre el comedero justo cuando la paloma haga algo que se parezca a lo que buscas: que pique la mancha blanca.', 'Open the feeder just when the pigeon does something that resembles what you are after: pecking the white spot.'], 'S53 91-92'), tales:SHAPED,
    stage:`<div class="fig-stage"><div class="fig-sheet fig-dove">${prop(ctx, 'caja-paloma-alfa', [1396, 942])}<i class="fig-spot"></i><i class="fig-bird" style="background-image:url(/assets/escenas/${ctx.modelId}/pieza-palomas.webp)"></i>${hand(['', ''], 'aria-live="polite"', 'is-note')}${credit(ctx)}</div>
      <div class="fig-share"><p>${esc(L(['Lo que hace la paloma', 'What the pigeon does']))}</p>${names.map((name) => `<span><i></i>${esc(L(name))}</span>`).join('')}</div><div class="fig-states"><button type="button" class="is-press" data-do="feed">${esc(L(['Abrir el comedero', 'Open the feeder']))}</button><button type="button" data-do="wait">${esc(L(['Esperar a que salga sola', 'Wait for it to happen']))}</button></div></div>`,
    show(to){ need = to + 1; hits = 0; waiting = 0; mu = mix(CENTER[to], CENTER[to + 1], to === 4 ? .75 : .45); note(['', '']); act(need); },
    act(what){ if (what === 'feed') feed(); else { waiting = 1; mu = .06; act(0); note(['pasan las horas…', 'hours go by…']); } },
  });
  const bird = scene.$('.fig-bird'), sheet = scene.$('.fig-dove'), bars = scene.all('.fig-share i'), label = scene.$('.is-note');
  const note = (pair) => { label.textContent = L(pair); };
  function act(forced){
    const u = clamp(mu + (next() + next() + next() - 1.5) * .3), now = forced ?? EDGE.filter((edge) => u >= edge).length, { x, pose, turn } = DOVE[now];
    level = now; bird.style.left = `${mix(x[0], x[1], next())}%`; bird.style.setProperty('--pose', pose[Math.floor(next() * pose.length)]); bird.style.setProperty('--turn', turn === 'any' ? next() < .65 ? -1 : 1 : turn); sheet.dataset.peck = now === 5; sheet.dataset.food = false;
    const reach = (v) => 1 / (1 + Math.exp(-(v - mu) / .075)); bars.forEach((bar, i) => { bar.style.height = `${Math.max(2, 100 * ((i < 5 ? reach(EDGE[i]) : 1) - (i ? reach(EDGE[i - 1]) : 0)))}%`; bar.parentNode.dataset.goal = i === need; });
  }
  function feed(){
    if (eating) return; const good = level >= need; meals++; waiting = 0; eating = 2; mu = good ? Math.max(mu, mix(CENTER[level], CENTER[Math.min(5, level + 1)], .25)) : mix(mu, CENTER[level], .4); hits += good;
    note(good ? ['¡comida!', 'food!'] : level ? ['eso ya no basta', 'that is no longer enough'] : ['has reforzado otra cosa', 'you reinforced something else']);
    bird.style.left = '66%'; bird.style.setProperty('--pose', 4); bird.style.setProperty('--turn', 1); sheet.dataset.food = true; sheet.dataset.peck = false;
    if (calm.matches) setTimeout(tick, 1300);
  }
  function tick(){
    if (eating && --eating) return;
    if (!eating && hits >= 2){ hits = 0; if (scene.now < 4){ const kept = mu; scene.go(scene.now + 1); mu = Math.max(mu, kept); note(['lo hace más: pide un poco más', 'it does it more: ask for a little more']); } else note([`lo has moldeado con ${meals} comidas`, `you shaped it with ${meals} meals`]); return; }
    if (waiting){ waiting++; const h = waiting * 7; note(h < 48 ? [`${h} horas: nada`, `${h} hours: nothing`] : [`${Math.floor(h / 24)} días: nada`, `${Math.floor(h / 24)} days: nothing`]); }
    act();
  }
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; clearInterval(timer); if (seen && !calm.matches) timer = setInterval(tick, 1150); }, { threshold:.2 }).observe(sheet);
  scene.go(0);
}

/* ---- Carta: cada vez se da la vuelta antes ---- */
const PLACES = [[17, 29, ['planear el viaje', 'planning the trip'], 'top'], [28.5, 45.5, ['la pasarela', 'the gangplank'], 'left'], [50, 38, ['alta mar', 'the open sea'], 'bottom'], [81, 27, ['la isla', 'the island'], 'top']];
const TURNS = [2, 1, 0]; // dónde se da la vuelta en cada viaje
const VOYAGE = [
  [[['Un viajero se marea mucho en alta mar.', 'A traveller gets severely seasick on the open sea.'], ['En el viaje siguiente, el malestar llega antes: al subir la pasarela.', 'On the next trip the distress comes sooner: while going up the gangplank.'], ['Después basta con planear el viaje.', 'After that, planning the trip is enough.']], 'S53 178'],
  [[['Pide volver, y el barco da la vuelta.', 'He asks to go back, and the ship turns around.'], ['Da media vuelta y sale corriendo del barco.', 'He turns and rushes off the ship.'], ['Cancela el viaje.', 'He cancels his trip.']], 'S53 178'],
  [[['El malestar cae de golpe. Refuerza una ausencia, pero «una ausencia que sigue a una presencia».', 'The distress drops at once. It is an absence that reinforces, but “absence after presence”.']], 'S53 73'],
  [[['A la isla ya no llega. El mapa por el que se mueve acaba antes.', 'He no longer reaches the island. The map he moves on ends sooner.'], ['El mar entero queda fuera. La próxima señal estará aún más cerca de casa.', 'The whole sea is now off limits. The next signal will be even closer to home.'], ['Queda su casa. Con el viaje se han ido la isla, el mar y lo que allí habría aprendido.', 'Only his home is left. With the trip go the island, the sea and all he would have learned there.']], 'S53 178', true],
];
function carta(ctx, cfg){
  const module = ctx.get(cfg.module), steps = module.datos, last = steps.length - 1;
  const root = ctx.scene('carta', layout3(`<div>${heading(module)}</div>${say(ctx, 'figures.skinnerTrip', 'El ejemplo es de Skinner: quien se ha mareado mucho en un barco acaba huyendo de lo que anuncia el mareo. Cada viaje, la señal llega un poco antes.')}`, `<div class="fig-list">${stepList(steps)}</div>`, SIDE,
    `<div class="fig-stage"><div class="fig-sheet">${prop(ctx, 'carta-real-alfa', [1361, 1005])}<canvas aria-hidden="true"></canvas>${PLACES.map(([x, y, name, side], i) => `<p class="fig-hand" data-place="${i}" data-side="${side}" style="left:${x}%;top:${y}%">${esc(L(name))}</p>`).join('')}<p class="fig-hand is-feel">${esc(ctx.t('figures.skinnerDistress', 'malestar'))}</p><p class="fig-hand is-lost">${esc(ctx.t('figures.skinnerLost', 'por aquí ya no va'))}</p>${credit(ctx)}</div></div>`), [module]);
  const stage = root.querySelector('.fig-sheet'), reader = root.querySelector('.fig-reader'), actions = root.querySelector('.fig-actions'), buttons = [...root.querySelectorAll('[data-step]')], next = random(31);
  const rough = (points, n, amount) => { const out = []; points.forEach((p, i) => { const q = points[(i + 1) % points.length]; for (let k = 0; k < n; k++){ const t = k / n; out.push([mix(p[0], q[0], t) + (next() - .5) * amount, mix(p[1], q[1], t) + (next() - .5) * amount * 1.3]); } }); return out; };
  // Tierra a la izquierda, con su puerto; una isla a la derecha y dos islotes.
  const COAST = rough([[4, 5], [31, 6], [27, 16], [30, 25], [25, 34], [27, 42], [24, 48], [28, 58], [21, 68], [24, 80], [16, 95], [4, 95]], 7, 1.1), islet = (x, y, rx, ry, n) => { const bays = [1, 2, 3, 5].map((k) => [k, next() * 6.28, .16 / k]); return Array.from({ length:n }, (_, i) => { const a = i / n * 6.283, r = 1 + bays.reduce((sum, [k, p, q]) => sum + Math.sin(a * k + p) * q, 0) + (next() - .5) * .09; return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }); }, ISLE = islet(82, 26.5, 8.5, 8.5, 38), ROCKS = [islet(49, 63, 3, 2.800, 18), islet(65, 16, 2.200, 2, 14)];
  const DEPTHS = Array.from({ length:34 }, () => [33 + next() * 58, 9 + next() * 58, 4 + Math.floor(next() * 60)]).filter(([x, y]) => !(x > 71 && y < 38) && !(x > 43 && x < 56 && y > 56) && !(x > 48 && x < 62 && y > 31 && y < 46)), SWELL = Array.from({ length:15 }, () => [35 + next() * 54, 10 + next() * 54, next() * 6.28]);
  const PATH = [[17, 32], [21, 37], [28.5, 41], [38, 44], [47, 38], [54, 33], [63, 30], [70, 29], [78, 27]], STOP = [0, .23, .62, 1];
  const along = (u) => { const f = clamp(u) * (PATH.length - 1), i = Math.min(PATH.length - 2, Math.floor(f)), t = f - i, p = (k) => PATH[clamp(i + k, 0, PATH.length - 1)], c = (n) => .5 * (2 * p(0)[n] + (p(1)[n] - p(-1)[n]) * t + (2 * p(-1)[n] - 5 * p(0)[n] + 4 * p(1)[n] - p(2)[n]) * t * t + (3 * p(0)[n] - p(-1)[n] - 3 * p(1)[n] + p(2)[n]) * t * t * t); return [c(0), c(1)]; };
  let step = 0, lap = 0, brave = false, since = 0, stamp = 0, fog = 1, feel = [];
  const turn = () => STOP[TURNS[lap]];
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    stamp = time; const age = calm.matches ? 9 : time - since, X = (x) => x / 100 * w, Y = (y) => y / 100 * h, s = w / 900, t = calm.matches ? 0 : time; pen.lineCap = 'round'; pen.lineJoin = 'round';
    const shape = (list, close) => { pen.beginPath(); list.forEach(([x, y], i) => { const [a, b] = list[(i + 1) % list.length]; if (!i && !close) pen.moveTo(X(x), Y(y)); else if (!i) pen.moveTo(X((x + a) / 2), Y((y + b) / 2)); else pen.quadraticCurveTo(X(x), Y(y), X((x + a) / 2), Y((y + b) / 2)); }); if (close) pen.closePath(); };
    pen.strokeStyle = `rgba(${BLUE},.13)`; pen.lineWidth = 1; for (let i = 1; i < 8; i++){ pen.beginPath(); pen.moveTo(X(4 + i * 11.6), Y(5)); pen.lineTo(X(4 + i * 11.6), Y(94)); pen.stroke(); } for (let i = 1; i < 6; i++){ pen.beginPath(); pen.moveTo(X(4), Y(5 + i * 15)); pen.lineTo(X(96), Y(5 + i * 15)); pen.stroke(); }
    pen.strokeStyle = `rgba(${INK},.55)`; pen.lineWidth = 1.2; pen.strokeRect(X(3.4), Y(4.2), X(93), Y(91)); pen.strokeRect(X(4), Y(5), X(91.8), Y(89.4));
    for (const land of [COAST, ISLE, ...ROCKS]){ shape(land, true); pen.fillStyle = 'rgba(176,142,84,.3)'; pen.fill(); for (let k = 3; k > 0; k--){ pen.strokeStyle = `rgba(${BLUE},${.1})`; pen.lineWidth = k * 6 * s; pen.stroke(); } pen.strokeStyle = `rgba(${INK},.8)`; pen.lineWidth = 1.7 * s + .4; pen.stroke(); }
    pen.fillStyle = `rgba(${BLUE},.55)`; pen.font = `${Math.max(9, 12.500 * s)}px Georgia`; for (const [x, y, n] of DEPTHS) pen.fillText(n, X(x), Y(y));
    pen.strokeStyle = `rgba(${BLUE},.4)`; pen.lineWidth = 1.2; for (const [x, y, p] of SWELL){ const dx = Math.sin(t * .8 + p) * 3 * s; pen.beginPath(); pen.moveTo(X(x) - 13 * s + dx, Y(y)); pen.quadraticCurveTo(X(x) - 7 * s + dx, Y(y) - 5 * s, X(x) + dx, Y(y)); pen.quadraticCurveTo(X(x) + 7 * s + dx, Y(y) + 5 * s, X(x) + 13 * s + dx, Y(y)); pen.stroke(); }
    const rose = [X(64), Y(56)], rr = 34 * s; for (let i = 0; i < 16; i++){ const a = i * Math.PI / 8, long = i % 4 ? i % 2 ? .45 : .68 : 1.15; pen.strokeStyle = `rgba(${INK},.5)`; pen.lineWidth = 1; pen.beginPath(); pen.moveTo(...rose); pen.lineTo(rose[0] + Math.sin(a) * rr * long, rose[1] - Math.cos(a) * rr * long); pen.stroke(); } pen.beginPath(); pen.arc(...rose, rr * .62, 0, 6.3); pen.stroke();
    pen.fillStyle = `rgba(${INK},.8)`; { const [x, y] = [X(16), Y(32)], q = 11 * s; pen.beginPath(); pen.moveTo(x - q, y); pen.lineTo(x - q, y - q); pen.lineTo(x, y - q * 1.9); pen.lineTo(x + q, y - q); pen.lineTo(x + q, y); pen.fill(); }
    const draw = (from, to, color, wide, dash) => { pen.strokeStyle = color; pen.lineWidth = wide; pen.setLineDash(dash || []); pen.beginPath(); for (let i = 0; i <= 80; i++){ const [x, y] = along(mix(from, to, i / 80)); pen[i ? 'lineTo' : 'moveTo'](X(x), Y(y)); } pen.stroke(); pen.setLineDash([]); };
    draw(0, 1, `rgba(${INK},.5)`, 1.6 * s + .4, [2, 8 * s + 2]);
    // Lo que ya no se recorre se tacha con rayas.
    const shut = brave ? 1.2 : lap || step === last ? STOP[TURNS[Math.max(0, step === last ? lap : lap - 1)]] : 1.2; fog += (shut - fog) * (calm.matches ? 1 : .04);
    if (fog < 1.1){ const edge = Math.max(8, along(clamp(fog))[0] + 2.500); pen.save(); pen.beginPath(); pen.rect(X(edge), Y(5), X(95.8) - X(edge), Y(66)); pen.clip(); pen.strokeStyle = `rgba(${INK},${.3 * clamp((1.15 - fog) * 6)})`; pen.lineWidth = 1.3; for (let k = 0; k < 90; k++){ const x = X(edge) + k * 15 * s - Y(66); pen.beginPath(); pen.moveTo(x, Y(71)); pen.lineTo(x + Y(66), Y(5)); pen.stroke(); } pen.restore(); pen.strokeStyle = `rgba(${RED},.8)`; pen.lineWidth = 2.4 * s; pen.setLineDash([9 * s, 7 * s]); pen.beginPath(); pen.moveTo(X(edge), Y(6)); pen.lineTo(X(edge) + Math.sin(3) * 6, Y(71)); pen.stroke(); pen.setLineDash([]); }
    for (let i = 0; i < lap; i++) draw(0, STOP[TURNS[i]], `rgba(${RED},.24)`, 2.5 * s, []);
    const end = turn(), go = step === 0 ? smooth(clamp(age / 2.6)) * end : step === 1 ? brave ? mix(end, 1, smooth(clamp(age / 3.4))) : end * (1 - smooth(clamp(age / 2))) : brave ? 1 : 0, far = step === 0 ? go : brave ? Math.max(go, end) : end;
    if (far > .01){ draw(0, far, `rgba(${RED},.9)`, 3.4 * s + .5, []); }
    const [bx, by] = along(go), ax = X(bx), ay = Y(by) - 4 * s; if (go > .2){ const q = 12 * s; pen.fillStyle = `rgb(${INK})`; pen.beginPath(); pen.moveTo(ax - q * 1.5, ay); pen.lineTo(ax + q * 1.5, ay); pen.lineTo(ax + q, ay + q * .8); pen.lineTo(ax - q, ay + q * .8); pen.fill(); pen.fillRect(ax - q * .6, ay - q * .7, q * 1.2, q * .7); pen.fillRect(ax - q * .1, ay - q * 1.5, q * .4, q * .8); } else { pen.fillStyle = `rgb(${RED})`; pen.beginPath(); pen.arc(X(bx), Y(by), 7 * s + 1, 0, 6.3); pen.fill(); }
    // El malestar, abajo: sube con la señal y cae de golpe al darse la vuelta.
    const [x0, x1, y0, y1] = [X(29), X(72), Y(91), Y(75)], level = (u) => brave ? u < .42 ? smooth(u / .42) * .9 : mix(.9, .1, smooth((u - .42) / .58)) : u < .62 ? smooth(u / .62) * .95 : u < .68 ? mix(.95, .05, (u - .62) / .06) : .05, upto = step === 0 ? smooth(clamp(age / 2.6)) * .62 : step === 1 ? brave ? mix(.3, 1, clamp(age / 3.4)) : mix(.62, .68, smooth(clamp((age - .5) / .8))) : 1;
    pen.strokeStyle = `rgba(${INK},.55)`; pen.lineWidth = 1.4; pen.beginPath(); pen.moveTo(x0, y1 - 4); pen.lineTo(x0, y0); pen.lineTo(x1, y0); pen.stroke();
    pen.strokeStyle = `rgba(${RED},.95)`; pen.lineWidth = 3 * s + .6; pen.beginPath(); for (let i = 0; i <= 90; i++){ const u = upto * i / 90; pen[i ? 'lineTo' : 'moveTo'](mix(x0, x1, u), mix(y0 - 3, y1, level(u))); } pen.stroke();
  });
  function go(to, again){
    if (again){ lap = (lap + 1) % 3; brave = false; } if (to !== 1 && !(brave && to > 1)) brave = false; step = to; since = stamp; root.dataset.shut = !brave && (lap > 0 || to === last); mark(buttons, brave ? null : buttons[to]); root.querySelectorAll('[data-place]').forEach((one, i) => { one.dataset.now = !brave && i === TURNS[lap] && to < 2; });
    const [tales, ref, more] = VOYAGE[to];
    reader.innerHTML = brave ? `<h4>${esc(ctx.t('figures.skinnerStay', 'Seguir a bordo'))}</h4><p>${esc(L(['El malestar no se corta de golpe. Pero si la señal aparece muchas veces, pierde fuerza poco a poco, y el mapa vuelve a abrirse.', 'The distress is not cut short. But if the signal comes up often enough, it grows progressively weaker, and the map opens again.']))}${quote('S53 176', ctx.t('figures.skinnerFrom', 'Ilustración del atlas a partir de'))}</p>` : `<h4>${esc(title(steps[to]))}</h4><p>${esc(text(steps[to]))}${cite(steps[to])}</p><p class="fig-trip">${esc(ctx.t('figures.skinnerTripN', 'Viaje {number}', { number:lap + 1 }))}</p>${told(tales[Math.min(lap, tales.length - 1)], ref, more && ctx.t('figures.skinnerFrom', 'Ilustración del atlas a partir de'))}`;
    actions.innerHTML = brave ? `<button type="button" class="is-main" data-reset>${esc(ctx.t('figures.restart', 'Volver a empezar'))}</button>` : to === 0 ? `<button type="button" class="is-main" data-go="1">${esc(L([['Dar la vuelta', 'Turn back'], ['Bajar del barco', 'Leave the ship'], ['Cancelar el viaje', 'Cancel the trip']][lap]))}</button><button type="button" data-brave>${esc(ctx.t('figures.skinnerStay', 'Seguir a bordo'))}</button>` : `<button type="button" class="is-main" ${to === last ? 'data-again' : `data-go="${to + 1}"`}>${esc(to < last ? ctx.t('figures.nextStep', 'Paso siguiente') : lap < 2 ? ctx.t('figures.skinnerNextTrip', 'El viaje siguiente') : ctx.t('figures.restart', 'Volver a empezar'))}</button>`; refresh();
  }
  actions.addEventListener('click', (event) => { const { dataset } = event.target.closest('button') || {}; if (!dataset) return; if ('brave' in dataset){ brave = true; go(1); } else if ('reset' in dataset){ lap = 0; brave = false; go(0); } else if ('again' in dataset) go(0, true); else { brave = false; go(Number(dataset.go)); } actions.querySelector('button').focus({ preventScroll:true }); });
  buttons.forEach((button, i) => button.addEventListener('click', () => { brave = false; go(i); })); go(0);
}

/* ---- Registro: cada consecuencia deja su dibujo en el papel ---- */
// Una curva es la lista de momentos en que hay respuesta (0-1) y cuáles reciben su consecuencia.
const spread = (n, rate, seed = 3) => { const next = random(seed), at = [0]; for (let i = 1; i <= n; i++) at.push(at[i - 1] + (.8 + next() * .4) / rate(i / n, i)); const end = at[n]; return at.slice(1).map((v) => v / end); };
// Condicionamiento original de 1938: minutos de las cuatro primeras respuestas y segundos entre las siguientes.
const FIRST = (() => { const at = [5, 56.5, 104, 129]; for (const gap of [43, 21, 28, 10, 10, 15]) at.push(at[at.length - 1] + gap / 60); while (at.length < 110) at.push(at[at.length - 1] + (10 + at.length * .09) / 60); return at.map((v) => v / 160); })();
const runs = (count, size, pause, curve) => { const at = [], food = []; for (let r = 0; r < count; r++) for (let i = 1; i <= size; i++){ at.push((r + pause + (1 - pause) * curve(i / size)) / count); if (i === size) food.push(at.length - 1); } return { at, food }; };
const every = (list) => list.map((_, i) => i), at = (list, share) => Math.round(list.length * share);
const steady = spread(90, () => 1), fast = spread(150, () => 1, 7), slowdown = spread(80, (u) => 1.15 - u * .72);
const waves = spread(88, (u, i) => Math.max(.05, Math.exp(-u * 3.1) * (1.15 + Math.sin(u * 26) * .85))), fading = [...Array.from({ length:26 }, (_, i) => i / 26 * .2), ...waves.map((v) => .2 + v * .8)];
const plainEnd = spread(80, (u) => Math.exp(-u * 2.500) + .04), halted = [...Array.from({ length:5 }, (_, i) => .04 + i * .055), ...spread(75, (u) => Math.exp(-u * 2.300) + .05, 5).map((v) => .3 + v * .69)];
const FR = runs(6, 25, .17, (u) => 1 - (1 - u) ** 1.25), FI = runs(6, 13, .3, (u) => u ** .5);
const RECORDS = [
  { say:['Un registro del libro de 1938: los tres primeros refuerzos no parecen tener efecto. Tras el cuarto, a las dos horas largas, la rata responde cada pocos segundos.', 'A record from the 1938 book: the first three reinforcements seem to have no effect. After the fourth, more than two hours in, the rat responds every few seconds.'], ref:'S38 67-68', rule:'each',
    views:[{ name:['Registro de 1938', '1938 record'], real:true, at:FIRST, food:[0, 1, 2, 3], notes:[[.035, .1, ['1.ª respuesta:|5 minutos', '1st response:|5 minutes']], [.36, .13, ['2.ª', '2nd']], [.62, .14, ['3.ª', '3rd']], [.34, .5, ['4.ª, a los 129 minutos:|a partir de aquí, sin parar', '4th, at 129 minutes:|from here on, non-stop']]] }] },
  { say:['Hay una luz muy intensa. Al pulsar la palanca baja, y la rata aprende a pulsarla. Taparse los oídos ante un ruido funciona igual.', 'There is a very bright light. Pressing the lever dims it, and the rat learns to press. Putting your fingers in your ears against a noise works the same way.'], ref:'S53 171-172', rule:'relief',
    views:[{ name:['Escape', 'Escape'], at:[.15, .3, .42, .52, .61, .69, .76, .83, .895, .955], band:[[0, .15], [.21, .3], [.35, .42], [.465, .52], [.565, .61], [.655, .69], [.735, .76], [.808, .83], [.878, .895], [.942, .955]], food:[], notes:[[.03, .69, ['luz intensa', 'bright light']], [.52, .06, ['cada vez tarda|menos en apagarla', 'each time it is|turned off sooner']]] }] },
  { say:['Si nadie contesta al teléfono, dejamos de llamar. Pero antes quizá golpeemos el cajón que se ha atascado: la curva avanza a oleadas.', 'If no one answers the telephone, we stop calling. But first we may pound the drawer that is stuck: the curve moves in waves.'], ref:'S53 69-70; S38 74-75', rule:'none',
    views:[{ name:['Extinción', 'Extinction'], at:fading, food:every(fading).slice(0, 26), line:.2, notes:[[.215, .1, ['aquí deja de llegar', 'here it stops coming']], [.5, .36, ['oleadas cada vez más planas', 'waves, flatter and flatter']]] }] },
  { say:['Al castigar, la conducta se frena un tiempo. Cuando el castigo cesa vuelve a subir y, al final, «salen todas las respuestas».', 'Punishment holds behavior back for a while. When it stops, the rate rises again and, in the end, “all responses came out”.'], ref:'S53 184', rule:'hurt',
    views:[{ name:['Castigo', 'Punishment'], at:halted, food:[], hits:[0, 1, 2, 3, 4], also:plainEnd, notes:[[.05, .17, ['castigo', 'punishment']], [.21, .84, ['sin castigo', 'without punishment']], [.55, .22, ['con castigo:|tarda más y llega igual', 'with punishment:|later, but it gets there']]] }] },
  { say:['Skinner lo definía con dos ejemplos: quitarle un caramelo a un niño y poner una multa. Se retira algo que refuerza.', 'Skinner defined it with two examples: taking candy from a baby, and a legal fine. Something reinforcing is withdrawn.'], ref:'S53 185', rule:'lose',
    views:[{ name:['Retirada', 'Withdrawal'], at:[...spread(34, () => 1).map((v) => v * .36), .42, .5, .6, .72, .86], food:[], hits:[34, 35, 36, 37, 38], line:.38, notes:[[.05, .72, ['nada se pierde', 'nothing is lost']], [.41, .3, ['cada respuesta|quita algo', 'each response|takes something away']]] }] },
  { say:['Cada respuesta recibe comida. El ritmo es alto desde el principio y baja a medida que la rata se sacia.', 'Every response brings food. The rate is high from the start and falls as the rat becomes sated.'], ref:'S38 67-68', rule:'each',
    views:[{ name:['Continuo', 'Continuous'], at:slowdown, food:every(slowdown), notes:[[.08, .7, ['cada raya, una bolita', 'each mark, one pellet']], [.66, .32, ['ya no tiene|tanta hambre', 'not so|hungry now']]] }] },
  { views:[
    { name:['Razón fija', 'Fixed ratio'], rule:'fr', ...FR, say:['Se paga cada tantas respuestas, como el trabajo a destajo. Ritmo muy alto y una pausa después de cada pago: aún queda «un largo camino».', 'Payment comes after so many responses, like piecework. A very high rate, and a pause after each payment: there is still “a long way to go”.'], ref:'S53 102-103', notes:[[.2, .1, ['pausa', 'pause']], [.05, .72, ['a destajo', 'piecework']]] },
    { name:['Razón variable', 'Variable ratio'], rule:'vr', at:fast, food:[4, 9, 28, 33, 61, 64, 88, 117, 122, 143], say:['El premio puede estar en la próxima o cientos después, como en las tragaperras. No hay pausas, y cuesta mucho dejarlo.', 'The prize may be the next one or hundreds away, as in slot machines. There are no pauses, and it is very hard to stop.'], ref:'S53 104', notes:[[.05, .72, ['tragaperras', 'slot machine']], [.52, .22, ['sin pausas', 'no pauses']]] },
    { name:['Intervalo fijo', 'Fixed interval'], rule:'fi', ...FI, say:['Cuenta el reloj, no cuánto se trabaje. Justo después del refuerzo casi no se responde; al acercarse la hora, cada vez más.', 'The clock counts, not how much one works. Just after reinforcement there is hardly any response; as the time draws near, more and more.'], ref:'S53 100-101', notes:[[.05, .72, ['según el reloj', 'by the clock']], [.56, .2, ['ondas: pausa|y acelerón', 'scallops: pause,|then a rush']]] },
    { name:['Intervalo variable', 'Variable interval'], rule:'vi', at:steady, food:[6, 11, 25, 40, 44, 59, 73, 77], say:['Llega cada cierto tiempo, pero no se sabe cuándo. La respuesta es muy estable y resiste mucho si deja de llegar.', 'It comes every so often, but no one knows when. Responding is very stable and lasts long after it stops coming.'], ref:'S53 102', notes:[[.05, .72, ['nunca se sabe cuándo', 'you never know when']], [.55, .22, ['ritmo parejo', 'an even pace']]] },
  ] },
];
// Al probar: qué pasa con cada respuesta de quien lee.
const RULES = {
  each:() => ['food', ['¡comida!', 'food!']], none:(s) => s.n <= 5 ? ['food', ['¡comida!', 'food!']] : ['', ['nada', 'nothing']], hurt:() => ['hit', ['¡ay!', 'ouch!']],
  relief:(s, t) => s.bright ? (s.bright = false, s.wait = t + 2.2, ['food', ['se apaga: alivio', 'it goes out: relief']]) : ['', ['ya estaba apagada', 'it was already off']],
  lose:(s) => (s.left = Math.max(0, (s.left ?? 8) - 1), ['hit', s.left ? [`te quedan ${s.left}`, `${s.left} left`] : ['no queda nada', 'nothing left']]),
  fr:(s) => ++s.count >= 8 ? (s.count = 0, ['food', ['¡comida!', 'food!']]) : ['', [`${s.count} de 8`, `${s.count} of 8`]],
  vr:(s) => { s.goal ??= 3; if (++s.count < s.goal) return ['', ['nada… ¿otra?', 'nothing… again?']]; s.count = 0; s.goal = 1 + Math.floor(s.next() * 14); return ['food', ['¡comida!', 'food!']]; },
  fi:(s, t) => { s.due ??= 5; if (t < s.due) return ['', ['todavía no', 'not yet']]; s.due = t + 5; return ['food', ['¡comida!', 'food!']]; },
  vi:(s, t) => { s.due ??= 3; if (t < s.due) return ['', ['todavía no', 'not yet']]; s.due = t + 1 + s.next() * 9; return ['food', ['¡comida!', 'food!']]; },
};
const SPAN = 30; // segundos de papel a la vista cuando se prueba
function registro(ctx, cfg){
  const module = ctx.get(cfg.module), items = module.datos.flatMap((group) => group.items);
  const root = ctx.scene('registro', layout3(`<div>${heading(module)}</div>${say(ctx, 'figures.skinnerRecord', 'El papel avanza y cada respuesta sube la pluma un poco: cuanto más inclinada la línea, más rápido se responde. Skinner leía ahí la conducta.')}`, listOf('item', module.datos.map((group) => [title(group), group.items])), READER,
    `<div class="fig-stage"><div class="fig-sheet">${prop(ctx, 'registro-real-alfa', [1428, 886])}<div class="fig-paper"><canvas aria-hidden="true"></canvas><div class="fig-notes"></div><p class="fig-hand is-reply" aria-live="polite"></p><p class="fig-hand is-time"></p></div>${credit(ctx)}</div></div><div class="fig-states"></div>`), [module]);
  const paper = root.querySelector('.fig-paper'), canvas = paper.querySelector('canvas'), notes = root.querySelector('.fig-notes'), reply = root.querySelector('.is-reply'), axis = root.querySelector('.is-time'), reader = root.querySelector('.fig-reader'), bar = root.querySelector('.fig-states'), buttons = [...root.querySelectorAll('[data-item]')];
  let now = 0, view = 0, trying = false, since = 0, stamp = 0, mine = null, clock = 0;
  const refresh = live(paper, canvas, (pen, w, h, time) => {
    stamp = time = calm.matches ? clock : time; pen.lineJoin = 'round'; pen.lineCap = 'round'; const ink = `rgba(${INK},.92)`, wide = Math.max(1.8, w / 420);
    const steps = (list, X, Y, upto, color, dash, w0 = wide) => { pen.strokeStyle = color; pen.lineWidth = w0; pen.setLineDash(dash || []); pen.beginPath(); pen.moveTo(X(0), Y(0)); let n = 0; for (const u of list){ if (u > upto) break; pen.lineTo(X(u), Y(n)); n++; pen.lineTo(X(u), Y(n)); } pen.lineTo(X(upto), Y(n)); pen.stroke(); pen.setLineDash([]); return n; };
    const nib = (x, y) => { pen.fillStyle = 'rgba(40,40,46,.95)'; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + w * .035, y - h * .035); pen.lineTo(x + w * .2, y - h * .028); pen.lineTo(x + w * .2, y + h * .006); pen.lineTo(x + w * .035, y + h * .002); pen.fill(); pen.fillStyle = 'rgba(200,204,212,.5)'; pen.fillRect(x + w * .036, y - h * .029, w * .165, h * .007); };
    if (trying){
      const t = time - mine.start, from = Math.max(0, t - SPAN * .8), high = Math.max(28, mine.at.length + 5), X = (v) => w * .03 + (v - from) / SPAN * w * .94, Y = (n) => h * .94 - n / high * h * .8;
      if (mine.rule === 'relief'){ if (!mine.bright && t > mine.wait){ mine.bright = true; mine.spans.push([t, 0]); } const last = mine.spans[mine.spans.length - 1]; if (!mine.bright && last && !last[1]) last[1] = t; pen.fillStyle = 'rgba(236,176,60,.6)'; for (const [a, b] of mine.spans) pen.fillRect(Math.max(0, X(a)), h * .05, X(b || t) - Math.max(0, X(a)), h * .09); }
      pen.save(); pen.beginPath(); pen.rect(0, 0, w, h); pen.clip(); const n = steps(mine.at, X, Y, t, ink); pen.strokeStyle = `rgba(${RED},.95)`; pen.lineWidth = wide; mine.kind.forEach((kind, i) => { if (!kind) return; const x = X(mine.at[i]), y = Y(i + 1); pen.beginPath(); if (kind === 'food'){ pen.moveTo(x, y); pen.lineTo(x + w * .013, y + h * .03); } else { pen.moveTo(x - w * .008, y - h * .02); pen.lineTo(x + w * .008, y + h * .02); pen.moveTo(x + w * .008, y - h * .02); pen.lineTo(x - w * .008, y + h * .02); } pen.stroke(); }); nib(X(t), Y(n)); pen.restore(); return;
    }
    const one = RECORDS[now].views[view], age = calm.matches ? 1 : clamp((time - since) / 4.500), up = calm.matches ? 1 : age, X = (u) => w * .03 + u * w * .93, all = Math.max(one.at.length, one.also?.length || 0), Y = (n) => h * .94 - n / all * h * (one.band ? .62 : .84);
    if (one.band){ pen.fillStyle = 'rgba(236,176,60,.6)'; for (const [a, b] of one.band) if (a < up) pen.fillRect(X(a), h * .05, X(Math.min(b, up)) - X(a), h * .11); }
    if (one.line && up > one.line){ pen.strokeStyle = `rgba(${BLUE},.6)`; pen.lineWidth = 1.5; pen.setLineDash([5, 6]); pen.beginPath(); pen.moveTo(X(one.line), h * .04); pen.lineTo(X(one.line), h * .95); pen.stroke(); pen.setLineDash([]); }
    if (one.also) steps(one.also, X, Y, up, `rgba(${INK},.5)`, [2, 7]);
    const n = steps(one.at, X, Y, up, ink); pen.strokeStyle = `rgba(${RED},.9)`; pen.lineWidth = Math.max(1.4, wide * .8);
    for (const i of one.food) if (i < n){ const x = X(one.at[i]), y = Y(i + 1); pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + w * .012, y + h * .028); pen.stroke(); }
    for (const i of one.hits || []) if (i < n){ const x = X(one.at[i]), y = Y(i + 1), q = w * .008; pen.beginPath(); pen.moveTo(x - q, y - q); pen.lineTo(x + q, y + q); pen.moveTo(x + q, y - q); pen.lineTo(x - q, y + q); pen.stroke(); }
    if (up < 1) nib(X(up), Y(n));
  });
  const words = (item, spec) => `<h4>${esc(title(item))}</h4><p>${esc(text(item))}${cite(item)}</p>${told(spec.say, spec.ref)}<h5>${esc(ctx.t('architecture.clinicalExample', 'Ejemplo clínico'))}</h5><p>${esc(item.ejemploClinico)}${ours(ctx)}</p>`;
  const hand = (pair) => esc(L(pair)).replace(/\|/g, '<br>');
  function show(v = 0, test = false){
    view = v; trying = test; since = stamp; const group = RECORDS[now], one = group.views[view], rule = one.rule || group.rule; reader.innerHTML = words(items[now], one.say ? one : group);
    if (test) mine = { rule, start:stamp, at:[], kind:[], n:0, count:0, next:random(Math.round(stamp * 60) + 11), bright:false, wait:.8, spans:[] };
    notes.innerHTML = test ? '' : one.notes.map(([x, y, pair]) => `<p class="fig-hand" style="left:${x * 100}%;bottom:${y * 100}%">${hand(pair)}</p>`).join(''); reply.textContent = test ? ctx.t('figures.skinnerYourTurn', 'pulsa y mira qué dibujas') : ''; axis.textContent = test ? '' : one.real ? ctx.t('figures.skinnerMinutes', '160 minutos') : ctx.t('figures.skinnerTime', 'tiempo');
    bar.innerHTML = `${group.views.length > 1 || test ? group.views.map((each, i) => `<button type="button" data-view="${i}" aria-pressed="${!test && i === v}">${esc(L(each.name))}</button>`).join('') : ''}${test ? `<button type="button" class="is-press" data-press>${esc(ctx.t('figures.skinnerPress', 'Pulsar la palanca'))}</button>` : `<button type="button" data-test>${esc(ctx.t('figures.skinnerTry', 'Pruébalo tú'))}</button>`}`; refresh();
  }
  function press(){ const t = stamp - mine.start; mine.n++; const [kind, pair] = RULES[mine.rule](mine, t); mine.at.push(t); mine.kind.push(kind); reply.textContent = L(pair); reply.dataset.kind = kind; refresh(); }
  if (calm.matches) setInterval(() => { if (trying && paper.getClientRects().length){ clock += .5; refresh(); } }, 500); // sin movimiento continuo, el papel avanza a saltos
  bar.addEventListener('click', (event) => { const button = event.target.closest('button'); if (!button) return; const { dataset } = button; if ('press' in dataset) press(); else if ('test' in dataset){ show(view, true); bar.querySelector('[data-press]').focus({ preventScroll:true }); } else show(Number(dataset.view)); });
  buttons.forEach((button, i) => button.addEventListener('click', () => { now = i; mark(buttons, button); show(); })); mark(buttons, buttons[0]); show();
}

export const KINDS = { caja, paloma, carta, registro };
export const GLYPHS = {
  caja:'<path d="M5 6H35V34H5ZM10 11H30V28H10ZM5 34 10 28M35 34 30 28M5 6 10 11M35 6 30 11M19 19H26"/><circle cx="17" cy="19" r="2"/><circle cx="20" cy="14.500" r="1.500"/>',
  paloma:'<path d="M4 27 14 18Q19 12 24 14Q24 7 29 7Q32 7 32 10L35 11 32 13Q33 22 26 26Q20 28 14 26ZM21 27V34M21 34H26M24 27V34"/><circle cx="29" cy="10" r=".6"/>',
  carta:'<path d="M4 8 15 5 26 9 36 6V32L26 35 15 31 4 34ZM15 5V31M26 9V35M8 26Q13 18 19 21T31 14"/>',
  registro:'<path d="M4 10H36V30H4ZM8 10V30M32 10V30M11 27H15V24H18V20H20V17H23V14H28"/>',
};
