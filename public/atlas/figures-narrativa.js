// Escenas de la terapia narrativa (White y Epston).
// - Hilo: el caso de Liam y Penny (White, 2007, pp. 62-93). Los hechos son notas en un corcho y cada historia,
//   un hilo que une unas y deja otras fuera (la comparación del hilo es de Morgan, 2000, pp. 5-7).
// - Nevera: el dibujo de Nick y Sneaky Poo (White y Epston, 1990, pp. 43-48).
// - Mirador: las cinco distancias del andamiaje, con lo que dice Peter (2007, pp. 275-279).
// - Fichero: preguntas de White. - Documentos: la mesa con la carta, el certificado y lo demás.
import { calm, clamp, credit, esc, live, mix, quote, random } from './figures.js';
import { L, hand, lit, photo, prop, story, told, wide } from './figures-tablero.js';

/* ---- Hilo ---- */
const NOTES = { // x, y de la chincheta en %, giro, texto, clase
  lunch:[14, 57, -3, ['a los 6 años:|defiende a otros|en el comedor', 'aged 6: stands up|for others in|the lunchroom']],
  rock:[33, 65, 2, ['a los 8:|tira una piedra|a la ventana', 'aged 8: throws|a rock through|the window']],
  school:[53, 58, -2, ['deja|el instituto', 'drops out|of school']],
  room:[71, 66, 3, ['casi no sale|de su cuarto', 'hardly leaves|his room']],
  cousin:[89, 57, -2, ['se lo cuenta|a su prima', 'tells|his cousin']],
  pointless:[86, 21, 2, ['«no merece|la pena»', '“it’s not|worth it”']],
  brave:[17, 21, 2, ['valentía', 'courage']],
  fair:[37, 16, -3, ['lo que es justo', 'fairness']],
  dream:[59, 23, 2, ['cómo debería|ser la vida', 'what life|should be']],
  salvage:[69, 41, -2, ['rescatar la vida', 'salvaging life'], 'is-title'],
};
const NAMED = { lunch:['rescate', 'rescue'], rock:['protesta', 'protest'], cousin:['tender la mano', 'reaching out'] };
const THREADS = [ // [desde, hasta, primer paso]
  { color:'#26231f', links:[['school', 'room', 1], ['room', 'pointless', 1], ['pointless', 'school', 1]] },
  { color:'#b3271c', links:[['rock', 'brave', 3], ['rock', 'fair', 3], ['lunch', 'brave', 4], ['lunch', 'fair', 4], ['lunch', 'dream', 4], ['dream', 'cousin', 4], ['fair', 'cousin', 4], ['cousin', 'salvage', 5], ['dream', 'salvage', 5]] },
];
const SEEN = { lunch:[0, 4, 5], rock:[0, 2, 3, 4, 5], school:[0, 1, 5], room:[0, 1, 5], cousin:[0, 4, 5], pointless:[1, 5], brave:[3, 4, 5], fair:[3, 4, 5], dream:[4, 5], salvage:[5] };
const LIAM = [
  [['«Una narración es como un hilo que entreteje los hechos y forma una historia».', '“A narrative is like a thread that weaves the events together, forming a story.”'], 'MN 5'],
  [['Liam tiene 15 años. Ha dejado el instituto y casi no sale de su cuarto. Dice que la vida no tiene sentido y que no merece la pena intentar nada.', 'Liam is 15. He has dropped out of school and rarely leaves his room. He says life is pointless and that nothing is worth trying.'], 'W7 62-64'],
  [['Penny, su madre, recuerda un domingo. Liam tenía ocho años y su padre la estaba pegando. Una piedra rompió la ventana. La había tirado Liam, para que parara.', 'Penny, his mother, remembers a Sunday. Liam was eight and his father was hitting her. A rock smashed the window. Liam had thrown it, to make him stop.'], 'W7 65-66'],
  [['«¿Qué clase de paso fue aquel?», pregunta White. «Protestaba», dice ella. Y piensa en su valentía y en lo que para él es justo.', '“What sort of step was it?” White asks. “He was protesting,” she says. And she thinks of his courage and of what fairness means to him.'], 'W7 66-67'],
  [['A los seis años defendía a otros niños en el comedor: su madre lo llama rescate. Hace poco, Liam le contó a una prima lo que había vivido, porque le preocupaba ella.', 'At six he stood up for other children in the lunchroom: his mother calls it rescue. More recently, Liam told a cousin what he had lived through, because he was concerned about her.'], 'W7 88-92'],
  [['«Juntando estas acciones, ¿de qué va todo esto?». Es Liam quien le pone nombre: rescatar la vida.', '“Putting these actions together, what is this all about?” It is Liam who names it: salvaging life.'], 'W7 92-93'],
];
function hilo(ctx, cfg){
  const next = random(23), blanks = [];
  for (let i = 0; i < 400 && blanks.length < 24; i++){ const p = [7 + next() * 86, 9 + next() * 82]; if (Object.values(NOTES).every(([x, y]) => Math.abs(p[0] - x) > 10 || (y < 50 ? p[1] < y - 21 || p[1] > y + 5 : p[1] < y - 7 || p[1] > y + 31)) && blanks.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 8)) blanks.push([...p, next()]); }
  let mine = [], extra = 0;
  const grow = {}, pins = Object.entries(NOTES);
  const scene = story(ctx, 'hilo', ctx.get(cfg.module), {
    tales:LIAM,
    stage:`<div class="fig-stage is-free"><div class="fig-sheet fig-cork">${prop(ctx, 'corcho-alfa', [1471, 962])}
      ${pins.map(([id, [x, y, turn, pair, c = '']]) => hand(pair, `data-note="${id}" style="left:${x}%;top:${y}%;--turn:${turn}deg"`, `is-paper ${y < 50 ? 'is-high' : ''} ${c}`)).join('')}
      ${Object.entries(NAMED).map(([id, pair]) => hand(pair, `data-name="${id}" style="left:${NOTES[id][0]}%;top:${NOTES[id][1] + 21}%"`, 'is-strip')).join('')}
      <canvas aria-hidden="true"></canvas>${credit(ctx)}</div></div>`,
    actions:(to) => to === 0 ? `<button type="button" class="is-main" data-do="mine">${esc(L(['Hilar una historia al azar', 'Thread a story at random']))}</button>` : to === 1 ? `<button type="button" class="is-main" data-do="more">${esc(L(['Buscar más pruebas', 'Look for more evidence']))}</button>` : '',
    act(what){ if (what === 'more') extra = Math.min(9, extra + 3); else { const all = ['lunch', 'rock', 'school', 'room', 'cousin', ...blanks.keys()]; mine = Array.from({ length:5 }, () => all.splice(Math.floor(next() * all.length), 1)[0]); grow.mine = 0; } paint(true); },
    show(to){ mine = []; extra = 0; pins.forEach(([id]) => { scene.$(`[data-note="${id}"]`).dataset.on = SEEN[id].includes(to); }); scene.all('[data-name]').forEach((tag) => { tag.dataset.on = to >= (tag.dataset.name === 'rock' ? 3 : 4); }); paint(true); },
  });
  const sheet = scene.$('.fig-cork'), at = (id, w, h) => { const [x, y] = typeof id === 'number' ? blanks[id] : NOTES[id]; return [x / 100 * w, y / 100 * h]; };
  // Un hilo de lana: sombra, hebra y torsión. part = cuánto se ha tendido ya (0-1).
  function yarn(pen, a, b, sag, color, thick, part, alpha = 1){
    const n = 40, end = Math.max(1, Math.round(n * part)), path = new Path2D();
    for (let i = 0; i <= end; i++){ const t = i / n, x = mix(a[0], b[0], t), y = mix(a[1], b[1], t) + Math.sin(Math.PI * t) * sag; i ? path.lineTo(x, y) : path.moveTo(x, y); }
    pen.lineCap = 'round'; pen.globalAlpha = alpha * .4; pen.strokeStyle = '#1a0d04'; pen.lineWidth = thick * 1.5; pen.save(); pen.translate(thick * .9, thick * 1.7); pen.filter = 'blur(1.5px)'; pen.stroke(path); pen.restore();
    pen.globalAlpha = alpha; pen.strokeStyle = color; pen.lineWidth = thick; pen.stroke(path);
    pen.globalAlpha = alpha * .3; pen.strokeStyle = '#fff'; pen.lineWidth = thick * .45; pen.setLineDash([thick * .7, thick * 1.1]); pen.stroke(path); pen.setLineDash([]); pen.globalAlpha = 1;
  }
  function pin(pen, x, y, r, color){
    pen.fillStyle = 'rgba(20,10,4,.42)'; pen.beginPath(); pen.ellipse(x + r * .7, y + r * .95, r * 1.05, r * .8, .5, 0, 6.3); pen.fill();
    const shade = pen.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); shade.addColorStop(0, '#fff'); shade.addColorStop(.22, color[0]); shade.addColorStop(1, color[1]); pen.fillStyle = shade; pen.beginPath(); pen.arc(x, y, r, 0, 6.3); pen.fill();
  }
  const refresh = live(sheet, scene.$('canvas'), (pen, w, h) => {
    const step = scene.now, r = Math.max(4, w * .0085), thick = Math.max(1.6, w * .0036), ease = (key, goal) => { const v = grow[key] ??= 0; return grow[key] = calm.matches || !goal ? goal : Math.min(1, v + .022); };
    THREADS.forEach(({ color, links }, k) => links.forEach(([a, b, from], i) => {
      const on = step >= from && (k || step === 1 || step === 5), part = ease(`${k}${i}`, on ? 1 : 0); if (!part) return;
      yarn(pen, at(a, w, h), at(b, w, h), h * .025, color, thick * (k ? step === 5 ? 1.35 : 1 : step === 5 ? .7 : 1 + extra * .09), part, k || step < 5 ? 1 : .6);
    }));
    if (step === 1) for (let i = 0; i < 9; i++){ const part = ease(`more${i}`, i < extra ? 1 : 0), spot = blanks[(i * 5 + 2) % blanks.length]; if (part) yarn(pen, at(['school', 'room', 'pointless'][i % 3], w, h), [spot[0] / 100 * w, spot[1] / 100 * h], h * .02, '#26231f', thick * .8, part); }
    if (mine.length){ const run = (grow.mine = calm.matches ? 1 : Math.min(1, grow.mine + .012)) * (mine.length - 1); for (let i = 0; i < mine.length - 1; i++) if (run > i) yarn(pen, at(mine[i], w, h), at(mine[i + 1], w, h), h * .03, '#2d5a7a', thick, clamp(run - i)); }
    blanks.forEach(([x, y, tone]) => pin(pen, x / 100 * w, y / 100 * h, r * .82, tone < .5 ? ['#d8d2c4', '#8b8576'] : ['#a9b4b0', '#5d6864']));
    pins.forEach(([id]) => { if (SEEN[id].includes(step)) pin(pen, ...at(id, w, h), r, ['school', 'room', 'pointless'].includes(id) ? ['#55504a', '#1b1916'] : id === 'salvage' ? ['#e8b93c', '#94660e'] : ['#d2402f', '#7d1510']); });
  });
  const paint = (now) => refresh(now && calm.matches);
  scene.go(0);
}

