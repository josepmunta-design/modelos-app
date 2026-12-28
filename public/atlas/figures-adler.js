// Escenas de la Psicología individual (Adler). Casos y comparaciones de sus libros; la página de cada texto está en figures-refs.js.
// A pantalla completa: leon, establo, pizarron, pino, tareas, marcas, puente, ventanal, suenos, huellas y pregunta.
// Con objetos recortados: infancia, calendario, recuerdos, princesa, receta y estante. Dibujada entera: consulta.
import { calm, clamp, credit, esc } from './figures.js';
import { L, hand, lit, photo, prop, story, told, wide } from './figures-tablero.js';

const FULL = [1672, 941];
const put = (left, top, width, more = '') => `style="inset:auto;left:${left}%;top:${top}%;width:${width}%;height:auto;${more}"`;
const free = (name, inside, more = '') => `<div class="fig-stage is-free"><div class="fig-sheet fig-${name}" ${more}>${inside}</div></div>`;
const on = (nodes, test) => nodes.forEach((node, i) => { node.dataset.on = Boolean(test(node, i)); });
const at = (scene, to) => on(scene.all('[data-at]'), (node) => node.dataset.at.split(' ').includes(String(to)));
const t = (pair) => esc(L(pair)).replace(/\|/g, '<br>');
const timeline = () => { let list = []; return { stop(){ list.forEach(clearTimeout); list = []; }, at(ms, run){ if (calm.matches) run(); else list.push(setTimeout(run, ms)); } }; };
const button = (key, pair, main) => `<button type="button" ${main ? 'class="is-main"' : ''} data-do="${key}">${t(pair)}</button>`;
// Una nota a mano: paso o pasos en que se ve, sitio (% de la imagen) y texto.
const note = (steps, x, y, pair, c = '', more = '') => hand(pair, `data-at="${steps}" style="left:${x}%;top:${y}%;${more}"`, c);
// Zona de la imagen que se puede pulsar para ir a un paso.
const spot = (key, x, y, w, h, pair) => `<button type="button" class="fig-ad-spot" data-do="${key}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${esc(L(pair))}"></button>`;
const jump = (what, api) => { if (/^go\d$/.test(what)){ api.go(Number(what[2])); return true; } return false; };
const pick = (scene, key) => scene.bar.querySelectorAll('[data-do]').forEach((node) => node.setAttribute('aria-pressed', node.dataset.do === key));

/* ---- Ante el león ---- */
const CHILDREN = [[['«Quiero irme|a casa»', '“I want|to go home”'], 48], [['«No tengo nada|de miedo»', '“I’m not a bit|frightened”'], 63], [['«¿Le|escupo?»', '“Shall I|spit at it?”'], 83]];
const LION = [
  [['«Los sentimientos de inferioridad se pueden expresar de mil maneras».', '“Inferiority feelings can express themselves in a thousand ways.”'], 'WL 50'],
  [['«Ningún ser humano puede soportar mucho tiempo un sentimiento de inferioridad».', '“No human being can bear a feeling of inferiority for long.”'], 'WL 51'],
  [['«Quien teme ser más bajo se estira y se pone muy tenso: intenta parecer más alto de lo que es».', '“The one who is afraid that he is smaller will stretch up and hold himself very tensely; he will try to seem bigger than he is.”'], 'WL 50'],
  [['«Es como si temiera ser demasiado pequeño y anduviera de puntillas para parecer más grande».', '“It is as if a man feared that he was too small and walked on tiptoe to make himself seem larger.”'], 'WL 50'],
  [['«Cada uno expresó lo que sentía a su manera, de acuerdo con su estilo de vida».', '“Each expressed his feelings in his own way, consonant with his style of life.”'], 'WL 50'],
  [['«El sentimiento de inferioridad no es una enfermedad; es más bien un estímulo para esforzarse y desarrollarse de forma sana».', '“The feeling of inferiority is not a disease, it is rather a stimulant to healthy normal striving and development.”'], 'SL 96'],
];
function leon(ctx, cfg){
  const scene = story(ctx, 'leon', ctx.get(cfg.module), {
    tales:LION, wide:true,
    stage:wide(ctx, 'ad-lion', `<div class="fig-ad-den">${photo(ctx, cfg.image, FULL)}</div><i class="fig-ad-gloom"></i>${CHILDREN.map(([pair, x], i) => note(`0 ${i + 1} 4`, x, 80.500, pair, 'is-child', `--i:${i}`)).join('')}${note('4', 58, 72.500, ['los tres se sienten inferiores', 'all three feel inferior'], 'is-warm')}${note('5', 50, 81, ['¿qué quiero mejorar?', 'what do I want to improve?'], 'is-warm is-big')}<p class="fig-hand is-warm fig-ad-reply"></p>`, 'style="--py:.72;--px:0"'),
    actions:(now) => now ? '' : CHILDREN.map(([pair], i) => button(`c${i}`, [pair[0].replace('|', ' '), pair[1].replace('|', ' ')])).join(''),
    act(what, api){ pick(api, what); reply.textContent = L(['Sí. Y los otros dos también.', 'Yes. And so do the other two.']); reply.dataset.on = true; },
    show(to){ sheet.dataset.view = to; at(scene, to); reply.dataset.on = false; },
  });
  const sheet = scene.$('.fig-ad-lion'), reply = scene.$('.fig-ad-reply'); scene.go(0);
}

/* ---- Situaciones de riesgo en la infancia ---- */
const RISKS = [
  [['«Ninguna imperfección de los órganos obliga a tener un estilo de vida equivocado».', '“No imperfection of organs compels a mistaken style of life.”'], 'WL 15'],
  [['«En la sordera de Beethoven y en el tartamudeo de Demóstenes vemos en qué punto se concentró su esfuerzo».', '“In the deafness of Beethoven and in the stuttering of Demosthenes also, we see the points upon which their strivings were concentrated.”'], 'PN 79'],
  [['«Se le ha enseñado a esperar y no a dar».', '“He has been trained to expect and not to give.”'], 'WL 16'],
  [['«Ha encontrado una sociedad fría con él y esperará que siempre lo sea».', '“He has found society cold to him and he will expect it always to be cold.”'], 'WL 17'],
  [['«Las situaciones no determinan los significados: nos determinamos nosotros por el significado que les damos».', '“Meanings are not determined by situations, but we determine ourselves by the meanings we give to situations.”'], 'WL 14'],
];
const THINGS = [['inf-muleta-croma-alfa', [728, 1274], [3, 1, 48], '0'], ['inf-caballete-croma-alfa', [769, 1515], [1, 0, 44], '1'], ['inf-bandeja-croma-alfa', [1349, 987], [0, 21, 74], '2'], ['inf-perchero-croma-alfa', [1576, 754], [0, 22, 98], '3 4']];
const PAPERS = [['«Que a mis hijos|no les pase»', '“Our children|must be|better placed”'], ['«La vida es injusta.|¿Por qué tratar|bien a nadie?»', '“Life is unfair.|Why should I|treat the world|better?”'], ['«Con lo que sufrí,|que me lo|perdonen todo»', '“Everything should|be forgiven me”']];
function infancia(ctx, cfg){
  const scene = story(ctx, 'infancia', ctx.get(cfg.module), {
    tales:RISKS,
    stage:free('ad-child', `${THINGS.map(([name, size, place, steps]) => `<div data-at="${steps}" class="fig-ad-thing">${prop(ctx, name, size, put(...place))}</div>`).join('')}
      ${note('0', 57, 16, ['se compara', 'comparing'])}${note('0', 57, 34, ['lástima,|burla…', 'pity,|ridicule…'], '', '--i:1')}${note('0', 57, 60, ['«solo pienso|en mi cuerpo»', '“I think only|of my body”'], '', '--i:2')}
      ${note('1', 53, 18, ['Homero y Milton|veían mal', 'Homer and Milton|had bad eyesight'])}${note('1', 53, 42, ['Beethoven,|sordo', 'Beethoven,|deaf'], '', '--i:1')}${note('1', 53, 64, ['Demóstenes,|tartamudo', 'Demosthenes,|a stutterer'], '', '--i:2')}
      ${note('2', 5, 3, ['«mis deseos son leyes»', '“my wishes are laws”'])}${note('2', 44, 88, ['¿y cuando no|le sirven?', 'and when nobody|serves them?'], 'is-warm', '--i:1')}
      ${note('3', 2, 70, ['«los demás|son fríos»', '“other people|are cold”'])}${note('3', 36, 70, ['nadie de|quien fiarse', 'no one|to trust'], '', '--i:1')}
      ${PAPERS.map((pair, i) => `<p class="fig-hand fig-ad-paper" data-at="4" style="--i:${i}">${t(pair)}</p>`).join('')}${credit(ctx)}`),
    show(to){ at(scene, to); },
  });
  scene.go(0);
}

