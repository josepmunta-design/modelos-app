// Escenas de la terapia cognitiva de la depresión (Beck). Casi todas son casos de sus libros.
// A pantalla completa: diván, ruido, papel, horario y teléfono. Con objetos recortados: las demás.
// - Diván: las dos corrientes de pensamiento (1976, cap. 2). - Ruido: el ladrón o el viento (1979, pp. 147-148).
// - Espejo: la tríada, con el vaho que se limpia (pp. 11-15). - Errores: seis casos, lo que pensó y los datos (1963).
// - Sello: la regla de «ser buena» (pp. 249-251). - Horario: el lunes de un hombre de 40 años (p. 124).
// - Papel: las flores no casaban, a escala (pp. 130-131). - Libro: de una frase a una novela (p. 133).
// - Teléfono: cuatro explicaciones de una nota (p. 162). - Contrato: pp. 254-263. - Curva: el caso del capítulo 6.
import { calm, clamp, credit, esc, live, mix, quote, random, smooth } from './figures.js';
import { L, hand, photo, prop, story, wide } from './figures-tablero.js';

const put = (left, top, width, more = '') => `style="inset:auto;left:${left}%;top:${top}%;width:${width}%;height:auto;${more}"`;
const free = (name, inside, more = '') => `<div class="fig-stage is-free"><div class="fig-sheet fig-${name}" ${more}>${inside}</div></div>`;
const on = (nodes, test) => nodes.forEach((node, i) => { node.dataset.on = Boolean(test(node, i)); });
// Grano de tinta: una textura pequeña que se usa de máscara en los sellos y las ceras.
const grain = (solid) => { const canvas = Object.assign(document.createElement('canvas'), { width:140, height:140 }), pen = canvas.getContext('2d'), data = pen.createImageData(140, 140), next = random(7); for (let i = 3; i < data.data.length; i += 4) data.data[i] = next() < solid ? 255 : 70 + next() * 90; pen.putImageData(data, 0, 0); return `url(${canvas.toDataURL()})`; };

/* ---- El diván: lo que se dice, a la luz; lo que se calla, como una sombra en la pared ---- */
const WALLS = [ // loud: se oye · quiet: la otra corriente · chain: enfado, pensamiento, culpa · marks: cómo son
  { loud:[['(critica a Beck, muy enfadado)', '(criticizes Beck, very angrily)'], ['«Me siento muy culpable»', '“I feel very guilty”']] },
  { quiet:[['he dicho lo que no debía', 'I said the wrong thing'], ['no tenía que haberlo dicho', 'I shouldn’t have said that'], ['hago mal en criticarle', 'I’m wrong to criticize him'], ['soy malo', 'I’m bad'], ['no le voy a gustar', 'he won’t like me'], ['soy malo', 'I’m bad'], ['no tengo excusa', 'I have no excuse']] },
  { chain:[['enfado', 'anger'], ['«soy malo»', '“I’m bad”'], ['culpa', 'guilt']] },
  { quiet:[['no me explico bien', 'I am not expressing myself clearly'], ['se aburre conmigo', 'he is bored with me'], ['no podrá seguirme', 'he probably can’t follow me'], ['le sonará a tontería', 'this probably sounds foolish'], ['querrá librarse de mí', 'he will try to get rid of me']] },
  { marks:[['breves', 'brief'], ['salen solos', 'come by themselves'], ['parecen razonables', 'seem reasonable'], ['cuesta apagarlos', 'hard to turn off']] },
];
const HEARD = [
  [['Buscaba una causa y un efecto, y no había nada que poner en medio.', 'It was a simple case of cause and effect, with nothing to put in between.'], 'B6 c2'],
  [['No lo había callado por vergüenza. Nadie le había enseñado a fijarse en ello.', 'He had not kept it back out of shame. Nobody had trained him to attend to it.'], 'B6 c2'],
  [['Se sentía culpable porque se había estado criticando por enfadarse.', 'He felt guilty because he had been criticizing himself for getting angry.'], 'B6 c2'],
  [['Se explicaba bien y era interesante. Al corregir esos pensamientos, la ansiedad desapareció de las sesiones.', 'She was articulate and interesting. Once she corrected those thoughts, she no longer felt anxious in the sessions.'], 'B6 c2'],
  [['«Cuando notes algo desagradable, intenta recordar qué estabas pensando justo antes».', '“Whenever you experience an unpleasant feeling or sensation, try to recall what thoughts you had been having prior to this feeling.”'], 'B6 c2'],
];
function divan(ctx, cfg){
  const said = (list, c, join) => `<div class="fig-wavetext ${c}">${list.map((pair, i) => `<b style="--i:${i}">${esc(L(pair))}${join && i < list.length - 1 ? '…' : ''}</b>`).join(' ')}</div>`;
  const scene = story(ctx, 'divan', ctx.get(cfg.module), {
    tales:HEARD, wide:true,
    stage:wide(ctx, 'couch', `${photo(ctx, cfg.image, [1672, 941])}${WALLS.map((one, i) => `<div class="fig-onwall" data-at="${i}">${Object.entries(one).map(([c, list]) => said(list, `is-${c}`, c === 'quiet')).join('')}</div>`).join('')}<div class="fig-onwall is-blur">${said(WALLS[1].quiet, 'is-quiet', true)}</div>`, 'style="--py:.42;--px:9"'),
    show(to){ on(scene.all('[data-at]'), (_, i) => i === to); scene.$('.is-blur').dataset.on = to === 0; },
  });
  scene.go(0);
}

/* ---- Un ruido en la noche ---- */
const NIGHT = [
  [['Es una escena inventada a propósito. Así se puede mirar el mecanismo sin que duela.', 'It is a made-up scene, on purpose. That way the mechanism can be looked at without it hurting.'], 'B9 147-148'],
  [['—¿Cómo se sentiría?|—Con mucha ansiedad, aterrorizado.'.replace('|', ' '), '“How do you think he would feel?” “Very anxious, terrified.”'], 'B9 147-148'],
  [['—¿Haría lo mismo? —No: iría a ver qué ha pasado. Seguro que no llamaría a la policía.', '“Would his behavior be different?” “Sure, he would go and see what the problem was. He certainly wouldn’t phone the police.”'], 'B9 148'],
  [['«La manera de interpretar la situación afecta a lo que sientes y a lo que haces».', '“The way you interpret the situation affects your feelings and behavior.”'], 'B9 148'],
];
const TWICE = [
  { photo:'noche-puerta', say:[['«hay un|ladrón»', '“there’s a|burglar”'], ['terror', 'terror'], ['esconderse,|llamar a la policía', 'hide,|phone the police']] },
  { photo:'noche-viento', say:[['«ha sido|el viento»', '“it was|the wind”'], ['fastidio', 'annoyance'], ['ir a mirar', 'go and look']] },
];
function ruido(ctx, cfg){
  const scene = story(ctx, 'ruido', ctx.get(cfg.module), {
    tales:NIGHT, wide:true,
    stage:`<div class="fig-stage"><div class="fig-night">${TWICE.map((one, i) => `<div class="fig-room" data-room="${i}">${photo(ctx, one.photo, [1536, 1024])}${one.say.map((pair, k) => hand(pair, `data-say="${k}"`)).join('')}</div>`).join('')}<p class="fig-crash" aria-hidden="true">${esc(L(['¡crac!', 'crash!']))}</p></div>${credit(ctx)}</div>`,
    show(to){ scene.$('.fig-night').dataset.view = to; },
  });
  scene.go(0);
}