/* ---- Nevera: un dibujo a ceras ---- */
const NICK = [
  [['Nick tenía seis años y se ensuciaba encima desde hacía mucho. Con sus padres, Sue y Ron, le pusieron nombre al problema: Sneaky Poo, algo así como Caca Tramposa.', 'Nick was six and had been soiling himself for a long time. With his parents, Sue and Ron, the problem was given a name: Sneaky Poo.'], 'W9 43, 46'],
  [['A Nick lo apartaba de los otros niños. A Sue la hundía: dudaba de ser buena madre. A Ron le daba tanta vergüenza que no se lo contaba a nadie.', 'It cut Nick off from other children. It made Sue miserable: she doubted she was a good mother. Ron was so embarrassed that he told no one.'], 'W9 43-44'],
  [['Nick recordó veces en las que no se había dejado engañar. Sue, un día en que iba a hundirse y puso música. Ron nunca le había plantado cara, y pensó en contárselo a un compañero.', 'Nick recalled times when he had not let it outsmart him. Sue, a day when she was about to sink and turned on the stereo instead. Ron had never defied it, and thought of telling a workmate.'], 'W9 45-46'],
  [['«¿Te parecen bien estas actividades? ¿Es positivo o negativo, las dos cosas, ninguna de las dos?».', '“Are these activities okay with you? Is this development positive or negative, or both, or neither?”'], 'W7 44'],
  [['Dos semanas después solo había habido un percance pequeño. Nick le había dado una lección a Caca Tramposa y estaba seguro de que ahora brillaba él.', 'Two weeks later there had been only one minor accident. Nick had taught Sneaky Poo a lesson and believed that he was the one shining through now.'], 'W9 47'],
];
const WAX = { brown:'#5d3a1f', red:'#c03325', blue:'#2c55a0', yellow:'#e5ac1c', green:'#3c8543', black:'#33302f', grey:'#77777d', skin:'#d99a6c', orange:'#d8712a', pink:'#cf6a8b' };
const CAPTIONS = [
  [[50, 23, ['Caca Tramposa', 'Sneaky Poo'], 'brown'], [22, 78, ['Nick', 'Nick'], 'red']],
  [[19, 79, ['Nick, solo', 'Nick, alone'], 'red'], [74, 81, ['papá: ¡qué vergüenza!', 'dad: so embarrassed'], 'blue'], [77, 19, ['mamá, triste', 'mum, sad'], 'green']],
  [[21, 81, ['¡no me engañas!', 'you can’t trick me!'], 'red'], [47, 81, ['mamá pone música', 'mum plays music'], 'green'], [74, 80, ['papá lo va a contar', 'dad will tell someone'], 'blue']],
  [[26, 80, ['bien', 'good'], 'green'], [50, 80, ['las dos cosas', 'both'], 'orange'], [74, 80, ['mal', 'bad'], 'red'], [50, 21, ['¿te parece bien?', 'is this okay with you?'], 'black']],
  [[50, 22, ['¡ahora brillo yo!', 'now I shine!'], 'red'], [84, 66, ['ay…', 'oh…'], 'brown']],
];
function nevera(ctx, cfg){
  let frames = [], drawn = '';
  const scene = story(ctx, 'nevera', ctx.get(cfg.module), {
    intro:told(['«El problema pasa a ser el problema, y entonces la relación de la persona con el problema pasa a ser el problema».', '“The problem becomes the problem, and then the person’s relationship with the problem becomes the problem.”'], 'W9 40'), tales:NICK,
    stage:`<div class="fig-stage is-free"><div class="fig-sheet fig-fridge">${prop(ctx, 'hoja-imanes-alfa', [1212, 870])}<canvas aria-hidden="true"></canvas>${CAPTIONS.map((list, i) => `<div data-on="${i}">${list.map(([x, y, pair, color]) => hand(pair, `style="left:${x}%;top:${y}%;color:${WAX[color]}"`)).join('')}</div>`).join('')}${credit(ctx)}</div></div>`,
    show(to){ scene.all('.fig-fridge > [data-on]').forEach((box, i) => { box.hidden = i !== to; }); refresh(calm.matches); },
  });
  const sheet = scene.$('.fig-fridge');
  // Cera: cada trazo son varias pasadas temblorosas y después se le quita grano.
  function sprite(w, h, step, seed){
    const canvas = Object.assign(document.createElement('canvas'), { width:w, height:h }), pen = canvas.getContext('2d'), next = random(seed), u = w / 100, shake = () => (next() - .5) * .55 * u;
    pen.lineCap = pen.lineJoin = 'round';
    const line = (points, color, size = 1.1) => { for (let pass = 0; pass < 3; pass++){ pen.strokeStyle = WAX[color]; pen.globalAlpha = .62; pen.lineWidth = size * u * (.55 + next() * .35); pen.beginPath(); points.forEach(([x, y], i) => { const a = x * u + shake(), b = y * u + shake(); if (!i) pen.moveTo(a, b); else { const [px, py] = points[i - 1]; pen.quadraticCurveTo((px + x) / 2 * u + shake(), (py + y) / 2 * u + shake(), a, b); } }); pen.stroke(); } };
    const ring = (x, y, rx, ry, color, size, from = 0, to = 6.6) => line(Array.from({ length:19 }, (_, i) => { const a = mix(from, to, i / 18); return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; }), color, size);
    const fill = (x, y, rx, ry, color, size = 1.5) => { const points = []; for (let i = 0; i <= 22; i++){ const t = i / 11 - 1, half = Math.sqrt(Math.max(0, 1 - t * t)) * (i % 2 ? 1 : -1); points.push([x + t * rx + half * rx * .25, y + half * ry]); } line(points, color, size); };
    const poo = (x, y, s, mood = 'sly') => { fill(x, y + 5 * s, 9 * s, 3.6 * s, 'brown', 1.7); fill(x, y, 6.6 * s, 3.2 * s, 'brown', 1.7); fill(x, y - 4.6 * s, 3.8 * s, 2.7 * s, 'brown', 1.6); ring(x, y + 5 * s, 9.6 * s, 3.9 * s, 'brown', 1.2); ring(x, y, 7 * s, 3.5 * s, 'brown', 1.2); line([[x - 3.8 * s, y - 4 * s], [x - 2.4 * s, y - 7 * s], [x + .4 * s, y - 8.4 * s], [x + 2.6 * s, y - 10.400 * s], [x + 2.8 * s, y - 8 * s], [x + 4 * s, y - 4 * s]], 'brown', 1.4);
      for (const side of [-1, 1]){ pen.save(); pen.globalAlpha = 1; pen.globalCompositeOperation = 'destination-out'; pen.beginPath(); pen.ellipse((x + side * 2.6 * s) * u, (y - .6 * s) * u, 1.5 * s * u, 1.7 * s * u, 0, 0, 6.3); pen.fill(); pen.restore(); fill(x + side * 2.6 * s + .3 * s, y - .3 * s, .5 * s, .6 * s, 'black', .9); }
      ring(x - 2.6 * s, y - .6 * s, 1.5 * s, 1.7 * s, 'black', .9); ring(x + 2.6 * s, y - .6 * s, 1.5 * s, 1.7 * s, 'black', .9);
      if (mood === 'sly'){ line([[x - 5.2 * s, y - 4 * s], [x - 1 * s, y - 2.2 * s]], 'black', 1); line([[x + 5.2 * s, y - 4 * s], [x + 1 * s, y - 2.2 * s]], 'black', 1); line([[x - 4.4 * s, y + 3 * s], [x - 1 * s, y + 5.4 * s], [x + 3 * s, y + 4.8 * s], [x + 5 * s, y + 2.4 * s]], 'black', 1); } else line([[x - 3 * s, y + 5 * s], [x, y + 3.2 * s], [x + 3 * s, y + 5 * s]], 'black', 1); };
    const person = (x, y, s, shirt, { mood = 1, hair = 'brown', arms = 'down', skirt } = {}) => { ring(x, y, 3.4 * s, 3.7 * s, 'skin', 1.1); fill(x, y, 3 * s, 3.2 * s, 'skin', .9); line([[x - 3.4 * s, y - 1.6 * s], [x - 2 * s, y - 4.6 * s], [x, y - 3.4 * s], [x + 2 * s, y - 4.8 * s], [x + 3.6 * s, y - 1.4 * s]], hair, 1.5); if (skirt) for (const side of [-1, 1]) line([[x + side * 3.2 * s, y - 2 * s], [x + side * 4.2 * s, y + 3 * s]], hair, 1.4);
      ring(x - 1.3 * s, y - .6 * s, .3 * s, .4 * s, 'black', .8); ring(x + 1.3 * s, y - .6 * s, .3 * s, .4 * s, 'black', .8); line([[x - 1.7 * s, y + (mood > 0 ? 1.1 : 2.2) * s], [x, y + (mood > 0 ? 2.4 : 1.2) * s], [x + 1.7 * s, y + (mood > 0 ? 1.1 : 2.2) * s]], 'red', .8);
      fill(x, y + 8 * s, skirt ? 4 * s : 3 * s, 4.2 * s, shirt, 1.6); if (skirt) line([[x - 2 * s, y + 4 * s], [x - 5 * s, y + 13 * s], [x + 5 * s, y + 13 * s], [x + 2 * s, y + 4 * s]], shirt, 1.2); const hand = arms === 'up' ? -1 : arms === 'wide' ? 6 : 11; for (const side of [-1, 1]){ line([[x + side * 2.6 * s, y + 5.6 * s], [x + side * 7 * s, y + hand * s]], 'skin', 1.1); line([[x + side * 1.5 * s, y + 12.400 * s], [x + side * 2 * s, y + 18 * s], [x + side * 3.6 * s, y + 18.300 * s]], 'blue', 1.2); } };
    const cloud = (x, y, s) => { for (let i = 0; i < 3; i++) ring(x + (next() - .5) * 3, y + (next() - .5) * 2, (7 + next() * 2) * s, (3 + next()) * s, 'grey', 1.1, next() * 6, 14); for (let i = -2; i < 3; i++) line([[x + i * 2.6 * s, y + 5 * s], [x + i * 2.6 * s - 1, y + 9 * s]], 'blue', .7); };
    const note = (x, y) => { fill(x, y, 1.1, .8, 'black', 1); line([[x + 1.1, y], [x + 1.1, y - 5], [x + 3.4, y - 3.6]], 'black', .9); };
    const face = (x, y, r, color, bend) => { ring(x, y, r, r, color, 1.3); ring(x - r * .35, y - r * .25, .5, .7, 'black', 1); ring(x + r * .35, y - r * .25, .5, .7, 'black', 1); line([[x - r * .5, y + r * .35], [x, y + r * (.35 + bend)], [x + r * .5, y + r * .35]], 'black', 1); };
    const grass = (y) => line(Array.from({ length:47 }, (_, i) => [12 + i * 1.65, y + (i % 2 ? -1.8 : 0)]), 'green', 1); // el papel va de 9 a 91 y de 8 a 66
    if (step === 0){ grass(65); poo(54, 40, 1.9); person(22, 42, .85, 'red', { mood:-1 }); }
    if (step === 1){ poo(46, 38, 1.5); person(18, 40, .85, 'red', { mood:-1 }); person(80, 23, .74, 'green', { mood:-1, skirt:true, hair:'orange' }); person(80, 45, .68, 'blue', { mood:-1, hair:'black' }); cloud(18, 29, .8); line([[31, 13], [30, 36], [32, 58]], 'grey', 1.6); line([[64, 12], [65, 34], [63, 58]], 'grey', 1.6); }
    if (step === 2){ person(21, 34, .98, 'red', { arms:'up' }); person(46, 34, .98, 'green', { skirt:true, hair:'orange', arms:'up' }); note(37, 24); note(55, 20); note(58, 28); person(69, 34, .98, 'blue', { hair:'black' }); ring(78, 22, 6, 4, 'black', .9); line([[74, 25], [73, 29], [77, 26]], 'black', .9); poo(85.500, 48, .5, 'sad'); }
    if (step === 3){ poo(50, 31, 1.05); face(26, 48, 7, 'green', .5); face(50, 50, 7, 'orange', .04); face(74, 48, 7, 'red', -.45); }
    if (step === 4){ grass(63); for (let i = 0; i < 16; i++){ const a = i / 16 * 6.28; line([[47 + Math.cos(a) * 15, 36 + Math.sin(a) * 13], [47 + Math.cos(a) * 22, 36 + Math.sin(a) * 19]], 'yellow', 1.8); } person(24, 38, .95, 'green', { skirt:true, hair:'orange', arms:'wide' }); person(47, 28, 1.35, 'red', { arms:'up' }); person(70, 38, .95, 'blue', { hair:'black', arms:'wide' }); poo(84, 57, .4, 'sad'); }
    // grano del papel
    const grain = Object.assign(document.createElement('canvas'), { width:160, height:160 }), g = grain.getContext('2d'), data = g.createImageData(160, 160); for (let i = 3; i < data.data.length; i += 4) data.data[i] = next() < .34 ? 120 + next() * 135 : next() * 40; g.putImageData(data, 0, 0);
    pen.globalAlpha = 1; pen.globalCompositeOperation = 'destination-out'; pen.scale(w / 760, w / 760); pen.fillStyle = pen.createPattern(grain, 'repeat'); pen.fillRect(0, 0, 9999, 9999); return canvas;
  }
  const refresh = live(sheet, scene.$('canvas'), (pen, w, h, time) => {
    const key = `${scene.now} ${w}`; if (key !== drawn){ drawn = key; const ratio = Math.min(devicePixelRatio || 1, 1.6); frames = [3, 8, 14].map((seed) => sprite(Math.round(w * ratio), Math.round(h * ratio), scene.now, seed)); }
    pen.drawImage(frames[calm.matches ? 0 : Math.floor(time * 2.4) % 3], 0, 0, w, h);
  });
  scene.go(0);
}