/* ---- El establo estrecho ---- */
const STABLE = [
  [['«Lo que expresa es la convicción de que no puede resolver el problema».', 'It “expresses his conviction that he is unable to solve it.”'], 'WL 52'],
  [['«Se construye un establo estrecho, cierra la puerta y pasa la vida lejos del viento, de la luz del sol y del aire fresco».', '“He builds for himself a narrow stable, closes the door and spends his life away from the wind, the sunlight and the fresh air.”'], 'WL 53'],
  [['«Que domine a gritos o con quejas dependerá de su entrenamiento».', '“Whether he dominates by bullying or by whining will depend on his training.”'], 'WL 53'],
  [['«Supone que es superior cuando no lo es, y ese falso éxito le compensa».', '“He assumes that he is superior when he is not, and this false success compensates him.”'], 'SL 97'],
  [['«La persona normal no tiene un complejo de superioridad».', '“The normal person does not have a superiority complex.”'], 'SL 97'],
];
function establo(ctx, cfg){
  const scene = story(ctx, 'establo', ctx.get(cfg.module), {
    tales:STABLE, wide:true,
    stage:wide(ctx, 'ad-stable', `${photo(ctx, cfg.image, FULL)}<div class="fig-ad-open">${photo(ctx, 'establo-abierto', FULL)}</div>
      ${note('0', 58, 30, ['«no voy|a poder»', '“I can’t|do it”'], 'is-chalk is-big')}
      ${note('1', 57.500, 31, ['fuera:|los problemas', 'outside:|the problems'], 'is-chalk')}${note('1', 74.500, 31, ['dentro:|lo conocido', 'inside:|the familiar'], 'is-chalk', '--i:1')}
      ${note('2', 57.500, 31, ['mandar|a gritos', 'ruling by|bullying'], 'is-chalk')}${note('2', 74, 31, ['mandar con|lágrimas', 'ruling by|tears'], 'is-chalk', '--i:1')}
      ${note('3', 57, 30, ['enseña:|«soy el mejor»', 'shown:|“I’m the best”'], 'is-chalk')}${note('3', 57, 52, ['esconde:|«valgo menos»', 'hidden:|“I’m worth less”'], 'is-chalk is-faint', '--i:1')}${note('3', 74, 30, ['enseña:|«pobre de mí»', 'shown:|“poor me”'], 'is-chalk')}${note('3', 74, 52, ['esconde: «quiero|ser el primero»', 'hidden: “I want|to be first”'], 'is-chalk is-faint', '--i:1')}
      ${[[['trabajo', 'work'], 65, 74], [['comunidad', 'community'], 68, 59.500], [['amor', 'love'], 69.500, 49]].map(([pair, x, y], i) => `<p class="fig-hand fig-ad-road" style="left:${x}%;top:${y}%;--i:${i}">${t(pair)}</p>`).join('')}`, 'style="--py:.5;--px:0"'),
    actions:(now) => now === 1 || now === 4 ? button('door', sheet?.dataset.open === 'true' ? ['Cerrar la puerta', 'Close the door'] : ['Abrir la puerta', 'Open the door'], true) : '',
    act(_, api){ sheet.dataset.open = sheet.dataset.open !== 'true'; on(scene.all('[data-at]'), (node) => sheet.dataset.open !== 'true' && node.dataset.at === String(api.now)); api.buttons(); },
    show(to){ sheet = scene.$('.fig-ad-stable'); sheet.dataset.open = to === 4; at(scene, to); },
  });
  let sheet = scene.$('.fig-ad-stable'); scene.go(0);
}

/* ---- La escalera y la pizarra ---- */
const LADDER = [
  [['«El doctor Adler está completamente loco».', '“Doctor Adler is quite crazy.”'], 'WL 63'],
  [['«Solo se siente seguro si puede mirar a su clase desde arriba».', '“He only feels secure if he can look down on his class.”'], 'WL 64'],
  [['«Me las arreglaré saltando, trepando y subiendo a pulso».', '“I shall see what I can do by jumping and clambering and pulling myself up by my muscles.”'], 'WL 64'],
  [['«Mientras la meta sea la misma, si deja un síntoma tiene que encontrar otro».', '“So long as his goal remains the same, if he gives up one symptom he must find another.”'], 'WL 63'],
  [['«Con un cambio de meta cambiarán también los hábitos y las actitudes».', '“With a change of goal, the mental habits and attitudes will also change.”'], 'WL 64'],
];
const MEANS = [['Quitar la escalera', 'Take the ladder away'], ['Quitar la silla', 'Take the chair away'], ['Volver a empezar', 'Start again']];
const PAINS = [[['migraña', 'migraine'], ['Quitar la migraña', 'Remove the migraine']], [['insomnio', 'insomnia'], ['Quitar el insomnio', 'Remove the insomnia']], [['otro síntoma', 'another symptom'], ['Volver a empezar', 'Start again']]];
function pizarron(ctx, cfg){
  const line = timeline(); let used = 0;
  const scene = story(ctx, 'pizarron', ctx.get(cfg.module), {
    tales:LADDER, wide:true,
    stage:wide(ctx, 'ad-slate', `${photo(ctx, cfg.image, FULL)}
      ${note('0', 46, 35, ['¿para qué sube?', 'why is he climbing?'], 'is-chalk is-big')}
      ${note('1', 46, 33, ['meta:|estar más alto|que los demás', 'goal:|to be higher|than the others'], 'is-chalk is-big')}
      <ol class="fig-ad-means" data-at="2">${[['la escalera', 'the ladder'], ['la silla', 'the chair'], ['a pulso', 'by climbing']].map((pair) => `<li class="fig-hand is-chalk">${t(pair)}</li>`).join('')}</ol>
      <ol class="fig-ad-means" data-at="3">${PAINS.map(([pair]) => `<li class="fig-hand is-chalk">${t(pair)}</li>`).join('')}</ol>
      ${note('3', 72, 34, ['meta: no tener|que conocer|a gente nueva', 'goal: not having|to meet|new people'], 'is-chalk is-faint')}
      ${note('4', 46, 33, ['por encima de los demás', 'above the others'], 'is-chalk is-big is-struck')}${note('4', 46, 47, ['con los demás', 'with the others'], 'is-chalk is-big is-warm', '--i:3')}
      <svg class="fig-ad-climb" viewBox="0 0 120 360" aria-hidden="true"><path pathLength="1" d="M58 352C46 300 74 262 56 214C44 170 72 130 58 84C54 60 58 34 60 12M42 34L60 10L80 32"/></svg>
      ${prop(ctx, 'escalera-croma-alfa', [378, 1729], 'data-mean="0"')}${prop(ctx, 'silla-croma-alfa', [665, 1490], 'data-mean="1"')}
      ${note('0 1 2', 73, 19.500, ['aquí arriba', 'up here'], 'is-warm')}`, 'style="--py:.62;--px:0"'),
    actions:(now) => now === 2 ? button('take', MEANS[used], true) : now === 3 ? button('cure', PAINS[used][1], true) : '',
    act(_, api){ line.stop(); used = (used + 1) % 3; paint(); api.buttons(); },
    show(to){ line.stop(); used = 0; sheet.dataset.view = to; at(scene, to); paint(); if (to === 2 || to === 3) [1, 2].forEach((n) => line.at(n * 2200, () => { if (calm.matches) return; used = n; paint(); scene.buttons(); })); },
  });
  const sheet = scene.$('.fig-ad-slate');
  function paint(){ const to = scene.now; sheet.dataset.mean = to < 2 ? 0 : to === 2 ? used : 'none'; scene.all('.fig-ad-means').forEach((list) => [...list.children].forEach((item, i) => { item.dataset.state = i < used ? 'gone' : i === used ? 'now' : 'later'; })); }
  scene.go(0);
}

/* ---- El pino ---- */
const PINE = [
  [['«Es la misma clase de árbol, un pino, pero hay dos estilos de vida distintos».', '“It is the same kind of a tree, a pine, but there are two distinct styles of life.”'], 'SL 98'],
  [['«Cada árbol tiene un patrón de vida y no es solo una reacción mecánica al entorno».', '“Every tree has a life pattern and is not merely a mechanical reaction to the environment.”'], 'SL 98'],
  [['«Mientras una persona está en una situación favorable no podemos ver con claridad su estilo de vida».', '“As long as a person is in a favorable situation we cannot see his style of life clearly.”'], 'SL 98-99'],
  [['«Las experiencias se interpretan antes de aceptarlas».', '“Experiences are interpreted before they are accepted.”'], 'WL 12'],
  [['«Quien mete a una persona en un casillero ya no ve cómo ponerla en ninguna otra clasificación».', '“Once they put a person in a pigeonhole, [they] do not see how he can be put into any other classification.”'], 'SL 103'],
];
const LEAF = 'M0 -120C46 -96 62 -34 40 22C28 54 12 74 0 92C-12 74 -28 54 -40 22C-62 -34 -46 -96 0 -120ZM0 -104V126M0 -66L26 -84M0 -66L-26 -84M0 -26L38 -50M0 -26L-38 -50M0 14L36 -12M0 14L-36 -12M0 50L22 32M0 50L-22 32', LEAF_2 = 'M4 -112C38 -104 66 -52 52 4C44 46 20 70 -2 90C-20 72 -34 40 -38 8C-44 -42 -34 -92 4 -112ZM2 -98C-6 -40 2 40 -8 128M0 -62L30 -76M0 -60L-22 -78M-2 -22L42 -40M-2 -20L-32 -40M0 18L38 0M-2 20L-32 2M-3 52L18 38M-4 54L-22 40';
function pino(ctx, cfg){
  const scene = story(ctx, 'pino', ctx.get(cfg.module), {
    tales:PINE, wide:true,
    stage:wide(ctx, 'ad-pine', `${photo(ctx, cfg.image, FULL)}<div class="fig-ad-peak">${photo(ctx, 'pino-cumbre', FULL)}</div><i class="fig-ad-dusk"></i>
      ${note('0', 85, 24, ['en el valle', 'in the valley'])}${note('1', 52, 63, ['en la cumbre', 'on the mountain|top'])}
      ${note('2', 52, 62, ['aquí se ve|cómo es', 'here you can see|what it is like'])}
      <svg class="fig-ad-years" data-at="3" viewBox="0 0 1672 941" aria-hidden="true"><path pathLength="1" d="M1196 868C1192 700 1200 420 1194 70"/><path class="is-tick" d="M1164 716H1228"/></svg>${note('3', 77, 73, ['hacia los 5 años|la idea ya está hecha', 'by about five|the idea is formed'], 'is-warm')}${note('3', 77, 20, ['lo que pase después|se entiende con ella', 'what comes later|is read through it'], '', '--i:2')}
      <svg class="fig-ad-leaves" data-at="4" viewBox="0 0 520 300" aria-hidden="true"><path pathLength="1" transform="translate(140 145)" d="${LEAF}"/><path pathLength="1" transform="translate(380 145) rotate(9)" d="${LEAF_2}"/></svg>${note('4', 60, 69, ['no hay dos iguales', 'no two are identical'], 'is-warm')}`, 'style="--py:.5;--px:0"'),
    actions:(now) => now < 3 ? button('move', sheet?.dataset.peak === 'true' ? ['Llevarlo al valle', 'Take it to the valley'] : ['Llevarlo a la cumbre', 'Take it to the mountain top'], true) : '',
    act(_, api){ sheet.dataset.peak = sheet.dataset.peak !== 'true'; const peak = sheet.dataset.peak === 'true'; on(scene.all('[data-at]'), (node) => node.dataset.at === (peak ? '1' : '0')); api.buttons(); },
    show(to){ sheet = scene.$('.fig-ad-pine'); sheet.dataset.view = to; sheet.dataset.peak = to === 1 || to === 2; at(scene, to); },
  });
  let sheet = scene.$('.fig-ad-pine'); scene.go(0);
}

