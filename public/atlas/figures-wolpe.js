// Escenas de la desensibilización sistemática (Wolpe). Casos y cifras de sus libros de 1958 y 1969 y del artículo de 1961.
// A pantalla completa: gatos, peldanos, fachada, sesion y aula. Con objetos recortados: las demás.
// - Gatos: la jaula y los cuartos (1958, pp. 48-67). - Antagonistas: los músculos de la rodilla (Sherrington, 1906).
// - Respuestas: cinco frenos de la ansiedad (1958). - Relajacion: seis lecciones sobre la lámina de Vesalio (1961, pp. 191-192).
// - Lista: veinte miedos que se ordenan (1969, pp. 109-111). - Peldanos: la jerarquía de la señorita C. (pp. 116-118).
// - Fachada: el paradigma, fig. 1 (pp. 96-98). - Sesion: la del doctor B., con sus pausas (1961, pp. 194-195).
// - Campo: el dibujo de la señora C. (1969, pp. 240-243). - Aula: caso 9 (pp. 164-165). - Curvas: pp. 132-138 y resultados.
import { calm, clamp, credit, esc, live, mix, random, smooth } from './figures.js';
import { L, hand, photo, prop, story, wide } from './figures-tablero.js';

const put = (left, top, width, more = '') => `style="inset:auto;left:${left}%;top:${top}%;width:${width}%;height:auto;${more}"`;
const free = (name, inside, more = '') => `<div class="fig-stage is-free"><div class="fig-sheet fig-${name}" ${more}>${inside}</div></div>`;
const on = (nodes, test) => nodes.forEach((node, i) => { node.dataset.on = Boolean(test(node, i)); });
const t = (pair) => esc(L(pair)).replace(/\|/g, '<br>');
// Una fila de cosas que pasan una detrás de otra; stop() la corta al cambiar de paso.
const timeline = () => { let list = []; return { stop(){ list.forEach(clearTimeout); list = []; }, at(ms, run){ if (calm.matches) run(); else list.push(setTimeout(run, ms)); } }; };
const button = (key, pair, main) => `<button type="button" ${main ? 'class="is-main"' : ''} data-do="${key}">${t(pair)}</button>`;

/* ---- Gatos: la jaula y los cuartos ---- */
const ROOMS = [ // dónde come: x y ancho del gato, luz; del pasillo al laboratorio
  { x:47, y:92, w:25, light:.92, name:['el pasillo', 'the passage'] }, { x:67, y:85.500, w:15, light:.98, name:['cuarto D', 'room D'], label:[73, 32] }, { x:55.500, y:79, w:8.6, light:.8, name:['cuarto C', 'room C'], label:[61, 20] }, { x:47.300, y:76.300, w:5.6, light:.66, name:['cuarto B', 'room B'], label:[51.500, 32] }, { x:41.300, y:74, w:4, light:.5, name:['cuarto A:|el laboratorio', 'room A:|the laboratory'], label:[42.500, 38.500] },
];
const CATS = [
  [['Tampoco come si la carne se la dejan caer delante de la boca.', 'It will not eat even if the meat is dropped right in front of its mouth.'], 'W58 52'],
  [['El cuarto D estaba en la azotea: encalado, con mucha luz. Era el que menos se parecía al laboratorio.', 'Room D was on the roof: whitewashed, very bright. It was the one least like the laboratory.'], 'W58 53'],
  [['Por eso los miedos pueden durar años sin que vuelva a pasar nada malo.', 'That is why fears can last for years without anything bad happening again.'], 'W58 63, 67'],
  [['Cada gato empezó en un sitio distinto: uno ya comía en el laboratorio y otro, solo en el pasillo.', 'Each cat started in a different place: one could already eat in the laboratory, another only in the passage.'], 'W58 56-57'],
  [['La primera vez, un gato tardó 40 segundos en comer. Al final tardaba 2.', 'The first time, one cat took 40 seconds to eat. In the end it took 2.'], 'W58 59'],
];
function gatos(ctx, cfg){
  const line = timeline(); let place = 0;
  const scene = story(ctx, 'gatos', ctx.get(cfg.module), {
    tales:CATS, wide:true,
    stage:wide(ctx, 'cats', `<div data-at="0 2">${photo(ctx, cfg.image, [1672, 941])}</div><div data-at="4">${photo(ctx, 'jaula-come', [1672, 941])}</div>
      <div data-at="1 3" class="fig-corridor">${photo(ctx, 'pasillo', [1672, 941])}${ROOMS.map((room, i) => room.label ? `<p class="fig-hand fig-door" data-door="${i}" style="left:${room.label[0]}%;top:${room.label[1]}%"><b>${t(room.name)}</b><span style="--f:${i}">${t(['miedo', 'fear'])}</span></p>` : '').join('')}<i class="fig-shade"></i>${prop(ctx, 'gato-come', [1395, 633])}</div>
      <svg class="fig-relief" data-at="2" viewBox="0 0 400 150" aria-hidden="true"><path class="is-axis" d="M6 8V128H394"/>${[0, 1, 2].map((i) => `<path pathLength="1" style="--i:${i}" d="M${12 + i * 128} 126C${30 + i * 128} 126 ${30 + i * 128} ${28 - i * 2} ${54 + i * 128} ${26 - i * 2}L${90 + i * 128} ${26 - i * 2}C${98 + i * 128} ${26 - i * 2} ${98 + i * 128} 126 ${112 + i * 128} 126"/>`).join('')}</svg>
      ${hand(['ansiedad', 'anxiety'], 'data-at="2" style="left:49%;top:25%"')}${hand(['lo sacan: alivio', 'taken out: relief'], 'data-at="2" style="left:59%;top:25%"')}`, 'style="--py:.86;--px:0"'),
    actions:(now) => now === 3 ? button('next', place < ROOMS.length - 1 ? ['Pasar al cuarto siguiente', 'Go to the next room'] : ['Volver al pasillo', 'Back to the passage'], true) : '',
    act(_, api){ line.stop(); move(place < ROOMS.length - 1 ? place + 1 : 0); api.buttons(); },
    show(to){ line.stop(); on(scene.all('[data-at]'), (node) => node.dataset.at.split(' ').includes(String(to))); hall.dataset.view = to === 3 ? 'feed' : 'fear'; if (to === 3) move(0); },
  });
  const hall = scene.$('.fig-corridor'), cat = scene.$('.fig-corridor .fig-prop:not(.is-photo)'), shade = scene.$('.fig-shade'), doors = scene.all('.fig-door');
  function move(to){ place = to; const { x, y, w, light } = ROOMS[to]; Object.assign(cat.style, { left:`${x}%`, bottom:`${100 - y}%`, width:`${w}%`, filter:`brightness(${light}) saturate(.8)` }); Object.assign(shade.style, { left:`${x + w * .04}%`, bottom:`${100 - y - w * .05}%`, width:`${w * .92}%` }); on(doors, (node) => Number(node.dataset.door) === to); doors.forEach((node) => { node.dataset.past = Number(node.dataset.door) < to; }); }
  move(0); scene.go(0);
}