/* ---- Mirador: cada pregunta deja ver un poco más lejos ---- */
const PETER = [
  [['Peter solía romper cosas cuando se enfadaba. Esta vez se fue. ¿Cómo lo llamaría él?', 'Peter used to wreck things when he got angry. This time he left. What would he call it?'], 'W7 277-278'],
  [['Al irse no perdió los papeles y conservó sus privilegios. Un hecho suelto ya son varios.', 'By leaving he did not lose it and he kept his privileges. A single event has become several.'], 'W7 278'],
  [['«Es positivo». Le gusta verlo así y se siente bien.', '“It’s positive.” He is happy to see it that way and it gives him a good feeling.'], 'W7 279'],
  [['De ahí saca algo que vale para más días: tiene derecho a llevar su propia vida y a tener su espacio.', 'From there he draws something that holds for other days: he has a right to manage his own life and to have his own space.'], 'W7 279'],
  [['Quiere hacer algo con su vida: salir adelante y encontrar un buen trabajo.', 'He wants to do something with his life: get ahead and get a good job.'], 'W7 279'],
];
const VIEW = [ // aumento desde el suelo; claro: centro y radios de lo que se ve nítido
  { zoom:1.5, see:[29, 82, 21, 23], at:[29, 72.500], say:['se fue de allí', 'walked away'] },
  { zoom:1.36, see:[42, 82, 38, 32], at:[53, 87], say:['no perdió los papeles', 'he didn’t lose it'] },
  { zoom:1.22, see:[52, 76, 58, 42], at:[69, 71], say:['es positivo', 'it’s positive'] },
  { zoom:1.1, see:[56, 64, 78, 58], at:[64, 46], say:['derecho a llevar|mi propia vida', 'a right to manage|my own life'] },
  { zoom:1, see:[50, 50, 200, 200], at:[31, 32], say:['hacer algo|con mi vida', 'do something|with my life'] },
];
function mirador(ctx, cfg){
  const scene = story(ctx, 'mirador', ctx.get(cfg.module), {
    intro:told(['De lo conocido a lo que se podría llegar a saber hay un trecho. Se cruza con un andamio de preguntas, a pasos que se puedan dar.', 'There is a gap between what is known and what might be possible to know. It is crossed on a scaffold of questions, in manageable steps.'], 'W7 263'), tales:PETER,
    stage:`<div class="fig-stage is-free"><div class="fig-sheet is-ground fig-view"><div class="fig-land"><div class="fig-land">${lit(ctx, cfg.image, [1672, 941])}${VIEW.map(({ at, say }, i) => hand(say, `data-spot="${i}" style="left:${at[0]}%;top:${at[1]}%"`)).join('')}</div></div>${credit(ctx)}</div></div>`,
    show(to){ const { zoom, see } = VIEW[to], land = scene.$('.fig-land > .fig-land');
      land.style.transform = `scale(${zoom})`; land.style.setProperty('--zoom', zoom); ['--sx', '--sy', '--sw', '--sh'].forEach((name, i) => land.style.setProperty(name, `${see[i]}%`)); scene.all('[data-spot]').forEach((spot, i) => { spot.dataset.on = i <= to; spot.dataset.now = i === to; }); },
  });
  scene.go(0);
}