/* ---- El calendario ---- */
const WEDNESDAY = [
  [['«Dijimos a todo el mundo que el fin del mundo llegaba el miércoles».', '“We told everybody we met that the end of the world was coming on Wednesday.”'], 'WL 9'],
  [['«Pero mi miércoles», dijo la profetisa, «no es vuestro miércoles».', '“But my Wednesday,” said the prophetess, “is not your Wednesday.”'], 'WL 9'],
  [['«Un significado privado no se puede poner a prueba nunca».', '“A private meaning can never be put to the test.”'], 'WL 9'],
  [['«Una palabra que significara algo para una sola persona en realidad no significaría nada».', '“A word which meant something to one person only would really be meaningless.”'], 'WL 8'],
  [['«Todo lo que sobrevive de ellos son las contribuciones que hicieron a la vida humana».', '“All that survives of them is the contributions they have made to human life.”'], 'WL 11'],
];
const LEAVES = [
  [['miércoles', 'Wednesday'], ['el fin|del mundo', 'the end of|the world']], [['jueves', 'Thursday'], ['todo sigue|en su sitio', 'everything is|still here']], [['mi miércoles', 'my Wednesday'], ['solo lo|entiendo yo', 'only I|understand it']],
  [['miércoles', 'Wednesday'], ['mercado|a las diez', 'market|at ten']], [['hoy', 'today'], ['el campo, el camino,|la casa, lo aprendido', 'the field, the road,|the house, the knowledge']],
];
const BESIDE = [['venden todo|lo que tienen', 'they sell|all they have'], ['«¿y ahora?»', '“and now?”'], ['nadie más lo|puede comprobar', 'nobody else|can check it'], ['cualquiera puede|comprobarlo', 'anyone can|check it'], ['¿a quién|le sirve?', 'whom does|it serve?']];
function calendario(ctx, cfg){
  let shown = -1;
  const page = (i) => `<b>${t(LEAVES[i][0])}</b><span>${t(LEAVES[i][1])}</span>`;
  const scene = story(ctx, 'calendario', ctx.get(cfg.module), {
    tales:WEDNESDAY,
    stage:free('ad-calendar', `${prop(ctx, cfg.image, [926, 1396], put(2, 0, 60))}<div class="fig-ad-pad"><div class="fig-ad-leaf fig-hand"></div></div>${BESIDE.map((pair, i) => note(i, 66, 34, pair, i === 4 ? 'is-warm' : '')).join('')}${credit(ctx)}`),
    actions:(now) => now < 4 ? button('tear', ['Arrancar la hoja', 'Tear off the leaf'], true) : '',
    act(_, api){ api.go(Math.min(4, api.now + 1)); },
    show(to){ at(scene, to); if (to > shown && shown >= 0 && !calm.matches){ const old = leaf.cloneNode(true); old.classList.add('is-torn'); pad.append(old); setTimeout(() => old.remove(), 1500); } leaf.innerHTML = page(to); leaf.dataset.view = to; shown = to; },
  });
  const pad = scene.$('.fig-ad-pad'), leaf = scene.$('.fig-ad-leaf'); scene.go(0);
}

/* ---- La mesa de las tres tareas ---- */
const TIES = [
  [['«Cómo encontrar una ocupación que nos permita sobrevivir dentro de los límites que impone la naturaleza de la Tierra».', '“How to find an occupation which will enable us to survive under the limitations set by the nature of the earth.”'], 'WL 7'],
  [['«El paso más grande por su propio bien y por el de la humanidad es asociarse».', '“The greatest step for his own welfare and for the welfare of mankind is association.”'], 'WL 6'],
  [['«Haga lo que haga una persona ante este problema, esa es su respuesta».', '“Whatever a human being does when confronted by this problem, this is his answer.”'], 'WL 6'],
  [['«La vida consiste en protegerme del daño, en encerrarme tras una empalizada, en escapar sin que me toquen».', '“Life means — to preserve myself against hurt, to stockade myself in, to escape untouched.”'], 'WL 7'],
  [['«La vida consiste en interesarme por los demás, en ser parte del todo y en aportar mi parte».', '“Life means — to be interested in my fellow men, to be part of the whole, to contribute my share.”'], 'WL 7-8'],
];
const LIGHTS = [[49, 50.500, 14, 22], [67, 50, 12, 22], [89, 56, 12, 32], [67, 52, 0, 0], [67, 54, 50, 60]];
function tareas(ctx, cfg){
  const scene = story(ctx, 'tareas', ctx.get(cfg.module), {
    tales:TIES, wide:true,
    stage:wide(ctx, 'ad-table', `${lit(ctx, cfg.image, FULL)}
      ${note('0 4', 48.500, 33, ['trabajo', 'work'], 'is-big')}${note('1 4', 61.500, 33, ['comunidad', 'community'], 'is-big')}${note('2 4', 84, 30, ['amor', 'love'], 'is-big')}
      ${note('3', 48.500, 34, ['no se|esfuerza', 'makes|no effort'])}${note('3', 62, 34, ['pocos|amigos', 'few|friends'], '', '--i:1')}${note('3', 83, 31, ['una relación|a medias', 'half a|relationship'], '', '--i:2')}
      ${spot('go0', 46, 42, 12, 20, ['Trabajo', 'Work'])}${spot('go1', 60, 38, 19, 22, ['Comunidad', 'Community'])}${spot('go2', 82, 36, 17, 46, ['Amor', 'Love'])}`, 'style="--py:.42;--px:0"'),
    act:jump,
    show(to){ at(scene, to); ['--sx', '--sy', '--sw', '--sh'].forEach((key, i) => sheet.style.setProperty(key, `${LIGHTS[to][i]}%`)); sheet.style.setProperty('--dim', to === 3 ? .5 : .34); },
  });
  const sheet = scene.$('.fig-ad-table'); scene.go(0);
}

/* ---- Las marcas de altura en la pared ---- */
const HEIGHT = [50, 75, 87, 96, 103, 110, 116, 122, 128, 133, 138, 143, 149]; // cm a cada edad, de 0 a 12 años (aproximados)
const KIDS = [
  { born:[0, 3], from:0, to:4, names:[['mayor', 'eldest'], ['segundo', 'second']] }, { born:[0, 3], from:4, to:9, names:[['mayor', 'eldest'], ['segundo', 'second']] }, { born:[0, 3, 6], from:6, to:9, names:[['mayor', 'eldest'], ['segundo', 'second'], ['pequeño', 'youngest']] },
  { born:[0], from:0, to:6, names:[['hijo único', 'only child']] }, { born:[0, 1, 8], from:8, to:12, names:[['mayor', 'eldest'], ['segundo', 'second'], ['tercero', 'third']] },
];
const BIRTHS = [
  [['Con demasiada frecuencia es «de forma repentina y brusca, sin ninguna preparación», como se ve desplazado de su sitio.', '“Too often it is quite suddenly and sharply, without any preparation, that he finds himself ousted from his position.”'], 'WL 144'],
  [['«Soy muy desgraciado porque nunca podré ser tan mayor como mi hermano», decía llorando un niño de cuatro años.', '“I am so unhappy because I can never be as old as my brother,” cried a boy of four.'], 'PN 161'],
  [['«Todos los demás hijos pueden ser destronados; el pequeño no puede serlo nunca».', '“All other children can be dethroned; but the youngest can never be dethroned.”'], 'WL 150'],
  [['«Quiere ser el centro de atención todo el tiempo».', '“He wants to be the center of attention all the time.”'], 'WL 152'],
  [['«Cuenta la situación, no el simple orden de nacimiento».', '“The situation counts, not the mere order of birth.”'], 'WL 149'],
];
function marcas(ctx, cfg){
  const line = timeline(), y = (cm) => 893 - cm * 4.050; let year = 0;
  const scene = story(ctx, 'marcas', ctx.get(cfg.module), {
    tales:BIRTHS, wide:true,
    stage:wide(ctx, 'ad-wall', `${photo(ctx, cfg.image, FULL)}<svg class="fig-ad-marks" viewBox="0 0 1672 941" role="img" aria-label="${esc(L(['Marcas de altura de los hermanos en la pared', 'Height marks of the siblings on the wall']))}"><defs><filter id="fig-ad-lead"><feTurbulence baseFrequency=".05" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="3.200"/></filter></defs><g filter="url(#fig-ad-lead)"></g></svg><p class="fig-hand fig-ad-when"></p>`, 'style="--py:.86;--px:0"'),
    actions:(now) => button('year', year < 12 ? ['Pasa un año', 'A year goes by'] : ['Volver al principio', 'Back to the start'], true),
    act(_, api){ line.stop(); year = year < 12 ? year + 1 : KIDS[api.now].from; draw(true); api.buttons(); },
    show(to){ line.stop(); const { from, to:end } = KIDS[to]; year = calm.matches ? end : from; draw(); if (!calm.matches) for (let n = from + 1; n <= end; n++) line.at((n - from) * 1100, () => { year = n; draw(true); }); },
  });
  const group = scene.$('.fig-ad-marks g:last-child'), when = scene.$('.fig-ad-when');
  const say = (x, py, pair, c = '') => L(pair).split('|').map((row, i) => `<text class="${c}" x="${x}" y="${py + i * 36}">${esc(row)}</text>`).join('');
  function draw(fresh){
    const to = scene.now, { born, names } = KIDS[to], left = [840, 1080, 1320]; let html = '';
    born.forEach((start, k) => {
      const age = year - start, x = born.length === 1 ? 1000 : left[k] + (born.length === 2 ? 90 : 0); if (age < 0) return;
      for (let a = 0; a <= Math.min(12, age); a++){ const last = a === age; html += `<path class="${last ? 'is-now' : ''} ${last && fresh ? 'is-new' : ''}" d="M${x} ${y(HEIGHT[a])}l${last ? 132 : 84} ${(a % 3) - 1}"/>${last || a % 2 === 0 ? `<text class="is-age ${last ? 'is-now' : ''}" x="${x + (last ? 140 : 92)}" y="${y(HEIGHT[a]) + 9}">${a}</text>` : ''}`; }
      html += say(x, 836, names[k], 'is-name');
      if (to === 0 && !k) html += say(x, y(HEIGHT[age]) - 58, year < 3 ? ['todo para él', 'everything is his'] : ['ha perdido|su sitio', 'has lost|his place'], 'is-red');
      if (to === 1 && k){ const rival = HEIGHT[year - born[0]]; html += `<path class="is-chase" d="M${x + 60} ${y(HEIGHT[age]) - 12}C${x + 70} ${y(rival) + 30} ${x - 20} ${y(rival) + 6} ${left[0] + 262} ${y(rival) + 2}"/>${say(x + 80, y(rival) - 2, ['siempre hay|alguien delante', 'there is always|someone ahead'], 'is-red')}`; }
      if (to === 2 && k === 2) html += say(x - 10, y(HEIGHT[age]) - 58, ['dos por delante,|nadie detrás', 'two ahead,|none behind'], 'is-red');
      if (to === 4 && k === 2) html += say(x - 10, y(HEIGHT[age]) - 58, ['8 años después:|como un mayor', '8 years later:|like an eldest'], 'is-red');
      if (to === 4 && k === 1) html += say(left[0] + 60, y(HEIGHT[year]) - 26, ['se llevan un año', 'one year apart'], 'is-red');
    });
    if (to === 3) html += `<path class="is-adult" d="M1000 ${y(176)}l170 -2"/>${say(1180, y(176) + 8, ['el padre', 'the father'])}${say(1180, y(HEIGHT[Math.min(12, year)]) + 60, ['ningún hermano|con quien medirse', 'no sibling|to compete with'], 'is-red')}`;
    group.innerHTML = html; when.textContent = L([`año ${year}`, `year ${year}`]);
  }
  scene.go(0);
}

