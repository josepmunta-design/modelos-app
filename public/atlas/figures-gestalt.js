// Escenas de la terapia Gestalt.
// - Trigal: seis personas ante el mismo campo (Perls, 1947, pp. 39-44).
// - Queso: el ciclo de Zinker, con su propio ejemplo, y dónde se corta (1977, pp. 90-109).
// - Cantante: las interrupciones del contacto en lo que se dice un cantante (Perls, 1973, pp. 30-41; Polster y Polster, 1973, pp. 89-90).
// - Diálogo: Liz y las dos sillas (Perls, 1969, pp. 91-93). - Pompas: el límite entre yo y tú.
import { accentOf, calm, clamp, credit, esc, live, mix, quote, random, smooth } from './figures.js';
import { L, asset, hand, lit, photo, prop, shader, story, told, wide } from './figures-tablero.js';

const button = (pair, act, main) => `<button type="button" ${main ? 'class="is-main"' : ''} data-do="${act}">${esc(L(pair))}</button>`;

/* ---- Trigal ---- */
// Una espiga: el tallo, los granos por pares y las barbas.
const EARS = [[8, 28], [19, 26], [31, 28.500], [43, 26.500], [55, 28]].map(([x, y]) => `M${x} 46Q${x + .8} 38 ${x} ${y + 9}V${y}${[0, 1, 2, 3].map((k) => { const v = y + 9 - k * 2.2; return `M${x} ${v}Q${x - 1.9} ${v - .6} ${x - 1.5} ${v - 2.7}Q${x - .2} ${v - 2} ${x} ${v}Q${x + 1.9} ${v - .6} ${x + 1.5} ${v - 2.7}Q${x + .2} ${v - 2} ${x} ${v}M${x - 1.5} ${v - 2.7}L${x - 2.6} ${v - 6}M${x + 1.5} ${v - 2.7}L${x + 2.6} ${v - 6}`; }).join('')}M${x} ${y}V${y - 3.4}`).join('');
const EYES = [ // dónde mira (centro y radios en %), trazos sobre la foto (viewBox 0-100 × 0-56), lo que se dice, necesita / ve / hace
  { see:[40, 47, 46, 24], draw:'M8 23Q22 18 38 21T66 17M60 14.500 66 17 61 20M14 29Q30 23 46 25T72 22M66 19.500 72 22 67 25M4 34Q18 30 30 31T52 28M46 25.500 52 28 47 31', say:[72, 13, ['viento del oeste', 'wind from the west']], row:[['un sitio donde aterrizar', 'a landing place'], ['hacia dónde sopla el viento', 'which way the wind blows'], ['aterriza', 'lands']], done:['En cuanto aterriza, al piloto el trigal deja de importarle.', 'Once he has landed, the pilot is no longer vitally interested in the field.'] },
  { see:[40, 66, 62, 19], draw:EARS, say:[72, 87, ['el pan de este año', 'this year’s bread']], row:[['ganarse la vida', 'to make a living'], ['su sustento', 'a livelihood'], ['cosecha', 'harvests']], done:['Segado el campo, el agricultor puede pensar en otra cosa.', 'Once the field is reaped, the farmer can think of something else.'] },
  { see:[72, 32, 27, 27], draw:'M46 3H98V35H46ZM48 5H96V33H48ZM51 15.500Q66 13 94 15M82 16Q77 23 75 32M83 16Q83 23 82.500 32', say:[72, 73, ['luz, sombra, un camino', 'light, shade, a track']], row:[['un motivo', 'a subject'], ['un paisaje', 'a landscape'], ['pinta', 'paints']], done:['Con el cuadro acabado, el campo ya no llama al pintor.', 'With the picture finished, the field no longer calls to the painter.'] },
  { see:[14, 53, 17, 14], draw:'M3 30Q3 23 14 23T26 30T14 36T3 30M5 31Q5 25 14 24.500T24 30T14 34.500T5 31', say:[36, 74, ['aquí no nos ve nadie', 'no one can see us here']], row:[['estar a solas', 'to be by themselves'], ['un escondite', 'a secret place'], ['se esconden', 'hide']], done:['Les habría valido igual un pajar.', 'A haystack would have done just as well.'], ref:'P7 40' },
  { see:[46, 91, 70, 13], draw:'M12 46V54M10.500 46H13.500M10.500 54H13.500M44 47V55M42.500 47H45.500M42.500 55H45.500M78 46V54M76.500 46H79.500M76.500 54H79.500', say:[46, 72, ['muestras 1, 2 y 3', 'samples 1, 2 and 3']], row:[['datos', 'scientific data'], ['la tierra', 'the soil'], ['recoge muestras', 'collects material']], done:['Le habría servido un campo de patatas.', 'A field of potatoes would have served.'], ref:'P7 40' },
  { see:[50, 52, 72, 28], draw:'M0 16H100M0 21H100M0 28.500H100M0 40H100M31 15 14 45M44 15 38 45M57 15 62 45M70 15 86 45M18 15-9 44', say:[50, 12, ['¿cuánto por todo?', 'how much for the lot?']], row:[['ganar dinero', 'to make money'], ['mercancía', 'merchandise'], ['hace una oferta', 'offers money']], done:['Cerrado el trato, podría pasar a comprar gallinas.', 'With the deal closed, he might turn to buying poultry.'], ref:'P7 40' },
];
function trigal(ctx, cfg){
  const labels = [['Necesita', 'Needs'], ['Ve', 'Sees'], ['Hace', 'Does']];
  const scene = story(ctx, 'trigal', ctx.get(cfg.module), {
    intro:told(['Cruzas la ciudad y no ves ni un buzón. El día que tienes que echar una carta, salta uno a la vista.', 'You drive through a town and notice no letter-box. The day you have to post a letter, one jumps out at you.'], 'P7 41'),
    after:(to) => `<dl class="fig-triple">${labels.map((name, i) => `<div><dt>${esc(L(name))}</dt><dd>${esc(L(EYES[to].row[i]))}</dd></div>`).join('')}</dl>${quote('P7 40, 44')}`,
    stage:`<div class="fig-stage is-free"><div class="fig-sheet is-ground fig-field"><div class="fig-land">${lit(ctx, cfg.image, [1664, 936])}${photo(ctx, cfg.sky, [1664, 936], 'data-frame')}<svg viewBox="0 0 100 56.250" preserveAspectRatio="none" aria-hidden="true"><path></path><path></path></svg></div>${hand(['', ''], 'aria-hidden="true"')}${credit(ctx)}</div></div>`,
    actions:() => button(['Necesidad resuelta', 'Need satisfied'], 'done', true),
    act(what, api, key){ const { done, ref } = EYES[api.now]; field.dataset.done = true; key.disabled = true; api.$('.fig-triple').insertAdjacentHTML('beforebegin', `<div class="fig-gone">${told(done, ref || 'P7 41')}</div>`); api.$('.fig-triple').hidden = true; api.$('.fig-triple + .fig-ref')?.remove(); },
    show(to){ const { see, draw, say } = EYES[to]; field.dataset.done = false; field.dataset.eye = to; ['--sx', '--sy', '--sw', '--sh'].forEach((name, i) => field.style.setProperty(name, `${see[i]}%`)); lines.forEach((line) => { line.setAttribute('d', draw); line.style.animation = 'none'; line.getBoundingClientRect(); line.style.animation = ''; }); label.textContent = L(say[2]); label.style.left = `${say[0]}%`; label.style.top = `${say[1]}%`; },
  });
  const field = scene.$('.fig-field'), lines = scene.all('.fig-field path'), label = scene.$('.fig-field > .fig-hand'); lines.forEach((line) => line.setAttribute('pathLength', 1));
  scene.go(0);
}