/* ---- Antagonistas: los dos lados de la rodilla ---- */
const FRONT = 'M37 13C41 9 45 9 48 14C50 20 50.500 27 49.500 33C48 40 45 45 41.500 48C38 50.500 34 51 31.500 50C29 46 27 41 27 36C28 28 31 21 34 17Z', BACK = 'M53 22C56 20 60 20 62 23C61.500 30 60.500 36 58 40C54 45 50.500 48 49 54C46 52 43 50 41.500 50C46 44 50 36 51.500 29Z';
const PULL = [
  [['«La excitación refleja de los flexores se acompaña de la inhibición refleja de los extensores».', '“The reflex excitation of the flexor muscles is accompanied by reflex inhibition of the antagonistic extensor muscles.”'], 'SH 89'],
  [['«Si se logra que una respuesta antagónica de la ansiedad ocurra ante lo que la provoca…».', '“If a response antagonistic to anxiety can be made to occur in the presence of anxiety-evoking stimuli…”'], 'W58 71'],
  [['El efecto de la relajación «solo podrá contrarrestar respuestas de ansiedad relativamente débiles».', 'The effects of relaxation “will be able to counteract only relatively weak anxiety responses.”'], 'W69 96'],
  [['«…el vínculo entre esos estímulos y las respuestas de ansiedad se debilitará».', '“…the bond between these stimuli and the anxiety responses will be weakened.”'], 'W58 71'],
  [['Wolpe vio bajar el pulso 30 latidos o más en pocos minutos.', 'Wolpe saw the pulse rate drop 30 beats or more in a few minutes.'], 'W58 72'],
];
const TRACES = [ // nombre de cada trazo y su forma: s va de 0 a 1 (un ciclo)
  [[['flexores', 'flexors'], 'red', (s) => bump(s)], [['extensores', 'extensors'], 'pale', (s) => 1 - bump(s) * .86]],
  [[['relajación', 'relaxation'], 'red', (s) => bump(s)], [['ansiedad', 'anxiety'], 'pale', (s) => 1 - bump(s) * .86]],
  [[['comer', 'eating'], 'red', (s) => s < .5 ? .08 : mix(.08, .95, smooth(clamp((s - .5) * 6)))], [['miedo', 'fear'], 'pale', (s) => s < .5 ? .95 : mix(.95, .08, smooth(clamp((s - .5) * 6)))]],
  [[['relajación', 'relaxation'], 'red', (s) => .8 * bump((s * 5) % 1)], [['ansiedad', 'anxiety'], 'pale', (s) => (1 - Math.min(4, Math.floor(s * 5)) * .235) * tent((s * 5) % 1)]],
  [[['relajación', 'relaxation'], 'red', (s) => smooth(clamp(s * 1.6))], [['pulso', 'pulse'], 'pulse', null]],
];
const bump = (s) => smooth(clamp((s - .2) * 7)) * (1 - smooth(clamp((s - .68) * 7))), tent = (s) => smooth(clamp(s * 5)) * (1 - smooth(clamp((s - .5) * 4)));
function antagonistas(ctx, cfg){
  let step = 0, since = 0;
  const scene = story(ctx, 'antagonistas', ctx.get(cfg.module), {
    tales:PULL,
    stage:free('leg', `${prop(ctx, cfg.image, [980, 1498], put(0, 0, 49))}<svg class="fig-muscles" viewBox="0 0 100 153" preserveAspectRatio="none" aria-hidden="true"><g transform="scale(1 1.53)"><path data-side="front" d="${FRONT}"/><path data-side="back" d="${BACK}"/></g></svg><canvas aria-hidden="true"></canvas>${credit(ctx)}`),
    show(to){ step = to; since = performance.now(); scene.root.dataset.step = to; sheet.dataset.view = to; refresh?.(true); },
  });
  const sheet = scene.$('.fig-leg'), front = scene.$('[data-side="front"]'), back = scene.$('[data-side="back"]'); let refresh = null;
  const start = live(sheet, scene.$('canvas'), (pen, w, h, now) => { // dos trazos blancos sobre negro, como los del papel ahumado de Sherrington
    const x0 = w * .55, x1 = w * .985, span = x1 - x0, lap = [7, 7, 9, 12, 9][step] * 1000, turn = (performance.now() - since) / lap, s = calm.matches ? .999 : clamp(step ? turn : turn % 1.2), names = TRACES[step];
    pen.lineCap = 'round'; pen.lineJoin = 'round';
    names.forEach(([name, tone, value], i) => {
      const base = h * (i ? .84 : .41), tall = h * .25;
      pen.fillStyle = tone === 'red' ? '#ee8264' : '#f3ead9'; pen.font = `600 ${w * .043}px Caveat`; pen.fillText(L(name), x0, base - tall - h * .025);
      pen.strokeStyle = 'rgba(243,234,217,.25)'; pen.lineWidth = 1; pen.beginPath(); pen.moveTo(x0, base + 6); pen.lineTo(x1, base + 6); pen.stroke();
      pen.strokeStyle = pen.fillStyle; pen.lineWidth = Math.max(2, w * .0042); pen.beginPath();
      const N = 420; for (let k = 0; k <= N * s; k++){ const u = k / N; let y; if (value) y = value(u); else { const beat = 15 * u - 5 * u * u, f = beat % 1; y = .2 + (f < .1 ? Math.sin(f / .1 * Math.PI) * .7 : f < .18 ? -Math.sin((f - .1) / .08 * Math.PI) * .18 : 0); } pen[k ? 'lineTo' : 'moveTo'](x0 + span * u, base - tall * y); } pen.stroke();
      if (step === 0){ const v = value(calm.matches ? .45 : s); (i ? front : back).style.setProperty('--v', v.toFixed(3)); }
    });
    if (step === 2){ pen.strokeStyle = 'rgba(243,234,217,.4)'; pen.setLineDash([4, 6]); pen.beginPath(); pen.moveTo(x0 + span / 2, h * .1); pen.lineTo(x0 + span / 2, h * .9); pen.stroke(); pen.setLineDash([]); pen.fillStyle = '#f3ead9'; pen.font = `600 ${w * .034}px Caveat`; pen.textAlign = 'center'; pen.fillText(L(['en la jaula', 'in the cage']), x0 + span * .25, h * .955); pen.fillText(L(['lejos de ella', 'away from it']), x0 + span * .75, h * .955); pen.textAlign = 'left'; }
  });
  refresh = start; document.fonts?.load('600 40px Caveat').then(() => start(true));
  scene.go(0);
}

