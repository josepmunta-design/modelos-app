// Los tres ciclos de Kelly, cada paso con su ejemplo.
// - Experiencia: el niño tratado como un muñeco y las tres salidas ante una apuesta perdida (1955, I, p. 511).
// - C-P-C: casarse o seguir soltero (522-524), Hamlet (516-517) y el país en guerra (516).
// - Creatividad: el ejemplo es del atlas; lo que hace cada paso, de Kelly (528-529).
import { accentOf, calm, cite, clamp, cover, credit, esc, heading, live, mix, picture, quote, random, said, say, smooth, text, title } from './figures.js';
import { L, READER, asset, layout3, mark, prop, stepList } from './figures-tablero.js';

const told = (pair, ref, before) => `<p class="fig-said">${esc(L(pair))}${ref ? quote(ref, before) : ''}</p>`;
const lines = (pair) => esc(L(pair)).replace(/\|/g, '<br>');
const SIDE = `<div class="fig-side">${READER}<div class="fig-actions"></div></div>`;

/* ---- La vuelta: anticipar, encontrarse con lo que pasa y reconstruir, repetir o forzar ---- */
// Los cuatro primeros pasos, según lo que se espera al empezar la vuelta: un muñeco o un niño.
const DOLL = [
  ['Kelly pone un ejemplo: una madre espera que su hijo sea como un muñeco.', 'Kelly gives an example: a mother expects her child to be like a doll.'],
  ['Apuesta por ello: lo trata como si lo fuera.', 'She bets on it: she treats him as if he were one.'],
  ['Pero el niño hace cosas que ningún muñeco haría.', 'But the child behaves in ways no doll ever would.'],
  ['La apuesta está perdida. Kelly veía tres salidas: cambiar el constructo, repetir el experimento o forzar los hechos.', 'The bet is lost. Kelly saw three ways out: replace the construct, replicate the experiment, or force the events to fit.'],
];
const CHILD = [
  ['Ahora espera a un niño, no a un muñeco. Y a un niño se le puede preguntar.', 'Now she expects a child, not a doll. And a child can be asked.'],
  ['Se implica de otra manera: juega con él, le pregunta y mira qué hace.', 'She takes part in another way: she plays with him, asks him, and watches what he does.'],
  ['Él responde a su modo: unas veces como ella pensaba y otras no.', 'He answers in his own way: sometimes as she thought, sometimes not.'],
  ['Unas cosas se confirman y otras no. Ante lo que no cuadra vuelve a haber tres salidas.', 'Some things are borne out and others are not. For what does not fit, there are three ways out again.'],
];
const HOLDS = [['«Es mi muñeco»', '“He is my doll”'], ['«Es un niño»', '“He is a child”'], ['«Es un niño, y cambia»', '“He is a child, and he changes”']];
const BRANCH = { // ángulo de reparto de cada salida
  build:['Reconstruir', 'Reconstrue'], again:['Volver a probar', 'Test it again'], force:['Hostilidad', 'Hostility'],
};
function vuelta(ctx, cfg){
  const module = ctx.get(cfg.module), steps = module.datos, N = 5, hostile = ctx.get(cfg.hostility).datos.filas[cfg.row];
  const root = ctx.scene('vuelta', layout3(`<div>${heading(module)}</div>${say(ctx, 'figures.kellyYears', 'Kelly contaba el caso de un director de escuela veterano que «solo tenía un año de experiencia, repetido trece veces». Una vuelta puede ampliar lo que esperas o devolverte al mismo sitio.')}`, '', SIDE,
    `<div class="fig-stage"><canvas aria-hidden="true"></canvas><p class="fig-lap" aria-live="polite"></p><p class="fig-hold"></p>${steps.map((step, i) => `<button type="button" class="fig-stop" data-step="${i}" aria-pressed="false"><i>${i + 1}</i><span>${esc(title(step))}</span></button>`).join('')}${Object.entries(BRANCH).map(([key, name]) => `<button type="button" class="fig-exit is-${key}" data-exit="${key}" hidden>${esc(L(name))}</button>`).join('')}</div>`), [module]);
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), actions = root.querySelector('.fig-actions'), lapText = root.querySelector('.fig-lap'), hold = root.querySelector('.fig-hold'), stops = [...root.querySelectorAll('.fig-stop')], exits = [...root.querySelectorAll('.fig-exit')];
  const angle = (u) => (u * 72 - 90) * Math.PI / 180, spin = (u) => u <= 4 ? 1 : 1 + .2 * smooth(clamp(u - 4));
  const next = random(8), strands = Array.from({ length:15 }, (_, k) => ({ off:(k - 7) / 4, p:next() * 6.28, f:2 + Math.floor(next() * 4), s:.3 + next() * .5 }));
  let step = 0, lap = 1, grown = 0, forced = false, at = 0, cut = 0, size = 1, reach = 1, drawn = 1, fit = 1, rings = [], events = Array.from({ length:150 }, (_, i) => ({ a:i * 2.39996, q:Math.sqrt((i + .5) / 150) * 2.1, p:next() * 6.28 })), accent = [217, 100, 95], box = [0, 0, 1], glow = { build:0, again:0, force:0 };
  const HOT = '255,92,66', GOLD = '255,214,150', IVORY = '244,232,214';
  const chord = (r, t) => { const a = angle(3), p0 = [Math.cos(a) * r, Math.sin(a) * r], c = [-.62 * r, -.2 * r], p1 = [0, -r], m = 1 - t; return [m * m * p0[0] + 2 * m * t * c[0] + t * t * p1[0], m * m * p0[1] + 2 * m * t * c[1] + t * t * p1[1]]; };
  const retry = (r, t) => { const a = angle(mix(3, 2, t)), k = r * (1 - Math.sin(Math.PI * t) * .2); return [Math.cos(a) * k, Math.sin(a) * k]; };
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    const [cx, cy, R] = box, ease = calm.matches ? 1 : .07, t = calm.matches ? 0 : time; at += (step - at) * ease; cut += ((forced ? 1 : 0) - cut) * (calm.matches ? 1 : .045); drawn += (size - drawn) * ease; fit += (1 / reach - fit) * ease;
    const r = drawn * fit * R, choose = step === 3 && !forced;
    for (const key in glow){ const want = key === 'force' ? forced ? 1 : choose ? .75 : 0 : choose ? .75 : 0; glow[key] += (want - glow[key]) * ease; }
    pen.lineCap = 'round'; pen.lineJoin = 'round';
    const light = pen.createRadialGradient(cx, cy, 0, cx, cy, r * 1.3); light.addColorStop(0, `rgba(${forced ? HOT : accent},.2)`); light.addColorStop(1, 'rgba(0,0,0,0)'); pen.fillStyle = light; pen.fillRect(0, 0, w, h);
    // Lo que ocurre: dentro del círculo se entiende; fuera, todavía no. Una vuelta más amplia abarca más.
    for (const one of events){ const q = one.q * fit * R * (1 + Math.sin(t * .3 + one.p) * .012), a = one.a + t * .006; if (q < R * .5 || q > R * 1.75) continue; const held = q < r * .985, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q * 1; pen.fillStyle = held ? `rgba(${forced ? HOT : GOLD},${.5 + Math.sin(t + one.p) * .25})` : `rgba(${IVORY},.13)`; pen.beginPath(); pen.arc(x, y, held ? 2.5 : 1.8, 0, 6.3); pen.fill(); }
    for (const ring of rings){ const q = ring * fit * R, lost = q > r * 1.02; if (q < R * .2) continue; pen.strokeStyle = lost ? `rgba(${HOT},.4)` : `rgba(${IVORY},.2)`; pen.lineWidth = 1.2; pen.setLineDash(lost ? [2, 8] : []); pen.beginPath(); pen.arc(cx, cy, q, 0, 6.3); pen.stroke(); } pen.setLineDash([]);
    const path = (from, to, off = 0, wave = () => 0) => { pen.beginPath(); const n = Math.max(2, Math.ceil((to - from) * 40)); for (let i = 0; i <= n; i++){ const u = mix(from, to, i / n), k = r * spin(u) * (1 + off * .016 + wave(u)); pen[i ? 'lineTo' : 'moveTo'](cx + Math.cos(angle(u)) * k, cy + Math.sin(angle(u)) * k); } };
    const shade = forced ? .3 : 1;
    path(0, 5); pen.strokeStyle = `rgba(${IVORY},${.24 * shade})`; pen.lineWidth = 1.6; pen.setLineDash([1, 9]); pen.stroke(); pen.setLineDash([]);
    if (at > .01) for (const one of strands){ path(0, at, one.off, (u) => Math.sin(u * one.f + one.p + t * one.s) * .011); pen.strokeStyle = `rgba(${one.off ? accent.map((c) => Math.round(mix(c, 255, .3))) : IVORY},${(one.off ? .42 : .95) * shade})`; pen.lineWidth = one.off ? 1.1 : 2.8; pen.stroke(); }
    if (glow.build > .02){ path(3, 5); pen.strokeStyle = `rgba(${GOLD},${glow.build})`; pen.lineWidth = 3; pen.setLineDash([12, 9]); pen.lineDashOffset = -t * 26; pen.stroke(); pen.setLineDash([]); }
    const line = (at, color, alpha, wide, dash) => { pen.beginPath(); for (let i = 0; i <= 40; i++){ const [x, y] = at(r, i / 40); pen[i ? 'lineTo' : 'moveTo'](cx + x, cy + y); } pen.strokeStyle = `rgba(${color},${alpha})`; pen.lineWidth = wide; pen.setLineDash(dash); pen.lineDashOffset = -t * 26; pen.stroke(); pen.setLineDash([]); };
    if (glow.again > .02) line(retry, IVORY, glow.again, 2.4, [3, 9]);
    if (glow.force > .02){ line(chord, HOT, glow.force, forced ? 5 : 3, forced ? [] : [12, 9]); const [x, y] = chord(r, 1), [x0, y0] = chord(r, .94), a = Math.atan2(y - y0, x - x0); pen.fillStyle = `rgba(${HOT},${glow.force})`; pen.beginPath(); pen.moveTo(cx + x - Math.cos(a) * 9, cy + y - Math.sin(a) * 9); for (const s of [1, -1]) pen.lineTo(cx + x - Math.cos(a + s * .42) * 27, cy + y - Math.sin(a + s * .42) * 27); pen.fill(); }
    stops.forEach((stop, i) => { const q = r * spin(i), a = angle(i), x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q, on = i === step && !forced, dim = forced && i > 3; pen.beginPath(); pen.arc(x, y, on ? 9 : 6, 0, 6.3); pen.fillStyle = dim ? 'rgb(70,60,60)' : i <= at + .1 ? '#fff6e6' : '#0c0a0d'; pen.fill(); pen.lineWidth = 1.6; pen.strokeStyle = dim ? 'rgb(90,78,76)' : '#fff6e6'; pen.stroke();
      const far = R * spin(i); if (far - q > 24){ pen.strokeStyle = `rgba(${IVORY},.18)`; pen.lineWidth = 1; pen.beginPath(); pen.moveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); pen.lineTo(cx + Math.cos(a) * far, cy + Math.sin(a) * far); pen.stroke(); } });
    // El punto que anda: por el anillo o por el atajo de vuelta al principio.
    const [x, y] = forced ? chord(r, calm.matches ? .5 : cut < .985 ? cut : (t * .3) % 1) : [Math.cos(angle(at)) * r * spin(at), Math.sin(angle(at)) * r * spin(at)], q = 30, spark = pen.createRadialGradient(cx + x, cy + y, 0, cx + x, cy + y, q); spark.addColorStop(0, 'rgba(255,244,222,1)'); spark.addColorStop(.2, `rgba(${forced ? HOT : GOLD},.7)`); spark.addColorStop(1, `rgba(${GOLD},0)`); pen.fillStyle = spark; pen.fillRect(cx + x - q, cy + y - q, q * 2, q * 2);
  }, (w, h) => { box = [w / 2, h * .55, Math.min(w * (w < 560 ? .29 : .31), h * .335)]; accent = accentOf(root); place(); });
  function place(){
    const [cx, cy, R] = box, w = stage.clientWidth, small = w < 560;
    stops.forEach((stop, i) => { const a = angle(i), c = Math.cos(a), s = Math.sin(a), far = R * spin(i) + (small ? 12 : 18), x = i ? cx + c * far : cx + 24, y = i ? cy + s * far : cy - R - 13, side = i === 0 ? 'right' : i === 5 ? 'top' : c > 0 ? 'right' : 'left'; stop.dataset.side = side; stop.style.maxWidth = side === 'top' ? '' : `${Math.max(74, side === 'left' ? x - 6 : w - x - 6)}px`; stop.style.left = `${x}px`; stop.style.top = `${y}px`; });
    const put = (node, x, y) => { node.style.left = `${cx + x * R}px`; node.style.top = `${cy + y * R}px`; }; put(exits[0], -.98, .3); put(exits[1], 0, .84); put(exits[2], -.44, -.02);
    hold.style.left = `${cx + ((step === 3 && w >= 560) || forced ? .3 : 0) * R}px`; hold.style.top = `${cy - R * .04}px`; hold.style.width = `${R * (step === 3 || forced ? .82 : 1.2) * Math.min(1, size / reach * 1.12)}px`;
  }
  const button = (name, key, main) => `<button type="button" ${main ? 'class="is-main"' : ''} data-${key}>${esc(name)}</button>`;
  function show(note){
    const last = step === steps.length - 1, item = forced ? hostile : steps[step], tale = grown ? CHILD : DOLL, more = ctx.t('figures.kellyGoesOn', 'Continuación del atlas a partir de');
    mark(stops, forced ? null : stops[step]); root.dataset.forced = forced; root.dataset.step = step; exits.forEach((exit) => { exit.hidden = step !== 3 || forced; });
    lapText.textContent = ctx.t('figures.lap', 'Vuelta {number}', { number:lap }); hold.innerHTML = `<small>${esc(ctx.t('figures.kellyExpects', 'Lo que espera'))}</small>${esc(forced ? L(['«¡Será mi muñeco!»', '“He will be my doll!”']) : L(HOLDS[Math.min(2, grown + (step > 3 ? 1 : 0))]))}`; place();
    const tail = note || (step === 4 ? grown ? told(['Afina la idea que tenía de él: ahora caben las excepciones.', 'She refines her idea of him: now there is room for exceptions.'], 'K1 511', more) : told(['Reconoce que ha perdido esta apuesta y sustituye la idea que tenía de él.', 'She concedes that she has lost this bet and replaces the idea she had of him.'], 'K1 511') : last ? told(['La siguiente vuelta empieza desde otro sitio: espera a un niño, y él puede enseñarle algo nuevo.', 'The next lap starts from somewhere else: she expects a child, and he can teach her something new.'], 'K1 511', more) : told(tale[step], 'K1 511', grown && more));
    reader.innerHTML = forced ? `<h4>${esc(title(hostile))}</h4><p>${esc(L(['El esfuerzo continuado por arrancar pruebas a favor de una predicción social que ya ha fracasado.', 'The continued effort to extort validational evidence in favor of a type of social prediction which has already proved itself a failure.']))}${quote('K1 510')}</p>${told(['En vez de revisar la idea, da pasos para convertirlo en un muñeco. Si lo lograra, que no puede, su predicción quedaría cumplida.', 'Instead of revising the idea, she takes steps to make him into a doll. If she succeeded, which she cannot, her prediction would be made good.'], 'K1 511')}` : `<h4>${esc(title(item))}</h4><p>${esc(text(item))}${cite(item)}</p>${tail}`;
    actions.innerHTML = forced ? button(ctx.t('figures.kellySamePlace', 'Volver a la misma anticipación'), 'same', true) : step === 3 ? ['build', 'force', 'again'].map((key) => `<button type="button" class="is-${key}" data-exit="${key}">${esc(L(BRANCH[key]))}</button>`).join('') : last ? button(ctx.t('figures.kellyWider', 'Empezar una vuelta más amplia'), 'wider', true) : button(ctx.t('figures.nextStep', 'Paso siguiente'), 'next', true);
    refresh();
  }
  function go(to){ step = to; forced = false; show(); }
  function leave(key){
    if (key === 'build') return go(4);
    if (key === 'force'){ forced = true; cut = 0; return show(); }
    step = 2; forced = false; show(told(['Quizá no leyó bien la prueba. Repite el experimento y vuelve a mirar qué hace el niño.', 'Perhaps she misread the evidence. She replicates the experiment and looks again at what the child does.'], 'K1 511'));
  }
  root.addEventListener('click', (event) => {
    const hit = event.target.closest('button'); if (!hit) return; const inside = actions.contains(hit);
    if (hit.dataset.step) return go(Number(hit.dataset.step)); if (hit.dataset.exit) leave(hit.dataset.exit); else if ('next' in hit.dataset) go(step + 1);
    else { rings.push(size); rings = rings.slice(-6); lap++; if ('wider' in hit.dataset){ grown++; size *= 1.2; drawn = size; reach = Math.max(reach, size); at -= 5; at = Math.max(at, 0); } else { grown = 0; size = Math.max(size * .84, reach * .62); at = 0; } go(0); }
    if (inside) actions.querySelector('button').focus({ preventScroll:true });
  });
  go(0);
}