/* ---- Queso: el ciclo y sus cortes ---- */
const LIGHT = [[37, 33, 34, 44], [25, 33, 28, 48], [76, 36, 23, 42], [76, 36, 25, 46], [76, 36, 28, 50], [25, 33, 28, 48]];
const CUTS = [ // entre este paso y el siguiente
  [['Entre notar y entender', 'Between sensing and understanding'], ['El corazón se acelera, falta el aire, y la persona cree que es un infarto. Nota el cuerpo, pero no sabe qué le dice.', 'The heart races, breathing speeds up, and the person thinks it is a heart attack. They sense their body but do not know what it is saying.'], 'ZK 100'],
  [['Entre saber y tener ganas', 'Between knowing and having the energy'], ['«Sé que debería dejar de fumar, pero no tengo ganas». Suele haber una idea tragada de otros sobre lo que está bien.', '“I know I should stop smoking, but I just haven’t got the motivation.” Often there is a swallowed idea about what is right or wrong.'], 'ZK 98, 102'],
  [['Entre las ganas y el paso', 'Between energy and the step'], ['Las ruedas giran y el coche no avanza. Justo cuando llega la energía, enciende la tele o se pone a hablar de cómo debería ser.', 'The wheels spin and nothing moves. Just when the energy arrives, he switches on the TV or talks about how it should be.'], 'ZK 105-107'],
  [['Entre hacer y encontrarse', 'Between doing and making contact'], ['Hace muchas cosas y no le alimenta ninguna. Cuando come, no nota el sabor.', 'He does a great deal and none of it nourishes him. When he eats, he cannot taste the food.'], 'ZK 108'],
  [['Entre el contacto y el descanso', 'Between contact and rest'], ['Nunca suelta. Zinker dice que estar siempre en marcha también es una enfermedad: la de no tener paz.', 'He never lets go. Zinker says being constantly mobilized is also a kind of sickness, that of not having peace.'], 'ZK 109'],
  [['Entre el descanso y la próxima señal', 'Between rest and the next signal'], ['No escucha lo que el cuerpo le avisa. Puede comer de más o no comer.', 'He does not take hints from his body. He may overeat or starve.'], 'ZK 98'],
];
const CHEESE = [
  [['Está grabando sus notas en casa. Delante no hay ninguna comida: solo el trabajo.', 'He is recording his notes at home. There is no food in front of him: only the work.'], 'ZK 90'], null,
  [['«Si no tuviera esa energía, no podría dejar la grabadora, ponerme de pie, ir a la cocina y servirme».', '“If I were not to have this energy, then I could not put down the tape recorder, get on my feet, go to the kitchen, and help myself.”'], 'ZK 91'], null,
  [['«La comida y yo nos hacemos uno».', '“The food and I become one.”'], 'ZK 91'],
  [['Cuando el ciclo está sano, dice Zinker, corre seguido, sin interrupciones y con gracia.', 'In its healthy state, Zinker says, the cycle is smooth, uninterrupted and graceful.'], 'ZK 92'],
];
function queso(ctx, cfg){
  const module = ctx.get(cfg.module), X = (i) => 7 + i * 17.200, HIGH = [.12, .3, .58, .82, 1, .2], Y = (v) => 24 - v * 20;
  const at = (x) => { const t = clamp((x - X(0)) / 17.200, -.4, 5.4), i = clamp(Math.floor(t), 0, 4), u = smooth(clamp(t - i)); return Y(t < 0 ? .12 + t * .3 : t > 5 ? .2 - (t - 5) * .3 : mix(HIGH[i], HIGH[i + 1], u)); };
  const wave = (from, to) => Array.from({ length:80 }, (_, k) => { const x = mix(from, to, k / 79); return `${k ? 'L' : 'M'}${x.toFixed(2)} ${at(x).toFixed(2)}`; }).join('');
  const scene = story(ctx, 'queso', module, {
    tales:CHEESE,
    stage:`<div class="fig-stage is-free"><div class="fig-sheet fig-desk"><div class="fig-land">${lit(ctx, cfg.image, [1471, 960])}</div><div class="fig-land" data-eaten>${lit(ctx, cfg.eaten, [1471, 960])}</div>${credit(ctx)}</div>
      <div class="fig-wave"><svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path class="is-all"></path><path class="is-done"></path></svg><i class="fig-now"></i><i class="fig-cut">✕</i>${module.datos.map((item, i) => `<span style="left:${X(i)}%">${esc(item.titulo)}</span>`).join('')}</div></div>`,
    actions:() => button(['¿Y si se corta aquí?', 'What if it breaks here?'], 'cut', true),
    act(what, api, key){ const i = api.now, [name, words, ref] = CUTS[i], x = i < 5 ? X(i) + 8.600 : 97; api.write(`<h4>${esc(L(name))}</h4>${told(words, ref)}`); curve(i, x); box.dataset.cut = true; cut.style.left = `${x}%`; cut.style.top = `${at(x) / 26 * 100}%`; desk.dataset.cut = true; key.remove(); },
    show(to){ box.dataset.cut = false; desk.dataset.cut = false; desk.dataset.eaten = to >= 4; ['--sx', '--sy', '--sw', '--sh'].forEach((name, i) => desk.style.setProperty(name, `${LIGHT[to][i]}%`)); curve(to, X(to)); names.forEach((name, i) => { name.dataset.on = i === to; }); dot.style.left = `${X(to)}%`; dot.style.top = `${at(X(to)) / 26 * 100}%`; },
  });
  const desk = scene.$('.fig-desk'), box = scene.$('.fig-wave'), all = scene.$('.is-all'), done = scene.$('.is-done'), dot = scene.$('.fig-now'), cut = scene.$('.fig-cut'), names = scene.all('.fig-wave span');
  const curve = (i, x) => { all.setAttribute('d', wave(1, 99)); done.setAttribute('d', wave(1, x)); };
  scene.go(0);
}