/* ---- La tríada: tres espejos empañados ---- */
const GLASS = [ // en el orden de los pasos: uno mismo (centro), lo que le pasa (izquierda), el futuro (derecha)
  { poly:[[29.8, 8.6], [70.4, 8.6], [70.4, 87.6], [29.8, 87.6]], tilt:0, fog:['no valgo|nada', 'I’m|worthless'], clear:['tengo bastante miedo,|soy muy generoso|y bastante listo', 'I am moderately|fearful, quite generous|and fairly intelligent'] },
  { poly:[[3.4, 7], [25.6, 10], [25.6, 87], [3.4, 91]], tilt:.13, fog:['me pide|demasiado', 'it asks|too much'], clear:['hay otra|explicación|más probable', 'another|explanation is|more plausible'] },
  { poly:[[74.4, 10], [96.600, 7], [96.600, 91], [74.4, 87]], tilt:-.13, fog:['siempre|será así', 'it will|never|change'], clear:['mis miedos|cambian según|el momento', 'my fears vary|from time|to time'] },
];
const MIRRORS = [
  [['«Soy un cobarde despreciable»: así suena el pensamiento primitivo.', '“I am a despicable coward”: that is how primitive thinking sounds.'], 'B9 15'],
  [['Ha recortado los hechos a la medida de lo que ya había decidido.', '“He has tailored the facts to fit his preformed negative conclusions.”'], 'B9 11'],
  [['«Siempre he sido un cobarde y siempre lo seré».', '“I always have been and always will be a coward.”'], 'B9 15'],
  [['Quien cree que le rechazan siente la misma tristeza que si le rechazaran de verdad.', 'Someone who thinks they are being rejected feels the same sadness as with an actual rejection.'], 'B9 11'],
  [['Pasa la mano por los cristales. Debajo no hay un elogio: hay grados, momentos y otras explicaciones.', 'Wipe the glass with your hand. What lies beneath is not praise: it is degrees, moments and other explanations.'], 'B9 14-15'],
];
function espejo(ctx, cfg){
  const scene = story(ctx, 'espejo', ctx.get(cfg.module), {
    tales:MIRRORS,
    stage:free('mirror', `${prop(ctx, 'espejo-alfa', [1450, 827])}<canvas aria-hidden="true"></canvas>${credit(ctx)}`),
    actions:() => `<button type="button" class="is-main" data-do="wipe">${esc(L(['Quitar el vaho', 'Wipe off the mist']))}</button>`,
    act:() => sweep(scene.now > 2 ? [0, 1, 2] : [scene.now]),
    show(to){ token++; pen2.clearRect(0, 0, 900, 900); light = GLASS.map((_, i) => to > 2 || to === i ? 1 : .32); refresh(true); if (to === 4) sweep([1, 0, 2]); },
  });
  const sheet = scene.$('.fig-mirror'), wiped = Object.assign(document.createElement('canvas'), { width:900, height:513 }), pen2 = wiped.getContext('2d'), layer = document.createElement('canvas'), lpen = layer.getContext('2d');
  let light = [1, 1, 1], shown = [1, 1, 1], token = 0;
  const rub = (x, y, size = 78) => { const g = pen2.createRadialGradient(x, y, size * .45, x, y, size); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); pen2.fillStyle = g; pen2.fillRect(x - size, y - size, size * 2, size * 2); };
  function sweep(list){ // la mano baja en zigzag por cada cristal
    const mine = ++token, points = list.flatMap((i) => { const xs = GLASS[i].poly.map(([x]) => x * 9), left = Math.min(...xs) - 10, right = Math.max(...xs) + 10; return Array.from({ length:150 }, (_, k) => { const s = k / 149, turn = Math.abs(((s * 9) % 2) - 1); return [mix(right, left, turn), mix(40, 470, s)]; }); });
    if (calm.matches){ points.forEach(([x, y]) => rub(x, y)); refresh(true); return; }
    let k = 0; const step = () => { if (mine !== token) return; for (let n = 0; n < 5 && k < points.length; n++) rub(...points[k++]); if (k < points.length) requestAnimationFrame(step); }; step();
  }
  let last = null; const spot = (event) => { const box = sheet.getBoundingClientRect(); return [(event.clientX - box.left) / box.width * 900, (event.clientY - box.top) / box.height * 513]; };
  sheet.addEventListener('pointerdown', (event) => { last = spot(event); token++; rub(...last, 46); refresh(true); });
  sheet.addEventListener('pointermove', (event) => { if (!last || !event.buttons){ last = null; return; } const to = spot(event); for (let s = 0; s <= 1; s += .12) rub(mix(last[0], to[0], s), mix(last[1], to[1], s), 46); last = to; refresh(true); });
  const write = (target, i, pair, size, w, h) => { const { poly, tilt } = GLASS[i], cx = (poly[0][0] + poly[1][0]) / 200 * w, cy = h * .46, lines = L(pair).split('|'); target.save(); target.transform(i ? .86 : 1, i ? tilt * .5 : 0, 0, 1, cx, cy); target.font = `600 ${size}px Caveat`; target.textAlign = 'center'; target.textBaseline = 'middle'; lines.forEach((line, k) => { const y = (k - (lines.length - 1) / 2) * size * .92; target.fillText(line, 0, y); }); target.restore(); };
  const refresh = live(sheet, scene.$('canvas'), (pen, w, h) => {
    if (layer.width !== Math.round(w)){ layer.width = Math.round(w); layer.height = Math.round(h); }
    shown = shown.map((v, i) => calm.matches ? light[i] : v + (light[i] - v) * .1);
    const path = (target, i) => { target.beginPath(); GLASS[i].poly.forEach(([x, y], k) => target[k ? 'lineTo' : 'moveTo'](x / 100 * w, y / 100 * h)); target.closePath(); };
    // lo escrito con el dedo en el vaho
    lpen.globalCompositeOperation = 'source-over'; lpen.clearRect(0, 0, w, h);
    GLASS.forEach((one, i) => { lpen.fillStyle = 'rgba(24,32,36,.74)'; write(lpen, i, one.fog, w * (i ? .062 : .095), w, h); });
    lpen.globalCompositeOperation = 'destination-out'; lpen.drawImage(wiped, 0, 0, w, h); pen.drawImage(layer, 0, 0, w, h);
    // el cristal limpio
    lpen.globalCompositeOperation = 'source-over'; lpen.clearRect(0, 0, w, h);
    GLASS.forEach((one, i) => { const g = lpen.createLinearGradient(one.poly[0][0] / 100 * w, 0, one.poly[1][0] / 100 * w, h); g.addColorStop(0, '#0f1518'); g.addColorStop(.42, '#1c262a'); g.addColorStop(.5, '#2b383d'); g.addColorStop(.58, '#1a2327'); g.addColorStop(1, '#0c1113'); path(lpen, i); lpen.fillStyle = g; lpen.fill(); lpen.fillStyle = '#f6efe0'; write(lpen, i, one.clear, w * (i ? .037 : .047), w, h); });
    lpen.globalCompositeOperation = 'destination-in'; lpen.drawImage(wiped, 0, 0, w, h); pen.drawImage(layer, 0, 0, w, h);
    GLASS.forEach((_, i) => { path(pen, i); pen.fillStyle = `rgba(8,7,9,${(1 - shown[i]) * .8})`; pen.fill(); });
  });
  document.fonts?.load('600 40px Caveat').then(() => refresh(true));
  scene.go(0);
}