/* ---- Respuestas que frenan la ansiedad ---- */
const BRAKES = [
  [['«Mientras el niño come, el objeto se acerca lentamente a la mesa».', '“While the child is eating, the object is slowly brought nearer to the table.”'], 'W69 5'],
  [['«Estos miedos se pueden superar si se les opone otra emoción más fuerte».', '“These fears can be overcome if they are opposed by another, stronger emotion.”'], 'W58 116'],
  [['La persona hace solo lo que le apetezca y no tiene que cumplir ninguna meta. Forzarse puede aumentar la inhibición.', 'The person does only what they feel like doing and has no goal to reach. Forcing it may extend the inhibition.'], 'W58 130-131'],
  [['Fuera de la consulta cuesta más usarla: hay que poder relajarse en plena situación.', 'It is harder to use outside the consulting room: one has to be able to relax in the middle of the situation.'], 'W58 114, 135-137'],
  [['El aturdimiento duraba muy poco. Se repetía varias veces, cada tres minutos más o menos.', 'It produced a very brief stupor. It was repeated several times, about every three minutes.'], 'W58 166'],
];
const NOTES = [
  [['pan con leche|y un caramelo', 'bread and milk|and some candy'], ['lo que teme,|cada vez más cerca', 'what they fear,|closer each time']],
  [['«me ha devuelto|dinero de menos»', '“you gave me|short change”'], ['«este jersey|tiene un agujero»', '“this sweater|has a hole in it”'], ['«perdone,|estaba yo antes»', '“excuse me,|I was first”']],
  [['sin prisa', 'no hurry'], ['solo mientras|sea agradable', 'only while|it feels pleasant']],
  [['contra cualquier|ansiedad', 'against any|anxiety'], ['la base|del método', 'the basis|of the method']],
  [['70 % CO₂|30 % oxígeno', '70% CO₂|30% oxygen'], ['una sola|inhalación', 'a single|inhalation']],
];
const THINGS = [['resp-plato', [864, 1487], put(3, 0, 52)], ['resp-monedas', [1460, 864], put(0, 38, 74)], ['resp-cama', [701, 1248], put(5, 2, 48)], ['resp-sillon', [1258, 1153], put(0, 16, 72)], ['resp-mascara', [1032, 1290], put(0, 5, 62)]];
function respuestas(ctx, cfg){
  const scene = story(ctx, 'respuestas', ctx.get(cfg.module), {
    tales:BRAKES,
    stage:free('brakes', `${THINGS.map(([name, size, more], i) => `<div class="fig-brake is-b${i}" data-at="${i}">${prop(ctx, name, size, more)}${NOTES[i].map((pair, k) => hand(pair, `style="--i:${k}"`)).join('')}</div>`).join('')}${credit(ctx)}`),
    show(to){ on(scene.all('[data-at]'), (_, i) => i === to); },
  });
  scene.go(0);
}

/* ---- Relajación: la lupa recorre la lámina ---- */
const ZONES = [ // x, y (% de la lámina), aumento, qué hacer, lección
  [24, 21, 1.9, ['agarra el brazo|del sillón…|y suelta', 'grip the arm|of the chair…|and let go']], [55, 10.500, 2.7, ['separa un poco|los labios', 'let the lips|part slightly']], [57, 16, 2.7, ['la lengua contra|los dientes de abajo', 'tongue against|the lower teeth']], [61, 23, 2.2, ['deja caer|los hombros', 'let the shoulders|drop']], [62, 35.500, 1.8, ['suelta el aire', 'breathe out']], [62, 66, 1.6, ['afloja muslos|y piernas', 'loosen thighs|and legs']],
];
const LESSONS = [
  [['«Siga intentando ir cada vez más lejos en la dirección contraria, más allá del punto que le parezca el último».', '“Keep trying to go further and further in the negative direction” and “try to go beyond what seems to you to be the furthest point.”'], 'W61 191'],
  [['Con la boca cerrada a la fuerza no se pueden relajar los músculos de masticar.', '“The masseters cannot be relaxed if the mouth is kept resolutely closed.”'], 'W61 192'],
  [['Las tres cosas se aprenden en la misma sesión.', 'All three are learned in the same session.'], 'W61 192'],
  [['Mientras tanto, en las mismas sesiones, se va construyendo la jerarquía de miedos.', 'Meanwhile, in the same sessions, the hierarchy of fears is being built.'], 'W61 192'],
  [['A muchos pacientes les ayuda acompasar los demás músculos con la salida del aire.', 'Many patients find it helpful to coordinate the other muscles with breathing out.'], 'W61 192'],
  [['En 1969 pedía dos ratos de quince minutos al día.', 'In 1969 he asked for two fifteen-minute periods a day.'], 'W69 100'],
];
function relajacion(ctx, cfg){
  const scene = story(ctx, 'relajacion', ctx.get(cfg.module), {
    tales:LESSONS,
    stage:free('plate', `<div class="fig-page">${prop(ctx, cfg.image, [1060, 1868])}</div><div class="fig-lens"><div class="fig-glass">${prop(ctx, cfg.image, [1060, 1868])}</div>${prop(ctx, 'lupa', [1107, 1100])}</div>${ZONES.map((zone, i) => hand(zone[3], `data-at="${i}"`)).join('')}`),
    show(to){ on(scene.all('[data-at]'), (_, i) => i === to); aim(...ZONES[to]); },
  });
  const plate = scene.$('.fig-plate'), page = scene.$('.fig-page');
  function aim(x, y, zoom){ Object.entries({ x, y, zoom }).forEach(([key, value]) => plate.style.setProperty(`--${key}`, value)); }
  let held = false; const follow = (event) => { const box = page.getBoundingClientRect(); aim(clamp((event.clientX - box.left) / box.width * 100, 4, 96), clamp((event.clientY - box.top) / box.height * 100, 4, 96), ZONES[scene.now][2]); };
  plate.addEventListener('pointerdown', (event) => { if (event.pointerType === 'touch') return; held = true; plate.dataset.held = true; event.preventDefault(); follow(event); });
  addEventListener('pointermove', (event) => { if (held) follow(event); }); addEventListener('pointerup', () => { held = false; delete plate.dataset.held; });
  scene.go(0);
}