/* ---- Encrucijada: mirar todos los caminos, quedarse con dos y echar a andar ---- */
// roads: lo que se mira en cada uno de los siete caminos; sides: los dos que quedan, y en qué camino están.
const CROSSINGS = [
  { name:['Casarse o no', 'To marry or not'], pair:[1, 5], roads:[['¿La entiendo cada vez mejor?', 'Do I understand her better and better?'], ['¿Nos casamos?', 'Shall we marry?'], ['¿Me entiendo yo a su lado?', 'Do I make sense beside her?'], ['¿Ya lo sé todo de ella?', 'Do I already know all about her?'], ['¿Sería todo imprevisible?', 'Would it all be unpredictable?'], ['¿Cabe el matrimonio en mi vida?', 'Is there room for marriage?'], ['Soy republicano', 'I am a Republican']], sides:[['Casarse', 'Marry'], ['Seguir soltero', 'Stay single']],
    say:[[['Un hombre se pregunta si casarse. Mira el asunto por muchos lados; hasta sus ideas políticas pudieron contar.', 'A man wonders whether to marry. He looks at it from many sides; even his politics may have counted.'], 'K1 522-524'], [['Su novia lo deja en una sola cuestión: «Bueno, ¿qué me dices?». Contestar «soy republicano» ya no sirve.', 'His girlfriend brings it down to one issue: “Well, how about it?” Answering “I am a Republican” will not do now.'], 'K1 522-523'], [[['Se casa, y se lanza «con los dos pies». Espera que así su mundo crezca y se vuelva más previsible.', 'He marries, jumping in “with both feet”. He hopes his world will grow and become more predictable.'], 'K1 523'], [['Sigue soltero: cree que ella nunca tendría sentido para él, ni él mismo a su lado.', 'He stays single: he believes she would never make sense to him, nor he himself beside her.'], 'K1 524']], [['Lo que ocurra le dirá si acertó, y le dará cosas nuevas que mirar.', 'What happens will tell him whether he was right, and give him new things to look at.'], 'K1 520']] },
  { name:['Un país en guerra', 'A country at war'], pair:[2, 4], roads:[['La economía', 'The economy'], null, ['Lo social', 'Social matters'], null, ['La política', 'Politics'], null, ['¿De qué lado estoy?', 'Which side am I on?']], sides:[['De este lado', 'On this side'], ['Del otro lado', 'On that side']],
    say:[[['Su país entra en guerra. En el conflicto hay cuestiones económicas, sociales y políticas.', 'His country goes to war. The conflict holds economic, social and political issues.'], 'K1 516'], [['«Haya las cuestiones que haya, para mí aquí solo cuenta una: ¿estoy de este lado o del otro?»', '“Whatever other issues there may be, there is only one relevant here for me: am I on this side or that?”'], 'K1 516'], [[['Toma partido y actúa. En una emergencia, quienes lo rodean pueden aceptarlo como líder.', 'He takes a side and acts. In an emergency, those around him may accept him as a leader.'], 'K1 516'], [['Toma partido por el otro lado y actúa. Lo demás deja de contar, al menos por ahora.', 'He takes the other side and acts. Everything else stops counting, at least for now.'], 'K1 516']], [['Kelly pide saber hacer las dos cosas: reducir cuando hay que actuar y volver a mirar cuando ya no hace falta.', 'Kelly asks for both abilities: to narrow down when one must act, and to look around again at other times.'], 'K1 520']] },
  { name:['Hamlet', 'Hamlet'], pair:[2, 4], stuck:true, roads:[null, ['Los males que sufro', 'The ills I have'], null, ['Los sueños que puedan venir', 'What dreams may come'], null, ['Lo que no conozco', 'Others I know not of'], null], sides:[['Ser', 'To be'], ['No ser', 'Not to be']],
    say:[[['Hamlet mira los males que ya tiene, los que no conoce y los sueños que puedan venir.', 'Hamlet looks at the ills he has, those he knows not of, and what dreams may come.'], 'K1 517'], [['«Ser o no ser: esa es la cuestión». Todo queda en dos caminos.', '“To be, or not to be: that is the question.” Everything comes down to two paths.'], 'K1 516'], [[['Aquí se atasca. Ha reducido la cuestión a dos, pero no elige: pierde «el nombre de la acción».', 'Here he sticks. He has narrowed the question to two, yet he does not choose: he loses “the name of action”.'], 'K1 517']], [['A cualquiera puede pasarle: el intento de elegir lo devuelve a mirar antes de acabar el ciclo.', 'It can happen to anyone: the effort to choose throws him back upon looking around before the cycle has run its course.'], 'K1 517']] },
];
function encrucijada(ctx, cfg){
  const module = ctx.get(cfg.module), steps = module.datos, last = steps.length - 1, ENDS = [.024, .167, .336, .499, .663, .831, .992], FEET = [.472, .476, .48, .484, .488, .492, .496], TOP = .358, FOOT = .97;
  const root = ctx.scene('encrucijada', layout3(`<div>${heading(module)}</div>${say(ctx, 'figures.kellyHorse', 'Nadie puede «montar a caballo y salir en todas direcciones», recordaba Kelly. Para actuar hay que reducir el asunto a una sola cuestión y tomar partido.')}`, `<div class="fig-list">${stepList(steps)}</div>`, SIDE,
    `<div class="fig-stage"><div class="fig-land"><div class="fig-photo">${picture(ctx, cfg.image, '50% 100%')}</div><canvas aria-hidden="true"></canvas></div>${ENDS.map(() => '<p class="fig-road"></p>').join('')}${[0, 1].map((i) => `<button type="button" class="fig-way" data-way="${i}" hidden></button>`).join('')}${credit(ctx)}</div>
      <div class="fig-states" role="group" aria-label="${esc(ctx.t('figures.kellyCase', 'Ejemplos de Kelly'))}">${CROSSINGS.map((one, i) => `<button type="button" data-case="${i}" aria-pressed="false">${esc(L(one.name))}</button>`).join('')}</div>`), [module]);
  const stage = root.querySelector('.fig-stage'), reader = root.querySelector('.fig-reader'), actions = root.querySelector('.fig-actions'), buttons = [...root.querySelectorAll('[data-step]')], ways = [...root.querySelectorAll('.fig-way')], roads = [...root.querySelectorAll('.fig-road')], cases = [...root.querySelectorAll('[data-case]')];
  const glow = ENDS.map(() => 0); let now = CROSSINGS[0], step = 0, pick = 0, since = 0, stamp = 0, at = cover(1, 1), fan = 0, dark = 0, lit = null;
  const canvas = stage.querySelector('canvas'), refresh = live(canvas, canvas, (pen, w, h, time) => {
    stamp = time; const age = calm.matches ? 9 : time - since, { pair, stuck } = now, asked = now.roads.map((road, i) => road ? i : -1).filter((i) => i >= 0), sweep = calm.matches ? -1 : asked[Math.floor(time * .7) % asked.length];
    if (!lit) return; const [px, py, W] = at(0, 0), doubt = stuck && step >= 2;
    ENDS.forEach((end, i) => { // el camino que se mira conserva la luz del día; el resto se apaga
      const want = step === 0 ? calm.matches ? .8 : i === sweep ? 1 : asked.includes(i) ? .34 : .1 : step === 1 ? pair.includes(i) ? 1 : 0 : doubt ? pair.includes(i) ? step === last ? .3 : .5 + Math.sin(time * 1.5 * (calm.matches ? 0 : 1) + (i === pair[0] ? 0 : Math.PI)) * .4 : 0 : i === pair[pick] ? 1 : 0; glow[i] += (want - glow[i]) * (calm.matches ? 1 : .08); if (glow[i] < .01) return;
      const go = step === 2 && !stuck ? smooth(clamp(age / 1.8)) : 1, [x0, y0] = at(FEET[i], FOOT), [x1, y1] = at(end, TOP), X = mix(x0, x1, go), Y = mix(y0, y1, go), far = mix(.022, .0045, go) * W, end0 = y0 + 30, foot = x0 + (x0 - x1) * 30 / (y0 - y1);
      for (const [k, alpha] of [[3, .07], [2.6, .08], [2.2, .1], [1.9, .13], [1.6, .18], [1.35, .3], [1.1, .7]]){ pen.fillStyle = `rgba(0,0,0,${clamp(alpha * glow[i])})`; pen.beginPath(); pen.moveTo(foot - W * .022 * k, end0); pen.lineTo(X - far * k, Y); pen.lineTo(X + far * k, Y); pen.lineTo(foot + W * .022 * k, end0); pen.fill(); }
    });
    pen.globalCompositeOperation = 'source-in'; pen.drawImage(lit, px, py, W, W * 941 / 1672);
    dark += ([.42, .7, .76, .62][step] - dark) * (calm.matches ? 1 : .07); pen.globalCompositeOperation = 'destination-over'; pen.fillStyle = `rgba(4,7,16,${dark})`; pen.fillRect(0, 0, w, h); pen.globalCompositeOperation = 'destination-in'; pen.drawImage(lit, px, py, W, W * 941 / 1672); pen.globalCompositeOperation = 'source-over'; // solo sobre la tierra: el cielo va recortado
    fan += ((step === last ? 1 : 0) - fan) * (calm.matches ? 1 : .04);
    if (fan > .02){ // donde acaba el camino elegido se abre otra encrucijada; si no hubo elección, se abre donde estaba
      const [x, y] = stuck ? at(.484, .9) : at(ENDS[pair[pick]], TOP), big = stuck ? 2.4 : 1; pen.lineCap = 'round'; pen.strokeStyle = `rgba(255,255,255,${fan * .95})`; pen.lineWidth = Math.max(1.6, W * .0022);
      for (let i = 0; i < 7; i++){ const a = (i - 3) / 3, reach = fan * (1 - Math.abs(a) * .3) * big, x1 = x + a * W * .11 * fan * big, y1 = y - W * .085 * reach; pen.beginPath(); pen.moveTo(x, y); pen.quadraticCurveTo(x + a * W * .03 * big, y - W * .045 * reach, x1, y1); pen.stroke(); }
    }
  }, (w, h) => { at = cover(w, h, .5, 1); label(); });
  const day = asset(ctx, cfg.image, () => { lit = day; refresh(true); });
  function label(){
    const { pair, stuck } = now, w = stage.clientWidth, top = canvas.parentElement.offsetTop, small = w < 620, each = small ? 128 : Math.min(158, w * .19), shown = now.roads.map((road, i) => road ? i : -1).filter((i) => i >= 0), rows = shown.length > 4 ? small ? 3 : 2 : small && shown.length > 3 ? 2 : 1;
    ways.forEach((way, i) => { way.hidden = step === 0 || step === last || (step === 2 && !stuck && i !== pick); way.textContent = L(now.sides[i]); const [x, y] = at(mix(ENDS[pair[i]], .5, .3), mix(TOP, FOOT, .28)); way.style.transform = `translate(${clamp(x, 74, w - 74)}px,${y + top}px) translate(-50%,-50%)`; });
    // Lo que se mira en cada camino, sobre el horizonte; con un hilo hasta su final.
    const [, line] = at(0, TOP), rise = small ? 40 : 48;
    roads.forEach((road, i) => { const n = shown.indexOf(i), [x] = at(ENDS[i], TOP), left = clamp(x, each / 2 + 10, w - each / 2 - 10), high = 12 + (rows - 1 - n % rows) * rise; road.hidden = step !== 0 || n < 0; if (road.hidden) return; road.textContent = L(now.roads[i]); road.style.cssText = `left:${left}px;bottom:${stage.clientHeight - line - top + high}px;width:${each}px;--drop:${high - 2}px;--off:${clamp(x - left, -each / 2 + 6, each / 2 - 6)}px`; });
  }
  function go(to, again){
    if (again) pick = 0; step = to; since = stamp; mark(buttons, buttons[to]); label(); const tale = now.say[to], [pair, ref] = Array.isArray(tale[0][0]) ? tale[now.stuck ? 0 : pick] : tale;
    reader.innerHTML = `<h4>${esc(title(steps[to]))}</h4><p>${esc(text(steps[to]))}${cite(steps[to])}</p>${told(pair, ref)}`;
    actions.innerHTML = to === 1 && !now.stuck ? ways.map((way, i) => `<button type="button" class="is-main" data-pick="${i}">${esc(L(now.sides[i]))}</button>`).join('') : `<button type="button" class="is-main">${esc(to === last ? ctx.t('figures.kellyLookAgain', 'Volver a mirar') : ctx.t('figures.nextStep', 'Paso siguiente'))}</button>`; refresh();
  }
  const choose = (i) => { pick = i; go(2); };
  ways.forEach((way, i) => way.addEventListener('click', () => choose(i)));
  actions.addEventListener('click', (event) => { const button = event.target.closest('button'); if (!button) return; if (button.dataset.pick) choose(Number(button.dataset.pick)); else if (step === last) go(0, true); else go(step + 1); actions.querySelector('button').focus({ preventScroll:true }); });
  cases.forEach((button, i) => button.addEventListener('click', () => { now = CROSSINGS[i]; mark(cases, button); go(0, true); }));
  buttons.forEach((button, i) => button.addEventListener('click', () => go(i))); mark(cases, cases[0]); go(0);
}