/* ---- Cantante ---- */
const SINGER = [
  { art:'caja', first:['«No está bien molestar a los demás».', '“It isn’t nice to disturb the others.”'], then:['«Ellos piensan que no está bien».', '“They think it isn’t nice.”'], ref:'PA 30, 35', tale:[['«¿Quién lo ha dicho, él o ellos?», pregunta Perls. El límite se ha metido tan adentro que casi no queda nada propio.', '“Who said that, he or they?” asks Perls. The boundary has moved so far inside that almost nothing of our own is left.'], 'PA 35'] },
  { art:'proyector', first:['«Es una lata».', '“It really is a nuisance.”'], then:['«Es mi vejiga. Soy yo quien quiere orinar».', '“It’s my bladder. It’s me that wants to urinate.”'], ref:'PA 30, 36-37', tale:[['«Me tenía que pasar a mí»: habla de su vejiga como si fuera otro que lo persigue. El límite se ha corrido a favor de uno, y fuera queda lo que incomoda.', '“It just has to happen to me”: he talks about his bladder as if it were someone else persecuting him. The boundary has shifted in our own favor, and what is unpleasant stays outside.'], 'PA 36-37'] },
  { art:'velas', first:['«Queremos seguir».', '“We want to go on.”'], then:['«Ellos quieren seguir. Yo quiero salir».', '“They want to go on. I want to leave.”'], ref:'PA 30, 40', tale:[['Quieren seguir los demás, no él. Ya no sabe distinguirse del grupo.', 'It is the others who want to go on, not him. He can no longer tell himself from the group.'], 'PA 40'] },
  { art:'bumeran', first:['«Tengo que controlarme».', '“I must control myself.”'], then:['¿Quién manda y quién aguanta?', 'Who gives the orders, and who puts up with them?'], ref:'PA 30, 41', before:['Pregunta del atlas sobre', 'The atlas’s question on'], tale:[['Retroflexión significa «volverse atrás con fuerza contra algo». La raya está bien trazada, pero pasa por el centro de uno mismo.', 'Retroflection means “turning back sharply against.” The line is neatly drawn, but right down the middle of oneself.'], 'PA 40'] },
  { art:'paraguas', first:['«No lo digo por ti, es que en el mundo se tiende a ser grosero».', '“I don’t really mean you, but it’s the tendency in the world to be rude.”'], then:['«Has sido grosero conmigo».', '“You were rude to me.”'], ref:'PO 90', before:['La versión directa es del atlas, sobre', 'The direct version is the atlas’s, on'], tale:[['Quien la usa casi parece llevar un escudo invisible: nada le llega, y se aburre o se siente fuera de sitio. A veces conviene: hay cosas que queman demasiado.', 'It is almost as if the person had an invisible shield: nothing gets through, and they feel bored or out of place. Sometimes it helps: some things are too hot to handle.'], 'PO 89'] },
];
function cantante(ctx, cfg){
  const next = random(5), DOTS = Array.from({ length:260 }, (_, i) => ({ me:i % 2 === 0, a:next() * 6.283, r:Math.sqrt(next()), s:.3 + next() * .7, t:next(), q:next() * 2 - 1, z:1 + next() * 2.2 })), art = {}; let said = false, open = 0;
  const scene = story(ctx, 'cantante', ctx.get(cfg.module), {
    intro:told(['«Quiero orinar; ojalá pudiera interrumpir la función, pero queremos seguir…». Una frase así, dice Perls, no convierte a nadie en neurótico. Pero ahí dentro está todo.', '“I want to urinate; I wish I could interrupt the session, but we want to go on…” Such a sentence, Perls says, does not make anyone a confirmed neurotic. But it is all in there.'], 'PA 30'),
    tales:SINGER.map(({ tale }) => tale),
    stage:`<div class="fig-stage is-free"><div class="fig-sheet fig-stagebox"><canvas aria-hidden="true"></canvas><div class="fig-line" aria-live="polite"></div><p class="fig-key"><i></i>${esc(L(['yo', 'me']))}<i></i>${esc(L(['los demás', 'the others']))}</p>${credit(ctx)}</div></div>`,
    actions:() => button(said ? ['Oír la primera frase', 'Hear the first sentence'] : ['Decirlo de otra manera', 'Say it another way'], 'turn', true),
    act(what, api){ said = !said; line(); api.buttons(); api.$('[data-do]').focus({ preventScroll:true }); refresh(calm.matches); },
    show(){ said = false; line(); refresh(calm.matches); },
  });
  const sheet = scene.$('.fig-stagebox'), out = scene.$('.fig-line'), accent = accentOf(sheet);
  const line = () => { const item = SINGER[scene.now]; out.innerHTML = `<p>${esc(L(said ? item.then : item.first))}</p>${quote(item.ref, said && item.before ? L(item.before) : '')}`; };
  const refresh = live(sheet, scene.$('canvas'), (pen, w, h, time) => {
    const kind = SINGER[scene.now].art, image = art[kind], cx = w / 2, cy = h * .6, R = h * .33; open = calm.matches ? +said : open + (said - open) * .05; const o = smooth(open), t = calm.matches ? 3 : time;
    const dot = (x, y, me, z, alpha = 1) => { pen.fillStyle = me ? `rgba(${accent.map((c) => Math.round(mix(c, 255, .25)))},${alpha * .9})` : `rgba(176,190,204,${alpha * .75})`; pen.beginPath(); pen.arc(x, y, z * w / 760, 0, 6.3); pen.fill(); };
    const edge = (x, y, rx, ry, alpha = 1) => { pen.strokeStyle = `rgba(247,241,232,${.75 * alpha})`; pen.lineWidth = Math.max(1.3, w / 480); pen.setLineDash([]); pen.beginPath(); pen.ellipse(x, y, rx, ry, 0, 0, 6.3); pen.stroke(); };
    const put = (x, y, size, turn = 0, alpha = 1) => { if (!image?.width) return; pen.save(); pen.globalAlpha = alpha; pen.translate(x, y); pen.rotate(turn); pen.drawImage(image, -size / 2, -size / 2, size, size); pen.restore(); };
    if (kind === 'caja'){ // lo de fuera entra entero; dentro, el límite encierra un resto diminuto
      put(cx, cy, h * .62); const inner = mix(h * .055, h * .15, o);
      for (const d of DOTS){ if (d.me){ dot(cx + Math.cos(d.a + t * .1 * d.s) * d.r * inner * .9, cy + h * .05 + Math.sin(d.a + t * .1 * d.s) * d.r * inner * .9, true, d.z); continue; } const p = (d.t + t * .06 * d.s) % 1, far = mix(w * .52, mix(h * .08, h * .3, o), o > .02 ? mix(p, .3 * p, o) : p), out = mix(far, Math.max(far, h * .36), o); dot(cx + Math.cos(d.a) * out, cy + h * .05 + Math.sin(d.a) * out * .72, false, d.z, Math.min(1, p * 5) * (o > .5 ? 1 : 1)); }
      edge(cx, cy + h * .05, inner, inner);
    }
    if (kind === 'proyector'){ const px = w * .2, py = cy + h * .06, wall = w * .86; pen.save(); pen.globalCompositeOperation = 'lighter'; const beam = pen.createLinearGradient(px, 0, wall, 0); beam.addColorStop(0, `rgba(255,232,190,${.5 * (1 - o)})`); beam.addColorStop(1, `rgba(255,232,190,${.1 * (1 - o)})`); pen.fillStyle = beam; pen.beginPath(); pen.moveTo(px + h * .24, py - h * .03); pen.lineTo(wall, py - h * .36); pen.lineTo(wall, py + h * .22); pen.lineTo(px + h * .24, py + h * .01); pen.fill(); pen.restore();
      const bx = mix(px, px, o), rad = mix(h * .1, h * .2, o); for (const d of DOTS){ if (!d.me){ dot(wall - w * .05 + d.q * w * .1, py - h * .08 + Math.sin(d.a + t * .2 * d.s) * d.r * h * .32, false, d.z); continue; } const p = (d.t + t * .12 * d.s) % 1, x0 = px + h * .24, x = mix(x0, wall - d.t * w * .05, p), y = py - h * .01 + mix(d.q * h * .015, -h * .07 + d.q * h * .27, p), hx = bx + h * .02 + Math.cos(d.a + t * .1) * d.r * rad, hy = py - h * .26 + Math.sin(d.a + t * .1) * d.r * rad * .8; dot(mix(x, hx, o), mix(y, hy, o), true, d.z); }
      put(px, py, h * .56); edge(bx + h * .02, py - h * .26, rad, rad * .8, o); }
    if (kind === 'velas'){ const s = h * .78; put(cx, cy - h * .02, s); pen.save(); pen.globalCompositeOperation = 'lighter'; for (const [fx, fy, k] of [[-.115, -.415, 0], [.175, -.37, 2]]){ const x = cx + s * fx, y = cy - h * .02 + s * fy, sway = calm.matches ? 0 : Math.sin(t * 3 + k) * s * .006 + Math.sin(t * 7.300 + k) * s * .003, halo = pen.createRadialGradient(x, y, 0, x, y, s * .4); halo.addColorStop(0, 'rgba(255,190,90,.4)'); halo.addColorStop(.3, 'rgba(255,150,50,.12)'); halo.addColorStop(1, 'rgba(255,130,40,0)'); pen.fillStyle = halo; pen.fillRect(x - s, y - s, s * 2, s * 2); const flame = pen.createLinearGradient(0, y + s * .02, 0, y - s * .13); flame.addColorStop(0, 'rgba(70,110,255,.35)'); flame.addColorStop(.25, 'rgba(255,170,60,.9)'); flame.addColorStop(.7, 'rgba(255,240,190,1)'); flame.addColorStop(1, 'rgba(255,220,130,0)'); pen.fillStyle = flame; pen.beginPath(); pen.moveTo(x, y + s * .015); pen.quadraticCurveTo(x - s * .034, y - s * .03, x + sway, y - s * .13); pen.quadraticCurveTo(x + s * .034, y - s * .03, x, y + s * .015); pen.fill(); } pen.restore();
      for (const d of DOTS){ const side = d.me ? -1 : 1, a = d.a + t * .08 * d.s * side, mixX = cx + Math.cos(a) * d.r * w * .34, mixY = cy + Math.sin(a) * d.r * h * .3, ownX = cx + side * w * .3 + Math.cos(a) * d.r * w * .12, ownY = cy + Math.sin(a) * d.r * h * .22; dot(mix(mixX, ownX, o), mix(mixY, ownY, o), d.me, d.z); }
      edge(cx - w * .3, cy, w * .135, h * .25, o); }
    if (kind === 'bumeran'){ // sale hacia fuera y vuelve contra quien lo lanzó
      const u = t * .34 % 1, a = u * 6.283 - Math.PI / 2, ox = cx - w * .2, oy = cy + h * .02, X = (v) => ox + w * .22 + Math.cos(v + Math.PI / 2 + Math.PI) * w * .24, Yy = (v) => oy + Math.sin(v + Math.PI / 2 + Math.PI) * h * .21; for (const d of DOTS){ if (!d.me){ dot(w * .88 + d.q * w * .09, cy + Math.sin(d.a) * d.r * h * .3, false, d.z); continue; } if (d.t < .55) dot(ox + Math.cos(d.a + t * .1) * d.r * h * .16, oy + Math.sin(d.a + t * .1) * d.r * h * .16, true, d.z); else { const v = a - (d.t - .55) * 3.4; dot(X(v) + d.q * h * .02, Yy(v) + (d.r - .5) * h * .05, true, d.z, 1 - (d.t - .55) * 2); } }
      edge(ox, oy, h * .19, h * .19); pen.strokeStyle = 'rgba(247,241,232,.75)'; pen.beginPath(); pen.moveTo(ox, oy - h * .19); pen.lineTo(ox, oy + h * .19); pen.stroke(); put(X(a), Yy(a), h * .3, calm.matches ? .5 : t * 7); }
    if (kind === 'paraguas'){ const s = h * .7, ux = cx, uy = cy + h * .02, top = uy - s * .32; for (const d of DOTS){ if (d.me){ dot(ux + Math.cos(d.a + t * .1) * d.r * h * .14, uy + h * .16 + Math.sin(d.a + t * .1) * d.r * h * .14, true, d.z); continue; } const x = cx + (d.a / 3.1416 - 1) * w * .3, p = (d.t + t * .16 * (.6 + d.s * .5)) % 1, off = (x - ux) / (s * .48), roof = Math.abs(off) < 1 ? top + s * .33 * off * off : h * 1.1, from = h * .2, fall = from + p * h, hit = fall > roof && o < .5; const past = fall - roof; if (hit){ const side = off < 0 ? -1 : 1; dot(x + side * past * .9, roof - Math.sin(Math.min(1, past / (h * .16)) * 3.14) * h * .05 + past * past / h * 1.6, false, d.z, clamp(1 - past / (h * .45))); } else dot(x, fall, false, d.z, fall > h * .97 ? 0 : Math.min(1, p * 6)); }
      put(ux + o * w * .3, uy + o * h * .1, s, o * .7, 1 - o * .35); }
  });
  for (const { art:name } of SINGER){ art[name] = asset(ctx, `pieza-${name}`, () => refresh(calm.matches)); }
  scene.go(0);
}