/* ---- Fichero ---- */
const DRAWERS = [
  { x:14.400, name:['Externalizar', 'Externalizing'], cards:[
    [['¿Te parecen bien estas actividades?', 'Are these activities okay with you?'], 'W7 44'], [['¿Es positivo o negativo? ¿Las dos cosas? ¿Ninguna de las dos?', 'Is this development positive or negative? Or both? Or neither?'], 'W7 44'],
    [['Si te lo sirvieran como destino en la vida, ¿tendrías alguna pregunta?', 'If this was presented to you as a fate in life, would you have any questions about it?'], 'W7 44'], [['¿Por qué te parece bien? ¿Por qué no te lo parece?', 'Why is this okay for you? Why is it not okay for you?'], 'W7 48']] },
  { x:38.600, name:['Reescribir', 'Re-authoring'], cards:[
    [['¿Qué clase de paso fue aquel? ¿Cómo lo llamarías?', 'What sort of step was it? How would you name it?'], 'W7 86'], [['¿Qué te dijo aquello de él?', 'What did this suggest to you about him?'], 'W7 87'],
    [['¿Hay algo de cuando era más pequeño que encaje con eso?', 'Is there anything from when he was younger still that would fit with this?'], 'W7 88'], [['Juntando estas acciones, ¿de qué va todo esto?', 'Putting these actions together, what is this all about?'], 'W7 93']] },
  { x:62, name:['Volver a reunir', 'Re-membering'], cards:[
    [['¿Por qué crees que esa vecina te acogió así?', 'Do you have any understanding of why this neighbor took you in like this?'], 'W7 130'], [['¿Qué valoraba en ti que otros pasaban por alto?', 'What did she value in you that was overlooked by others?'], 'W7 131'],
    [['¿Aceptaste su invitación a compartir lo que para ella era valioso?', 'Did you accept her invitation to join her in what was precious to her?'], 'W7 131'], [['¿Cómo pudo cambiar su vida por haberte conocido?', 'How might her sense of her own life have been different for knowing you?'], 'W7 132']] },
  { x:85.800, name:['Testigos externos', 'Outsider witnesses'], cards:[
    [['¿Qué expresión te llamó más la atención?', 'Which expression were you most drawn to?'], 'W7 190'], [['¿Qué imagen te vino mientras escuchabas?', 'What image came to your mind as you listened?'], 'W7 190'],
    [['¿Qué tocó en tu propia historia?', 'What did it strike a chord with in your own history?'], 'W7 191'], [['¿Adónde te ha llevado, que no habrías llegado de otro modo?', 'Where has it taken you that you would not have arrived at otherwise?'], 'W7 191']] },
];
const BEHIND = [
  [['El terapeuta pregunta como un reportero que investiga: quiere saber cómo actúa el problema, sin prisa por arreglarlo.', 'The therapist asks like an investigative reporter: they want to know how the problem operates, without rushing to fix it.'], 'W7 27-28'],
  [['Las preguntas saltan entre dos paisajes: el de la acción, con los hechos, y el de la identidad, con lo que se quiere y se valora.', 'The questions move between two landscapes: that of action, with the events, and that of identity, with what is wanted and valued.'], 'W7 78-83'],
  [['Son preguntas para Jessica, sobre la vecina que la acogía de niña cuando estaba mal.', 'These are questions for Jessica, about the neighbor who took her in as a child when she was hurting.'], 'W7 130-132'],
  [['Van en ese orden: la expresión, la imagen, lo que resuena y adónde te lleva.', 'They come in that order: expression, image, resonance and transport.'], 'W7 190-192'],
];
function fichero(ctx, cfg){
  let turn = 0;
  const scene = story(ctx, 'fichero', ctx.get(cfg.module), {
    tales:BEHIND,
    stage:`<div class="fig-stage is-free"><div class="fig-sheet fig-files"><div class="fig-card" aria-live="polite"></div><div class="fig-cabinet">${prop(ctx, 'fichero-alfa', [1491, 507])}${DRAWERS.map(({ x, name }, i) => `<button type="button" class="fig-drawer" data-do="open${i}" aria-label="${esc(L(name))}" style="left:${x}%"><i class="fig-tabs"><i></i><i></i><i></i></i><span class="fig-front" style="background-image:url(/assets/escenas/${ctx.modelId}/fichero-alfa.webp);background-position:${((x - 11.400) / (100 - 22.800) * 100).toFixed(2)}% 46%"></span><b class="fig-hand">${esc(L(name))}</b></button>`).join('')}</div>${credit(ctx)}</div></div>`,
    actions:() => `<button type="button" class="is-main" data-do="more">${esc(L(['Otra pregunta', 'Another question']))}</button>`,
    act(what, api, button){ if (what === 'more'){ turn++; draw(); } else if (Number(what.slice(4)) === api.now){ turn++; draw(); } else { api.go(Number(what.slice(4))); button.focus({ preventScroll:true }); } },
    show(to){ turn = 0; scene.all('.fig-drawer').forEach((drawer, i) => { drawer.dataset.open = i === to; }); draw(); },
  });
  const card = scene.$('.fig-card');
  function draw(){ const drawer = DRAWERS[scene.now], n = turn % drawer.cards.length, [pair, ref] = drawer.cards[n]; card.style.setProperty('--x', clamp(drawer.x, 33, 67)); card.innerHTML = `<div class="fig-index-card"><p class="fig-top-line">${esc(L(drawer.name))}<span>${n + 1} / ${drawer.cards.length}</span></p>${hand(pair)}${quote(ref)}</div>`; }
  scene.go(0);
}