/* ---- La lista de miedos ---- */
const FEARS = [ // en el orden de la paciente: texto y grupo
  [['las alturas', 'high altitudes'], 'A'], [['los ascensores', 'elevators'], 'B'], [['sitios llenos', 'crowded places'], 'B'], [['la iglesia', 'church'], 'B'], [['oscuridad: el cine', 'darkness: movies'], 'B'], [['estar a solas', 'being alone'], 'C'], [['un embarazo', 'pregnancy'], 'E'], [['andar lejos', 'walking any distance'], 'C'], [['la muerte', 'death'], 'E'], [['los accidentes', 'accidents'], 'E'],
  [['el fuego', 'fire'], 'E'], [['desmayarse', 'fainting'], 'D'], [['caer hacia atrás', 'falling back'], 'D'], [['las inyecciones', 'injections'], 'D'], [['las medicinas', 'medications'], 'D'], [['lo desconocido', 'the unknown'], 'E'], [['perder la razón', 'losing my mind'], 'E'], [['puertas cerradas', 'locked doors'], 'B'], [['las atracciones', 'park rides'], 'A'], [['escaleras empinadas', 'steep stairways'], 'A'],
];
const TAPES = ['pieza-tira1', 'pieza-tira2', 'pieza-tira3', 'pieza-tira4'];
const GROUPS = { A:[0, 9, ['alturas', 'heights']], B:[34, 9, ['encierro', 'confinement']], C:[0, 47, ['lejos o a solas', 'far or alone']], D:[68, 9, ['enfermedad', 'illness']], E:[34, 66, ['base objetiva', 'objective basis']] };
const SORTED = [
  [['«Este listado se reproduce tal como lo presentó la paciente».', '“This list is reproduced exactly as the patient presented it.”'], 'W69 109'],
  [['«Con una pequeña aclaración de la paciente» bastó para agruparlos.', '“With the help of a little clarification from the patient” the items were sorted.'], 'W69 109-110'],
  [['Le asustaba lo desconocido porque lo unía a la muerte, y perder la razón por lo raro de sus sensaciones.', 'She feared the unknown because she tied it to death, and losing her mind because of how strange her sensations felt.'], 'W69 110'],
  [['Wolpe preguntó a 25 alumnos cómo seguirían. Casi todos habrían ordenado ascensores, iglesias y cines. Es el error típico.', 'Wolpe asked 25 trainees how they would go on. Most would have ranked elevators, churches and movies. That is the typical mistake.'], 'W69 111'],
  [['El cuarto más pequeño medía cuatro pies de lado, algo más de un metro.', 'The smallest room was four feet square.'], 'W69 111'],
];
function lista(ctx, cfg){
  const next = random(11), mess = FEARS.map((_, i) => [i % 2 ? 51 : 14, 4 + Math.floor(i / 2) * 9.300, (next() - .5) * 7, (next() - .5) * 7]);
  const clock = (x, y, angle) => `<g transform="translate(${x} ${y})"><circle r="17"/><path class="is-slice" d="M0 0V-13A13 13 0 ${angle > 180 ? 1 : 0} 1 ${(Math.sin(angle * Math.PI / 180) * 13).toFixed(1)} ${(-Math.cos(angle * Math.PI / 180) * 13).toFixed(1)}Z"/><path d="M0 0V-13"/></g>`;
  const scene = story(ctx, 'lista', ctx.get(cfg.module), {
    tales:SORTED,
    stage:free('strips', `${FEARS.map(([pair, group], i) => `<p class="fig-hand fig-strip" data-group="${group}" style="--tira:url(/assets/escenas/${ctx.modelId}/${TAPES[i % 4]}-m.webp);--d:${i * 28}ms">${t(pair)}</p>`).join('')}
      ${Object.entries(GROUPS).map(([key, [x, y, pair]]) => hand(pair, `data-name="${key}" style="left:${x + 2}%;top:${y - 7.500}%"`, 'is-group')).join('')}
      <svg class="fig-rooms" viewBox="0 0 600 420" aria-hidden="true"><defs><filter id="fig-chalk"><feTurbulence baseFrequency=".035" numOctaves="3" seed="8"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></defs><g filter="url(#fig-chalk)"><g data-at="3"><rect x="70" y="120" width="150" height="150"/><path d="M70 296H220M70 290V302M220 290V302"/><g transform="translate(440 195) scale(4.300)" stroke-width=".7"><circle r="17"/><path d="M0 0V-12M0 0L9 5"/></g></g>
        <g data-at="4">${[150, 118, 88, 62, 40].reduce(([html, x], size) => [`${html}<rect x="${x}" y="${190 - size}" width="${size}" height="${size}"/>`, x + size + 26], ['', 14])[0]}${[45, 100, 165, 240, 320].map((angle, i) => `<rect x="${30 + i * 114}" y="290" width="40" height="40"/>${clock(92 + i * 114, 311, angle)}`).join('')}</g></g></svg>
      ${hand(['el tamaño del sitio', 'the size of the place'], 'data-at="3" style="left:10%;top:70%"')}${hand(['el tiempo dentro', 'the time inside'], 'data-at="3" style="left:62%;top:70%"')}${hand(['1. el mismo tiempo, un cuarto cada vez más pequeño', '1. the same time, a smaller and smaller room'], 'data-at="4" style="left:3%;top:3%"')}${hand(['2. el cuarto más pequeño, cada vez más tiempo', '2. the smallest room, longer and longer'], 'data-at="4" style="left:3%;top:49%"')}`),
    show(to){ sheet.dataset.view = to; on(scene.all('[data-at]'), (node) => Number(node.dataset.at) === to); const count = {}; strips.forEach((strip, i) => { const key = FEARS[i][1], n = count[key] = (count[key] ?? -1) + 1, [gx, gy] = GROUPS[key]; let x, y, turn; if (!to) [x, y, , turn] = mess[i]; else if (key === 'E'){ x = [17, 51][n % 2]; y = gy + Math.floor(n / 2) * 9; turn = mess[i][3] * .2; } else { x = gx; y = gy + n * 9; turn = mess[i][3] * .2; } if (!to) x += mess[i][2]; Object.assign(strip.style, { left:`${x}%`, top:`${y}%`, transform:`rotate(${turn}deg)` }); }); },
  });
  const sheet = scene.$('.fig-strips'), strips = scene.all('.fig-strip');
  scene.go(0);
}