/* ---- Diálogo ---- */
const UP = 0, DOWN = 1;
const LIZ = [ // por paso: quién habla y qué dice
  [[UP, ['¿Por qué nunca haces nada a la perfección?', 'Why don’t you ever do anything perfectly?'], 'PV 91']],
  [[DOWN, ['Porque intento hacer demasiadas cosas. No tengo tiempo… y me gusta leer.', 'Because I try to do too many things. I don’t have enough time… and I like to read.'], 'PV 91']],
  [[UP, ['¿Y por qué te gusta leer? ¿Para escapar?', 'Why do you like to read? To escape?'], 'PV 91'], [DOWN, ['Sí, pero también para cultivarme. Tengo que disfrutar de algo en la vida, además de ser perfecta.', 'Yes, but it’s also to improve my mind. I have to get some enjoyment out of life, besides being perfect.'], 'PV 91'], [UP, ['Tienes la responsabilidad de realizarte y de sacarle a la vida todo lo que puedas.', 'You have a responsibility to yourself to fulfill yourself and get the most out of life.'], 'PV 91'], [DOWN, ['Todo lo que dices es verdad, abuela…', 'Everything you say is true, Grandma…'], 'PV 92'], [UP, ['No, cariño. Solo quiero lo mejor para ti.', 'No, dear. I just want what’s best for you.'], 'PV 92']],
  [[2, ['Ni tú disfrutas ni disfruto yo. No puedo ser mala y tú no puedes ser buena.', 'You don’t enjoy yourself and I don’t enjoy myself. I can’t be bad and you can’t be good.'], 'PV 93']],
  [[3, ['', '']]],
];
const CHAIRS = [
  [['«A veces tiene razón, pero siempre se cree en lo justo». Funciona con «deberías» y «no deberías».', '“He is sometimes right, but always righteous.” He works with “You should” and “You should not.”'], 'PV 19'],
  [['«Mañana». «Hago lo que puedo». «No es culpa mía si se me olvidó tu cumpleaños». Con eso suele salirse con la suya.', '“Mañana.” “I try my best.” “I can’t help it if I forgot your birthday.” That is how it usually gets the better of the other.'], 'PV 19'],
  [['«¿Quién es? ¿Papá, mamá, los dos?», pregunta Perls. «La abuela». Desde entonces habla la abuela, y suelta la frase típica del perro de arriba.', '“Who is it? Papa, or Mama, or both together?” Perls asks. “Grandma.” From then on Grandma speaks, with a stock phrase of the topdog.'], 'PV 92'],
  [['«A este punto lo llamaríamos el callejón sin salida. Aquí está atascada».', '“Now this is a point which we would call the impasse. This is where she’s stuck.”'], 'PV 93'],
  [['Perls los llama «dos payasos que se pelean». No se reconcilian a la fuerza, sino escuchando.', 'Perls calls them “two fighting clowns.” They are not reconciled by force, but by listening.'], 'PV 20'],
];
function dialogo(ctx, cfg){
  let turn = 0;
  const scene = story(ctx, 'dialogo', ctx.get(cfg.module), {
    tales:CHAIRS, wide:true,
    stage:wide(ctx, 'room', `${lit(ctx, cfg.image, [1672, 941])}<div class="fig-voice" aria-live="polite"></div>`, 'style="--py:.62;--px:4"'),
    actions:(to) => to === 2 ? button(['Cambiar de silla', 'Change seats'], 'swap', true) : '',
    act(what, api){ turn++; speak(); },
    show(){ turn = 0; speak(); },
  });
  const room = scene.$('.fig-room'), voice = scene.$('.fig-voice');
  const speak = () => { const lines = LIZ[scene.now], [who, words, ref] = lines[turn % lines.length]; room.dataset.who = who; voice.dataset.who = who; voice.innerHTML = words[0] ? `<p>${esc(L(words))}</p>${quote(ref)}` : ''; };
  scene.go(0);
}