/* ---- El valle con y sin lo que otros aportaron ---- */
const VALLEY = [
  [['«Vemos tierra cultivada; vemos caminos y edificios».', '“We see cultivated ground; we see roadways and buildings.”'], 'WL 11'],
  [['«No han dejado ningún rastro detrás de ellos».', '“They have left no trace behind them.”'], 'WL 11'],
  [['«Toda la vida humana avanza por esta gran línea de acción: de abajo arriba, de menos a más, de la derrota a la victoria».', '“The whole of human life proceeds along this great line of action — from below above, from minus to plus, from defeat to victory.”'], 'WL 69'],
  [['«Por útil entiendo en interés de la humanidad en general».', '“By useful I mean in the interests of mankind generally.”'], 'PN 131'],
  [['«Esta capacidad hay que entrenarla y ejercitarla».', '“This capacity must be trained and exercised or its development will be frustrated.”'], 'WL 18'],
];
function puente(ctx, cfg){
  const scene = story(ctx, 'puente', ctx.get(cfg.module), {
    tales:VALLEY, wide:true,
    stage:wide(ctx, 'ad-valley', `${photo(ctx, 'valle-vacio', FULL)}<div class="fig-ad-works">${photo(ctx, cfg.image, FULL)}</div><i class="fig-ad-cut"></i>
      ${note('0', 51, 41, ['un puente', 'a bridge'])}${note('0', 66, 30, ['casas', 'houses'], '', '--i:1')}${note('0', 84, 41, ['bancales', 'terraces'], '', '--i:2')}${note('0', 74, 74, ['agua para regar', 'water for the fields'], '', '--i:3')}
      ${note('2', 50, 70, ['de abajo…', 'from below…'])}${note('2', 80, 22, ['…arriba', '…to above'], '', '--i:1')}
      ${note('3', 51, 24, ['¿me sirve|solo a mí?', 'does it serve|only me?'])}${note('3', 78, 24, ['¿sirve también|a otros?', 'does it also|serve others?'], 'is-warm')}`, 'style="--py:.5;--px:0"'),
    actions:(now) => button('swap', cut > 90 ? ['Poner lo que aportaron', 'Put back what they contributed'] : ['Quitar lo que aportaron', 'Remove what they contributed'], true),
    act(_, api){ slide(cut > 90 ? 40 : 100, 1.6); api.buttons(); },
    show(to){ at(scene, to); slide([40, 100, 40, 70, 40][to], to === 4 ? 6 : 1.6, to === 4 ? 100 : null); },
  });
  const sheet = scene.$('.fig-ad-valley'); let cut = 40, held = false;
  function slide(to, seconds, from){ cut = to; if (from != null && !calm.matches){ sheet.style.setProperty('--pace', '0s'); sheet.style.setProperty('--cut', `${from}%`); void sheet.offsetWidth; } sheet.style.setProperty('--pace', `${seconds}s`); sheet.style.setProperty('--cut', `${to}%`); sheet.dataset.half = to > 45 && to < 95; }
  const follow = (event) => { const box = sheet.getBoundingClientRect(); slide(clamp((event.clientX - box.left) / box.width * 100, 40, 100), 0); };
  sheet.addEventListener('pointerdown', (event) => { if (event.pointerType === 'touch') return; held = true; follow(event); event.preventDefault(); });
  addEventListener('pointermove', (event) => { if (held) follow(event); }); addEventListener('pointerup', () => { if (held){ held = false; scene.buttons(); } });
  scene.go(0);
}

/* ---- Primeros recuerdos ---- */
const KEEP = [['rec-pelota-croma-alfa', [904, 1283]], ['rec-brida-croma-alfa', [1372, 999]], ['rec-cuna-croma-alfa', [999, 997]], ['rec-sidra-croma-alfa', [1312, 983]]];
const RECALL = [
  [['«No hay recuerdos casuales».', '“There are no ‘chance memories.’”'], 'WL 73'],
  [['La mujer que lo cuenta añade: «Aún hoy detesto que me hagan fotos».', 'The woman who tells it adds: “To this day I detest having my picture taken.”'], 'WL 83'],
  [['Después montó mejor que su hermana, pero el disgusto no se le pasó «en absoluto».', 'She later surpassed her sister as a horsewoman, but this “never mellowed this disappointment in the least.”'], 'WL 81'],
  [['«Se abrió la puerta cuando me caí y entró mi madre, horrorizada».', '“The door opened when I fell and my mother came in and was horrified.”'], 'WL 87'],
  [['No sabe si por eso le disgustan la sidra y las demás bebidas alcohólicas.', 'She does not know if this has anything to do with her dislike for cider and other intoxicating beverages.'], 'WL 84'],
];
const GUESS = [ // dos lecturas; la primera cifra es la de Adler, y lo que él escribió
  null,
  [1, ['«Somos una familia unida»', '“We are a close family”'], ['«A él le dan más que a mí»', '“He gets more than I do”'], ['«Pusieron a mi hermano en un trono y le dieron una pelota roja. ¿Y a mí qué me dieron?». Adler ve además a una persona muy atada a su familia.', '“They put my brother on a throne and gave him a bright red ball; but what did they give to me?” Adler also sees a person closely bound to her family.'], 'WL 83-84'],
  [0, ['«Si me descuido, ganará ella»', '“If I’m not careful, she wins”'], ['«Los caballos son peligrosos»', '“Horses are dangerous”'], ['«Mi hermana mayor siempre ganará. La única manera de estar a salvo es ser la primera». Adler reconoce a la segunda hija, que siempre corre detrás de alguien.', '“My older sister will always win. The only way to be safe is to be first.” Adler recognises the second child, always running after someone.'], 'WL 80-81'],
  [1, ['«Soy fuerte y me recuperé»', '“I am strong and I recovered”'], ['«No me cuidaron bien»', '“They did not take care of me”'], ['«No me cuidó lo suficiente». Al caerse consiguió la atención de su madre y tuvo a quién culpar. Ahora la culpa es del taxista.', '“She did not take good enough care of me.” By falling he gained his mother’s attention and someone to blame. Now the taxi driver is at fault.'], 'WL 87'],
  [0, ['«Si me equivoco, lo corrijo»', '“If I am wrong, I correct it”'], ['«Mejor no probar nada»', '“Better not to try anything”'], ['«Cometo errores, pero cuando veo que lo son, los corrijo». Adler ve a una persona activa y valiente.', '“I make mistakes, but when I see they are mistakes I correct them.” Adler sees an active, courageous person.'], 'WL 85'],
];
function recuerdos(ctx, cfg){
  const scene = story(ctx, 'recuerdos', ctx.get(cfg.module), {
    tales:RECALL,
    stage:free('ad-keep', `${KEEP.map(([name, size], i) => prop(ctx, name, size, `data-keep="${i}"`)).join('')}${KEEP.map((_, i) => spot(`go${i + 1}`, i % 2 * 50 + 2, Math.floor(i / 2) * 50 + 2, 46, 46, [['La pelota roja', 'The red ball'], ['Los dos ponis', 'The two ponies'], ['La cuna', 'The cradle'], ['La sidra', 'The cider']][i])).join('')}<p class="fig-hand is-warm fig-ad-reading"></p>${credit(ctx)}`),
    actions:(now) => now ? button('g0', GUESS[now][1]) + button('g1', GUESS[now][2]) : '',
    after:(to) => to ? `<p class="fig-ad-ask">${t(['¿Qué se dice a sí misma esta persona con el recuerdo?', 'What is this person telling themselves with the memory?'])}</p>` : '',
    act(what, api){ if (jump(what, api)) return; const [right, a, b, said, ref] = GUESS[api.now], mine = Number(what[1]); pick(api, what); api.reader.querySelector('.fig-ad-ask').outerHTML = `<p class="fig-ad-ask">${t(mine === right ? ['Así lo leyó Adler:', 'That is how Adler read it:'] : ['Adler leyó otra cosa:', 'Adler read it differently:'])}</p>${told(said, ref)}`; reading.textContent = L([a, b][right]); reading.dataset.on = true; api.bar.querySelector(`[data-do="g${right}"]`).dataset.right = true; api.bar.querySelectorAll('[data-do]').forEach((node) => { node.disabled = true; }); },
    show(to){ sheet.dataset.view = to; reading.dataset.on = false; scene.all('[data-keep]').forEach((node, i) => { node.dataset.big = i === to - 1; }); },
  });
  const sheet = scene.$('.fig-ad-keep'), reading = scene.$('.fig-ad-reading'); scene.go(0);
}