/* ---- Los peldaños del examen ---- */
const EXAMS = [['un mes antes', 'a month before'], ['dos semanas antes', 'two weeks before'], ['una semana antes', 'a week before'], ['cinco días antes', 'five days before'], ['cuatro días antes', 'four days before'], ['tres días antes', 'three days before'], ['dos días antes', 'two days before'], ['un día antes', 'one day before'], ['la noche antes', 'the night before'], ['la hoja, boca abajo delante de ella', 'the paper lies face down before her'], ['esperar a que repartan las hojas', 'awaiting the papers'], ['ante la puerta cerrada del aula', 'before the unopened doors of the room'], ['escribir las respuestas', 'answering the paper'], ['el día del examen, camino de la universidad', 'on the way to the university on the day']];
const TREADS = [98.300, 92.300, 86.600, 81.300, 76.300, 71.800, 67.300, 63.200, 59.200, 55.400, 52, 48.700, 45.500, 42.500];
const RANKS = [
  [['«Piense en la peor ansiedad que haya sentido o que pueda imaginar, y póngale un 100».', '“Think of the worst anxiety you have ever experienced, or can imagine experiencing, and assign to this the number 100.”'], 'W69 116'],
  [['Lo que más le asustaba no era responder el examen, sino ir de camino.', 'What frightened her most was not answering the paper but being on her way there.'], 'W69 117'],
  [['Si un escalón vale 40 y el siguiente 10, «hay una necesidad evidente de escalones intermedios».', 'If one item were 40 and the next 10, “there would be an obvious need for intervening items.”'], 'W69 116-117'],
  [['En la primera sesión imaginó el escalón más bajo tres veces. Cada vez le inquietó menos.', 'In the first session she imagined the lowest step three times. Each time it disturbed her less.'], 'W69 126-129'],
  [['Había otras tres jerarquías: que la miraran, que la despreciaran y ver discutir a otros.', 'There were three other hierarchies: being watched, being slighted and seeing others quarrel.'], 'W69 117-118'],
];
function peldanos(ctx, cfg){
  const line = timeline(); let done = 0;
  const scene = story(ctx, 'peldanos', ctx.get(cfg.module), {
    tales:RANKS, wide:true,
    stage:wide(ctx, 'stairs', `${photo(ctx, cfg.image, [1672, 941])}<i class="fig-lamp"></i>${EXAMS.map((pair, i) => { const top = TREADS[Math.min(13, i + 1)], low = TREADS[i]; return `<p class="fig-hand fig-tread" data-tread="${i}" style="top:${i === 13 ? 36.300 : top}%;height:${i === 13 ? 6 : (low - top).toFixed(2)}%;--size:${i === 13 ? 2.1 : ((low - top) * .5).toFixed(2)}">${t(pair)}</p>`; }).join('')}
      <div class="fig-suds"><i></i>${[100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0].map((n) => `<span style="top:${100 - n}%" data-n="${n}">${n}</span>`).join('')}<b></b></div>
      ${hand(['la peor ansiedad|que puedo imaginar', 'the worst anxiety|I can imagine'], 'data-at="0" style="left:50%;top:7%"')}${hand(['calma absoluta', 'absolute calm'], 'data-at="0" style="left:50%;top:90%"')}${hand(['aquí faltan|escalones', 'steps are|missing here'], 'data-at="2" style="left:50%;top:65%"')}`, 'style="--py:.5;--px:0"'),
    actions:(now) => now === 3 ? button('up', done < 14 ? ['Imaginar este escalón', 'Imagine this step'] : ['Empezar otra vez', 'Start again'], true) : '',
    act(_, api){ line.stop(); done = done < 14 ? done + 1 : 0; paint(); api.buttons(); },
    show(to){ line.stop(); sheet.dataset.view = to; on(scene.all('[data-at]'), (node) => Number(node.dataset.at) === to); done = to === 4 ? 14 : 0; paint(); if (to === 3) [1, 2, 3].forEach((n) => line.at(n * 1500, () => { if (calm.matches) return; done = n; paint(); })); },
  });
  const sheet = scene.$('.fig-stairs'), steps = scene.all('.fig-tread');
  function paint(){ steps.forEach((step, i) => { step.dataset.state = scene.now < 3 ? 'plain' : i < done ? 'calm' : i === done ? 'now' : 'later'; }); }
  scene.go(0);
}

/* ---- La fachada: diez pisos, de una a diez unidades ---- */
const FLOORS = [
  [['Es el ejemplo del propio Wolpe: el segundo piso da una unidad y el tercero, dos.', 'It is Wolpe’s own example: the second floor gives one unit and the third, two.'], 'W69 97'],
  [['«Si la ansiedad es débil, disminuye de una presentación a la siguiente hasta que no queda ninguna».', '“From one presentation of the stimulus to the next the amount of anxiety is diminished until at last there is none whatsoever.”'], 'W69 97'],
  [['El tercer piso no se ha tocado y, aun así, ahora vale una unidad.', 'The third floor has not been touched and yet it is now worth one unit.'], 'W69 97-98'],
  [['El cambio no es pasajero. «Es duradero».', 'These decrements “are not transient but lasting.”'], 'W69 98'],
  [['«Se puede presentar muchas veces […] sin que la ansiedad disminuya lo más mínimo».', '“May be presented many times to the relaxed patient without the strength of anxiety diminishing in the least.”'], 'W69 96'],
];
function fachada(ctx, cfg){
  const line = timeline(); let units = [], active = -1;
  const scene = story(ctx, 'fachada', ctx.get(cfg.module), {
    tales:FLOORS, wide:true,
    stage:wide(ctx, 'facade', `${photo(ctx, cfg.image, [1672, 941])}${Array.from({ length:10 }, (_, i) => `<div class="fig-floor" data-floor="${i}" style="top:${(82.350 - i * 8.240).toFixed(2)}%"><b></b>${[61.850, 67.900, 73.950, 80, 86.050].map((x) => `<i style="left:${x}%"></i>`).join('')}</div>`).join('')}${hand(['unidades|de ansiedad', 'units|of anxiety'], '', 'fig-units')}${hand(['', ''], '', 'fig-try')}`, 'style="--py:.5;--px:0"'),
    actions:(now) => now === 3 ? button('next', units.some(Boolean) ? ['Presentar la siguiente', 'Present the next one'] : ['Empezar otra vez', 'Start again'], true) : now === 4 ? button('hit', ['Repetir la escena', 'Repeat the scene'], true) : '',
    act(what, api){ line.stop(); if (what === 'hit') strike(tries + 1); else if (units.some(Boolean)) lower(); else { units = full(); active = 0; } paint(); api.buttons(); },
    show(to){ line.stop(); units = full(); active = -1; tries = 0; note.textContent = '';
      if (to === 1){ active = 0; line.at(1500, () => { units[0] = 0; paint(); }); }
      if (to === 2){ units[0] = 0; active = 1; line.at(1100, () => { units = units.map((n) => Math.max(0, n - 1)); paint(); }); }
      if (to === 3){ units = full().map((n) => n - 1); active = 1; for (let k = 0; k < 3; k++) line.at(1300 * (k + 1), () => { lower(); paint(); }); }
      if (to === 4){ active = 9; for (let k = 1; k < 4; k++) line.at(1300 * k, () => { strike(k); }); }
      paint(); },
  });
  const rows = scene.all('.fig-floor'), note = scene.$('.fig-try'); let tries = 0;
  const full = () => Array.from({ length:10 }, (_, i) => i + 1);
  function lower(){ units = units.map((n) => Math.max(0, n - 1)); active = units.findIndex((n) => n > 0); if (!units.some(Boolean)) active = -1; if (scene.bar.children.length) scene.buttons(); }
  function strike(n){ tries = n; note.innerHTML = t([`${n}.ª vez:|sigue en 10`, `time ${n}:|still 10`]); const row = rows[9]; row.classList.remove('is-hit'); void row.offsetWidth; row.classList.add('is-hit'); }
  function paint(){ rows.forEach((row, i) => { row.style.setProperty('--u', units[i] / 10); row.dataset.active = i === active; row.firstElementChild.textContent = units[i]; }); }
  scene.go(0);
}