/* ---- Seis errores: lo que pensó y los datos ---- */
const FAULTS = [
  [['Un hombre sube en ascensor, piensa algo del ascensorista y se queda triste. Cuando Beck le pregunta, ve que no se apoyaba en nada.', 'A man is riding in an elevator, has a thought about the operator and feels sad. When Beck asks, he realizes it had no factual basis.'], 'B3 328'],
  [['Una secretaria repasa su trabajo con el jefe. Él elogia varias cosas y le pide que deje de hacer copias de más de sus cartas.', 'A secretary goes over her work with her employer. He praises several things and asks her to stop making extra copies of his letters.'], 'B3 328'],
  [['Media hora antes de salir de casa, un hombre va recogiendo pruebas contra sí mismo.', 'In the half hour before leaving home, a man collects evidence against himself.'], 'B3 329'],
  [['Una tormenta daña la casa. «Está destrozada. Arreglarla costará una fortuna».', 'A storm damages the house. “It is wrecked. It will cost a fortune to fix it.”'], 'B3 329'],
  [['En el hospital cuelgan un aviso: los residentes verán después a los pacientes de los internos. Un interno se hunde.', 'A notice goes up in the hospital: residents will see the interns’ patients afterwards. One intern is quite discouraged.'], 'B3 328'],
  [['Una alumna está segura de que ninguna universidad la admitirá. Casi todas sus notas eran sobresalientes.', 'A student is sure no university will take her. Almost all her grades were A’s.'], 'B9 153'],
];
const MORNING = [ // el grifo: hecho y conclusión
  [['los niños tardan en vestirse', 'the children are slow getting dressed'], ['soy mal padre', 'I’m a poor father']], [['un grifo gotea', 'a faucet leaks'], ['y mal marido', 'and a poor husband']], [['otros coches me adelantan', 'other cars pass me'], ['conduzco mal', 'I’m a poor driver']], [['algunos han llegado antes', 'others got in before me'], ['no me entrego', 'I’m not dedicated']], [['hay papeles en la mesa', 'there are papers on the desk'], ['soy un desastre', 'I’m a poor organizer']],
];
const PRAISE = [['Bien.', 'Good.'], ['Esto también, muy bien.', 'This too, very good.'], ['No haga más copias de mis cartas.', 'No more extra copies of my letters.'], ['Y esto, bien hecho.', 'And this, well done.']];
function errores(ctx, cfg){
  let data = false;
  const t = (pair) => esc(L(pair)).replace(/\|/g, '<br>'), both = (thought, fact) => `${hand(thought, 'data-side="thought"', 'is-verdict')}${hand(fact, 'data-side="data"', 'is-verdict')}`;
  const cases = [
    `<svg class="fig-dial" viewBox="0 0 200 120" aria-hidden="true"><path d="M14 104A86 86 0 0 1 186 104"/>${[1, 2, 3, 4, 5, 6, 7].map((n) => { const a = Math.PI * (1 - n / 8); return `<text x="${100 + Math.cos(a) * 68}" y="${108 - Math.sin(a) * 68}">${n}</text>`; }).join('')}<path class="is-needle" d="M97 104L100 30 103 104Z"/><circle cx="100" cy="104" r="6"/></svg>${prop(ctx, 'pieza-ascensor', [387, 771], put(7, 8, 30))}${both(['«piensa que|no soy nadie»', '“he thinks|I’m a nobody”'], ['ningún dato|lo apoyaba', 'no fact|supported it'])}`,
    `<div class="fig-letters"><i></i><i></i><div>${PRAISE.map((pair, i) => `<p ${i === 2 ? 'class="is-one"' : ''}>${t(pair)}</p>`).join('')}</div></div>${both(['«no está|contento con|mi trabajo»', '“he is|dissatisfied with|my work”'], ['un detalle|entre varios|elogios', 'one detail|among several|words of praise'])}`,
    `${prop(ctx, 'pieza-grifo', [780, 750], put(2, 2, 40))}<i class="fig-drip"></i><ol class="fig-rings">${MORNING.map(([fact, verdict], i) => `<li style="--i:${i}"><span>${t(fact)}</span><b class="fig-hand">${t(verdict)}</b></li>`).join('')}</ol>`,
    `<div class="fig-bill"><p>${t(['Reparación de la casa', 'House repairs'])}</p><i></i><i></i><i></i><p class="is-sum"><span>${t(['Total', 'Total'])}</span><b class="fig-hand" data-side="thought">${t(['¡miles de|dólares!', 'thousands|of dollars!'])}</b><b class="fig-hand" data-side="data">50 $</b></p></div>`,
    `<div class="fig-notice"><em></em><p class="is-title">${t(['Aviso', 'Notice'])}</p><p>${t(['Los residentes examinarán después a todos los pacientes que hayan visto los internos.', 'All patients worked up by the interns will be examined subsequently by the residents.'])}</p></div>${both(['«no se fía|de mi trabajo»', '“no faith|in my work”'], ['quería que los|residentes vieran a|más pacientes', 'he wanted the|residents to see|more patients'])}`,
    `<div class="fig-grades"><p class="is-title">${t(['Notas', 'Grades'])}</p><p>${t(['Hasta el último semestre', 'Up to the last semester'])}</p><div>${'AAAAAAA'.split('').map((g) => `<b>${g}</b>`).join('')}</div><p>${t(['Último semestre', 'Last semester'])}</p><div>${'AABB'.split('').map((g) => `<b class="${g === 'B' ? 'is-b' : ''}">${g}</b>`).join('')}</div><p class="is-need" data-side="data">${t(['Media que piden: B+ · La suya: casi todo A', 'Average required: B+ · Hers: almost all A’s'])}</p></div>${hand(['¡fatal!', 'terrible!'], 'data-side="thought"', 'is-verdict')}`,
  ];
  const label = () => L(data ? ['Volver a lo que pensó', 'Back to the thought'] : ['Ver los datos', 'See the facts']);
  const scene = story(ctx, 'errores', ctx.get(cfg.module), {
    tales:FAULTS,
    stage:free('faults', `${cases.map((html, i) => `<div class="fig-case is-${['lift', 'letter', 'tap', 'storm', 'intern', 'marks'][i]}" data-case="${i}">${html}</div>`).join('')}${credit(ctx)}`),
    actions:() => `<button type="button" class="is-main" data-do="flip">${esc(label())}</button>`,
    act(_, api, button){ data = !data; button.textContent = label(); sheet.dataset.side = data ? 'data' : 'thought'; },
    show(to){ data = false; sheet.dataset.side = 'thought'; on(scene.all('[data-case]'), (_, i) => i === to); },
  });
  const sheet = scene.$('.fig-faults');
  scene.go(0);
}