/* ---- La ventana ---- */
const WINDOW = [
  [['«Recuerdo que a los cuatro años estaba en casa, sentado junto a la ventana, y me interesaba ver cómo trabajaba la gente».', '“I remember at four years of age sitting at home close by the window, looking out on the street and being interested to see the people working there.”'], 'WL 85'],
  [['«Quiere ver trabajar a los demás; él solo quiere sentarse junto a la ventana y mirarlos».', '“He wants to see others work; he himself wants only to sit by the window and watch them.”'], 'WL 85'],
  [['«No conseguiremos nada con reproches».', '“We shall accomplish nothing by reproaching him.”'], 'WL 86'],
  [['«Su interés principal es mirar».', '“His main interest is in looking.”'], 'WL 86'],
  [['«Abrió una tienda de arte y así pudo contribuir, en la medida de sus posibilidades».', '“He opened an art shop and in this way he was able to contribute in his own degree to our division of labor.”'], 'WL 86'],
];
function ventanal(ctx, cfg){
  const scene = story(ctx, 'ventanal', ctx.get(cfg.module), {
    tales:WINDOW, wide:true,
    stage:wide(ctx, 'ad-pane', `<div class="fig-ad-view">${photo(ctx, cfg.image, FULL)}</div><i class="fig-ad-inside"></i>
      ${note('0', 47, 65.500, ['cuatro años, y mirando', 'four years old, watching'])}
      ${note('1', 47.500, 65.500, ['ellos trabajan,', 'they work,'])}${note('1', 73, 65.500, ['yo miro', 'I watch'], 'is-warm', '--i:1')}
      ${note('2', 47, 65.500, ['reñirle', 'reproaches'], 'is-struck')}${note('2', 62, 65.500, ['medicinas', 'medicines'], 'is-struck', '--i:1')}
      ${note('3', 47, 65.500, ['mirar es lo suyo', 'looking is his strength'], 'is-warm')}
      ${note('4', 49, 65.500, ['una tienda de arte', 'an art shop'], 'is-warm is-big')}`, 'style="--py:.08;--px:0"'),
    show(to){ sheet.dataset.view = to; at(scene, to); },
  });
  const sheet = scene.$('.fig-ad-pane'); scene.go(0);
}

/* ---- Los sueños antes del examen ---- */
const DREAMS = [
  [['«La meta del sueño son los sentimientos que deja».', '“The goal of the dream is the feelings it leaves behind.”'], 'WL 98'],
  [['«Se engaña a sí mismo al identificar el examen con el abismo».', '“He fools himself by identifying the examination with the abyss.”'], 'WL 104'],
  [['«Se levanta contento, despejado y con más ánimo que antes».', '“Next morning he gets up feeling happy, fresh, and more courageous than before.”'], 'WL 104'],
  [['«El sueño es un puente entre el problema real de ahora y el estilo de vida».', '“The dream is a bridge between the present real problem and the style of life.”'], 'WL 107'],
  [['«La interpretación de los sueños es siempre individual».', '“The interpretation of dreams is therefore always individual.”'], 'WL 107'],
];
const MOTIFS = [[['Volar', 'Flying'], ['«¿sigo o no sigo?»|no hay obstáculos', '“should I go on?”|there are no obstacles']], [['Caer', 'Falling'], ['más miedo a perder|que ganas de avanzar', 'more fear of defeat|than wish to go on']], [['Perder el tren', 'Missing a train'], ['«que esto pase|sin mí»', '“let this pass|without me”']], [['Un examen', 'An examination'], ['«no lo llevas preparado»|o «ya lo pasaste»', '“you are not prepared”|or “you passed it before”']]];
function suenos(ctx, cfg){
  const scene = story(ctx, 'suenos', ctx.get(cfg.module), {
    tales:DREAMS, wide:true,
    stage:wide(ctx, 'ad-dream', `${photo(ctx, cfg.image, FULL)}<div class="fig-ad-summit">${photo(ctx, 'cumbre', [1664, 936])}</div><i class="fig-ad-sleep"></i>
      ${note('0', 53, 34, ['¿con qué ánimo|se despierta?', 'in what mood|do they wake?'], 'is-big')}
      ${note('1', 52, 30, ['«tengo que|retroceder»', '“I must|run back”'], 'is-big')}${note('2', 52, 26, ['«puedo con esto»', '“I can do this”'], 'is-big')}
      ${note('3', 53, 26, ['un examen', 'an exam'], 'is-big')}${note('3', 53, 40, ['para uno,|un abismo', 'for one,|an abyss'], '', '--i:1')}${note('3', 78, 40, ['para otro,|una cumbre', 'for the other,|a summit'], '', '--i:2')}
      <p class="fig-hand is-big fig-ad-motif" data-at="4" style="left:50%;top:26%"></p>`, 'style="--py:.5;--px:0"'),
    actions:(now) => now === 4 ? MOTIFS.map(([pair], i) => button(`m${i}`, pair)).join('') : '',
    act(what, api){ pick(api, what); tell(Number(what[1])); },
    show(to){ sheet.dataset.view = to; at(scene, to); if (to === 4) tell(0); },
  });
  const sheet = scene.$('.fig-ad-dream'), motif = scene.$('.fig-ad-motif');
  function tell(i){ motif.innerHTML = t(MOTIFS[i][1]); motif.animate?.([{ opacity:0 }, { opacity:1 }], calm.matches ? 0 : 700); sheet.dataset.motif = i; }
  scene.go(0);
}

/* ---- Huellas en la nieve ---- */
// Los caminos van en metros del suelo: x a los lados, d de fondo. La casa está en (6.8, 30).
const ring = Array.from({ length:15 }, (_, i) => [.95 + Math.sin(i * .46) * .95, 3.35 - Math.cos(i * .46) * .85]);
const PATHS = [
  [[-.3, 1.2], [.5, 3], [1.3, 6], [1.9, 8.500], [2.5, 8.700], [2.600, 7.900], [2.1, 6], [1.45, 3.600], [.8, 1.2]], [[-.3, 1.2], [.25, 1.9], ...ring],
  [[-.3, 1.2], [.1, 2.6], [.6, 4.200], [.95, 4], [1, 2.500], [1.200, 2.200], [1.6, 3.200], [2.3, 5.200], [2.700, 5], [2.600, 3.200], [2.900, 2.900], [3.700, 4.700]],
  [[-.3, 1.2], [.15, 1.9], [-.35, 2.5], [.55, 3.300], [1.500, 3.900], [.8, 5.100], [2.2, 7], [3, 10.500], [4.700, 18], [6.700, 29]], null,
];
const SNOW = [
  [['«Un temor exagerado a lo que podría llegar a pasar».', '“The fear of what might conceivably happen!”'], 'PT 104'],
  [['«La impresión es la de un círculo mágico trazado alrededor de la persona enferma».', '“The impression obtained is that of some magic circle drawn around the sick person.”'], 'PT 105'],
  [['Penélope tejía de día y destejía de noche: «la destrucción del trabajo empezado».', 'Like Penelope at her loom: “destruction of work begun.”'], 'PT 105'],
  [['«¡Qué no habría conseguido de haber estado bien, si ha conseguido tanto estando enfermo!».', '“What might he not have accomplished had he been well, he who has accomplished so much though ill!”'], 'PT 106'],
  [['«Toda responsabilidad por el éxito parece quedar anulada».', '“All responsibility in connection with success appears to be cancelled.”'], 'PT 107'],
];
const HURDLES = [[.05, 2.150, 1, ['cansancio', 'tiredness']], [1.05, 3.650, 1.2, ['jaqueca', 'headache']], [2.3, 8.200, 2.3, ['insomnio', 'insomnia']]];
const ground = (x, d) => [1150 + x * 440 / d, 487 + 440 / d];
function track(path){ // pisadas cada 42 cm, una a cada lado
  const feet = []; let walked = 0, next = 0, side = 1;
  for (let i = 1; i < path.length; i++){ const [ax, ad] = path[i - 1], [bx, bd] = path[i], long = Math.hypot(bx - ax, bd - ad), ux = (bx - ax) / long, ud = (bd - ad) / long;
    while (next <= walked + long){ const s = next - walked, x = ax + ux * s - ud * .1 * side, d = ad + ud * s + ux * .1 * side; feet.push([x, d, ux, ud]); side = -side; next += d > 11 ? .8 : .42; } walked += long; }
  const line = (x, d, ux, ud, from, to, drop) => { const [x1, y1] = ground(x + ux * from, d + ud * from), [x2, y2] = ground(x + ux * to, d + ud * to); return `M${x1.toFixed(1)} ${(y1 + drop).toFixed(1)}L${x2.toFixed(1)} ${(y2 + drop).toFixed(1)}`; };
  return feet.map((foot, i) => { const w = Math.max(1.4, 440 * .082 / foot[1]); return `<g style="--i:${i}">${[[.02, .1, 1, 0], [-.115, -.1, .8, 0]].map(([from, to, k]) => `<path class="is-rim" stroke-width="${(w * k * 1.12).toFixed(1)}" d="${line(...foot, from, to, w * .13)}"/><path stroke-width="${(w * k).toFixed(1)}" d="${line(...foot, from, to, 0)}"/>`).join('')}</g>`; }).join('');
}
function huellas(ctx, cfg){
  const circle = Array.from({ length:41 }, (_, i) => ground(.95 + Math.sin(i / 40 * Math.PI * 2) * 1.350, 3.45 - Math.cos(i / 40 * Math.PI * 2) * 1.250).map((v) => v.toFixed(1)).join(' ')).join('L');
  const hurdle = ([x, d, w, pair]) => { const [ax, ay] = ground(x - w / 2, d), [bx] = ground(x + w / 2, d), h = 440 * .34 / d; return `<g class="is-hurdle"><path d="M${ax} ${ay + 4}V${ay - h}M${bx} ${ay + 4}V${ay - h}M${ax - 6} ${ay - h * .92}H${bx + 6}M${ax - 6} ${ay - h * .5}H${bx + 6}"/>${L(pair).split('|').map((row, i, all) => `<text style="font-size:${(26 + 34 / d).toFixed(0)}px" x="${bx + 16}" y="${ay - h * .45 + (i - (all.length - 1) / 2) * (24 + 30 / d)}">${esc(row)}</text>`).join('')}</g>`; };
  const scene = story(ctx, 'huellas', ctx.get(cfg.module), {
    tales:SNOW, wide:true,
    stage:wide(ctx, 'ad-snow', `${photo(ctx, cfg.image, FULL)}<svg class="fig-ad-prints" viewBox="0 0 1672 941" aria-hidden="true">${PATHS.map((path, i) => path ? `<g data-at="${i} 4">${i === 1 ? `<path class="is-ring" d="M${circle}Z"/>` : ''}${track(path)}${i === 3 ? HURDLES.map(hurdle).join('') : ''}</g>` : '').join('')}</svg>
      ${note('0', 84, 62, ['da media|vuelta', 'turns|back'])}${note('1', 88, 74, ['el círculo|mágico', 'the magic|circle'])}${note('2', 88, 74, ['va y viene', 'to and fro'])}${note('3', 51, 60, ['llega, pero|con excusa', 'arrives, but|with an excuse'])}
      ${note('4', 53, 23, ['«si no tuviera esto,|sería el primero»', '“if I didn’t have this,|I would be the first”'], 'is-warm is-big')}${note('0 1 2 3', 69.500, 34, ['la tarea', 'the task'])}`, 'style="--py:.62;--px:0"'),
    actions:(now) => now < 4 ? button('walk', ['Volver a andar', 'Walk again'], true) : '',
    act(){ walk(); },
    show(to){ sheet.dataset.view = to; at(scene, to); walk(); },
  });
  const sheet = scene.$('.fig-ad-snow'); function walk(){ sheet.classList.remove('is-walking'); void sheet.offsetWidth; sheet.classList.add('is-walking'); }
  scene.go(0);
}