/* ---- La sesión, con sus pausas ---- */
const SLIDES = [null, ['escena-esquina', 15], ['escena-gripe', 10], ['escena-correos', 15]];
const SAID = [
  [['«Si por casualidad se siente inquieto, puede avisarme levantando el índice izquierdo unos dos centímetros».', '“If by any chance, however, you feel disturbed, you will be able to indicate this to me by raising your left index finger an inch or so.”'], 'W61 194'],
  [['«Imagine que está en una esquina con mucho movimiento. Ve pasar el tráfico: coches, camiones, bicicletas y gente».', '“Imagine that you are standing at a busy street corner. You notice the traffic passing—cars, trucks, bicycles, and people.”'], 'W61 194'],
  [['«Es un día laborable. Son las 11 de la mañana y está en la cama con gripe y 39 y medio de fiebre».', '“It is a work day. It is 11 A.M. and you are lying in bed with an attack of influenza and a temperature of 103°.”'], 'W61 194'],
  [['«Está en correos y acaba de enviar un manuscrito a una revista».', '“You are at the post office and you have just sent off a manuscript to a journal.”'], 'W61 195'],
  [['Pocas personas usan la señal si la inquietud es leve. Por eso hay que preguntar.', 'Few people use the signal if the disturbance is mild. That is why one has to ask.'], 'W61 195'],
  [['Una escena demasiado fuerte, y sobre todo si dura, puede aumentar el miedo.', 'Too strong a scene, especially if prolonged, can increase the fear.'], 'W61 195'],
];
const RULES = { calm:[['No levanta el dedo.|Se pasa a la escena siguiente.', 'The finger is not raised.|On to the next scene.']], less:[['Lo levanta, pero cada vez menos ansiedad.|Se repite la misma escena.', 'It is raised, but anxiety is decreasing.|The same scene is repeated.']], same:[['Lo levanta y la ansiedad no baja.|Hace falta una escena intermedia.', 'It is raised and anxiety is not decreasing.|An intermediate scene is needed.']] };
function sesion(ctx, cfg){
  const line = timeline();
  const scene = story(ctx, 'sesion', ctx.get(cfg.module), {
    tales:SAID, wide:true,
    stage:wide(ctx, 'room', `${photo(ctx, cfg.image, [1672, 941])}${SLIDES.map((slide, i) => slide ? `<div class="fig-slide" data-slide="${i}">${photo(ctx, slide[0], [1536, 1024])}</div>` : '').join('')}<p class="fig-hand fig-count"></p>${hand(['si algo le inquieta,|levante el índice izquierdo', 'if anything disturbs you,|raise your left index finger'], 'data-at="0"', 'fig-wall')}${hand(['¿le ha inquietado|la última escena?', 'did the last scene|disturb you?'], 'data-at="4"', 'fig-wall')}<div class="fig-wall fig-rules" data-at="5">${Object.entries(RULES).map(([key, [pair]]) => hand(pair, `data-rule="${key}"`)).join('')}</div>`, 'style="--py:.42;--px:0"'),
    actions:(now) => SLIDES[now] ? button('again', ['Imaginarla otra vez', 'Imagine it again'], true) : now === 5 ? `${button('calm', ['Sin inquietud', 'No disturbance'])}${button('less', ['Va bajando', 'Decreasing'])}${button('same', ['No baja', 'Not decreasing'])}` : '',
    act(what){ line.stop(); if (what === 'again') imagine(scene.now); else rule(what); },
    show(to){ line.stop(); on(scene.all('[data-at]'), (node) => Number(node.dataset.at) === to); on(slides, () => false); count.textContent = ''; if (SLIDES[to]) imagine(to); if (to === 5) rule('calm'); },
  });
  const slides = scene.all('.fig-slide'), count = scene.$('.fig-count');
  const rule = (key) => on(scene.all('[data-rule]'), (node) => node.dataset.rule === key);
  function imagine(to){ // los segundos son los del texto; aquí pasan al triple de velocidad
    const seconds = SLIDES[to][1]; on(slides, (node) => Number(node.dataset.slide) === to); slides.forEach((node) => { node.dataset.gone = false; });
    const say = (n) => { count.textContent = L([`pausa de ${seconds} segundos · ${n}`, `pause of ${seconds} seconds · ${n}`]); };
    if (calm.matches){ count.textContent = L([`pausa de ${seconds} segundos`, `pause of ${seconds} seconds`]); return; }
    say(1); for (let n = 2; n <= seconds; n++) line.at(n * 333, () => say(n));
    line.at((seconds + 1) * 333, () => { slides.forEach((node) => { node.dataset.gone = true; }); count.textContent = L(['«Deje de imaginar esa escena y relájese»', '“Stop imagining the scene and again relax”']); });
  }
  scene.go(0);
}

/* ---- El campo cerrado de la señora C. ---- */
const FIELD = [
  [['Quedaba claro que casi cualquier escena de tráfico era demasiado para su relajación.', 'It was obvious that scenes with the merest suspicion of traffic were more than her relaxation could master.'], 'W69 240'],
  [['Lo eligió a él porque a ella le parecía una persona de confianza.', 'He was “used” because Mrs. C. regarded him as a trustworthy person.'], 'W69 240'],
  [['Era la primera señal de cambio. Wolpe se sintió seguro de que el tratamiento saldría bien.', 'This was the first evidence of change. Wolpe felt he could confidently predict success.'], 'W69 241'],
  [['A cuatro pasos hicieron falta 3 repeticiones; a seis, 3; a nueve, 2; a doce, 4.', 'Four paces took 3 presentations; six, 3; nine, 2; twelve, 4.'], 'W69 242'],
  [['Al final estaba «completamente tranquila en todas las situaciones normales de tráfico».', 'In the end she was “completely at ease in all normal traffic situations.”'], 'W69 242-243, 248'],
];
const MOVES = [ // recorrido del coche rojo, en manzanas; lo que se anota; si hay ansiedad
  [[0, null]], [[0, null]],
  [[.5, ['media manzana: nada', 'half a block: nothing']], [1, ['una manzana: nada', 'one block: nothing']], [1.25, ['una y cuarto: ansiedad', 'one and a quarter: anxiety'], true], [1.02, ['una y dos pasos:|a la 4.ª vez, nada', 'one and two paces:|gone by the 4th time']]],
  [[1.125, ['sesión 6: a 7/8 de manzana', 'session 6: 7/8 of a block away']], [1.500, ['sesión 7: a media manzana', 'session 7: half a block away']], [1.625, ['sesión 8: a 3/8 de manzana', 'session 8: 3/8 of a block away']], [1.980, ['sesión 10: a dos yardas', 'session 10: two yards away']]],
  [[0, null]],
];
function campo(ctx, cfg){
  const line = timeline();
  const scene = story(ctx, 'campo', ctx.get(cfg.module), {
    tales:FIELD,
    stage:free('field', `${prop(ctx, cfg.image, [1399, 1041])}<svg viewBox="0 0 1000 744" aria-hidden="true"><defs><filter id="fig-pencil"><feTurbulence baseFrequency=".04" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.500"/></filter></defs><g filter="url(#fig-pencil)">
        <g data-at="1 2 3"><path d="M282 92H806V622H280Z"/><path d="M284 95L804 90M803 95L808 619"/><path class="is-thin" d="M282 668H806M282 658V678M544 660V676M806 658V678"/></g>
        <g data-at="4"><path d="M282 92H806V622H280Z M60 318H948M60 402H948"/><path d="M500 60V318M584 60V318M500 402V700M584 402V700"/><path class="is-thin" d="M80 360H480M604 360H930"/><circle cx="542" cy="360" r="17" class="is-stop"/></g></g></svg>
      ${hand(['dos manzanas (200 yardas)', 'two blocks (200 yards)'], 'data-at="1 2 3" style="left:42%;top:91%"')}${hand(['ella', 'she'], 'data-at="1" style="left:33%;top:70%"')}${hand(['el Dr. G.', 'Dr. G.'], 'data-at="1" style="left:69%;top:70%"')}
      ${hand(['excursión en coche|dentro de 4 horas', 'a drive in the country|in 4 hours’ time'], 'data-at="0" style="left:18%;top:18%"', 'is-big')}${hand(['ansiedad, y no baja:', 'anxiety, and it does not go down:'], 'data-at="0" style="left:18%;top:46%"')}<ol class="fig-tally" data-at="0">${[1, 2, 3, 4, 5].map((n) => `<li style="--i:${n}"></li>`).join('')}</ol>
      ${hand(['carretera pública', 'public highway'], 'data-at="4" style="left:7%;top:35%"')}${hand(['', ''], '', 'fig-log')}
      <img class="fig-car is-blue" src="/assets/escenas/${ctx.modelId}/pieza-coche-azul-m.webp" alt="" width="371" height="967" loading="lazy"><img class="fig-car is-red" src="/assets/escenas/${ctx.modelId}/pieza-coche-rojo-m.webp" alt="" width="376" height="965" loading="lazy">${credit(ctx)}`),
    actions:(now) => now === 2 || now === 3 ? button('again', ['Repetir el recorrido', 'Repeat the approach'], true) : '',
    act(){ line.stop(); drive(scene.now); },
    show(to){ line.stop(); field.dataset.view = to; on(scene.all('[data-at]'), (node) => node.dataset.at.split(' ').includes(String(to))); drive(to); },
  });
  const field = scene.$('.fig-field'), red = scene.$('.is-red'), log = scene.$('.fig-log');
  function drive(to){ const list = MOVES[to]; log.innerHTML = ''; field.dataset.fear = false; if (to > 1 && to < 4) go(to === 3 ? 1.020 : 0); else red.style.left = ''; if (!list[0][1]) return;
    list.forEach(([where, note, fear], i) => line.at(500 + i * 1900, () => { go(where); field.dataset.fear = Boolean(fear); log.insertAdjacentHTML('beforeend', `<span ${fear ? 'class="is-fear"' : ''}>${t(note)}</span>`); })); }
  const go = (where) => { red.style.left = `${mix(80.600, 34.600, where / 2)}%`; };
  scene.go(0);
}