/* ---- El sello ---- */
const STAMPED = [ // x, y, giro, texto, tinta
  [19, 21, -3, ['me divorcio', 'I get divorced'], 'red'], [50, 18, 2, ['un hijo va mal|en el colegio', 'a child has trouble|at school'], 'red'], [81, 22, -2, ['se pincha|una rueda', 'I get a|flat tire'], 'red'],
  [19, 55, 2, ['no tengo|marido', 'I have|no husband'], 'blue'], [50, 53, -2, ['mis hijos se|portan mal', 'my children|act up'], 'blue'], [81, 56, 3, ['el jefe|me critica', 'my boss|criticizes me'], 'blue'],
];
const RULE = [
  [['«Buena» era una de las palabras que más repetía. El terapeuta le preguntó qué quería decir con ella.', '“Nice” was one of her frequently used words. The therapist asked her what she meant by it.'], 'B9 249'],
  [['«He arruinado la vida de mis hijos». «Es porque no soy buena».', '“I ruined my children’s lives by getting a divorce.” “It’s because I’m not nice.”'], 'B9 250'],
  [['«Dios me ha engañado». «¿Por qué se portan mal mis hijos?».', '“God tricked me.” “Why do my children act bad?”'], 'B9 250'],
  [['—¿Quién te dijo que, si eres buena, no te pasará nada malo?', '“Who told you, if you’re nice, bad things won’t happen?”'], 'B9 251'],
  [['Funciona como un silogismo. «Si no me quieren, no valgo nada». «Raymond no me quiere». «No valgo nada».', 'It works like a syllogism. “If I don’t have love, I am worthless.” “Raymond doesn’t love me.” “I am worthless.”'], 'B9 245'],
];
function sello(ctx, cfg){
  const INK = { red:['ES CULPA MÍA', 'IT’S MY FAULT'], blue:['NO ES JUSTO', 'IT’S UNFAIR'] };
  const card = ([x, y, turn, pair, ink], i) => `<button type="button" class="fig-event" data-do="stamp${i}" data-event="${i}" data-ink="${ink}" style="left:${x}%;top:${y}%;--turn:${turn}deg"><span class="fig-hand">${esc(L(pair)).replace(/\|/g, '<br>')}</span><b>${esc(L(INK[ink]))}</b></button>`;
  let run = 0;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const scene = story(ctx, 'sello', ctx.get(cfg.module), {
    tales:RULE,
    stage:free('desk', `${STAMPED.map(card).join('')}
      <div class="fig-rule">${hand(['Si soy buena,|no me pasarán|cosas malas', 'If I’m nice,|bad things won’t|happen to me'])}</div>
      <div class="fig-told" data-told="0"><b>${esc(L(['Mi madre, siempre', 'My mother, always']))}</b>${hand(['si eres buena,|no te pasará nada malo', 'if you’re nice, bad|things won’t happen'])}</div><div class="fig-told" data-told="1"><b>${esc(L(['En el colegio', 'At school']))}</b>${hand(['si eres buena,|tendrás tu premio', 'if you’re nice,|you’ll be rewarded'])}</div>
      <div class="fig-feel">${hand(['tristeza', 'sadness'], 'data-feel="1"')}${hand(['enfado', 'anger'], 'data-feel="2"')}</div>
      <div class="fig-stamp">${prop(ctx, 'pieza-sello', [595, 743])}</div>${credit(ctx)}`),
    act(what){ const i = Number(what.slice(5)); run++; press(i); },
    show(to){ run++; desk.dataset.view = to; const seen = [[], [0, 1, 2], [3, 4, 5], [], [0, 1, 2, 3, 4, 5]][to]; events.forEach((event, i) => { event.dataset.seen = seen.includes(i); event.tabIndex = seen.includes(i) ? 0 : -1; event.dataset.marked = false; }); home(to); stampAll(seen, to); },
  });
  const desk = scene.$('.fig-desk'), stamp = scene.$('.fig-stamp'), events = scene.all('.fig-event');
  desk.style.setProperty('--grain', grain(.72));
  const move = (x, y, down = false) => { stamp.style.left = `${x}%`; stamp.style.top = `${y}%`; stamp.dataset.down = down; };
  function home(to){ move(...[[80, 52], [84, 92], [84, 92], [50, 88], [50, 107]][to]); }
  async function press(i, quick){ const [x, y] = STAMPED[i], mine = run, speed = quick ? .55 : 1; if (calm.matches){ events[i].dataset.marked = true; return; }
    move(x, y + 3); await wait(430 * speed); if (mine !== run) return; move(x, y + 8, true); await wait(170 * speed); events[i].dataset.marked = true; if (mine !== run) return; await wait(130 * speed); if (mine !== run) return; move(x, y + 3); await wait(200 * speed); if (mine === run && !quick) home(Number(desk.dataset.view)); }
  async function stampAll(list, to){ const mine = run; if (calm.matches){ list.forEach((i) => { events[i].dataset.marked = true; }); return; } await wait(500); for (const i of list){ if (mine !== run) return; await press(i, true); } if (mine === run) home(to); }
  scene.go(0);
}

/* ---- El horario ---- */
const MONDAY = [ // hora, actividad, dominio, agrado (Beck et al., 1979, p. 124)
  ['6-7', ['me despierto, sigo en la cama', 'woke up, stayed in bed'], 0, 0], ['7-8', ['me visto y me lavo', 'dressed, washed'], 0, 0], ['8-8:30', ['periódico y café', 'read paper, drank coffee'], 0, 0], ['8:30-10', ['vuelvo a la cama, no duermo', 'back to bed—couldn’t sleep'], 0, 0], ['10-12', ['veo la tele', 'watched TV'], 0, 1], ['12-1', ['pago facturas', 'paid bills'], 0, 0],
  ['3', ['vienen unos amigos', 'friends visited'], 0, 3], ['3-4', ['veo la tele', 'watched TV'], 0, 0], ['4-5', ['intento lavar el coche', 'tried to wash car'], 0, 0], ['5-6', ['ceno con la familia', 'ate dinner with family'], 0, 1], ['6-7', ['friego con mi mujer', 'did dishes with wife'], 0, 0],
];
const LOGGED = [
  [['«Es inútil intentarlo».', '“It’s useless to try.”'], 'B9 120'],
  [['«No hago nada». Once líneas de un lunes dicen otra cosa.', '“I don’t do anything.” Eleven lines of one Monday say otherwise.'], 'B9 124-125'],
  [['Once ceros en dominio. En agrado hay tres notas que no son cero.', 'Eleven zeros for mastery. For pleasure, three ratings are not zero.'], 'B9 124'],
  [['—¿Te sentías mejor o peor en la cama sin dormir que con tus amigos?', '“Did you feel better or worse when you were in bed and not sleeping compared to when you visited friends?”'], 'B9 125'],
  [['Es como llevar un peso de cien libras a la espalda. Con esa carga, llegar a una meta pequeña es un logro grande.', 'It is like “carrying a 100-lb. weight on his shoulders.” With that load, reaching even a minimal goal is a major achievement.'], 'B9 129'],
];
function horario(ctx, cfg){
  const arrow = (d) => `<path d="${d}" marker-end="url(#beck-arrow)"/>`;
  const scene = story(ctx, 'horario', ctx.get(cfg.module), {
    tales:LOGGED, wide:true,
    stage:wide(ctx, 'bedroom', `${photo(ctx, cfg.image, [1672, 941])}
      <div class="fig-loop"><svg viewBox="0 0 300 210" aria-hidden="true"><defs><marker id="beck-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L8 5 1 9"/></marker></defs>${arrow('M188 40C236 52 254 78 252 108')}${arrow('M206 172C172 188 130 188 98 172')}${arrow('M46 108C46 76 66 50 108 40')}</svg>${hand(['hago menos', 'I do less'])}${hand(['«no sirvo|para nada»', '“I’m no|good”'])}${hand(['me|desanimo', 'I lose|heart'])}</div><div class="fig-clip">${prop(ctx, 'portapapeles-alfa', [1321, 1027])}
      <table class="fig-day"><caption>${esc(L(['Lunes', 'Monday']))}</caption><thead><tr><th></th><th></th><th scope="col">${esc(L(['Dominio', 'Mastery']))}</th><th scope="col">${esc(L(['Agrado', 'Pleasure']))}</th></tr></thead><tbody>${MONDAY.map(([hour, what, m, p], i) => `<tr data-row="${i}"><td>${hour}</td><td>${esc(L(what))}</td><td>${m}</td><td>${p}</td></tr>`).join('')}</tbody></table></div>`, 'style="--py:.72"'),
    show(to){ scene.$('.fig-bedroom').dataset.view = to; },
  });
  scene.go(0);
}