/* ---- La barricada ---- */
const BLOCK = [
  [['«Detrás de su barricada de síntomas el paciente se siente escondido y seguro».', '“Behind his barricade of symptoms the patient feels hidden and secure.”'], 'PN 54-55'],
  [['«En el “sí” está el reconocimiento del sentimiento social; en el “pero”, la retirada y los medios para asegurarla».', '“In the ‘yes’ there is the recognition of social feeling; in the ‘but’ the retreat and the means of securing it.”'], 'SI 174'],
  [['«Casi con seguridad nombraría esa exigencia concreta de la sociedad que está intentando evitar».', '“He would almost certainly name that particular demand of society that it might be assumed he was trying to evade.”'], 'PT 201'],
  [['«La conversación siempre deja ver un “si” muy marcado».', '“The discussion invariably reveals an accented ‘if.’”'], 'PN 124'],
  [['«Una explicación de verdad tiene que ser tan clara que el paciente reconozca y sienta en ella, al instante, su propia experiencia».', '“A real explanation must be so clear that the patient knows and feels his own experience in it instantly.”'], 'PN 126'],
];
const WISHES = [[['«Buscaría trabajo»', '“I would look for a job”'], ['el trabajo', 'work']], [['«Me casaría»', '“I would marry”'], ['el amor', 'love']], [['«Saldría con gente»', '“I would go out with people”'], ['la comunidad', 'community']]];
function pregunta(ctx, cfg){
  const scene = story(ctx, 'pregunta', ctx.get(cfg.module), {
    tales:BLOCK, wide:true,
    stage:wide(ctx, 'ad-block', `${photo(ctx, 'barricada-0', FULL)}<div class="fig-ad-pile" data-pile="1">${photo(ctx, 'barricada-1', FULL)}</div><div class="fig-ad-pile" data-pile="3">${photo(ctx, cfg.image, FULL)}</div>
      ${note('0', 55, 20, ['«esto|me detiene»', '“this thing|stops me”'], 'is-chalk')}${note('1', 56, 19, ['sí,', 'yes,'], 'is-chalk is-huge')}${note('1', 72.500, 19, ['pero…', 'but…'], 'is-chalk is-huge is-warm', '--i:1')}
      ${note('2', 54.500, 19, ['¿y si|estuviera|bien?', 'and if|you were|well?'], 'is-chalk')}<p class="fig-hand is-chalk is-warm is-big fig-ad-task"></p>
      ${note('3', 54.500, 17, ['me casaría si…', 'I would marry if…'], 'is-chalk')}${note('3', 54.500, 25.500, ['volvería al trabajo si…', 'I would resume my work if…'], 'is-chalk', '--i:1')}${note('3', 54.500, 34, ['haría el examen si…', 'I would sit for my examination if…'], 'is-chalk', '--i:2')}
      ${note('4', 56, 30, ['una tarea', 'a task'], 'is-chalk is-big')}${note('4', 72, 30, ['y ya no|a solas', 'and no|longer alone'], 'is-chalk', '--i:2')}`, 'style="--py:.34;--px:0"'),
    actions:(now) => now === 2 ? WISHES.map(([pair], i) => button(`w${i}`, pair)).join('') : '',
    act(what, api){ pick(api, what); task.innerHTML = `${t(['detrás:', 'behind it:'])}<br>${t(WISHES[Number(what[1])][1])}`; task.dataset.on = true; sheet.dataset.pile = 1; },
    show(to){ at(scene, to); task.dataset.on = false; sheet.dataset.pile = to === 4 ? 0 : 3; },
  });
  const sheet = scene.$('.fig-ad-block'), task = scene.$('.fig-ad-task'); scene.go(0);
}

/* ---- La Princesa ---- */
const PRINCESS = [
  [['«Se sintió tan humillada que también dejó este trabajo».', '“She felt so humiliated that she left this job also.”'], 'WL 64-65'],
  [['«Bastaba con que expresara un deseo para que se le concediera».', '“She had only to express a wish for it to be granted.”'], 'WL 65'],
  [['«No se sentía bastante fuerte para salir de casa, y los de casa tenían que mantenerla y ocuparse de ella en todo».', '“She did not feel strong enough to leave home and those at home must support her and look after her in every way.”'], 'WL 65'],
  [['«No debo ser débil nunca. No debo quedar expuesta nunca».', '“I must never be weak, I must never be exposed.”'], 'WL 66'],
  [['Las preguntas no se hacen de una en una, «sino conversando; nunca de forma mecánica».', 'The questions “should not be put point by point, but conversationally, never mechanically.”'], 'SI 304'],
];
const TYPED = {
  0:[['Mujer. 30 años.', 'Woman. Aged 30.'], ['Angustia. Sin amigos.', 'Anxiety. No friends.'], ['Taquígrafa, a ratos.', 'Stenographer, now and then.'], ['Vive a cargo de su familia.', 'Supported by her family.'], ['Unos 8 años de tratamiento.', 'About 8 years of treatment.']],
  2:[['Recuerdo 1. Cuatro años.', 'Memory 1. Four years old.'], ['Unos niños juegan y gritan:', 'Some children play and shout:'], ['«¡Que viene la bruja!»', '“The witch is coming!”'], ['', ''], ['Recuerdo 2. El profesor de', 'Memory 2. The piano teacher'], ['piano intenta besarla.', 'tries to kiss her.'], ['No vuelve a tocar.', 'She never plays again.']],
};
const ASKED = [['¿Qué molestias tiene?', 'What are your complaints?'], ['¿Cuál era su situación cuando empezaron?', 'How were you situated when you noticed your symptoms?'], ['¿Cuál es ahora?', 'How are you situated now?'], ['¿En qué trabaja?', 'What is the nature of your calling?'], ['¿Cómo son sus padres y cómo se han llevado con usted?', 'What are your parents like, and what was their relation to yourself?'], ['¿Cuántos hermanos tiene y qué lugar ocupa entre ellos?', 'How many brothers and sisters have you, and how are you placed among them?'],
  ['¿Quién era el favorito del padre o de la madre?', 'Who was your father’s or your mother’s favourite?'], ['Buscar señales de mimo en la infancia.', 'Look for signs of pampering in childhood.'], ['¿Qué enfermedades tuvo de pequeño y cómo las vivió?', 'Illnesses and attitude to illnesses in childhood?'], ['¿Primeros recuerdos de la infancia?', 'Earliest recollections of childhood?'], ['¿Qué teme o qué ha temido más?', 'What do you fear, or what did you fear the most?'], ['¿Qué ideas tenía y tiene sobre el otro sexo?', 'What are your ideas about the other sex?'],
  ['¿Qué profesión le habría interesado más? ¿Por qué no la siguió?', 'What calling would have most interested you? Why did you not adopt it?'], ['¿Ambicioso, sensible, colérico, mandón, tímido, impaciente?', 'Ambitious, sensitive, inclined to outbursts, domineering, shy, impatient?'], ['¿Cómo son las personas que tiene alrededor?', 'What sort of persons are around you at present?'], ['¿Cómo duerme?', 'How do you sleep?'], ['¿Qué sueña? ¿Cae, vuela, pierde el tren?', 'Dreams? Falling, flying, missing a train?'], ['¿Enfermedades en la familia?', 'Illnesses in the family tree?']];
function princesa(ctx, cfg){
  const line = timeline(); let page = 0;
  const scene = story(ctx, 'princesa', ctx.get(cfg.module), {
    tales:PRINCESS,
    stage:free('ad-case', `<div data-at="0 2 4" class="fig-ad-thing is-machine">${prop(ctx, 'maquina-croma-alfa', [975, 1487], put(3, 0, 88))}<div class="fig-ad-typed"></div></div><div data-at="1 3" class="fig-ad-thing">${prop(ctx, cfg.image, [1056, 966], put(6, 6, 72))}</div>
      ${note('1', 12, 75, ['«Todos me llamaban|Princesa»', '“Everybody used to|call me Princess”'], 'is-big is-warm')}${note('3', 5, 75, ['«soy de otro planeta|y allí soy princesa»', '“I belong to another planet,|where I am a princess”'], 'is-big is-warm')}${credit(ctx)}`),
    actions:(now) => now === 4 ? button('page', page < 5 ? ['Preguntas siguientes', 'Next questions'] : ['Volver a la primera', 'Back to the first'], true) : '',
    act(_, api){ page = (page + 1) % 6; type(4); api.buttons(); },
    show(to){ page = 0; at(scene, to); type(to); },
  });
  const sheet = scene.$('.fig-ad-typed');
  function type(to){ line.stop(); const rows = to === 4 ? ASKED.slice(page * 3, page * 3 + 3).map((pair, i) => [`${page * 3 + i + 1}. ${pair[0]}`, `${page * 3 + i + 1}. ${pair[1]}`]) : TYPED[to]; if (!rows) return; sheet.dataset.view = to; sheet.innerHTML = rows.map((pair) => `<p>${esc(L(pair)) || '&nbsp;'}</p>`).join('');
    if (calm.matches) return; [...sheet.children].forEach((row, i) => { row.dataset.off = true; line.at(300 + i * (to === 4 ? 650 : 480), () => { delete row.dataset.off; }); }); }
  scene.go(0);
}