/* ---- El aula que se llena ---- */
const BANDS = [[[31, 64.500], [62, 66.500], [100, 71.500], [100, 91], [80, 86], [55, 81], [29, 77.500]], [[35, 56], [70, 57], [100, 59], [100, 71.500], [62, 66.500], [31, 64.500]], [[39, 49], [100, 49], [100, 59], [70, 57], [35, 56]], [[43, 42.500], [70, 42.200], [100, 40.500], [100, 49], [39, 49]], [[46, 37], [80, 36], [100, 34], [100, 40.500], [70, 42.200], [43, 42.500]], [[49, 32], [80, 30.500], [100, 28.500], [100, 34], [80, 36], [46, 37]], [[51, 27.500], [80, 26], [100, 23.500], [100, 28.500], [80, 30.500], [49, 32]]];
const HALL = [
  [['Ya había avisado sin querer: el primer día de la demostración estaba muy nervioso ante el grupo; al cuarto, nada.', 'He had already given a hint: on the first day of the demonstration he was very nervous in the group; by then, not at all.'], 'W69 164'],
  [['Al paciente no se le deja sufriendo: nadie más entra hasta que está cómodo.', 'The patient is not left to suffer: nobody else comes in until he is comfortable.'], 'W69 164-165'],
  [['Pasó el resto de la tarde sentado en primera fila, cómodo.', 'He “spent the remainder of the afternoon seated comfortably in the front row of the audience.”'], 'W69 165'],
  [['A una mujer que no podía alejarse de alguien de confianza, Wolpe la separó cada vez más metros en un parque, en unas diez citas.', 'With a woman who could not be far from a reliable person, Wolpe arranged increasingly distant separations in a park, over about ten meetings.'], 'W69 162-163'],
];
const FUR = [['telas parecidas|al pelo', 'materials|like fur'], ['fotos|de gatos', 'pictures|of cats'], ['un gato|de juguete', 'a toy|kitten'], ['un gatito', 'a real|kitten'], ['gatos|adultos', 'grown|cats']];
function aula(ctx, cfg){
  const line = timeline(); let people = 0;
  const scene = story(ctx, 'aula', ctx.get(cfg.module), {
    tales:HALL, wide:true,
    stage:wide(ctx, 'hall', `${photo(ctx, cfg.image, [1672, 941], 'data-dim')}${BANDS.map((band, i) => photo(ctx, cfg.image, [1672, 941], `data-band="${i}" style="clip-path:polygon(${band.map(([x, y]) => `${x}% ${y}%`).join(',')})"`)).join('')}<p class="fig-hand fig-people"></p><p class="fig-hand fig-mood"></p>${hand(['un cine del que|cuesta salir: nada', 'a movie house that is|hard to leave: nothing'], 'data-at="0" style="left:52%;top:33%"')}<ol class="fig-fur" data-at="3">${FUR.map((pair, i) => `<li class="fig-hand" style="--i:${i}">${t(pair)}</li>`).join('')}</ol>`, 'style="--py:.42;--px:0"'),
    actions:(now) => now === 1 || now === 2 ? button('more', people < 160 ? ['Entran otras veinte', 'Twenty more come in'] : ['Vaciar la sala', 'Empty the hall'], true) : '',
    act(_, api){ line.stop(); if (people < 160) enter(people + 20); else fill(20); api.buttons(); },
    show(to){ line.stop(); on(scene.all('[data-at]'), (node) => Number(node.dataset.at) === to); mood.textContent = ''; count.hidden = to === 0 || to === 3; fill([0, 20, 40, 160][to]); if (to === 1) line.at(1400, () => enter(40)); if (to === 2 && !calm.matches) for (let k = 1; k < 7; k++) line.at((k - 1) * 2300 + 600, () => enter(40 + k * 20)); if (to === 2 && calm.matches) fill(160); },
  });
  const count = scene.$('.fig-people'), mood = scene.$('.fig-mood'), bands = scene.all('[data-band]');
  function fill(n){ people = n; const rows = n === 160 ? 7 : Math.ceil(n / 20 * .875); on(bands, (_, i) => i < rows); count.textContent = L([`${n} personas`, `${n} people`]); if (scene.bar.children.length) scene.buttons(); }
  function enter(n){ fill(n); mood.dataset.tone = 'fear'; mood.textContent = L(['ansiedad', 'anxiety']); line.at(1200, () => { mood.dataset.tone = 'calm'; mood.textContent = L(['se relaja: cómodo', 'he relaxes: comfortable']); }); }
  scene.go(0);
}