/* ---- El papel pintado: una pared entera en penumbra; delante, la cocina ---- */
const OFF = { 7:.006, 9:-.006, 11:.0055 }, STRIPS = 13; // tres tiras corridas: 3 mm en una tira de 53 cm
const WALL = [
  [['«Si no lo hago todo perfecto, soy un inútil»: esa es la regla que hay detrás. Todavía no toca discutirla.', '“If I don’t do everything perfectly, I am useless”: that is the rule underneath. It is not yet time to discuss it.'], 'B9 130'],
  [['—O sea, que como no quedó perfecto, no te das ningún mérito. —Pues… sí.', '“So, since it was not perfect, you get no credit at all.” “Well… yes.”'], 'B9 130'],
  [['Es abstracción selectiva, contada en tiras de papel.', 'This is selective abstraction, counted in strips of paper.'], 'B9 131', ['Lectura del atlas sobre', 'Reading by the atlas based on']],
  [['—¿Es lógico que un defecto tan pequeño anule todo el mérito?', '“Is it logical that such a small defect should entirely cancel the credit you deserve?”'], 'B9 131'],
  [['—Si tu vecino hubiera hecho ese mismo trabajo en tu cocina, ¿qué dirías? —… ¡Bastante bien!', '“If your neighbor had done the same quality job in your kitchen, what would you say?” “… pretty good job!”'], 'B9 131'],
];
function rose(pen, x, y, r, seed){ // rosa de imprenta: tres vueltas de pétalos planos
  const next = random(seed), TONES = ['#c48f86', '#b4766e', '#9c5c57'];
  [[r, 7, .62], [r * .68, 6, .58], [r * .38, 4, .62]].forEach(([reach, count, fat], ring) => { for (let i = 0; i < count; i++){ const a = i / count * 6.283 + ring * .5 + next() * .2, px = x + Math.cos(a) * reach * .56, py = y + Math.sin(a) * reach * .56; pen.beginPath(); pen.ellipse(px, py, reach * .52, reach * fat * .62, a + 1.57, 0, 6.3); pen.fillStyle = TONES[ring]; pen.fill(); pen.strokeStyle = 'rgba(92,44,42,.55)'; pen.lineWidth = r * .035; pen.stroke(); } });
  pen.beginPath(); pen.arc(x, y, r * .13, 0, 6.3); pen.fillStyle = '#d9b678'; pen.fill();
}
function leaf(pen, x, y, size, angle, tone){ pen.save(); pen.translate(x, y); pen.rotate(angle); pen.beginPath(); pen.moveTo(0, 0); pen.quadraticCurveTo(size * .5, -size * .38, size, 0); pen.quadraticCurveTo(size * .5, size * .38, 0, 0); pen.fillStyle = tone; pen.fill(); pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(size * .86, 0); pen.strokeStyle = 'rgba(56,66,44,.5)'; pen.lineWidth = size * .035; pen.stroke(); pen.restore(); }
function strip(pen, y0, y1){ // una tira de ancho 1; el dibujo se repite cada 1 y cruza las juntas
  pen.fillStyle = '#e4dac0'; pen.fillRect(0, y0, 1, y1 - y0);
  for (let row = Math.floor(y0) - 1; row <= y1; row++){
    pen.lineWidth = .016; pen.strokeStyle = '#7f8a66';
    for (const [x, down] of [[0, 0], [1, 0], [.5, .5]]){ pen.beginPath(); pen.moveTo(x, row + down + .25); pen.bezierCurveTo(x + .26, row + down + .42, x + .02, row + down + .56, x + .25, row + down + .66); pen.moveTo(x, row + down + .25); pen.bezierCurveTo(x - .26, row + down + .42, x - .02, row + down + .56, x - .25, row + down + .66); pen.stroke();
      for (const side of [-1, 1]){ const a = side < 0 ? Math.PI : 0; leaf(pen, x + side * .1, row + down + .3, .15, a + side * .5, '#8c976f'); leaf(pen, x + side * .13, row + down + .47, .13, a - side * .55, '#77835f'); leaf(pen, x + side * .22, row + down + .64, .11, a + side * 1.2, '#97a27c'); } }
    for (const [x, down] of [[0, .25], [1, .25], [.5, .75]]) rose(pen, x, row + down, .15, 11);
    for (const [x, down] of [[.25, .16], [.75, .16], [.25, .66], [.75, .66]]) rose(pen, x, row + down, .055, 23);
  }
}
function papel(ctx, cfg){
  const scene = story(ctx, 'papel', ctx.get(cfg.module), {
    tales:WALL.map(([pair, ref, note]) => [pair, ref, note && L(note)]),
    wide:true, stage:`<div class="fig-stage"><div class="fig-wall"><canvas aria-hidden="true"></canvas>${prop(ctx, 'cocina-alfa', [1662, 491], 'data-kitchen')}<i class="fig-dusk"></i><canvas class="fig-lens" data-lens aria-hidden="true"></canvas><canvas data-strips aria-hidden="true"></canvas>
      ${hand(['3 mm', '⅛ inch'], 'data-at="1"', 'is-gap')}${hand(['2 o 3 de unas 22', '2 or 3 out of about 22'], 'data-at="2"')}${hand(['¿lo ves?', 'can you see it?'], 'data-at="3"')}<p class="fig-ticket" data-at="0"><span>${esc(L(['Sábado, 9-12', 'Saturday, 9-12']))}</span> ${esc(L(['Empapelar la cocina', 'Wallpaper kitchen']))} <b>0</b> <b>0</b></p><p class="fig-ticket" data-at="4"><span>${esc(L(['Si lo hace otro', 'If someone else did it']))}</span> <b>${esc(L(['bastante bien', 'pretty good']))}</b></p></div>${credit(ctx)}</div>`,
    show(to){ sheet.dataset.view = to; on(scene.all('[data-at]'), (node) => Number(node.dataset.at) === to); },
  });
  const sheet = scene.$('.fig-wall'), [wall, lens, strips] = scene.all('canvas');
  const noise = (pen, w, h, k) => { const url = noise.tile ??= (() => { const tile = Object.assign(document.createElement('canvas'), { width:180, height:180 }), p = tile.getContext('2d'), data = p.createImageData(180, 180), next = random(3); for (let i = 0; i < data.data.length; i += 4){ const v = next() * 255; data.data[i] = data.data[i + 1] = data.data[i + 2] = v; data.data[i + 3] = 255; } p.putImageData(data, 0, 0); return tile; })(); pen.save(); pen.setTransform(1, 0, 0, 1, 0, 0); pen.globalCompositeOperation = 'overlay'; pen.globalAlpha = k; pen.fillStyle = pen.createPattern(url, 'repeat'); pen.fillRect(0, 0, w, h); pen.restore(); };
  const fit = (canvas) => { const ratio = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio); canvas.width = w; canvas.height = h; return [canvas.getContext('2d'), w, h]; };
  function draw(){
    let [pen, w, h] = fit(wall); if (!w) return; const u = Math.max(w / STRIPS, h / 6);
    for (let i = 0; i < STRIPS; i++){ pen.save(); pen.translate(w - (STRIPS - i) * u, 0); pen.scale(u, u); pen.beginPath(); pen.rect(0, 0, 1.002, h / u); pen.clip(); pen.translate(0, OFF[i] || 0); strip(pen, -.1, h / u); pen.restore(); pen.fillStyle = 'rgba(70,54,34,.13)'; pen.fillRect(w - (STRIPS - i) * u, 0, Math.max(1, u * .005), h); }
    pen.globalCompositeOperation = 'multiply'; pen.fillStyle = '#cbb999'; pen.fillRect(0, 0, w, h); const lamp = pen.createRadialGradient(w * .9, h * .1, 0, w * .9, h * .1, w * .55); lamp.addColorStop(0, '#fff8e8'); lamp.addColorStop(.4, '#d9c6a6'); lamp.addColorStop(1, '#5d4a3a'); pen.fillStyle = lamp; pen.fillRect(0, 0, w, h); pen.globalCompositeOperation = 'source-over'; noise(pen, w, h, .16);
    [pen, w, h] = fit(lens); const z = w / .3; // la lupa: 16 cm de pared en torno a la junta de la novena y la décima tira
    for (const i of [0, 1]){ pen.save(); pen.scale(z, z); pen.translate(.15 - 1 + i, .15 - 1.25); pen.beginPath(); pen.rect(0, 0, 1, 3); pen.clip(); pen.translate(0, i ? OFF[9] * 1.05 : 0); strip(pen, .9, 1.6); pen.restore(); } pen.fillStyle = 'rgba(50,36,22,.55)'; pen.fillRect(w / 2 - 1, 0, 2, h); noise(pen, w, h, .22);
    [pen, w, h] = fit(strips); const s = w / 24.2; // veintidós tiras, una al lado de otra
    for (let i = 0; i < 22; i++){ const x = (i * 1.1 + .05) * s, bad = [4, 11, 17].includes(i); pen.save(); pen.translate(x, h * .1); pen.beginPath(); pen.rect(0, 0, s, h * .62); pen.clip(); pen.scale(s, s); strip(pen, 0, h * .62 / s); pen.restore(); pen.fillStyle = bad ? 'rgba(0,0,0,0)' : 'rgba(12,10,13,.5)'; pen.fillRect(x, h * .1, s, h * .62); if (bad){ pen.strokeStyle = '#e0563f'; pen.lineWidth = Math.max(2, s * .07); pen.lineCap = 'round'; pen.beginPath(); pen.moveTo(x + s * .5, h * .9); pen.lineTo(x + s * .5, h * .76); pen.moveTo(x + s * .2, h * .8); pen.lineTo(x + s * .5, h * .75); pen.lineTo(x + s * .8, h * .8); pen.stroke(); } }
  }
  let size = ''; new ResizeObserver(() => { const now = `${sheet.clientWidth}`; if (now !== size && now !== '0'){ size = now; draw(); } }).observe(sheet);
  scene.go(0);
}