/* ---- Pompas ---- */
const TOUCH = [
  [['«Estoy solo; pero para vivir tengo que encontrarme contigo».', '“I am alone, yet to live I must meet you.”'], 'PO 99'],
  [['Contacto y retirada son como un latido: hacen falta los dos.', 'Contact and withdrawal are like a pulse: both are needed.'], 'PA 22', ['Comparación del atlas sobre', 'The atlas’s comparison, on']],
  [['El contacto no es estar juntos sin más. Solo puede darse entre seres separados, y siempre se arriesga a quedar atrapado en la unión.', 'Contact is not just togetherness. It can only happen between separate beings, always risking capture in the union.'], 'PO 99'],
  [['La exigencia de estar de acuerdo en todo es como decir: «Si no quieres ser mi amigo, te parto la cabeza».', 'The demand for total agreement is like saying: “If you won’t be my friend, I’ll crack your skull open!”'], 'PA 40'],
];
const FILM = `
uniform float gap; uniform float blend; uniform float dry; uniform float ratio;
float wave(vec2 p){ return sin(p.x*3.1+sin(p.y*2.3+time*.21)*1.4+time*.17)*.5+sin(p.y*4.7-time*.13+sin(p.x*3.7)*1.2)*.3+sin((p.x+p.y)*7.9+time*.3)*.12; }
vec3 hue(float t){ return .5+.5*cos(6.2832*(t*vec3(1.,1.27,1.58)+vec3(.02,.3,.58))); }
vec4 film(vec2 p, float r, float seed, float life){
  vec2 q=p/r; float d=dot(q,q); if(d>1.) return vec4(0.); float z=sqrt(1.-d), rim=pow(1.-z,2.6), soft=smoothstep(1.,.985,d);
  float thick=1.1+q.y*-.55+wave(q*1.1+seed)*.42; vec3 c=mix(vec3(.62,.66,.72),hue(thick*(1.+.5*rim)),.52); float a=rim*.95+.055+.1*smoothstep(-.4,1.,wave(q*1.3-seed));
  vec2 w=q-vec2(-.44,.5); float bend=q.x*.25; float win=smoothstep(.2,.17,abs(w.x+bend*.4))*smoothstep(.17,.14,abs(w.y-bend))*step(.013,abs(w.x+bend*.4))*step(.013,abs(w.y-bend));
  vec2 v=q-vec2(.5,-.56); float low=smoothstep(.13,.02,length(v*vec2(1.,1.3)))*.35;
  vec3 col=mix(vec3(.72,.76,.8),c,life)*a*soft*mix(.42,1.,life)+vec3(.95,.97,1.)*(win*.62+low)*soft*mix(.45,1.,life); return vec4(col,clamp(max(col.r,max(col.g,col.b)),0.,1.)); }
void main(){
  vec2 p=(uv-.5)*vec2(ratio,1.); float r=.29*(1.-dry*.18); float half_=gap*.5; vec4 col=vec4(0.);
  vec2 a=p+vec2(half_,0.), b=p-vec2(half_,0.); float over=step(gap,2.*r); float h=sqrt(max(0.,r*r-half_*half_));
  float bow=.02*sin(time*.6)*over; float side=p.x-bow*(1.-pow(p.y/max(h,.001),2.));
  if(over<.5||side<0.) col+=film(a,r,1.7,1.-dry); if(over<.5||side>=0.) col+=film(b,r,5.2,1.-dry);
  if(over>.5&&abs(p.y)<h){ float t=p.y/h; float line=smoothstep(.0055,.0005,abs(side)); float face=smoothstep(.05,0.,abs(side))*.3; vec3 c=hue(.8+t*.7+wave(vec2(t,2.))*.4); col+=vec4(mix(vec3(1.),c,.45)*(line*.95+face*.5),line+face*.4); }
  vec4 one=film(p,r*1.26,3.1,1.); gl_FragColor=mix(col,one*vec4(.86,.86,.9,1.),blend); gl_FragColor.rgb*=smoothstep(0.,.02,uv.y);
}`;
function pompas(ctx, cfg){
  const module = ctx.get(cfg.module), axis = module.datos, stops = axis.posiciones; let goal = stops[0].posicion, value = goal, given = false;
  const scene = story(ctx, 'pompas', module, {
    tales:TOUCH.map(([words, ref, before]) => [words, ref, before && L(before)]),
    stage:`<div class="fig-stage is-free"><div class="fig-sheet fig-air"><canvas aria-hidden="true"></canvas>${hand(['yo', 'me'], 'data-me')}${hand(['tú', 'you'], 'data-you')}${hand(['nosotros', 'we'], 'data-we')}</div>
      <div class="fig-slide"><span>${esc(axis.extremoIzquierdo)}</span><input type="range" min="0" max="100" value="${goal}" aria-label="${esc(module.titulo)}"><span>${esc(axis.extremoDerecho)}</span></div></div>`,
    show(to){ if (!given){ goal = stops[to].posicion; range.value = goal; } given = false; range.setAttribute('aria-valuetext', stops[to].etiqueta); film?.paint(); place(); },
  });
  const sheet = scene.$('.fig-air'), range = scene.$('input'), [me, you, we] = ['me', 'you', 'we'].map((name) => scene.$(`[data-${name}]`)), RATIO = 1.7;
  const gapOf = (v) => v < 45 ? mix(1.12, .6, smooth(v / 45)) : v < 78 ? mix(.6, .36, (v - 45) / 33) : mix(.36, .05, (v - 78) / 22), blendOf = (v) => smooth(clamp((v - 80) / 11));
  const place = () => { const half = gapOf(value) / RATIO * 50, b = blendOf(value); me.style.left = `${50 - half}%`; you.style.left = `${50 + half}%`; me.style.opacity = you.style.opacity = clamp(1 - b * 2) * (value < 20 ? .6 : 1); we.style.opacity = clamp(b * 2 - 1); };
  let film = null;
  try { film = shader(sheet, sheet.querySelector('canvas'), FILM, (gl, set) => { value = calm.matches ? goal : value + (goal - value) * .07; place(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); set('ratio', RATIO); set('gap', gapOf(value)); set('blend', blendOf(value)); set('dry', smooth(clamp((24 - value) / 22))); }); } catch { film = null; }
  if (!film){ const plain = sheet.querySelector('canvas').cloneNode(); sheet.querySelector('canvas').replaceWith(plain); const refresh = live(sheet, plain, (pen, w, h) => { value = goal; place(); pen.strokeStyle = 'rgba(235,240,250,.85)'; pen.lineWidth = 2; const r = h * .29, half = gapOf(value) * h / 2; if (blendOf(value) > .5){ pen.beginPath(); pen.arc(w / 2, h / 2, r * 1.26, 0, 6.3); pen.stroke(); } else for (const side of [-1, 1]){ pen.beginPath(); pen.arc(w / 2 + side * half, h / 2, r, 0, 6.3); pen.stroke(); } }); film = { paint:() => refresh(true) }; }
  range.addEventListener('input', () => { goal = Number(range.value); film.paint(); const near = stops.reduce((best, stop, i) => Math.abs(stop.posicion - goal) < Math.abs(stops[best].posicion - goal) ? i : best, 0); if (near !== scene.now){ given = true; scene.go(near); } });
  scene.go(0);
}

export const KINDS = { trigal, queso, cantante, dialogo, pompas };
export const GLYPHS = {
  trigal:'<path d="M4 16Q12 12 20 15T36 14M20 35V18M20 22Q14 20 15 14Q20 16 20 22Q26 20 25 14Q20 16 20 22M20 29Q14 27 15 21Q20 23 20 29Q26 27 25 21Q20 23 20 29"/>',
  queso:'<path d="M5 26 30 10Q36 16 35 26ZM5 26V33H35V26"/><circle cx="22" cy="21" r="2"/><circle cx="29" cy="29" r="1.600"/><circle cx="14" cy="29.500" r="1.200"/>',
  cantante:'<path d="M8 8H32V26H20L13 33V26H8ZM15 14Q17 12 17 16T14 19M23 14Q25 12 25 16T22 19"/>',
  dialogo:'<path d="M7 7V34M7 22H16V34M7 12H9M33 7V34M33 22H24V34M33 12H31M7 27H16M24 27H33"/>',
  pompas:'<path d="M20 11.500A11 11 0 1 0 20 28.500A11 11 0 1 0 20 11.500V28.500M7 16Q8 13.500 10 12.500M31 13Q33 14 33.500 16"/>',
};