/* ---- La consulta, en plano ---- */
const HELP = [
  [['«La distancia respecto al médico revela […] mucho del carácter del paciente».', '“The distance from the doctor or the consultant reveals […] a good deal about the patient’s nature.”'], 'SI 287'],
  [['«Todo intento de mostrarse autoritario prepara el camino del fracaso».', '“Any attempt at assuming an authoritative manner prepares the way for a failure.”'], 'SI 289'],
  [['«Tenemos que ser escépticos hasta que la clave resulte evidente por sí misma».', '“We must be sceptical until the key becomes self-evident.”'], 'WL 72'],
  [['«Tenemos que poder ver con sus ojos y escuchar con sus oídos».', '“We must be able to see with his eyes and listen with his ears.”'], 'WL 72'],
  [['«Si una persona así pudiera hacer de anfitrión […] mejoraría muchísimo».', '“If such a person could act as a host in society […] he would improve tremendously.”'], 'SL 112'],
  [['«Había perdido todo el ánimo para vivir. En nuestras conversaciones lo he encontrado otra vez», le dijo un paciente.', '“I had lost all courage to live. In our consultations I have found it again,” one patient told him.'], 'SI 291'],
];
const SEATS = [[455, 300, ['la butaca de al lado', 'the armchair beside him']], [400, 520, ['la silla de enfrente', 'the chair opposite']], [130, 380, ['el sofá del fondo', 'the sofa at the back']], [215, 640, ['la silla junto a la puerta', 'the chair by the door']], [760, 655, ['de pie, en la ventana', 'standing by the window']]], DOCTOR = [680, 330];
const DONT = [['dar consejos antes de tiempo', 'premature advice'], ['palabras duras', 'harsh words'], ['llegar tarde', 'being unpunctual'], ['discutir', 'getting into a dispute'], ['bostezar', 'yawning'], ['«no hay esperanza»', '“there is no hope”']];
const CLUES = [[['la familia', 'the family'], 150, 150], [['los primeros|recuerdos', 'early|memories'], 130, 370], [['los sueños', 'dreams'], 190, 600], [['las tres|tareas', 'the three|tasks'], 830, 150], [['cómo entra,|cómo saluda', 'how they enter,|how they greet'], 810, 600]];
const armchair = (x, y, turn = 0, c = '') => `<g class="is-seat ${c}" transform="translate(${x} ${y}) rotate(${turn})"><rect x="-34" y="-30" width="68" height="62" rx="12"/><path d="M-34 -14H-46V34H46V-14H34M-34 -30Q0 -48 34 -30"/></g>`;
const chair = (x, y, turn = 0, c = '') => `<g class="is-seat ${c}" transform="translate(${x} ${y}) rotate(${turn})"><rect x="-24" y="-22" width="48" height="46" rx="5"/><path d="M-26 -30H26"/></g>`;
function consulta(ctx, cfg){
  const write = (x, y, pair, c = '', more = '') => L(pair).split('|').map((row, i) => `<text class="${c}" ${more} x="${x}" y="${y + i * 36}">${esc(row)}</text>`).join('');
  const scene = story(ctx, 'consulta', ctx.get(cfg.module), {
    tales:HELP,
    stage:free('ad-plan', `<svg viewBox="0 0 1000 760" role="img" aria-label="${esc(L(['Plano de una consulta con varios asientos', 'Floor plan of a consulting room with several seats']))}"><defs><filter id="fig-ad-ink"><feTurbulence baseFrequency=".03" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="3.500"/></filter></defs><g filter="url(#fig-ad-ink)">
        <path class="is-wall" d="M330 730H960V30H40V730H190"/><path class="is-thin" data-at="0 4" d="M190 730V590M190 590A140 140 0 0 1 330 730"/><path class="is-thin" d="M640 730V742H880V730"/>
        <g data-at="0 1 5"><rect x="740" y="180" width="120" height="250" rx="6"/><path class="is-thin" d="M762 215H838M762 240H820M762 265H830"/>${armchair(...DOCTOR, 90, 'is-doctor')}</g>
        <g data-at="0">${armchair(SEATS[0][0], SEATS[0][1], -90)}${chair(SEATS[1][0], SEATS[1][1], 200)}<g class="is-seat" transform="translate(110 380)"><rect x="-44" y="-110" width="80" height="220" rx="16"/><path d="M-26 -92V92M-44 0H36"/></g>${chair(SEATS[3][0] + 160, SEATS[3][1] + 20, 0)}<g class="is-seat" transform="translate(760 655)"><circle r="22"/><path d="M-34 10Q0 34 34 10"/></g></g>
        <path class="is-reach" data-at="0" d=""/>
        <g data-at="2"><rect x="380" y="290" width="240" height="170" rx="6"/>${CLUES.map(([, x, y], i) => `<path class="is-ray" pathLength="1" style="--i:${i}" d="M${x < 500 ? x + 130 : x - 74} ${y + (L(CLUES[i][0]).includes('|') ? 10 : -10)}L${x < 500 ? 374 : 626} ${375 + (y - 375) * .18}"/>`).join('')}</g>
        <g data-at="3">${armchair(380, 420, 25)}${armchair(620, 420, -25, 'is-doctor')}<rect x="440" y="240" width="120" height="86" rx="4"/><path class="is-thin" d="M458 266H542M458 288H524"/><path class="is-ray" pathLength="1" d="M400 380L464 330"/><path class="is-ray" pathLength="1" d="M600 380L536 330"/></g>
        <g data-at="4"><path class="is-ray is-way" pathLength="1" d="M640 260C520 300 330 380 262 560C250 600 256 690 262 752"/><circle cx="640" cy="230" r="30"/><circle cx="560" cy="560" r="84"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${560 + Math.cos(a * Math.PI / 180) * 122}" cy="${560 + Math.sin(a * Math.PI / 180) * 122}" r="17"/>`).join('')}</g>
        <g data-at="5"><path d="M110 560H890"/>${[[110, 0], [330, 1], [890, 2]].map(([x]) => `<path d="M${x} 540V580"/>`).join('')}</g></g>
        ${DONT.map((pair, i) => `<g data-at="1" class="is-dont" style="--i:${i}">${write(96, 190 + i * 88, pair)}<path d="M86 ${181 + i * 88}L${106 + L(pair).length * 14} ${177 + i * 88}"/></g>`).join('')}
        <g data-at="0">${write(440, 636, ['pulse|un asiento', 'choose|a seat'])}</g>
        <g data-at="2">${CLUES.map(([pair, x, y]) => write(x - 60, y, pair)).join('')}${write(500, 365, ['estilo|de vida', 'style|of life'], 'is-warm is-mid')}</g>
        <g data-at="3">${write(500, 200, ['«esto es lo que busco»', '“this is what I am after”'], 'is-warm is-mid')}${write(500, 560, ['los dos miran lo mismo', 'both look at the same thing'], 'is-mid')}</g>
        <g data-at="4">${write(560, 572, ['invitados', 'guests'], 'is-mid')}${write(700, 440, ['fuera de|la consulta', 'outside the|consulting room'], 'is-warm')}${write(690, 240, ['hace de|anfitrión', 'acts|as host'])}</g>
        <g data-at="5">${write(96, 636, ['media hora:|el terapeuta|se orienta', 'half an hour:|the therapist finds|their bearings'])}${write(400, 636, ['1 o 2 semanas:|¿seguimos?', '1 or 2 weeks:|shall we go on?'])}${write(690, 636, ['3 meses: alguna|mejoría, o antes', '3 months: some|improvement,|or sooner'], 'is-warm')}${write(110, 200, ['«se puede llevar un caballo|al agua, pero no se le puede|obligar a beber»', '“You can take a horse to|the water, but you can’t|make him drink”'], 'is-warm')}</g></svg>
      ${SEATS.map(([x, y, pair], i) => spot(`s${i}`, (x + (i === 3 ? 160 : 0)) / 10 - 6, y / 7.6 - 7, 12, 14, pair)).join('')}<p class="fig-hand is-warm fig-ad-far"></p>${credit(ctx).replace(/>[^<]*</, `>${esc(L(['Dibujo del atlas', 'Drawing by the atlas']))}<`)}`),
    act(what){ if (what[0] === 's') sit(Number(what[1])); },
    show(to){ sheet.dataset.view = to; at(scene, to); far.dataset.on = false; reach.setAttribute('d', ''); scene.all('.fig-ad-spot').forEach((node) => { node.hidden = to > 0; }); if (!to) sit(1); },
  });
  const sheet = scene.$('.fig-ad-plan'), reach = scene.$('.is-reach'), far = scene.$('.fig-ad-far');
  function sit(i){ const x = SEATS[i][0] + (i === 3 ? 160 : 0), y = SEATS[i][1]; reach.setAttribute('d', `M${x} ${y}L${DOCTOR[0]} ${DOCTOR[1]}`); far.innerHTML = `${t(SEATS[i][2])}<br>${t([`a ${(Math.hypot(x - DOCTOR[0], y - DOCTOR[1]) / 170).toFixed(1).replace('.', ',')} m de Adler`, `${(Math.hypot(x - DOCTOR[0], y - DOCTOR[1]) / 170).toFixed(1)} m from Adler`])}`; far.dataset.on = true; scene.all('.fig-ad-spot').forEach((node, k) => node.setAttribute('aria-pressed', k === i)); }
  scene.go(0);
}

/* ---- La receta ---- */
const DOSE = [
  [['El consejo le parece «una novedad bastante halagadora».', 'The patient finds “a rather flattering novelty” in the advice.'], 'PN 69'],
  [['«Se sentiría útil y valioso».', '“You would feel yourself to be useful and worth while.”'], 'PN 69'],
  [['A veces Adler cedía y admitía «que de momento es demasiado difícil, porque el paciente necesita práctica y entrenamiento».', 'Adler would sometimes give in, “admitting that it is too difficult at present because the patient needs practice and training.”'], 'PN 70'],
  [['«Que el médico se cuide de cantar victoria demasiado pronto».', '“Let the physician beware lest he triumph too soon.”'], 'PN 70'],
  [['«No pueden reñir, obligar ni criticar, sino ayudar al paciente a pasar a una situación más favorable».', '“They cannot scold, force, or criticize, but must assist the patient into a more favorable situation.”'], 'PN 71'],
];
const REPLIES = [
  [['«No tengo alegría que dar»', '“I have no pleasure to give”'], ['«¿Cómo voy a dar|una alegría si yo|no tengo ninguna?»', '“How can I give|pleasure when I|have none myself?”'], ['«Entonces le harán falta|cuatro semanas.»', '“Then you will need|four weeks.”']],
  [['«¿Y a mí quién me la da?»', '“Who gives me pleasure?”'], ['«¿Y a mí quién|me da alegrías?»', '“Who gives|me pleasure?”'], ['«No haga nada.|Piense solo cómo|podría hacerlo.»', '“Do not do anything.|Just think out how|you could do it.”']],
  [['«Eso lo he hecho siempre»', '“I have always done it”'], ['«Es muy fácil,|lo he hecho siempre.»', '“That is quite easy;|I have always done it.”'], ['«¿Y cree que les gustó|de verdad?»', '“Do you think they were|really pleased by it?”']],
];
function receta(ctx, cfg){
  const line = timeline();
  const scene = story(ctx, 'receta', ctx.get(cfg.module), {
    tales:DOSE,
    stage:free('ad-script', `${prop(ctx, cfg.image, [966, 1459], put(6, 0, 68))}<div class="fig-ad-ink"></div>${credit(ctx)}`),
    actions:(now) => now === 2 ? REPLIES.map(([pair], i) => button(`r${i}`, pair)).join('') : '',
    act(what, api){ pick(api, what); answer(Number(what[1])); },
    show(to){ line.stop(); if (to === 2) answer(0); else write([
      [['1', '1', 'is-rule'], ['Haga solo lo que|le resulte agradable.', 'Only do what is|agreeable to you.'], ['—Nada lo es.', '—Nothing is agreeable.', 'is-patient'], ['Entonces no se esfuerce|en lo desagradable.', 'Then do not exert|yourself to do what|is disagreeable.']],
      [['2', '2', 'is-rule'], ['Es mucho más difícil.|No sé si podrá.', 'It is much more|difficult. I don’t know|if you can.'], ['…', '…', 'is-patient'], ['Piense de vez en cuando|cómo podría dar una|alegría a otra persona.', 'Consider from time|to time how you can|give another person|pleasure.', 'is-key']], null,
      [['Recuerde lo que piense|esta noche y cuéntemelo.', 'Remember the ideas|you have in the night|and tell me.'], ['Eso me dará una alegría.', 'That will give me pleasure.'], ['(al día siguiente)', '(the next day)', 'is-small'], ['—He dormido|toda la noche.', '—I slept all night.', 'is-patient']],
      [['Para la familia', 'For the family', 'is-small'], ['no reñir', 'do not scold'], ['no obligar', 'do not force'], ['no criticar', 'do not criticise'], ['pedir ayuda antes de|no poder más', 'get help before you|reach your limit', 'is-key']],
    ][to]); },
  });
  const ink = scene.$('.fig-ad-ink');
  function write(rows){ line.stop(); ink.innerHTML = rows.map(([es, en, c = '']) => `<p class="fig-hand ${c}">${t([es, en])}</p>`).join(''); if (!calm.matches) [...ink.children].forEach((row, i) => { row.dataset.off = true; line.at(200 + i * 900, () => { delete row.dataset.off; }); }); }
  function answer(i){ const [, ask, reply] = REPLIES[i]; write([[...ask, 'is-patient'], [...reply, 'is-key']]); }
  scene.go(0);
}

/* ---- El estante ---- */
const SHELF = [
  [['Una introducción actual lo resume así: el organismo está «orientado en todos sus esfuerzos a la compensación de los órganos “inferiores”».', 'A current introduction sums it up like this: the organism directs all its efforts at compensating for its “inferior” organs.'], 'OB 5'],
  [['«Quiero ser un hombre completo» es «la ficción que guía toda neurosis».', '“I wish to be a complete man” is “the guiding fiction in every neurosis.”'], 'NC ix'],
  [['La persona neurótica está «clavada en la cruz de su ficción».', 'The neurotic is “nailed to the cross of his fiction.”'], 'NC 66-67'],
  [['El sentimiento de comunidad se presenta como una fuerza que corrige la voluntad de poder.', 'Community feeling is presented as a force that corrects the will to power.'], 'OB 5'],
  [['Antes hablaba de «plan de vida». Lo cambió por «estilo de vida» porque el nombre llevaba a errores.', 'He used to speak of a “plan of life”. He changed it to “style of life” because the name led to mistakes.'], 'SL 100'],
];
const BOOKS = [ // contorno del lomo (% de la foto), centro, ancho, inclinación, año y título
  [[[5, 0], [23, 0], [23, 91], [5, 91]], 13.4, 16, 0, 1907, ['Inferioridad de los órganos', 'Organ Inferiority']], [[[21.500, 11], [35.400, 11], [35, 91], [21.200, 91]], 28.3, 13, 0, 1912, ['El carácter neurótico', 'The Neurotic Constitution']], [[[35, 17], [44, 17], [44, 91], [34.800, 91]], 39.4, 9, 0, 1920, ['Práctica y teoría', 'Practice and Theory']],
  [[[43.700, 8], [57.900, 8], [57.700, 91], [44, 91]], 50.8, 13, 0, 1927, ['Conocimiento del hombre', 'Understanding Human Nature']], [[[57.600, 20], [68.400, 20], [68.400, 91], [57.600, 91]], 63, 10, 0, 1929, ['Problemas de la neurosis', 'Problems of Neurosis']], [[[66.500, 12.500], [81.300, 12.500], [81.500, 91], [68.200, 91]], 75, 12, 0, 1931, ['Qué debería significar la vida', 'What Life Should Mean to You']], [[[81.300, 13.500], [90.600, 13.500], [95.500, 91], [82, 91]], 88.3, 9, -4, 1933, ['El sentido de la vida', 'Social Interest']],
];
const SHELVED = [[0], [1], [1, 2], [2, 3], [4, 5, 6]];
function estante(ctx, cfg){
  const scene = story(ctx, 'estante', ctx.get(cfg.module), {
    tales:SHELF,
    stage:free('ad-shelf', `<div class="fig-ad-row">${prop(ctx, cfg.image, [1516, 881], 'data-dim')}${BOOKS.map(([shape, x, w, turn, year, pair], i) => `<div class="fig-ad-book" data-book="${i}">${prop(ctx, cfg.image, [1516, 881], `style="clip-path:polygon(${shape.map((point) => point.map((n) => `${n}%`).join(' ')).join(',')})"`)}<p style="left:${x}%;width:${w}%;--turn:${turn}deg"><b>${year}</b><span>${t(pair)}</span></p></div>`).join('')}</div>
      ${[['un cuerpo|que compensa', 'a body that|compensates'], ['«ser un hombre|completo»', '“to be a|complete man”'], ['una meta|inventada', 'an invented|goal'], ['1918: nadie|vive a solas', '1918: no one|lives alone'], ['¿qué sentido|le das?', 'what meaning|do you give it?']].map((pair, i) => note(i, 50, 2, pair, 'is-warm is-big is-mid')).join('')}${BOOKS.map(([, x, w, , , pair], i) => spot(`go${[0, 1, 2, 3, 4, 4, 4][i]}`, x - w / 2, 30, w, 62, pair)).join('')}${credit(ctx)}`),
    act:jump,
    show(to){ at(scene, to); on(scene.all('.fig-ad-book'), (_, i) => SHELVED[to].includes(i)); },
  });
  scene.go(0);
}

export const KINDS = { leon, infancia, establo, pizarron, pino, calendario, tareas, marcas, puente, recuerdos, ventanal, suenos, huellas, pregunta, princesa, consulta, receta, estante };
export const GLYPHS = {
  leon:'<path d="M8 4V36M16 4V36M24 4V36M32 4V36M5 8H35M5 32H35"/>', infancia:'<path d="M12 5H20M16 5L13 35M16 5L22 24M24 35V22Q30 20 30 27V35Z"/>', establo:'<path d="M5 36V15L20 5L35 15V36M12 36V19H28V36M12 19L28 36M28 19L12 36"/>', pizarron:'<path d="M13 4V36M27 4V36M13 10H27M13 17H27M13 24H27M13 31H27"/>',
  pino:'<path d="M20 4L11 16H16L8 27H32L24 16H29ZM20 27V36"/>', calendario:'<path d="M8 8H32V35H8ZM8 14H32M14 5V11M26 5V11M14 24L19 29L27 19"/>', tareas:'<path d="M4 20H36M8 20V34M32 20V34M11 15A3 3 0 1 0 11 14.900M20 15A3 3 0 1 0 20 14.900M29 15A3 3 0 1 0 29 14.900"/>', marcas:'<path d="M8 4V36M8 32H18M8 26H18M8 20H18M22 32H32M22 24H32M22 14H32M8 12H18"/>',
  puente:'<path d="M4 20Q20 6 36 20M4 20V30M36 20V30M11 30Q11 21 16 21T21 30M21 30Q21 21 26 21T31 30"/>', recuerdos:'<path d="M9 35V13Q9 5 19 5T29 13V21H33V35M13 23H29"/><circle cx="21" cy="18" r="4"/>', ventanal:'<path d="M7 5H33V32H7ZM20 5V32M7 17H33M4 36H36"/>', suenos:'<path d="M27 27A13 13 0 1 1 19 7A10 10 0 0 0 27 27ZM28 6H34L28 13H34"/>',
  huellas:'<path d="M12 34Q8 28 12 24T16 30T12 34ZM22 26Q18 20 22 16T26 22T22 26ZM30 14Q27 10 30 6T33 11T30 14Z"/>', pregunta:'<path d="M9 4H31V20M9 4V20M5 20H35V28H5ZM8 28H18V36H8ZM21 28H33V36H21Z"/>', princesa:'<path d="M5 32V13L13 21L20 8L27 21L35 13V32ZM5 27H35"/>', consulta:'<path d="M5 5H35V35H24M5 5V35H12M12 35V24A11 11 0 0 1 23 35"/><circle cx="14" cy="14" r="3"/><circle cx="26" cy="19" r="3"/>',
  receta:'<path d="M9 5H31V36H9ZM13 13H18M13 20H27M13 26H27M13 31H21"/>', estante:'<path d="M4 35H36M7 35V8H13V35M13 35V13H19V35M19 35V6H25V35M27 35L30 12L35 13L32 35"/>',
};