/* ---- El libro: cada paso, más texto legible ---- */
const STORY = [ // «¡Adiós, Cordera!», de Clarín, y «The Gift of the Magi», de O. Henry: dominio público
  [['¡Eran tres, siempre los tres!: Rosa, Pinín y la Cordera.', 'One dollar and eighty-seven cents.']],
  [['El prao Somonte era un recorte triangular de terciopelo verde tendido, como una colgadura, cuesta abajo por la loma. Uno de sus ángulos, el inferior, lo despuntaba el camino de hierro de Oviedo a Gijón. Un palo del telégrafo, plantado allí como pendón de conquista, con sus jícaras blancas y sus alambres paralelos, a derecha e izquierda, representaba para Rosa y Pinín el ancho mundo desconocido, misterioso, temible, eternamente ignorado.', 'That was all. And sixty cents of it was in pennies. Pennies saved one and two at a time by bulldozing the grocer and the vegetable man and the butcher until one’s cheeks burned with the silent imputation of parsimony that such close dealing implied. Three times Della counted it. One dollar and eighty-seven cents. And the next day would be Christmas.']],
  [['Pinín, después de pensarlo mucho, cuando a fuerza de ver días y días el poste tranquilo, inofensivo, campechano, con ganas, sin duda, de aclimatarse en la aldea y parecerse todo lo posible a un árbol seco, fue atreviéndose con él, llevó la confianza al extremo de abrazarse al leño y trepar hasta cerca de los alambres.', 'There was clearly nothing to do but flop down on the shabby little couch and howl. So Della did it. Which instigates the moral reflection that life is made up of sobs, sniffles, and smiles, with sniffles predominating.'], ['Pero nunca llegaba a tocar la porcelana de arriba, que le recordaba las jícaras que había visto en la rectoral de Puao. Al verse tan cerca del misterio sagrado, le acometía un pánico de respeto, y se dejaba resbalar de prisa hasta tropezar con los pies en el césped.', 'While the mistress of the home is gradually subsiding from the first stage to the second, take a look at the home. A furnished flat at $8 per week. It did not exactly beggar description, but it certainly had that word on the lookout for the mendicancy squad.']],
];
const READ = [
  [['«Llevo un par de meses sin poder leer ni un titular».', '“I haven’t even been able to read a headline in a newspaper for the past couple of months.”'], 'B9 133'],
  [['—Podré mover la boca, pero no concentrarme. —A ver si puedes leer la primera frase.', '“I may be able to mouth the words but I won’t be able to concentrate.” “See whether you can read the first sentence.”'], 'B9 133'],
  [['Si el paso parece grande, se parte. El terapeuta asigna solo lo que está casi seguro de que saldrá.', 'If a step looks too big, it is divided. The therapist assigns only what he is reasonably certain can be completed.'], 'B9 133-134'],
  [['Una hora después llama el psiquiatra de guardia: «Acabo de ver a la paciente que según usted está deprimida».', 'An hour later the psychiatric resident calls: “I just saw the patient whom you claim is depressed.”'], 'B9 133'],
  [['«Tardaba la mitad antes». Esa pega también se contesta: la pregunta era si podías, y has podido.', '“I would have done this in half the time before.” That objection gets an answer too: the question was whether you could do it at all, and you did.'], 'B9 134'],
];
function libro(ctx, cfg){
  let word = 0; const TITLE = ['¡Adiós, Cordera!', 'The Gift of the Magi'];
  const words = (pair, part) => esc(L(pair)).split(' ').map((one) => `<span data-part="${part}" style="--n:${word++ % 90}">${one}</span>`).join(' ');
  const left = `<h5>${words(TITLE, 0)}</h5><p>${words(STORY[0][0], 1)} ${words(STORY[1][0], 2)}</p>`, right = STORY[2].map((pair) => `<p>${words(pair, 3)}</p>`).join('');
  const scene = story(ctx, 'libro', ctx.get(cfg.module), {
    tales:READ,
    stage:free('book-open', `<i class="fig-pile"></i>${prop(ctx, 'libro-alfa', [1442, 925])}<div class="fig-page" data-page="0" lang="${L(['es', 'en'])}">${left}</div><div class="fig-page" data-page="1">${right}</div><i class="fig-leaf"></i><i class="fig-leaf"></i><i class="fig-leaf"></i>${credit(ctx)}`),
    show(to){ scene.$('.fig-book-open').dataset.view = to; on(scene.all('[data-part]'), (node) => Number(node.dataset.part) <= (to ? to : -1)); },
  });
  scene.go(0);
}