/* ---- Curvas y resultados ---- */
const PLOT = { x:115, y:560, w:560, h:420 }, power = (n) => Array.from({ length:41 }, (_, i) => { const s = i / 40; return `${(PLOT.x + s * PLOT.w).toFixed(1)} ${(PLOT.y - s ** n * PLOT.h).toFixed(1)}`; }).join('L');
const COUNTED = [
  [['Un exponente cercano a 3: el último tercio del camino se lleva unas siete de cada diez repeticiones.', 'An exponent of about 3: the last third of the way takes some seven out of ten repetitions.'], 'W69 137', true],
  [['Lo que decide la forma de la curva es el tipo de fobia, no la personalidad: las dos salieron en un mismo paciente.', 'It is the type of phobia, not the personality of the patient, that determines the shape of the curve: both were found in a single patient.'], 'W69 135'],
  [['Era una mujer con terror a que la vieran vomitar. Al revés habría tenido que subir las dos cuestas a la vez.', 'She was a woman with a dread of being seen vomiting. The other way round, she would have had to climb both steep slopes at once.'], 'W69 138'],
  [['Hicieron falta 11 sesiones de media por miedo. De 20 pacientes con seguimiento, ninguno recayó.', 'It took an average of 11 sessions per fear. Of 20 patients followed up, none relapsed.'], 'W61 197-202'],
  [['Antes de empezar solo podían tocarla 2 de los 13 y 1 de los 11. Aprender a relajarse, por sí solo, no cambió nada.', 'Before starting, only 2 of the 13 and 1 of the 11 could touch it. Learning to relax, on its own, changed nothing.'], 'LL 522-524'],
];
function curvas(ctx, cfg){
  const dots = (x, y, n, cols, tone, size = 13, gap = 32) => Array.from({ length:n }, (_, i) => `<circle class="is-${tone(i)}" style="--i:${i}" cx="${x + i % cols * gap}" cy="${y + Math.floor(i / cols) * gap}" r="${size}"/>`).join('');
  const label = (x, y, pair, c = '', more = '') => `<text x="${x}" y="${y}" class="${c}" ${more}>${L(pair).split('|').map((row, i) => `<tspan x="${x}" dy="${i ? 34 : 0}">${esc(row)}</tspan>`).join('')}</text>`;
  const scene = story(ctx, 'curvas', ctx.get(cfg.module), {
    tales:COUNTED.map(([pair, ref, ours]) => [pair, ref, ours && L(['Cálculo del atlas sobre', 'Calculated by the atlas from'])]),
    stage:free('graph', `${prop(ctx, cfg.image, [1459, 999])}<svg viewBox="0 0 1000 685" role="img" aria-label="${esc(L(['Curvas de desensibilización y resultados', 'Desensitization curves and outcomes']))}">
      <g data-at="0 1 2"><path class="is-axis" d="M${PLOT.x} ${PLOT.y - PLOT.h - 14}V${PLOT.y}H${PLOT.x + PLOT.w + 16}"/>${label(PLOT.x + 150, PLOT.y + 42, ['camino recorrido', 'progress made'])}${label(PLOT.x + 12, PLOT.y - PLOT.h - 6, ['repeticiones', 'repetitions'])}</g>
      <path class="is-near" data-at="0 2" pathLength="1" d="M${power(3)}"/><path class="is-many" data-at="1 2" pathLength="1" d="M${power(.430)}"/>
      <g data-at="0">${label(700, 260, ['un coche,|un perro muerto,|un funeral:|cada vez más cerca', 'a car,|a dead dog,|a funeral:|closer and closer'], 'is-near')}</g>
      <g data-at="1">${label(700, 200, ['más lápidas,|más gente,|más lejos|de casa', 'more tombstones,|more people,|farther|from home'], 'is-many')}</g>
      <g data-at="2">${label(134, 196, ['1.º más testigos,|a cien yardas', '1st more witnesses,|at a hundred yards'], 'is-many')}${label(690, 420, ['2.º esos testigos,|cada vez más cerca', '2nd those witnesses,|closer and closer'], 'is-near')}</g>
      <g data-at="3">${dots(120, 186, 68, 17, (i) => i < 45 ? 'gone' : i < 62 ? 'better' : 'same', 17, 47)}${label(110, 134, ['68 miedos de 39 pacientes', '68 fears in 39 patients'])}${[['gone', ['45 superados', '45 overcome'], 110], ['better', ['17 mucho mejor', '17 markedly better'], 385], ['same', ['6 igual', '6 unchanged'], 700]].map(([c, pair, x]) => `<circle class="is-${c}" cx="${x + 14}" cy="446" r="15"/>${label(x + 42, 456, pair)}`).join('')}${label(110, 530, ['Sin grupo de comparación', 'No comparison group'], 'is-faint')}</g>
      <g data-at="4">${label(110, 138, ['¿Quién toca o coge la serpiente?', 'Who touches or holds the snake?'])}${dots(130, 246, 13, 13, (i) => i < 7 ? 'gone' : 'same', 21, 58)}${label(110, 206, ['tratados: 7 de 13', 'treated: 7 of 13'])}${dots(130, 420, 11, 13, (i) => i < 2 ? 'gone' : 'same', 21, 58)}${label(110, 380, ['sin tratar: 2 de 11', 'untreated: 2 of 11'])}</g></svg>${credit(ctx)}`),
    show(to){ on(scene.all('[data-at]'), (node) => node.dataset.at.split(' ').includes(String(to))); },
  });
  scene.go(0);
}

export const KINDS = { gatos, antagonistas, respuestas, relajacion, lista, peldanos, fachada, sesion, campo, aula, curvas };
export const GLYPHS = {
  gatos:'<path d="M5 12H35V33H5ZM5 19H35M5 26H35M12 12V33M20 12V33M28 12V33"/>',
  antagonistas:'<path d="M15 4Q8 15 14 23L13 36M27 4Q32 15 24 23L23 36M20 6Q19 15 19 23"/><circle cx="17" cy="24" r="3"/>',
  respuestas:'<path d="M20 5V20M20 20L8 32M20 20L32 32M6 12L20 20M34 12L20 20"/><circle cx="20" cy="20" r="5"/>',
  relajacion:'<circle cx="16" cy="16" r="11"/><path d="M24 24L35 35M11 17Q16 21 21 17"/>',
  lista:'<path d="M5 6H24V11H5ZM12 15H33V20H12ZM5 24H22V29H5ZM14 33H35"/>',
  peldanos:'<path d="M4 34H12V27H19V20H26V13H33V6H37"/>',
  fachada:'<path d="M9 36V4H31V36ZM14 9H18V13H14ZM22 9H26V13H22ZM14 18H18V22H14ZM22 18H26V22H22ZM14 27H18V31H14ZM22 27H26V31H22Z"/>',
  sesion:'<path d="M6 21L18 24L24 12L30 14L25 29H8M12 29V35M23 29V35M5 5H18V14H5Z"/>',
  campo:'<path d="M6 6H34V34H6ZM10 22V31H15V22ZM23 27H32V32H23Z"/>',
  aula:'<path d="M4 33Q20 28 36 33M7 25Q20 20 33 25M10 17Q20 13 30 17M13 10Q20 7 27 10"/>',
  curvas:'<path d="M5 5V35H36M6 34Q28 33 34 8M6 34Q8 12 34 8"/>',
};