/* ---- Boceto: soltar la idea, probar variantes, quedarse con una, concretarla y comprobarla ---- */
// Cada figura son doce trazos de nueve puntos, en [-1, 1]: así una maraña se convierte en cualquiera de las tres.
const POINTS = 9, line = (...p) => Array.from({ length:POINTS }, (_, i) => { const u = i / (POINTS - 1) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(u)); return [mix(p[k][0], p[k + 1][0], u - k), mix(p[k][1], p[k + 1][1], u - k)]; });
const arc = (x, y, rx, ry, from, to) => Array.from({ length:POINTS }, (_, i) => { const a = (from + (to - from) * i / (POINTS - 1)) * Math.PI / 180; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
const IDEAS = [
  { say:['pedir un rato', 'ask for a moment'], at:[-.68, -.1], shape:[line([-.36, -.95], [.36, -.95]), line([.36, -.95], [.36, .52]), line([.36, .52], [-.36, .52]), line([-.36, .52], [-.36, -.95]), arc(0, -.66, .19, .19, -90, 270), arc(0, -.21, .19, .19, -90, 270), arc(0, .24, .19, .19, -90, 270), line([-.07, .52], [-.07, 1.05]), line([.07, .52], [.07, 1.05]), arc(0, -.66, .28, .28, 200, 340), arc(0, -.21, .28, .28, 200, 340), arc(0, .24, .28, .28, 200, 340)],
    plan:['El viernes, si me lo pide,|diré: «mañana te contesto».', 'On Friday, if he asks,|I will say: “I will tell you tomorrow”.'],
    tight:['Escribe qué hará, cuándo y con qué palabras. Ahora ya se puede comprobar.', 'They write down what they will do, when and in what words. Now it can be tested.'],
    end:['se conserva', 'keep it'], proof:['Lo dijo, y esa noche pudo pensarlo. La idea se conserva.', 'They said it, and that night had time to think. The idea is kept.'] },
  { say:['escribirlo', 'write it down'], at:[0, -.1], shape:[line([-.95, -.55], [.95, -.55]), line([.95, -.55], [.95, .62]), line([.95, .62], [-.95, .62]), line([-.95, .62], [-.95, -.55]), line([-.95, -.55], [0, .14]), line([0, .14], [.95, -.55]), line([-.95, .62], [-.3, -.06]), line([.95, .62], [.3, -.06]), line([-.5, -.86], [-.3, -.7]), line([0, -.95], [0, -.74]), line([.5, -.86], [.3, -.7]), line([-.95, .62], [.95, .62])],
    plan:['Esta noche le escribo tres líneas|y el sábado se las doy.', 'Tonight I will write three lines|and hand them over on Saturday.'],
    tight:['Tres líneas, esta noche, y una fecha para dárselas. Ahora ya se puede comprobar.', 'Three lines, tonight, and a date to hand them over. Now it can be tested.'],
    end:['se modifica', 'change it'], proof:['La escribió, pero no se la dio. La idea se modifica: leérsela en voz alta.', 'They wrote it but never handed it over. The idea is changed: read it aloud instead.'] },
  { say:['preguntar antes', 'ask first'], at:[.68, -.1], shape:[arc(0, -.22, .95, .66, 125, 215), arc(0, -.22, .95, .66, 215, 305), arc(0, -.22, .95, .66, 305, 395), arc(0, -.22, .95, .66, 35, 100), line([-.54, .32], [-.7, .95]), line([-.7, .95], [-.16, .43]), arc(0, -.42, .24, .22, 180, 380), line([.2, -.32], [0, -.16], [0, .02]), arc(0, .16, .035, .035, 0, 360), line([-.62, -.24], [-.5, -.24]), line([.5, -.24], [.62, -.24]), arc(0, .16, .02, .02, 0, 360)],
    plan:['Antes de decir que sí, preguntaré:|«¿para cuándo lo necesitas?».', 'Before saying yes, I will ask:|“when do you need it by?”'],
    tight:['Una sola pregunta, siempre la misma, antes de contestar. Ahora ya se puede comprobar.', 'A single question, always the same, before answering. Now it can be tested.'],
    end:['vuelve a aflojarse', 'loosen it again'], proof:['Preguntó, pero acabó diciendo que sí. La idea vuelve a aflojarse para buscar otra.', 'They asked, yet still ended up saying yes. The idea is loosened again to look for another.'] },
];
const LOOSE = [[15, 24, ['¿y si no contesto?', 'what if I don’t answer?'], -5], [55, 21, ['un sueño: un semáforo', 'a dream: a traffic light'], 4], [22, 45, ['una carta sin enviar', 'a letter never sent'], 3], [60, 41, ['todo en ámbar', 'everything on amber'], -4], [38, 57, ['¿para cuándo?', 'by when?'], -2]];
function boceto(ctx, cfg){
  const module = ctx.get(cfg.module), steps = module.datos, last = steps.length - 1;
  const root = ctx.scene('boceto', layout3(`<div>${heading(module)}</div>${say(ctx, 'figures.kellyMumble', '«La creatividad siempre surge de un pensamiento disparatado», escribió Kelly. Pero quien solo afloja «nunca pasaría de hablar entre dientes consigo mismo»: hay que saber ir de lo suelto a lo preciso.')}`, `<div class="fig-list">${stepList(steps)}</div>`, SIDE,
    `<div class="fig-stage"><div class="fig-sheet">${prop(ctx, 'tablero-real-alfa', [1359, 1020])}<canvas aria-hidden="true"></canvas>
      <p class="fig-hand is-title">${esc(L(['Siempre digo que sí y luego me enfado', 'I always say yes, and then I get angry']))}</p>${LOOSE.map(([x, y, pair, tilt], i) => `<p class="fig-hand is-loose" style="left:${x}%;top:${y}%;--tilt:${tilt}deg;--n:${i}">${esc(L(pair))}</p>`).join('')}
      ${IDEAS.map((idea, i) => `<button type="button" class="fig-idea fig-hand" data-idea="${i}"><span>${esc(L(idea.say))}</span></button>`).join('')}<p class="fig-hand is-plan"></p><p class="fig-hand is-end"></p>${credit(ctx)}</div></div>`), [module]);
  const stage = root.querySelector('.fig-sheet'), reader = root.querySelector('.fig-reader'), actions = root.querySelector('.fig-actions'), buttons = [...root.querySelectorAll('[data-step]')], ideas = [...root.querySelectorAll('.fig-idea')], plan = root.querySelector('.is-plan'), end = root.querySelector('.is-end'), next = random(77);
  const drawings = IDEAS.map((idea, d) => ({ x:idea.at[0], y:idea.at[1], size:.3, ink:1, strokes:idea.shape.map((goal, s) => { const cx = (next() - .5) * 1.7, cy = (next() - .5) * 1.25, a = next() * 6.28, turn = 2 + next() * 3, size = .12 + next() * .3; return { goal, tangle:goal.map((_, i) => [cx + Math.cos(a + i / 8 * turn) * size * (1 + i * .1), cy + Math.sin(a + i / 8 * turn) * size * .8]), now:null, hairs:Array.from({ length:5 }, () => [next() * 2 - 1, next() * 2 - 1, next() * 6.28]) }; }) }));
  let step = 0, choice = 0, loose = 1, fold = 0, done = 0, box = [0, 0, 1];
  const refresh = live(stage, stage.querySelector('canvas'), (pen, w, h, time) => {
    const ease = calm.matches ? 1 : .06, t = calm.matches ? 0 : time, [cx, cy, R] = box; loose += ([1, .34, .2, 0, 0][step] - loose) * ease; fold += ((step ? 1 : 0) - fold) * ease * .9; done += ((step === last ? 1 : 0) - done) * ease * .7;
    pen.lineCap = 'round'; pen.lineJoin = 'round';
    drawings.forEach((one, d) => {
      const mine = d === choice, alone = step >= 2, [gx, gy, gs, gi] = alone ? mine ? [0, .02, .41, 1] : [d === (choice + 1) % 3 ? .74 : -.74, 0, .22, step === 2 ? .24 : 0] : [IDEAS[d].at[0], IDEAS[d].at[1], .3, 1];
      one.x += (gx - one.x) * ease; one.y += (gy - one.y) * ease; one.size += (gs - one.size) * ease; one.ink += (gi - one.ink) * ease; if (one.ink < .02) return;
      const X = (p) => cx + mix(p[0] * .98, one.x + p[0] * one.size, fold) * R, Y = (p) => cy + mix(p[1] * .62, one.y + p[1] * one.size, fold) * R;
      if (loose < .3 && d === 0){ pen.fillStyle = `rgba(232,150,40,${(.3 - loose) * 2.4 * one.ink})`; pen.beginPath(); pen.arc(X([0, -.21]), Y([0, -.21]), one.size * .18 * R, 0, 6.3); pen.fill(); }
      one.strokes.forEach((stroke, s) => {
        const hairs = loose > .05 ? 5 : 2; stroke.now ??= stroke.tangle.map((p) => [...p]);
        stroke.now.forEach((p, i) => { const want = step ? stroke.goal[i] : stroke.tangle[i]; for (const k of [0, 1]) p[k] += (want[k] + (step ? 0 : Math.sin(t * .6 + s + i * .5 + k * 2) * .05) - p[k]) * ease; });
        for (let k = 0; k < hairs; k++){ const [ox, oy, phase] = stroke.hairs[k], wild = R * (.0025 + loose * .03) * (k ? 1 : .3), sway = Math.sin(t * 1.2 + phase) * loose * .5; pen.strokeStyle = `rgba(44,36,32,${mix(.78, .17, clamp(loose * 1.2)) * (k ? mix(.4, 1, loose) : 1) * one.ink})`; pen.lineWidth = mix(k ? 1 : 2.3, 1.1, clamp(loose * 2)); pen.beginPath(); stroke.now.forEach((p, i) => { const x = X(p) + ox * wild * (1 + sway) + Math.sin(i * 1.3 + phase) * wild * .5, y = Y(p) + oy * wild * (1 + sway); if (!i) pen.moveTo(x, y); else if (i < POINTS - 1){ const n = stroke.now[i + 1], x1 = X(n) + ox * wild * (1 + sway) + Math.sin((i + 1) * 1.3 + phase) * wild * .5, y1 = Y(n) + oy * wild * (1 + sway); pen.quadraticCurveTo(x, y, (x + x1) / 2, (y + y1) / 2); } else pen.lineTo(x, y); }); pen.stroke(); }
      });
    });
    if (done > .04){ // lápiz rojo: visto, corrección o vuelta a soltar
      const x = cx + R * .6, y = cy - R * .1, s = R * .17; pen.strokeStyle = `rgba(178,44,30,${clamp(done * 1.2) * .9})`; pen.lineWidth = Math.max(2.4, R * .011); pen.beginPath();
      const mark = choice === 0 ? line([-.7, 0], [-.2, .6], [.95, -.8]) : choice === 1 ? [...arc(0, 0, .75, .7, 200, 470), [-.05, .42], [.3, .72], [-.1, .98]] : Array.from({ length:48 }, (_, i) => { const a = i / 47 * 17; return [Math.cos(a) * (.12 + i * .019), Math.sin(a) * (.1 + i * .016)]; }), upto = Math.ceil(mark.length * clamp(done * 1.15)); mark.slice(0, upto).forEach((p, i) => pen[i ? 'lineTo' : 'moveTo'](x + p[0] * s, y + p[1] * s)); pen.stroke();
    }
  }, (w, h) => { box = [w * .475, h * .41, w * .37]; ideas.forEach((idea, i) => { const [x, y] = IDEAS[i].at; idea.style.left = `${box[0] + x * box[2]}px`; idea.style.top = `${box[1] + y * box[2]}px`; idea.style.width = `${box[2] * .62}px`; idea.style.height = `${box[2] * .86}px`; }); });
  const SAY = [['Una persona siempre dice que sí y luego se enfada. Suelta lo que le viene, sin ordenarlo: un sueño con un semáforo, una carta sin enviar, preguntas a medias.', 'Someone always says yes and then gets angry. They let out whatever comes, in no order: a dream about a traffic light, a letter never sent, half-formed questions.'], ['De ahí salen tres dibujos: pedir un rato, escribirlo o preguntar antes. Todavía no hay que elegir. Toca uno.', 'Three drawings come out of it: ask for a moment, write it down, or ask first. No need to choose yet. Tap one.'], ['De las tres, esta le parece hoy la más probable. Las otras no se tiran.', 'Of the three, this one seems the most likely today. The others are not thrown away.']];
  function go(to){
    step = to; root.dataset.step = to; mark(buttons, buttons[to]); const idea = IDEAS[choice];
    reader.innerHTML = `<h4>${esc(title(steps[to]))}</h4><p>${esc(text(steps[to]))}${cite(steps[to])}</p><p class="fig-said">${esc(L(to < 3 ? SAY[to] : to === 3 ? idea.tight : idea.proof))}<span class="fig-ref">${esc(ctx.t('figures.ourExample', 'Ejemplo didáctico del atlas'))}</span></p>`;
    plan.innerHTML = lines(idea.plan); end.textContent = L(idea.end); ideas.forEach((one, i) => { one.disabled = to !== 1 && to !== 2; one.dataset.on = to >= 2 && i === choice; });
    actions.innerHTML = `<button type="button" class="is-main" data-go="${to === last ? 0 : to + 1}">${esc(to === last ? ctx.t('figures.kellyLoosen', 'Volver a aflojar') : ctx.t('figures.nextStep', 'Paso siguiente'))}</button>${to >= 2 ? `<button type="button" data-other>${esc(ctx.t('figures.kellyOther', 'Probar otra'))}</button>` : ''}`; refresh();
  }
  ideas.forEach((idea, i) => idea.addEventListener('click', () => { choice = i; go(2); }));
  actions.addEventListener('click', (event) => { const button = event.target.closest('button'); if (!button) return; if ('other' in button.dataset){ choice = (choice + 1) % 3; go(step === last ? 3 : step); } else go(Number(button.dataset.go)); actions.querySelector('button').focus({ preventScroll:true }); });
  buttons.forEach((button, i) => button.addEventListener('click', () => go(i))); go(0);
}

export const CYCLES = { vuelta, encrucijada, boceto };