/* ---- La nota y la llamada ---- */
const WHY = [ // explicación y creencia inicial (Beck et al., 1979, p. 162)
  [['soy un caso perdido, no valgo para el inglés', 'I’m a reject who doesn’t have any ability in English'], 90], [['el profesor tiene manía a las alumnas', 'the professor has a bias against female students'], 5], [['la nota no es muy distinta de las demás', 'the grade was not very different from other students’'], 3], [['escribió esas críticas para ayudarme', 'he wrote the comments to help with future essays'], 2],
];
const CALLED = [
  [['Ya tenía la prueba de que no podía con la carrera.', '“She now had proof she couldn’t make it.”'], 'B9 161'],
  [['Una explicación se lleva casi todo. Las otras existen, pero nadie las había mirado.', 'One explanation takes almost everything. The others are there, but nobody had looked at them.'], 'B9 162'],
  [['«No hay mejor momento que ahora».', '“There’s no time like the present.”'], 'B9 162'],
  [['El libro no dice qué números puso ella. Mueve tú los porcentajes con lo que sabes después de la llamada.', 'The book does not say which figures she chose. Move the percentages yourself, with what you know after the call.'], 'B9 163'],
];
function telefono(ctx, cfg){
  let share = WHY.map(([, value]) => value);
  const scene = story(ctx, 'telefono', ctx.get(cfg.module), {
    tales:CALLED,
    wide:true, stage:wide(ctx, 'call', `${photo(ctx, cfg.image, [1672, 941])}<ol class="fig-why">${WHY.map(([pair, value], i) => `<li><label for="beck-why-${i}">${esc(L(pair))}</label><span><i></i><input id="beck-why-${i}" type="range" min="0" max="100" value="${value}"></span><output class="fig-hand" for="beck-why-${i}"></output></li>`).join('')}</ol>
      <div class="fig-essay" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><b class="fig-hand">C</b></div>
      <div class="fig-line">${hand(['«la C es la media de la clase»', '“C is the class average”'])}${hand(['«el contenido promete»', '“the content is promising”'])}${hand(['«el estilo flojea»', '“the style is wanting”'])}</div>${hand(['«caso perdido»', '“a reject”'], '', 'is-verdict')}`, 'style="--py:.5"'),
    show(to){ sheet.dataset.view = to; share = WHY.map(([, value]) => value); inputs.forEach((input) => { input.disabled = to !== 3; }); paint(); },
  });
  const sheet = scene.$('.fig-call'), inputs = scene.all('input'), rows = scene.all('.fig-why li'), outs = scene.all('output');
  const paint = () => share.forEach((value, i) => { inputs[i].value = value; rows[i].style.setProperty('--v', value / 100); outs[i].textContent = `${value} %`; });
  // Siempre suman cien: lo que sube una se quita a las demás en proporción.
  inputs.forEach((input, i) => input.addEventListener('input', () => { const mine = Number(input.value), rest = share.reduce((sum, value, k) => k === i ? sum : sum + value, 0), room = 100 - mine; share = share.map((value, k) => k === i ? mine : Math.round(rest ? value / rest * room : room / 3)); const over = share.reduce((a, b) => a + b, 0) - 100, k = share.findIndex((value, at) => at !== i && value >= over); if (over && k >= 0) share[k] -= over; paint(); }));
  scene.go(0);
}

/* ---- El contrato ---- */
const CLAUSES = [
  [['Casi todas estas reglas llevan dentro un «si… entonces»: si cumplo mi parte, seré feliz, no tendré problemas, valdré algo.', 'Most of these rules contain an “if… then”: if I do my part, I’ll be happy, have no problems, be worthy.'], 'B9 256'],
  [['«Y son contratos que dejan el mando del negocio a otros».', '“And they’re contracts that give controlling interests of the business to others.”'], 'B9 257'],
  [['No hay tope para lo que uno tendría que trabajar ni medida para el respeto que haría falta.', '“There is no end to how hard one would have to work and no measure of how much respect one would need to be happy.”'], 'B9 257'],
  [['—Si aprender a esquiar o a hacer amigos merece la pena, ¿merece la pena aunque salga mal? —Supongo que mejor eso que no hacerlo.', '“If learning to ski or learning to make friends is worth doing, is it worth doing poorly?” “I guess it would be better than not doing it at all.”'], 'B9 263'],
  [['Cuatro pasos: decir la regla, predecir qué pasará si se rompe, probarlo y corregirla con el resultado.', 'Four steps: put the “should” into words, predict what would happen if it were not followed, test it and revise the rule.'], 'B9 255'],
];
function contrato(ctx, cfg){
  const t = (pair) => esc(L(pair)).replace(/\|/g, '<br>').replace(/\[(.+?)\]/g, '<u>$1</u>'), list = (name, items) => `<div><b>${t(name)}</b><ul>${items.map((item) => `<li>${t(item)}</li>`).join('')}</ul></div>`;
  const scene = story(ctx, 'contrato', ctx.get(cfg.module), {
    tales:CLAUSES,
    stage:free('pact', `${prop(ctx, 'hoja-escolar-alfa', [1373, 909])}
      <div class="fig-deal is-pact"><p class="is-title">${t(['CONTRATO', 'CONTRACT'])}</p><p>${t(['1. Si trabajo [mucho], la gente|me [respetará].', '1. If I work [hard], people|will [respect] me.'])}</p><p>${t(['2. Sin su respeto no puedo|ser feliz.', '2. Without their respect,|I can’t be happy.'])}</p><p class="is-sign">${t(['firmado: yo, de pequeño', 'signed: me, when I was little'])}</p><em data-q="0">${t(['¿cuánto?', 'how hard?'])}</em><em data-q="1">${t(['¿cuánto?', 'how much?'])}</em></div>
      <div class="fig-deal is-lists"><p class="is-title">${t(['Dejar de ser perfecta', 'Giving up being perfect'])}</p><div>${list(['A favor', 'For'], [['haría cosas que evito, como conducir', 'I could do things I avoid, like driving'], ['tendría más amigos', 'I would have more friends'], ['no temería equivocarme', 'I wouldn’t fear mistakes']])}${list(['En contra', 'Against'], [['me ha ido muy bien en el trabajo', 'I’ve done very well at work'], ['lo que hago, lo hago bien', 'what I do, I do well'], ['me ahorro problemas', 'I’ve avoided a lot of trouble']])}</div></div>
      <div class="fig-deal is-new"><p><s>${t(['Para gustar a los demás hay que ser siempre bueno con ellos.', 'If you want people to like you, you should always be nice to them.'])}</s></p><p class="is-added">${t(['Puedo decir lo que me molesta. Se enfadará un rato y seguiremos hablando.', 'I can say what bothers me. She will be angry for a while and we will go on talking.'])}</p></div>${credit(ctx)}`),
    show(to){ sheet.dataset.view = to; },
  });
  const sheet = scene.$('.fig-pact'); sheet.style.setProperty('--grain', grain(.8));
  scene.go(0);
}