/* ---- Documentos sobre la mesa ---- */
const PAPERS = [
  [['Danny acababa de dejar atrás una larga falta de interés por la comida. White le escribe con cada vez más hambre de saber cómo lo hizo.', 'Danny had just escaped a longstanding disinterest in food. White writes to him, hungrier and hungrier to know how he did it.'], 'W9 110'],
  [['Quien lo recibe queda disponible para ayudar a otros niños con miedos: pasa de paciente a experto.', 'Whoever receives it becomes available to help other children bugged by fears: from patient to expert.'], 'W9 193'],
  [['Una vecina acogía a Jessica de niña y le enseñó a coser y a hacer punto. Al hablar de lo que ella le dio a la vecina, Jessica siente por primera vez «respeto por la niña que fui».', 'A neighbor used to take Jessica in as a child and introduced her to sewing and knitting. Talking about what she gave the neighbor, Jessica feels for the first time “respect for the little girl that I was.”'], 'W7 130-133'],
  [['Fiona y sus padres hablan de la anorexia y de lo que han logrado. Alison escucha sin intervenir. Después se cambian los papeles.', 'Fiona and her parents talk about anorexia and what they have achieved. Alison listens without joining in. Then they switch places.'], 'W7 185-187'],
  [['El último punto es el transporte: adónde has llegado escuchando y no habrías llegado, dice White, si te hubieras quedado cuidando el jardín o yendo de compras.', 'The last point is transport: where listening has taken you that you would not have arrived at, White says, had you been out gardening or shopping.'], 'W7 191'],
];
const FOUR = [[['1 · Expresión', '1 · Expression'], ['¿Qué has oído que te haya llamado?', 'What did you hear that drew you in?']], [['2 · Imagen', '2 · Image'], ['¿Qué imagen te ha traído?', 'What image did it bring?']], [['3 · Resonancia', '3 · Resonance'], ['¿Qué ha tocado en tu vida?', 'What did it touch in your life?']], [['4 · Transporte', '4 · Transport'], ['¿Adónde te ha llevado?', 'Where has it taken you?']]];
function documentos(ctx, cfg){
  const p = (pair, c = '') => `<p class="${c}">${esc(L(pair)).replace(/\|/g, '<br>')}</p>`;
  const papers = [
    `<div class="fig-letter">${p(['Querido Danny:', 'Dear Danny,'])}${p(['Cuando te fuiste me quedé con mucha sed de saber más sobre cómo lo hiciste. ¿Entrenaste antes?', 'After you left I found myself feeling very thirsty to know even more about how you did it. Did you get yourself into training first?'])}${p(['Ahora que lo he escrito, tengo más que sed. De hecho, tengo mucha hambre… No: ahora tengo muchísima hambre de saber más.', 'Now that I have written this I am more than thirsty to know more. In fact I’m very hungry… no, now I’m extremely hungry to know more.'])}${p(['Con un hambre feroz,|M. W.', 'Yours ravenously,|M. W.'], 'is-end')}</div>`,
    `<div class="fig-diploma"><svg viewBox="0 0 300 210" preserveAspectRatio="none" aria-hidden="true"><rect x="7" y="7" width="286" height="196"/><rect x="12" y="12" width="276" height="186"/>${[[12, 12, 0], [288, 12, 90], [288, 198, 180], [12, 198, 270]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 26Q22 22 26 0M0 18Q14 16 18 0M6 34Q30 30 34 6"/>`).join('')}</svg>${p(['Certificado de', 'Certificate of'])}${p(['Domador de Monstruos|y Cazador de Miedos', 'Monster-Tamer|& Fear-Catcher'], 'is-title')}${p(['Ha completado el programa de entrenamiento y puede ayudar a otros niños a quienes les fastidian los miedos.', 'Has undergone a complete training programme and is available to offer help to other children who are bugged by fears.'])}<i class="fig-seal"></i></div>`,
    `<div class="fig-book">${p(['La asociación de mi vida', 'The association of my life'], 'is-title')}<ul><li><b>${esc(L(['La vecina', 'The neighbor']))}</b><span>${esc(L(['de honor', 'honorary']))}</span></li><li><b>${esc(L(['La niña que fui', 'The little girl I was']))}</b><span>${esc(L(['vuelve a entrar', 'joins again']))}</span></li><li><b>${esc(L(['Mujeres a las que ayudo', 'Women I help']))}</b><span>${esc(L(['nuevas', 'new']))}</span></li><li class="is-out"><b>${esc(L(['«No valgo nada»', '“I am worthless”']))}</b><span>${esc(L(['pierde el voto', 'loses its vote']))}</span></li></ul></div>`,
    `<div class="fig-programme">${p(['Ceremonia en tres tiempos', 'A ceremony in three parts'], 'is-title')}<ol><li><b>${esc(L(['Contar', 'The telling']))}</b>${esc(L(['Fiona y sus padres. Alison escucha.', 'Fiona and her parents. Alison listens.']))}</li><li><b>${esc(L(['Volver a contar', 'The retelling']))}</b>${esc(L(['Alison cuenta lo que le ha llegado. La familia escucha.', 'Alison tells what reached her. The family listens.']))}</li><li><b>${esc(L(['Contar lo que se ha oído', 'The retelling of the retelling']))}</b>${esc(L(['Fiona responde a lo que ha dicho Alison.', 'Fiona responds to what Alison has said.']))}</li></ol></div>`,
    `<div class="fig-four">${FOUR.map(([name, ask]) => `<div><b>${esc(L(name))}</b>${hand(ask)}</div>`).join('')}</div>`,
  ];
  const scene = story(ctx, 'documentos', ctx.get(cfg.module), {
    tales:PAPERS, wide:true,
    stage:wide(ctx, 'table', `${photo(ctx, cfg.image, [1672, 941])}<div class="fig-papers">${papers.map((html, i) => `<div class="fig-doc" data-do="doc${i}" data-doc="${i}">${html}</div>`).join('')}</div>`, 'style="--py:.5;--px:9"'),
    act(what, api){ api.go(Number(what.slice(3))); },
    show(to){ scene.all('.fig-doc').forEach((doc, i) => { doc.dataset.on = i === to; doc.setAttribute('aria-hidden', i !== to); doc.dataset.slot = i === to ? 'main' : (i - to + 5) % 5; }); },
  });
  scene.go(0);
}

export const KINDS = { hilo, nevera, mirador, fichero, documentos };
export const GLYPHS = {
  hilo:'<path d="M5 6H35V34H5ZM10 14Q16 26 21 15T31 25"/><circle cx="10" cy="14" r="1.500"/><circle cx="21" cy="15" r="1.500"/><circle cx="31" cy="25" r="1.500"/>',
  nevera:'<path d="M6 7H34V33H6ZM12 26Q12 22 16 22Q16 17 20 13Q21 17 24 19Q24 22 27 23Q29 26 26 28H14Q12 28 12 26ZM18 23V24M22 23V24"/><circle cx="9" cy="10" r="1.500"/><circle cx="31" cy="10" r="1.500"/>',
  mirador:'<path d="M4 18Q12 13 20 17T36 16M16 35Q20 27 24 18M30 35Q28 26 26 18M8 34Q9 26 14 27Q18 28 17 34ZM22 18V11M28 18V11M21 14H29"/>',
  fichero:'<path d="M4 18H36V34H4ZM14.600 18V34M25.300 18V34M16 18V6H33V18M19 10H30M19 14H27M8 23H11M18.500 23H21.500M29 23H32M9.500 28V29M20 28V29M30.500 28V29"/>',
  documentos:'<path d="M9 5H25V27H9ZM12 10H22M12 14H22M12 18H19M25 13H32V35H16V27M28 28L31 34 28 33 25 34 27 28"/><circle cx="27.500" cy="26" r="3"/>',
};