/* ---- La curva: BDI de las 22 sesiones y del seguimiento ---- */
export const SCORES = [41, 43, 38, 31, 36, 29, 26, 26, 23, 22, 30, 15, 20, 17, 17, 22, 18, 12, 14, 8, 6, 7, 9, 5, 2];
const SPANS = [[0, 2], [3, 4], [5, 7], [8, 10], [11, 14], [15, 18], [19, 21], [22, 24]];
const COURSE = [
  [['Su marido la invita al cine y ella contesta que no se lo merece.', 'Her husband invites her to a movie and she answers that she doesn’t deserve to go out.'], 'B9 107'],
  [['En vez de llamarse incompetente, quizá podría aprender otra manera de educar a sus hijos.', 'Instead of labeling herself incompetent, she could perhaps learn other ways of raising her children.'], 'B9 109'],
  [['Primero se castigaba por no poder. Cuando pudo, se castigó por no esforzarse bastante.', 'First she castigated herself for being ineffective. When that was disproved, she devalued herself for not trying hard enough.'], 'B9 111'],
  [['—¿Qué significaría que alguien no estuviera de acuerdo? —Que no valgo nada, que mi opinión no cuenta.', 'What would it mean if someone didn’t agree? “It means I’m no good, I’m not worth anything, my opinion doesn’t count.”'], 'B9 112'],
  [['Temía volverse egoísta. Descubre que lo importante es pensar qué quiere, y que a veces puede ceder a gusto.', 'She worried she would become selfish. She learns that what matters is to think about what she wants, and that sometimes she can gladly give way.'], 'B9 113'],
  [['Su marido le dice que le gusta más como es ahora. Poco después encuentra trabajo.', 'Her husband says he likes her “new self” better. Soon afterwards she gets a job.'], 'B9 114-115'],
  [['Su marido reconoce que se aburre cuando ella no está. Lo hablan, él busca cosas que le gusten y ella empieza a disfrutar del trabajo.', 'Her husband admits he is bored when she isn’t at home. They talk, he takes up things he enjoys and she begins to like her job.'], 'B9 115'],
  [['A la terapia no se le pide que no vuelva ningún pensamiento. Se le pide saber qué hacer cuando vuelva.', 'Therapy is not asked to keep every thought from coming back. It is asked to teach what to do when one does.'], 'B9 116', ['Lectura del atlas sobre', 'Reading by the atlas based on']],
];
function curva(ctx, cfg){
  const X = (i) => i < 22 ? 78 + i * 34 : [852, 902, 962][i - 22], Y = (v) => 500 - v * 9.6, next = random(12);
  const pencil = (from, to) => { let d = ''; for (let i = from; i <= to; i++){ const x = X(i), y = Y(SCORES[i]); if (i === from) d += `M${x} ${y}`; else { const px = X(i - 1), py = Y(SCORES[i - 1]); d += `Q${(px + x) / 2 + (next() - .5) * 5} ${(py + y) / 2 + (next() - .5) * 5} ${x} ${y}`; } } return d; };
  const scene = story(ctx, 'curva', ctx.get(cfg.module), {
    tales:COURSE.map(([pair, ref, note]) => [pair, ref, note && L(note)]),
    stage:free('chart', `<svg viewBox="0 0 1000 580" role="img" aria-label="${esc(L(['Puntuación en el inventario de depresión de Beck en cada sesión: empieza en 41 y acaba en 7; a los seis meses, 2.', 'Beck Depression Inventory score at each session: it starts at 41 and ends at 7; at six months, 2.']))}">
      <path class="is-axis" d="M56 28V502H984"/>${[0, 10, 20, 30, 40].map((v) => `<text class="is-tick" x="46" y="${Y(v) + 8}">${v}</text>`).join('')}
      ${[1, 5, 10, 15, 22].map((n) => `<text class="is-week" x="${X(n - 1)}" y="532">${n}</text>`).join('')}${[['1', '1'], ['2', '2'], ['6', '6']].map((pair, i) => `<text class="is-week" x="${X(22 + i)}" y="532">${esc(L(pair))}</text>`).join('')}
      <text class="is-name" x="68" y="26">${esc(L(['depresión', 'depression']))}</text><text class="is-name" x="400" y="566">${esc(L(['sesiones', 'sessions']))}</text><text class="is-name" x="835" y="566">${esc(L(['meses después', 'months later']))}</text>
      <path class="is-line" pathLength="1" d="${pencil(0, 21)}"/><path class="is-after" d="M${X(21)} ${Y(7)}L${X(22)} ${Y(9)}"/><path class="is-line" d="${pencil(22, 24)}"/>
      ${SPANS.map(([a, b], k) => `<path class="is-span" data-span="${k}" d="${pencil(k ? a - (a !== 22) : a, b)}"/>`).join('')}
      ${SCORES.map((v, i) => { const k = SPANS.findIndex(([a, b]) => i >= a && i <= b), before = SCORES[i - 1] ?? 0, after = SCORES[i + 1] ?? v; const [dx, dy] = before > v && after >= v ? [0, 40] : before > v ? [21, -9] : after > v ? [-21, -9] : [0, -17]; return `<g data-span="${k}"><circle cx="${X(i)}" cy="${Y(v)}" r="6"/><text class="is-score" x="${X(i) + dx}" y="${Y(v) + dy}">${v}</text></g>`; }).join('')}</svg>`),
    show(to){ on(scene.all('[data-span]'), (node) => Number(node.dataset.span) === to); },
  });
  scene.go(0);
}

export const KINDS = { divan, ruido, espejo, errores, sello, horario, papel, libro, telefono, contrato, curva };
export const GLYPHS = {
  divan:'<path d="M4 27H36V31H4ZM6 27Q6 17 12 17Q15 17 17 24L36 25V27M7 31V35M33 31V35M22 6H36M22 11H33M22 16H35"/>',
  ruido:'<path d="M13 5H27V35H13ZM13 5L22 9V33L13 35M5 14L9 16M4 21H9M5 28L9 26M31 16L35 14M31 21H36M31 26L35 28"/>',
  espejo:'<path d="M13 7H27V32H13ZM13 9L4 6V34L13 30M27 9L36 6V34L27 30M17 14L22 12M17 19L24 16"/>',
  errores:'<circle cx="17" cy="17" r="11"/><path d="M25 25L35 35M12 17H22M17 12V22"/>',
  sello:'<path d="M20 4C15 4 14 9 17 13L18 20H9V28H31V20H22L23 13C26 9 25 4 20 4ZM7 34H33"/>',
  horario:'<path d="M8 8H32V36H8ZM16 8V4H24V8M12 15H22M12 20H22M12 25H22M12 30H22M26 15H28M26 20H28M26 25H28M26 30H28"/>',
  papel:'<path d="M5 5V35M20 5V35M35 5V35M20 13A5 5 0 0 0 20 23M20 15.500A5 5 0 0 1 20 25.500M5 10A4 4 0 0 1 5 18M35 10A4 4 0 0 0 35 18"/>',
  libro:'<path d="M20 9Q12 5 4 8V32Q12 29 20 33Q28 29 36 32V8Q28 5 20 9ZM20 9V33M8 14L16 14.500M8 19L16 19.500"/>',
  telefono:'<path d="M5 14Q5 7 20 7T35 14V18H28V14H12V18H5ZM12 18L8 33H32L28 18"/><circle cx="20" cy="24" r="5"/>',
  contrato:'<path d="M9 4H31V36H9ZM13 11H27M13 16H27M13 21H22M13 30Q16 25 18 29T23 28L27 26"/>',
  curva:'<path d="M5 5V35H36M8 10L13 9 16 16 20 14 23 23 27 21 31 30 35 31"/>',
};
