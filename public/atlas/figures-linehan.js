// Escenas de la terapia dialéctica conductual (Linehan). Todo sale de sus dos libros de 1993: el del tratamiento (L3) y el
// manual de habilidades (LM). Aquí, la teoría, la estructura, las estrategias y los resultados; las habilidades y los
// protocolos están en figures-linehan-habilidades.js. A pantalla completa: balancin, supuestos, puerta, escalera, sala, vias.
import { calm, clamp, esc, live, smooth } from './figures.js';
import { L, hand, prop } from './figures-tablero.js';
import { button, free, note, on, put, scenery, t, tell } from './figures-linehan-base.js';
import * as skills from './figures-linehan-habilidades.js';

/* ---- Teoría biosocial: un registrador con dos plumas ---- */
const TEMPER = [
  [['La sensación de tener que «andar pisando huevos» a su lado viene de aquí.', 'The feeling of having to “walk on eggs” around them comes from this.'], 'L3 44'],
  [['Linehan compara a quienes la padecen con personas con quemaduras graves: sin «piel emocional», el menor roce duele.', 'Linehan compares these patients with people who have severe burns: with no “emotional skin”, the slightest touch hurts.'], 'L3 69'],
  [['Hay quien dice que tarda varios días en recuperarse de una sesión de terapia.', 'Some patients say that it takes several days to recover from a psychotherapy session.'], 'L3 45'],
  [['«Es un poco como decirle a un niño sin piernas que ande, sin darle unas piernas artificiales».', '“It is a bit like telling a child with no legs to walk without providing artificial legs for her to walk on.”'], 'L3 51'],
  [['El entorno enseña a oscilar «entre la inhibición emocional, por un lado, y los estados emocionales extremos, por otro».', 'The environment teaches the child “to oscillate between emotional inhibition on the one hand, and extreme emotional states on the other.”'], 'L3 51'],
];
const EVENTS = [[1.2, .32], [3.4, .85], [5.6, .3], [7.2, .45]], LAP = 9; // cuándo y con qué fuerza llega cada suceso
const CURVES = [{ gain:.62, tau:.55 }, { gain:1.1, tau:.55 }, { gain:.95, tau:3.2 }];
const pulse = (age, tau) => age < 0 ? 0 : Math.min(1, age / .16) * Math.exp(-Math.max(0, age - .16) / tau);
function registrador(ctx, cfg){
  let step = 0, extra = [], since = 0;
  const scene = tell(ctx, 'registrador', cfg, {
    tales:TEMPER,
    stage:free(ctx, 'recorder', `${prop(ctx, cfg.image, [1410, 873])}<div class="fig-strip-paper"><canvas aria-hidden="true"></canvas></div>
      ${note(['una persona muy sensible', 'a very sensitive person'], '0 1 2', 4, -7, 'is-red')}${note(['otra persona', 'another person'], '0 1 2', 48, -7, 'is-blue')}
      ${note(['lo que siente', 'what they feel'], '3', 4, -7, 'is-red')}${note(['lo que muestra', 'what they show'], '3', 48, -7, 'is-blue')}
      ${note(['la persona', 'the person'], '4', 4, -7, 'is-red')}${note(['el entorno', 'the surroundings'], '4', 48, -7, 'is-blue')}`),
    actions:(now) => now < 3 ? button('event', ['Que pase algo', 'Make something happen'], true) : '',
    act(){ extra.push(clock()); refresh(true); },
    show(to){ step = to; extra = []; since = performance.now(); refresh?.(true); },
  });
  const paper = scene.$('.fig-strip-paper'), clock = () => calm.matches ? LAP : (performance.now() - since) / 1000 + 6;
  const events = (now) => { const list = extra.map((at) => [at, .6]); for (let k = Math.max(0, Math.floor((now - 14) / LAP)); k * LAP < now; k++) EVENTS.forEach(([at, size]) => list.push([k * LAP + at, size])); return list; };
  const sum = (list, time, { gain, tau }, floor) => clamp(list.reduce((all, [at, size]) => all + (size < floor ? 0 : gain * (floor ? size : size * .5 + .42) * pulse(time - at, tau)), 0), 0, 1.02);
  const hidden = (time) => { const s = (time % 7) / 7; return s > .74 && s < .9 ? smooth(clamp((s - .74) * 22)) * (1 - smooth(clamp((s - .84) * 18))) : .05; }; // se tapa hasta que estalla
  const felt = (time) => { const s = (time % 7) / 7; return .3 + .62 * smooth(clamp(s * 1.6)) * (1 - smooth(clamp((s - .86) * 8))); };
  const wave = (time, late) => { const n = Math.floor((time - late) / 1.5), s = ((time - late) % 1.5) / 1.5; return (.22 + .78 * ((n % 6 + 6) % 6) / 5) * Math.sin(Math.PI * clamp(s * 1.15)) ** 2; }; // cada vuelta, más fuerte
  const refresh = live(paper, scene.$('canvas'), (pen, w, h) => {
    const now = clock(), span = 10, list = events(now), rows = step < 3 ? [[(x) => sum(list, x, CURVES[step], 0), '#b1311b'], [(x) => sum(list, x, { gain:.62, tau:.5 }, .5), '#24506e']] : step === 3 ? [[felt, '#b1311b'], [hidden, '#24506e']] : [[(x) => wave(x, 0), '#b1311b'], [(x) => wave(x, .75), '#24506e']];
    pen.lineJoin = 'round'; pen.lineCap = 'round';
    if (step < 3) list.forEach(([at]) => { const x = w * (1 - (now - at) / span); if (x < 0 || at > now) return; pen.strokeStyle = 'rgba(50,44,40,.5)'; pen.lineWidth = 1.4; pen.setLineDash([4, 6]); pen.beginPath(); pen.moveTo(x, h * .06); pen.lineTo(x, h * .96); pen.stroke(); pen.setLineDash([]); });
    rows.forEach(([value, color], i) => { const base = h * (i ? .93 : .47), tall = h * .38; pen.strokeStyle = color; pen.lineWidth = Math.max(2.2, w * .0042); pen.beginPath(); for (let k = 0; k <= 520; k++) pen[k ? 'lineTo' : 'moveTo'](w * k / 520, base - tall * value(now - span * (1 - k / 520))); pen.stroke(); });
    if (step < 3){ pen.fillStyle = 'rgba(50,44,40,.8)'; pen.font = `600 ${w * .034}px Caveat`; const last = list.filter(([at]) => at < now - .3 && at > now - 7).sort((a, b) => b[0] - a[0])[0]; if (last) pen.fillText(L(['pasa algo', 'something happens']), Math.min(w * .82, w * (1 - (now - last[0]) / span) + 6), h * .09); }
  });
  document.fonts?.load('600 30px Caveat').then(() => refresh(true));
  scene.go(0);
}

/* ---- Equilibrio dialéctico: la pértiga sobre el Gran Cañón ---- */
const POLE = [
  [['Un trato que solo corrige repite lo que la persona ya ha vivido: le dice que lo hace mal. Por eso invalida.', 'A treatment that only corrects repeats what the person has already lived through: it says they are doing it wrong. That is why it invalidates.'], 'L3 221-222'],
  [['Animar sin más es como «un nadador experto con una balsa a mano» que deja solo en alta mar a quien no sabe nadar y le grita: «¡Tú puedes!».', 'Soothing alone is like “being an expert swimmer with a life raft handy”, leaving people who cannot swim in the middle of the ocean and yelling “You can make it!”'], 'L3 77'],
  [['«Estamos en equilibrio sobre una pértiga de bambú, en precario sobre un cable tendido de lado a lado del Gran Cañón».', '“We are actually balanced on a bamboo pole perched precariously on a high wire stretched over the Grand Canyon.”'], 'L3 30'],
  [['«Entonces el proceso vuelve a empezar».', '“Then the process begins again.”'], 'L3 30'],
  [['Hay que «empujar a la paciente hacia delante con una mano mientras se la sostiene con la otra».', 'One has “to push the patient forward with one hand while supporting her with the other hand.”'], 'L3 112'],
];
const STANCE = [[['orientado|al cambio', 'oriented|to change'], ['orientado a|la aceptación', 'oriented to|acceptance'], 90], [['centrado|sin vacilar', 'unwavering|centredness'], ['flexible|y compasivo', 'compassionate|flexibility'], 150], [['exige|con afecto', 'benevolent|demanding'], ['cuida', 'nurturing'], 30]];
function balancin(ctx, cfg){
  let spread = 1;
  const scene = tell(ctx, 'balancin', cfg, {
    tales:POLE, wide:true,
    stage:scenery(ctx, 'canyon', cfg.image, `<div class="fig-pole">${prop(ctx, 'pieza-pertiga', [1672, 19])}<div class="fig-lamp-end is-a"><div>${prop(ctx, 'pieza-farol', [326, 643])}<p class="fig-hand"></p></div></div><div class="fig-lamp-end is-b"><div>${prop(ctx, 'pieza-farol', [326, 643])}<p class="fig-hand"></p></div></div></div>
      <svg class="fig-stance" data-at="4" viewBox="-300 -190 600 380" aria-hidden="true">${STANCE.map(([, , angle]) => { const x = Math.cos(angle * Math.PI / 180) * 165, y = Math.sin(angle * Math.PI / 180) * 118; return `<path d="M${x.toFixed(1)} ${(-y).toFixed(1)}L${(-x).toFixed(1)} ${y.toFixed(1)}"/>`; }).join('')}<circle r="9"/></svg>
      ${STANCE.map(([a, b, angle]) => [a, b].map((pair, k) => { const turn = (angle + k * 180) * Math.PI / 180; return note(pair, '4', 72 + Math.cos(turn) * 15, 37 - Math.sin(turn) * 14, 'is-mid'); }).join('')).join('')}
      ${note(['lo haces|lo mejor que puedes', 'you are doing|the best you can'], '3', 51, 26)}${note(['y tienes que|hacerlo mejor', 'and you need|to do better'], '3', 77, 26)}${note(['+', '+'], '3', 70.500, 27, 'is-plus')}
      ${note(['demasiado peso|en el cambio', 'too much weight|on change'], '0', 76, 26)}${note(['demasiado peso|en la aceptación', 'too much weight|on acceptance'], '1', 50, 26)}`, { py:.5 }),
    actions:(now) => now === 2 ? button('move', spread > .5 ? ['Acercarse los dos al centro', 'Both move to the middle'] : ['Uno retrocede', 'One moves back'], true) : '',
    act(_, api){ if (spread > .5) set(3, .34); else { set(-9, .75); scene.line.at(900, () => set(10, 1)); scene.line.at(1900, () => set(-13, 1)); spread = 1; } api.buttons(); },
    show(to){ const names = to === 2 ? [['paciente', 'patient'], ['terapeuta', 'therapist']] : [['aceptación', 'acceptance'], ['cambio', 'change']]; labels.forEach((node, i) => { node.innerHTML = t(names[i]); }); if (to === 0) set(10, 1); if (to === 1) set(-10, 1); if (to === 2){ set(-6, .82); scene.line.at(1000, () => set(8, .95)); scene.line.at(2200, () => set(-10, 1)); } if (to > 2) set(0, to === 3 ? .5 : .8); },
  });
  const pole = scene.$('.fig-pole'), labels = scene.all('.fig-lamp-end .fig-hand');
  function set(angle, wide){ spread = wide; pole.style.setProperty('--a', `${angle}deg`); pole.style.setProperty('--s', wide); }
  scene.go(0);
}

/* ---- Dilemas dialécticos: fig. 3.1 en una pizarra ---- */
const SWING = [
  [['Con una emoción así, la persona siente que no controla nada; con la autoinvalidación, se castiga por sentirla.', 'With emotion this strong, the person feels in control of nothing; with self-invalidation, they punish themselves for feeling it.'], 'L3 67-73'],
  [['La competencia es real, pero depende del momento y del sitio. Por eso desconcierta a quien la ve fallar.', 'The competence is real, but it depends on mood and setting. That is why it puzzles anyone who sees it fail.'], 'L3 80-84'],
  [['Enseñar habilidades en plena crisis es como enseñar «a construir una casa que aguante un tornado, justo cuando llega el tornado».', 'Teaching skills in a crisis is like teaching someone “how to build a house that will not fall down in a tornado, just as a tornado hits.”'], 'L3 87'],
  [['«Su incapacidad para pasar a una posición equilibrada […] es el dilema central de la terapia».', '“Their inability to move to a balanced position representing a synthesis is the central dilemma of therapy.”'], 'L3 67'],
];
const AXES = [ // de arriba (más biológico) abajo (más social), como en la figura: extremos y lo que se oye en cada uno
  [[200, 128], [800, 552], ['vulnerabilidad|emocional', 'emotional|vulnerability'], ['autoinvalidación', 'self-invalidation'], ['«esto es insoportable|y nadie lo entiende»', '“this is unbearable|and nobody understands”'], ['«soy ridículo|por ponerme así»', '“it is ridiculous of me|to get like this”']],
  [[500, 92], [500, 588], ['pasividad activa', 'active passivity'], ['competencia aparente', 'apparent competence'], ['«arréglalo tú,|yo no puedo»', '“you fix it,|I can’t”'], ['«todo bien,|yo me encargo»', '“all fine,|I’ll deal with it”']],
  [[800, 128], [200, 552], ['crisis|implacables', 'unrelenting|crises'], ['duelo inhibido', 'inhibited grieving'], ['«y ahora,|encima, esto»', '“and now this,|on top of it all”'], ['«no pasó nada,|no quiero hablar»', '“nothing happened,|I won’t talk about it”']],
];
function dilemas(ctx, cfg){
  let end = 0;
  const word = ([x, y], pair, c, k) => `<text x="${x}" y="${y + (k ? 52 : -30 - (pair[0].includes('|') ? 32 : 0))}" class="${c}">${L(pair).split('|').map((row, i) => `<tspan x="${x}" dy="${i ? 32 : 0}">${esc(row)}</tspan>`).join('')}</text>`;
  const scene = tell(ctx, 'dilemas', cfg, {
    tales:SWING,
    stage:free(ctx, 'slate', `${prop(ctx, cfg.image, [1317, 876])}<svg viewBox="0 0 1000 680" aria-hidden="true"><defs><filter id="fig-dbt-chalk"><feTurbulence baseFrequency=".04" numOctaves="3" seed="5"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></defs>
      <g filter="url(#fig-dbt-chalk)"><path class="is-mid" d="M90 340H910"/>${AXES.map(([a, b], i) => `<path data-axis="${i}" d="M${a}L${b}"/>`).join('')}<circle class="is-heart" cx="500" cy="340" r="42"/></g>
      ${AXES.map(([a, b, top, low], i) => `<g data-axis="${i}">${word(a, top, '', 0)}${word(b, low, '', 1)}</g>`).join('')}<text class="is-faint" x="92" y="326">${t(['más biológico', 'more biological'])}</text><text class="is-faint" x="92" y="372">${t(['más social', 'more social'])}</text><text class="is-heart" x="560" y="330">${t(['síntesis', 'synthesis'])}</text></svg>
      <i class="fig-ball"></i><p class="fig-hand fig-voice"></p>`),
    actions:(now) => now < 3 ? button('push', ['Saltar al otro extremo', 'Jump to the other extreme'], true) : '',
    act(){ swing(1 - end); },
    show(to){ board.dataset.view = to; on(scene.all('[data-axis]'), (node) => to === 3 || Number(node.dataset.axis) === to); if (to < 3){ swing(0); scene.line.at(2600, () => swing(1)); scene.line.at(5200, () => swing(0)); } else { voice.textContent = ''; move([500, 340]); } },
  });
  const board = scene.$('.fig-slate'), ball = scene.$('.fig-ball'), voice = scene.$('.fig-voice');
  const move = ([x, y]) => { ball.style.left = `${10.850 + x * .0783}%`; ball.style.top = `${10 + y / 8.5}%`; };
  function swing(to){ end = to; const axis = AXES[scene.now], [x, y] = axis[to]; move([x, y]); voice.innerHTML = t(axis[4 + to]); voice.dataset.side = to ? 'low' : 'high'; }
  scene.go(0);
}

/* ---- Supuestos ---- */
const BELIEFS = [ // lo que se suele pensar y lo que se da por supuesto
  [['«no se esfuerza»', '“not even trying”'], ['hace|lo que puede', 'doing the best|they can'], 'L3 106', ['«En cualquier momento, todo el mundo lo está haciendo lo mejor que puede».', '“All people are, at any given point in time, doing the best they can.”']],
  [['«no quiere cambiar»', '“doesn’t want to change”'], ['quiere|mejorar', 'wants|to improve'], 'L3 106', ['«Si piden ayuda, es que quieren vivir. ¿Por qué iban a llamar, si no?».', '“If they are calling for help, they must want to live. Why else would they call?”']],
  [['«con intentarlo basta»', '“trying is enough”'], ['tiene que|hacerlo mejor', 'needs to|do better'], 'L3 106-107', ['La tarea del terapeuta es analizar qué frena el esfuerzo y la motivación.', 'The therapist’s task is to analyse what inhibits effort and motivation.']],
  [['«no es su problema»', '“it’s not their problem”'], ['le toca|resolverlo', 'it is theirs|to solve'], 'L3 107', ['«¡Ojalá no fuera así! Si pudiéramos salvar a los pacientes, los salvaríamos».', '“Would that it were not so! Surely if we could save patients, we would save them.”']],
  [['«exagera»', '“exaggerating”'], ['vive|un infierno', 'living|in hell'], 'L3 107', ['«Dado este hecho, la única solución es cambiar su vida».', '“Given this fact, the only solution is to change their lives.”']],
  [['«ya lo hablaremos|cuando se calme»', '“we’ll talk|when it’s calmer”'], ['se aprende|también aquí', 'this is where|one learns too'], 'L3 107', ['En las crisis hay que pegarse al paciente «como con cola, susurrándole ánimos y sugerencias útiles al oído».', 'In a crisis the therapist sticks to the patient “like glue, whispering encouragement and helpful suggestions in her ear all the while.”']],
  [['«ha fracasado»', '“they failed”'], ['ha fallado|la terapia', 'the therapy|failed'], 'L3 108', ['El trabajo de la terapia es aumentar la motivación lo suficiente para que haya avances.', '“The job of therapy is to enhance motivation sufficiently for the patients to progress.”']],
  [['«puedo yo solo»', '“I can do it alone”'], ['quien trata|necesita apoyo', 'therapists|need support'], 'L3 108', ['Una y otra vez, quienes tratan cometen errores que frenan el avance. El equipo ayuda a no perder el rumbo.', '“Over and over, therapists seem to make mistakes that interfere with the patients’ progress.”']],
];
function supuestos(ctx, cfg){
  const scene = tell(ctx, 'supuestos', cfg, {
    tales:BELIEFS.map(([, , ref, pair]) => [pair, ref]), wide:true,
    stage:scenery(ctx, 'chairs', cfg.image, BELIEFS.map(([old, fresh], i) => `<div class="fig-belief" data-at="${i}">${hand(old, '', 'is-old')}${hand(fresh, '', 'is-new')}</div>`).join(''), { py:.5 }),
  });
  scene.go(0);
}

/* ---- Pretratamiento: la puerta ---- */
const ENTRY = [
  [['La compara con un matrimonio: hay compromiso, pero no a cualquier precio. «Ni siquiera el amor de una madre es incondicional».', 'She compares it to a marriage: there is commitment, but not at any price. “Even a mother’s love is not unconditional.”'], 'L3 113-114'],
  [['«Puedo enseñarle el camino a alguien, pero no puedo recorrerlo por esa persona».', '“I can show someone the way, but I cannot walk the trail for her.”'], 'L3 115'],
  [['«No hay ninguna circunstancia en la que esta regla se rompa».', '“There are no circumstances under which this rule is broken.”'], 'L3 113'],
  [['Trabajar sin compromiso es como arrancar la locomotora antes de enganchar los vagones: por deprisa que vaya, los viajeros se quedan en la estación.', 'Working without commitment is like starting the engine before the cars are fastened: however fast it goes, the passengers stay in the station.'], 'L3 445'],
  [['Los nombres vienen de quienes pedían donativos de puerta en puerta.', 'The names come from people canvassing for donations door to door.'], 'L3 288'],
  [['La frase para recordar un acuerdo: «Pero yo creía que habíamos quedado…».', 'The line for recalling a commitment: “But I thought we had agreed…”'], 'L3 287'],
];
const PACTS = [[['un año, renovable', 'one year, renewable'], ['venir a todas las sesiones', 'attend every session'], ['dejar de hacerse daño', 'work to end self-harm'], ['cuidar la terapia', 'work on what interferes'], ['ir a habilidades', 'attend skills training'], ['pagos e investigación', 'fees and research']], [['todo esfuerzo razonable', 'every reasonable effort'], ['ética', 'ethics'], ['estar disponible', 'personal contact'], ['respeto', 'respect'], ['secreto', 'confidentiality'], ['consultar al equipo', 'consultation']]];
const ASKS = { foot:[['hacer una llamada difícil', 'make a difficult phone call'], ['usar en ella las|habilidades nuevas', 'use the new skills|in that call']], face:[['«prométeme que no|te harás daño|esta semana»', '“promise not to harm|yourself this week”'], ['«llámame antes|de hacerlo»', '“call me before|you do it”']] };
function puerta(ctx, cfg){
  let missed = 0, way = 'foot';
  const scene = tell(ctx, 'puerta', cfg, {
    tales:ENTRY, wide:true,
    stage:scenery(ctx, 'doorway', cfg.image, `<i class="fig-shut"></i>${PACTS.map((list, i) => `<ol class="fig-pact" data-at="${i}">${list.map((pair, k) => `<li class="fig-hand" style="--i:${k}">${t(pair)}</li>`).join('')}</ol>`).join('')}
      <div class="fig-weeks" data-at="2">${[1, 2, 3, 4].map((n) => `<p class="fig-hand" data-week="${n}">${t([`semana ${n}`, `week ${n}`])}</p>`).join('')}<p class="fig-hand fig-out"></p></div>
      <div class="fig-pact is-two" data-at="3">${hand(['«¿Por qué meterse|en algo tan duro?»', '“Why get into|something so hard?”'], '', 'is-red')}${hand(['«Porque así|no puedo seguir»', '“Because I can’t|go on like this”'])}${hand(['quien defiende el cambio|es el paciente', 'the one arguing for change|is the patient'], '', 'is-small')}</div>
      <div class="fig-pact is-asks" data-at="4"></div>
      <div class="fig-pact is-two" data-at="5">${hand(['puede elegir', 'free to choose'])}${hand(['y saber qué pasa|con cada elección', 'and to know what follows|from each choice'], '', 'is-small')}${hand(['«lo intentaré»|también cuenta', '“I will try”|counts too'], '', 'is-red')}</div>`, { whole:true }),
    actions:(now) => now === 2 ? button('miss', missed < 4 ? ['Faltar una semana más', 'Miss one more week'] : ['Empezar de nuevo', 'Start again'], true) : now === 4 ? button('way', way === 'foot' ? ['Ver «puerta en la cara»', 'See “door in the face”'] : ['Ver «pie en la puerta»', 'See “foot in the door”'], true) : '',
    act(what, api){ if (what === 'miss'){ missed = missed < 4 ? missed + 1 : 0; weeks(); } else { way = way === 'foot' ? 'face' : 'foot'; asks(); } api.buttons(); },
    show(to){ sheet.dataset.view = to; missed = to === 2 ? 1 : 0; way = 'foot'; weeks(); asks(); light(to === 2 ? .25 : [.35, .2, 0, .3, .1, 0][to]); },
  });
  const sheet = scene.$('.fig-doorway'), out = scene.$('.fig-out'), light = (dark) => sheet.style.setProperty('--dark', dark);
  function weeks(){ on(scene.all('[data-week]'), (node) => Number(node.dataset.week) <= missed); out.innerHTML = t(missed < 4 ? ['aún se puede|hablar y volver', 'there is still time|to talk and come back'] : ['fuera hasta que|acabe el periodo', 'out until the end|of the period']); out.dataset.full = missed === 4; if (scene.now === 2) light(missed * .2); }
  function asks(){ const list = ASKS[way]; scene.$('.is-asks').innerHTML = `${hand(way === 'foot' ? ['pie en la puerta', 'foot in the door'] : ['puerta en la cara', 'door in the face'], '', 'is-red')}${list.map((pair, i) => hand(pair, `style="--big:${way === 'foot' ? i : 1 - i}"`, 'is-ask')).join('')}${hand(way === 'foot' ? ['de lo fácil a lo difícil', 'from easy to hard'] : ['de lo enorme a lo posible', 'from huge to possible'], '', 'is-small')}`; }
  scene.go(0);
}

/* ---- Fases y objetivos: la escalera al rojo ---- */
const RUNGS = [
  [['La terapia es «como salir del infierno por una escalera de aluminio al rojo vivo, sin guantes ni zapatos».', 'Therapy “is like climbing out of hell on a red-hot aluminium ladder with no gloves or shoes.”'], 'L3 210'],
  [['Soltarse una y otra vez de la escalera es del paciente. Ponerle un soplete en los pies para que suba más deprisa, del terapeuta.', 'Continually letting go of the ladder is the patient’s. “Holding a blowtorch on the patient’s feet to get her to climb faster” is the therapist’s.'], 'L3 210'],
  [['Las que ponen en riesgo la vida cotidiana van antes que las que solo la hacen difícil.', 'Those that put daily life at risk come before those that only make it difficult.'], 'L3 170'],
  [['Al acabar el primer año se espera que la persona conozca y sepa usar las principales habilidades.', 'By the end of the first year patients should have a working knowledge of the major skills.'], 'L3 170'],
  [['Que ya no haya crisis no quiere decir que la terapia haya terminado.', 'Adequate coping should not be mistaken for a satisfactory conclusion of therapy.'], 'L3 172'],
  [['«Fiarse de una misma sin dejar de estar firmemente dentro de redes de apoyo recíproco».', '“To be able to rely on oneself while remaining firmly within reciprocal interpersonal networks.”'], 'L3 173'],
];
const LADDER = [['conductas|suicidas', 'suicidal|behaviours'], ['lo que interfiere|con la terapia', 'therapy-interfering|behaviours'], ['lo que interfiere con|la calidad de vida', 'quality-of-life-|interfering behaviours'], ['habilidades', 'behavioural|skills'], ['estrés|postraumático', 'posttraumatic|stress'], ['respeto propio|y metas', 'self-respect|and goals']];
const WEEK = [[['llegó veinte minutos|tarde a la sesión', 'came twenty minutes|late to the session'], 1], [['no practicó|la habilidad', 'did not practise|the skill'], 3], [['resistió las ganas|de hacerse daño', 'resisted the urge|to self-harm'], 0], [['faltó tres días|al trabajo', 'missed three days|of work'], 2]];
function escalera(ctx, cfg){
  let game = false, done = 0;
  const scene = tell(ctx, 'escalera', cfg, {
    tales:RUNGS, wide:true,
    stage:scenery(ctx, 'rungs', cfg.image, `${LADDER.map((pair, i) => `<p class="fig-hand fig-rung" data-rung="${i}" style="--y:${[88.600, 76, 63.700, 51.500, 27.800, 10.500][i]}%">${t(pair)}</p>`).join('')}<p class="fig-hand fig-stage-name" style="top:4%">${t(['fase 3', 'stage 3'])}</p><p class="fig-hand fig-stage-name" style="top:23%">${t(['fase 2', 'stage 2'])}</p><p class="fig-hand fig-stage-name" style="top:46%">${t(['fase 1', 'stage 1'])}</p>
      <div class="fig-week"><p class="fig-hand is-red">${t(['esta semana.|¿por dónde se empieza?', 'this week.|where do we start?'])}</p>${WEEK.map(([pair], i) => `<button type="button" class="fig-hand" data-do="pick" data-pick="${i}">${t(pair)}</button>`).join('')}<p class="fig-hand is-small fig-verdict"></p></div>`, { whole:true }),
    actions:() => button('game', game ? ['Dejar el ejercicio', 'Leave the exercise'] : ['Ejercicio: ordenar la semana', 'Exercise: order the week'], !game),
    act(what, api, node){ if (what === 'game'){ game = !game; done = 0; paint(); api.buttons(); } else pick(node); },
    show(to){ if (!game) on(rungs, (_, i) => i === to); },
  });
  const rungs = scene.all('.fig-rung'), sheet = scene.$('.fig-rungs'), picks = scene.all('[data-pick]'), verdict = scene.$('.fig-verdict');
  function paint(){ sheet.dataset.game = game; picks.forEach((node) => { node.dataset.done = ''; node.disabled = false; }); verdict.textContent = ''; on(rungs, (_, i) => game ? false : i === scene.now); }
  function pick(node){ const rank = WEEK[Number(node.dataset.pick)][1]; if (rank === done){ node.dataset.done = ++done; node.disabled = true; on(rungs, (_, i) => i < done); verdict.innerHTML = t(done < 4 ? ['bien. ¿y después?', 'right. and next?'] : ['ese es el orden', 'that is the order']); } else verdict.innerHTML = t(['hay algo que va antes', 'something else comes first']); }
  scene.go(0);
}

/* ---- Modos y programa: la sala del grupo ---- */
const MODES = [
  [['Al principio, o en una mala racha, puede haber dos sesiones por semana.', 'At the beginning, or in a bad patch, there may be two sessions a week.'], 'L3 102'],
  [['El grupo suele tener de seis a ocho personas.', 'The group usually has six to eight members.'], 'L3 103; LM 11'],
  [['Para el cierre propone, entre otras cosas, un ejercicio breve de observación, de cinco minutos como mucho al principio.', 'For the wind-down she suggests, among others, a short observation exercise, no more than five minutes at the beginning.'], 'LM 22'],
  [['«Se puede defender razonablemente cualquier orden de los módulos».', '“One can, however, make a reasonably good case for any order of modules.”'], 'LM 12'],
  [['Entre 10 y 20 minutos, para usar una habilidad en el momento.', 'Ten to twenty minutes, to use a skill in the moment.'], 'L3 104, 500'],
  [['Los terapeutas acuerdan tratarse entre ellos «al menos tan bien como tratan a sus pacientes».', 'Therapists agree “to treat each other at least as well as they treat their patients.”'], 'L3 117'],
];
const WHEEL = [['atención plena', 'mindfulness', 2], ['efectividad interpersonal', 'interpersonal effectiveness', 8], ['atención plena', 'mindfulness', 2], ['regulación emocional', 'emotion regulation', 8], ['atención plena', 'mindfulness', 2], ['tolerancia al malestar', 'distress tolerance', 8]];
function sala(ctx, cfg){
  const big = (at, figure, pair, more) => `<div class="fig-chalk" data-at="${at}"><p class="fig-hand is-figure">${t(figure)}</p>${hand(pair)}${more ? hand(more, '', 'is-small') : ''}</div>`;
  const scene = tell(ctx, 'sala', cfg, {
    tales:MODES, wide:true,
    stage:scenery(ctx, 'group', cfg.image, `${big(0, ['50-60 min', '50-60 min'], ['una vez por semana, con el terapeuta principal', 'once a week, with the primary therapist'], ['a veces, sesión doble: 90-110 min', 'sometimes a double session: 90-110 min'])}${big(1, ['2 h 30', '2 h 30'], ['por semana · dos conductores · una clase', 'a week · two leaders · a class'], ['practicar, traer la tarea, practicar otra vez', 'practise, bring the homework, practise again'])}
      <div class="fig-chalk" data-at="2"><div class="fig-hour">${[[60, ['la tarea', 'homework']], [15, ['pausa', 'break']], [60, ['habilidad nueva', 'new skill']], [15, ['cierre', 'close']]].map(([size, pair], i) => `<p class="fig-hand" style="--n:${size};--i:${i}">${t(pair)}<small>${size === 15 && i === 1 ? '10-15' : size}′</small></p>`).join('')}</div></div>
      <div class="fig-chalk" data-at="3">${[1, 2].map((turn) => `<div class="fig-year"><b class="fig-hand">${t([`${turn}.ª vuelta`, turn === 1 ? '1st round' : '2nd round'])}</b>${WHEEL.map(([es, en, n], i) => `<p class="fig-hand ${n === 2 ? 'is-thin' : ''}" style="--n:${n};--i:${i + (turn - 1) * 6}">${n === 2 ? '' : t([es, en])}</p>`).join('')}</div>`).join('')}${hand(['las barras finas: repaso de atención plena', 'thin bars: mindfulness review'], '', 'is-small')}</div>
      ${big(4, ['10-20 min', '10-20 min'], ['cuando hace falta, entre dos sesiones', 'when needed, between two sessions'], ['¿qué habilidad has probado ya?', 'which skill have you tried already?'])}${big(5, ['1 / semana', '1 / week'], ['terapia para quienes hacen la terapia', 'therapy for the therapists'])}`, { py:.12 }),
  });
  scene.go(0);
}

/* ---- La tarjeta diaria ---- */
const DAYS = [['lun', 'Mon'], ['mar', 'Tue'], ['mié', 'Wed'], ['jue', 'Thu'], ['vie', 'Fri'], ['sáb', 'Sat'], ['dom', 'Sun']];
const HEADS = [[['alcohol', 'alcohol'], 0], [['sin receta', 'over the counter'], 0], [['con receta', 'prescribed'], 0], [['drogas', 'illicit drugs'], 0], [['ideas|0-6', 'ideation|0-6'], 1], [['malestar|0-6', 'misery|0-6'], 1], [['ganas|0-6', 'urges|0-6'], 1], [['¿se hizo?|sí / no', 'action|yes / no'], 1], [['habilidad|0-7', 'skills|0-7'], 2], [['horas de|trabajo', 'hours|worked'], 3], [['evitar:|resistido', 'avoiding:|resisted'], 3]];
const FILLED = [['0', '0', '1', '0', '2', '4', '3', 'no', '2', '6', '0'], ['1', '0', '1', '0', '3', '5', '4', 'no', '3', '0', '0'], ['0', '1', '1', '0', '1', '3', '2', 'no', '5', '7', '1'], ['0', '0', '1', '0', '1', '3', '1', 'no', '5', '7', '2'], ['2', '0', '0', '0', '3', '5', '4', 'no', '4', '6', '0'], ['0', '0', '1', '0', '1', '2', '1', 'no', '7', '0', '1'], ['0', '0', '1', '0', '0', '2', '0', 'no', '5', '0', '2']];
const CODES = [['ni pensó en ella', 'not thought about'], ['la pensó y no quiso', 'thought of it, didn’t want to'], ['quiso, no la usó', 'wanted to, didn’t use it'], ['lo intentó y no pudo', 'tried, couldn’t'], ['pudo y no ayudó', 'could, didn’t help'], ['pudo y ayudó', 'could, helped'], ['le salió sola, no ayudó', 'came unprompted, didn’t help'], ['le salió sola y ayudó', 'came unprompted, helped']];
const CARD = [
  [['Los problemas con el alcohol y las drogas rara vez se cuentan si nadie pregunta. La tarjeta pregunta cada día.', 'Problems with drugs and alcohol are very unlikely to be reported spontaneously. The card asks every day.'], 'L3 184'],
  [['Unas ganas muy altas que no se siguieron son un logro, y también hay que hablarlas.', 'Very strong urges that were resisted are an achievement, and they need to be discussed too.'], 'L3 180, 186'],
  [['Pulsa un número: es el código que se apunta en la tarjeta.', 'Press a number: it is the code written on the card.'], 'L3 185'],
  [['También cita atracones y episodios de disociación.', 'She also mentions bulimic episodes and dissociative experiences.'], 'L3 186'],
  [['En la tercera fase se puede dejar de rellenar.', 'In the third stage it can be stopped.'], 'L3 186'],
];
function tarjeta(ctx, cfg){
  let rows = 7;
  const scene = tell(ctx, 'tarjeta', cfg, {
    tales:CARD,
    stage:free(ctx, 'diary', `${prop(ctx, cfg.image, [1362, 891])}<div class="fig-diary-in"><p class="fig-print">${t(['Terapia dialéctica conductual · TARJETA DIARIA', 'Dialectical Behavior Therapy · DIARY CARD'])}</p><table><thead><tr><th></th>${HEADS.map(([pair, group]) => `<th data-col="${group}">${t(pair)}</th>`).join('')}</tr></thead><tbody>${FILLED.map((row, d) => `<tr data-day="${d}"><th>${t(DAYS[d])}</th>${row.map((value, i) => `<td data-col="${HEADS[i][1]}"><span class="fig-hand">${value === 'no' ? t(['no', 'no']) : value}</span></td>`).join('')}</tr>`).join('')}</tbody></table>
      <ol class="fig-codes" start="0">${CODES.map((pair, i) => `<li><button type="button" data-do="code" data-code="${i}"><b>${i}</b>${t(pair)}</button></li>`).join('')}</ol></div>`),
    actions:(now) => now === 4 ? button('fill', rows < 7 ? ['Rellenar el día siguiente', 'Fill in the next day'] : ['Empezar otra semana', 'Start another week'], true) : '',
    act(what, api, node){ if (what === 'code') code(Number(node.dataset.code)); else { rows = rows < 7 ? rows + 1 : 1; paint(); api.buttons(); } },
    show(to){ card.dataset.view = to; rows = 7; paint(); code(to === 2 ? 5 : -1); },
  });
  const card = scene.$('.fig-diary'), skill = HEADS.findIndex(([, group]) => group === 2);
  const paint = () => on(scene.all('[data-day]'), (_, i) => i < rows);
  function code(n){ on(scene.all('[data-code]'), (_, i) => i === n); scene.all('tbody tr').forEach((row, d) => { row.children[skill + 1].dataset.hit = n >= 0 && Number(FILLED[d][skill]) === n; }); }
  scene.go(0);
}

/* ---- Análisis en cadena ---- */
const LINKS = [ // qué clase de eslabón, qué pasó, qué se podría cambiar
  [['vulnerabilidad', 'vulnerability'], ['domingo:|duerme mal', 'Sunday:|sleeps badly'], ['cuidar el sueño|(PLEASE)', 'look after sleep|(PLEASE)']],
  [['suceso', 'event'], ['lunes, 9:10:|ve el error', 'Monday, 9:10:|sees the mistake'], null],
  [['pensamiento', 'thought'], ['«me van|a echar»', '“they’ll|fire me”'], ['«ha llegado un|pensamiento»', '“a thought|has come in”']],
  [['cuerpo y emoción', 'body and emotion'], ['nudo en el|estómago, miedo', 'knot in the|stomach, fear'], ['diez respiraciones|despacio', 'ten slow|breaths']],
  [['acto', 'action'], ['apaga|el móvil', 'turns off|the phone'], ['acción opuesta:|acercarse', 'opposite action:|approach']],
  [['problema', 'problem'], ['no llama|a su jefa', 'does not call|the boss'], ['DEAR MAN:|pedir una hora', 'DEAR MAN:|ask for an hour']],
  [['consecuencia', 'consequence'], ['alivio hoy;|mañana, más miedo', 'relief today;|more fear tomorrow'], ['informe corregido,|menos miedo', 'report fixed,|less fear']],
];
const SEEN = [[5], [0, 1], [2, 3, 4], [6], [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6]];
const CHAIN = [
  [['Se analiza un caso concreto «con un detalle atroz».', 'It means examining a particular instance “in excruciating detail.”'], 'L3 258'],
  [['La pregunta no es «¿qué lo causó?», sino «¿qué lo puso en marcha?».', 'Rather than asking “What caused that?”, the therapist asks “What set that off?”'], 'L3 259'],
  [['«¿Cómo llegó de aquí a ahí?».', '“How did you get from here to there?”'], 'L3 260'],
  [['La persona puede no saber para qué le sirve. «Esto es así en casi todas las conductas de casi todo el mundo».', 'The person may not know what function it serves. “This is true of most behavior for most people.”'], 'L3 261'],
  [['Hipótesis de este ejemplo: apagar el móvil quita el miedo en el acto, y por eso se repite.', 'Hypothesis for this example: turning off the phone removes the fear at once, and that is why it is repeated.'], 'L3 256, 262', 1],
  [['Prever lo que puede salir mal tiene nombre propio: es el último paso de la lista.', 'Anticipating what can go wrong has a name of its own: troubleshooting, the last item on the checklist.'], 'L3 276'],
];
function cadena(ctx, cfg){
  let shown = 0, changed = 0;
  const scene = tell(ctx, 'cadena', cfg, {
    tales:CHAIN.map(([pair, ref, ours]) => [pair, ref, ours && L(['Ejemplo del atlas, según el método de', 'Example by the atlas, following the method in'])]),
    stage:free(ctx, 'chain', `${prop(ctx, cfg.image, [1672, 221])}${LINKS.map(([kind, fact, fix], i) => `<div class="fig-link ${i % 2 ? 'is-low' : ''}" data-link="${i}" style="--x:${(9.200 + i * 13.630).toFixed(2)}%"><b>${t(kind)}</b><p class="fig-hand is-fact">${t(fact)}</p>${fix ? `<p class="fig-hand is-fix">${t(fix)}</p>` : ''}</div>`).join('')}`),
    actions:(now) => now === 2 ? button('then', shown < 5 ? ['¿Y luego?', 'And then?'] : ['Volver a recorrerlo', 'Go through it again'], true) : now === 5 ? button('fix', changed < 7 ? ['Cambiar un eslabón', 'Change one link'] : ['Deshacer los cambios', 'Undo the changes'], true) : '',
    act(what, api){ if (what === 'then'){ shown = shown < 5 ? shown + 1 : 3; } else { changed = changed < 7 ? changed + 1 : 0; if (changed === 2) changed = 3; } paint(); api.buttons(); },
    show(to){ shown = 3; changed = to === 5 ? 1 : 0; paint(); if (to === 2){ scene.line.at(1500, () => { shown = Math.max(shown, 4); paint(); scene.buttons(); }); } },
  });
  const links = scene.all('.fig-link');
  function paint(){ const now = scene.now; links.forEach((node, i) => { node.dataset.on = SEEN[now].includes(i) && (now !== 2 || i < shown); node.dataset.past = now > 0 && now < 4 && i < SEEN[now][0]; node.dataset.fixed = now === 5 && i < changed && Boolean(LINKS[i][2]); }); }
  scene.go(0);
}

/* ---- Validación: la batea ---- */
const PAN = [ // lo que dice, lo que se contesta
  [['«Siempre está|enfadado conmigo»', '“You are always|angry with me”'], ['escucha.|también lo que no se dice', 'listen.|to what is not said too']],
  [['«Siempre está|enfadado conmigo»', '“You are always|angry with me”'], ['«Le parece que estoy|enfadado. ¿Es así?»', '“It seems to you that|I am angry. Is that right?”']],
  [['«Siempre está|enfadado conmigo»', '“You are always|angry with me”'], null],
  [['«No debería|estar así de triste»', '“I shouldn’t be|this sad”'], ['«Ha perdido algo que|le importaba: es tristeza»', '“You lost something that|mattered: it is sadness”']],
  [['«Debería haberlo|hecho ya»', '“I should have|done it by now”'], ['«Tal como estaban las|cosas, se entiende que no»', '“As things stood, it is|understandable you didn’t”']],
  [['«Quiere echarme»', '“He wants|to fire me”'], ['«¿Qué hizo para|que lo piense?»', '“What did he do to|make you believe that?”']],
  [['«No voy a poder»', '“I won’t|be able to”'], ['«Es muy difícil,|y puede»', '“It is very hard,|and you can”']],
];
const REPLIES = [[['«Eso no es verdad»', '“That is not true”'], ['no valida: lo niega', 'does not validate: denies it'], 0], [['«Será por cómo lo|trataron otros»', '“It must be how|others treated you”'], ['valida el pasado,|no lo de ahora', 'validates the past,|not the present'], 0], [['«¿En qué me|lo ha notado?»', '“What did you|notice in me?”'], ['valida: busca primero|el gesto que vio', 'validates: looks first|for the sign they saw'], 1]];
const TRUTH = [
  [['Quien escucha oye además «con un tercer oído».', 'The therapist also listens “with a ‘third ear’.”'], 'L3 223'],
  [['Se pregunta a menudo: «¿Es así?».', 'The therapist frequently asks “Is that right?”'], 'L3 224'],
  [['Validar es a veces «como buscar una pepita de oro en un vaso de arena». Se da por supuesto que en cada vaso hay una.', 'Sometimes validating is like looking “for a nugget of gold in a cup of sand”. The assumption is that there is one in every cup.'], 'L3 224'],
  [['Mientras la emoción desborda, las preguntas abiertas la alargan. Ayudan más las frases que la reflejan.', 'While emotion overflows, open questions prolong it. Reflective statements help more.'], 'L3 228'],
  [['«Todo lo que pasa “debía” pasar, dado cómo está el mundo». Entender que algo tuviera que pasar no es aprobarlo.', '“Everything that happens ‘should’ happen, given the context of the world.” Understanding that is not approving of the event.'], 'L3 236'],
  [['La tarea es «separar el trigo de la paja y fijarse, en este momento, en el trigo».', 'The task is “to separate the wheat from the chaff and to focus, in this moment, on the wheat.”'], 'L3 242'],
  [['Quien trata cree que la persona puede salvarse a sí misma; ella suele creer que necesita que la salven.', '“The therapist believes that the patient can save herself; the patient, in contrast, often believes that she needs to be saved.”'], 'L3 244'],
];
function batea(ctx, cfg){
  const scene = tell(ctx, 'batea', cfg, {
    tales:TRUTH,
    stage:free(ctx, 'pan', `${prop(ctx, cfg.image, [1394, 954])}${prop(ctx, cfg.found, [1394, 954], 'data-gold')}${PAN.map(([said, reply], i) => `<div class="fig-talk" data-at="${i}">${hand(said, '', 'is-said')}${reply ? hand(reply, '', 'is-reply') : `<div class="fig-replies">${REPLIES.map(([pair], k) => `<button type="button" class="fig-hand" data-do="reply" data-reply="${k}">${t(pair)}</button>`).join('')}<p class="fig-hand is-small fig-judge"></p></div>`}</div>`).join('')}`),
    act(_, api, node){ const k = Number(node.dataset.reply); on(replies, (_, i) => i === k); judge.innerHTML = t(REPLIES[k][1]); judge.dataset.good = Boolean(REPLIES[k][2]); pan.dataset.gold = Boolean(REPLIES[k][2]); },
    show(to){ on(replies, () => false); judge.innerHTML = t(['¿cuál valida?', 'which one validates?']); judge.dataset.good = ''; pan.dataset.gold = false; if (to > 2) scene.line.at(900, () => { pan.dataset.gold = true; }); },
  });
  const pan = scene.$('.fig-pan'), replies = scene.all('[data-reply]'), judge = scene.$('.fig-judge');
  scene.go(0);
}

/* ---- Ocho estrategias dialécticas ---- */
const MOVES = [
  ['pieza-azucar', [391, 410], [['azúcar', 'sugar'], ['leerlo no es|probarlo', 'reading is not|tasting']], [['No se le resuelve la contradicción a la persona: se la deja con ella.', 'The contradiction is not solved for the person: they are left with it.'], 'L3 205-206']],
  ['pieza-tulipan', [214, 585], [['un tulipán…', 'a tulip…'], ['…en una|rosaleda', '…in a|rose garden']], [['«…solo porque resulta que lo plantaron en una rosaleda».', '“…just because it happens to have been planted in a rose garden.”'], 'L3 210']],
  ['pieza-ajedrez', [374, 507], [['«si no gusto a todos,|no valgo nada»', '“if anyone dislikes me,|I am worthless”'], ['quien trata|la defiende', 'the therapist|argues for it']], [['Se usa siempre en las primeras sesiones, para que la persona defienda el cambio.', 'It is always used in the first sessions, so that the patient argues for change.'], 'L3 212']],
  ['pieza-cinturon', [652, 330], [['«si no cambia,|esta terapia|no me sirve»', '“if you don’t change,|this therapy|won’t help me”'], ['«esto es serio.|¿busco a otro|terapeuta?»', '“this is serious.|shall we find|another therapist?”']], [['En aikido, primero se acompaña el movimiento y luego se alarga: el otro pierde el apoyo y puede girar.', 'In aikido one first joins the movement and then extends it: the challenger is off balance and can shift direction.'], 'L3 213-214']],
  ['pieza-llave', [193, 530], [['«¿qué dice|tu mente sabia?»', '“what does your|wise mind say?”'], ['la respuesta|ya está dentro', 'the answer is|already inside']], [['La sabiduría añade un saber intuitivo a la emoción y a la lógica.', 'Wise mind “adds intuitive knowing to emotional experiencing and logical analysis.”'], 'L3 214-216']],
  ['pieza-limones', [377, 296], [['«me han echado»', '“I got fired”'], ['«¡qué ocasión|de practicar!»', '“oh, how|wonderful!”']], [['El arte está en encontrar la parte buena «sin negar que la nube es, en efecto, negra».', 'The skill is in finding the silver lining “without denying that the cloud is indeed black.”'], 'L3 216-217']],
  ['pieza-veleta', [441, 345], [['otra hora,|otra sala', 'another time,|another room'], ['y se sigue', 'and we go on']], [['Lo que permanece es «como el agua quieta bajo las olas».', 'What stays the same is “like the still water underneath the waves.”'], 'L3 217']],
  ['pieza-linterna', [430, 190], [['¿qué queda|fuera de la luz?', 'what is outside|the light?'], ['la casa, el trabajo,|la propia terapia', 'home, work,|therapy itself']], [['La psicología tiende a buscar el trastorno dentro de la persona y a descuidar su entorno actual.', 'Psychology tends to locate the disorder inside the individual and to neglect the current environment.'], 'L3 218-219']],
];
function dialecticas(ctx, cfg){
  const scene = tell(ctx, 'dialecticas', cfg, {
    tales:MOVES.map((move) => move[3]),
    stage:free(ctx, 'moves', MOVES.map(([name, size, notes], i) => `<div class="fig-move is-${name.slice(6)}" data-at="${i}">${prop(ctx, name, size)}${notes.map((pair, k) => hand(pair, `style="--i:${k}"`)).join('')}</div>`).join('')),
  });
  scene.go(0);
}

/* ---- Dos estilos: el cambio de vías ---- */
const TRACK = [
  [['Linehan dedica una lista entera a «estar despierto»: no mirar el reloj, no garabatear, no distraerse.', 'Linehan devotes a whole list to “staying awake”: no clock-watching, no scribbling, no daydreams.'], 'L3 374-375'],
  [['Muchas pacientes dicen que se desnudan mientras el terapeuta sigue vestido. Contar algo de uno reparte mejor el riesgo.', 'Patients often feel that they strip naked while their therapists keep their clothes on. Self-disclosure shares the risk better.'], 'L3 372, 374'],
  [['Quien habla así «llama a las cosas por su nombre».', 'The therapist who talks like this “calls a spade a spade.”'], 'L3 393-396'],
  [['El humor sin cariño hiere: tiene que apoyarse en «un lecho de compasión, cuidado y calidez».', 'It must be built “on a bedrock of compassion, caring, and warmth.”'], 'L3 393, 396'],
];
const SPOKEN = { warm:['«Me preocupa oírlo.|¿Qué ha pasado|entre nosotros?»', '“That worries me.|What has happened|between us?”'], sharp:['«¿Quiere que le|recomiende a alguien?»', '“Would you like|a referral?”'], after:['«…Tiene que estar|muy harto para decirlo»', '“…You must be terribly|fed up to say that”'] };
function vias(ctx, cfg){
  let side = 'warm';
  const scene = tell(ctx, 'vias', cfg, {
    tales:TRACK, wide:true,
    stage:scenery(ctx, 'tracks', cfg.image, `<svg class="fig-rails" viewBox="0 0 1672 941" aria-hidden="true"><path data-side="warm" d="M845 940L948 700C985 620 970 560 930 515C890 480 800 462 690 457M1375 940L1232 715C1215 620 1160 555 1075 525C960 480 820 460 690 457"/><path data-side="sharp" d="M845 940L948 715C980 640 1010 590 1075 525C1130 475 1230 445 1400 441M1375 940L1255 690C1215 590 1205 520 1225 480C1250 455 1320 445 1400 441"/></svg>
      ${note(['«Dejo la terapia»', '“I’m quitting therapy”'], '0 1 2 3', 66.500, 79, 'is-mid')}<p class="fig-hand fig-reply-w is-mid"></p><p class="fig-hand fig-reply-s is-mid"></p>
      ${note(['recíproca', 'reciprocal'], '0 1 3', 58, 23, 'is-head')}${note(['irreverente', 'irreverent'], '2 3', 84, 23, 'is-head')}`, { py:.62 }),
    actions:(now) => now === 3 ? button('switch', ['Cambiar la aguja', 'Throw the switch'], true) : '',
    act(){ turn(side === 'warm' ? 'sharp' : side === 'sharp' ? 'after' : 'warm'); },
    show(to){ turn(to === 1 ? 'tell' : to === 2 ? 'sharp' : 'warm'); if (to === 3) scene.line.at(2200, () => { turn('sharp'); scene.line.at(2400, () => turn('after')); }); },
  });
  const left = scene.$('.fig-reply-w'), right = scene.$('.fig-reply-s');
  function turn(to){ side = to; const warm = to !== 'sharp'; on(scene.all('[data-side]'), (node) => (node.dataset.side === 'warm') === warm); left.innerHTML = to === 'sharp' ? '' : t(to === 'tell' ? ['«Cuando dice eso,|me siento triste|y quiero entenderlo»', '“When you say that,|I feel sad and want|to understand”'] : SPOKEN[to]); right.innerHTML = to === 'sharp' ? t(SPOKEN.sharp) : ''; }
  scene.go(0);
}

/* ---- Resultados ---- */
const TRIALS = [
  [['Entre quienes empezaron con terapeuta nuevo, el abandono fue del 50 %; con este tratamiento, del 16,7 %.', 'Among control subjects who started with new therapists, attrition was 50%; with this treatment, 16.7%.'], 'L1 1063'],
  [['Días de ingreso al año: 8,46 de media, frente a 38,86.', 'Days in hospital per year: 8.46 on average, compared with 38.86.'], 'L3 23; L1 1063'],
  [['Cambió lo que la persona hacía antes que cómo se sentía.', 'What the person did changed before how they felt.'], 'L3 23; L1 1063', 1],
  [['Un buen tratamiento, bien definido y con profesionales expertos, puede lograr lo mismo.', 'The authors conclude that patients benefited equally from both well-specified treatments.'], 'MM 1365'],
  [['Sin ningún intento a los seis meses: el 90,3 % frente al 78,9 %.', 'No suicide attempts at six months: 90.3% compared with 78.9%.'], 'MC E1'],
];
const PINS = [ // filas: nombre, total, y cuántas chinchetas de cada color
  [[['esta terapia: la dejan 4 de 24', 'this therapy: 4 of 24 leave'], [[20, 'good'], [4, 'bad']]], [['terapeuta nuevo en otro servicio: la deja la mitad', 'new therapist elsewhere: half leave'], [[12, 'good'], [12, 'bad']]]],
  [[['esta terapia: 13 bien, 6 a medias, 3 mal', 'this therapy: 13 good, 6 moderate, 3 poor'], [[13, 'good'], [6, 'mid'], [3, 'bad']]], [['tratamiento habitual: 6 bien, 10 a medias, 6 mal', 'usual treatment: 6 good, 10 moderate, 6 poor'], [[6, 'good'], [10, 'mid'], [6, 'bad']]]],
  null,
  [[['terapia dialéctica conductual: 90 personas', 'dialectical behaviour therapy: 90 people'], [[90, 'good', 'small']]], [['manejo psiquiátrico experto: 90 personas', 'expert psychiatric management: 90 people'], [[90, 'good', 'small']]]],
  [[['sin intentos: 65 de 72', 'no attempts: 65 of 72'], [[65, 'good', 'small'], [7, 'bad', 'small']]], [['con terapia de apoyo: 51 de 65', 'with supportive therapy: 51 of 65'], [[51, 'good', 'small'], [14, 'bad', 'small']]]],
];
function resultados(ctx, cfg){
  const pins = (parts) => { let n = 0; return `<div class="fig-pins ${parts[0][2] ? 'is-many' : ''}">${parts.map(([count, tone]) => Array.from({ length:count }, () => `<i class="is-${tone}" style="--i:${n++}"></i>`).join('')).join('')}</div>`; };
  const scene = tell(ctx, 'resultados', cfg, {
    tales:TRIALS.map(([pair, ref, ours]) => [pair, ref, ours && L(['Resumen del atlas sobre', 'Summary by the atlas of'])]),
    stage:free(ctx, 'cork', `${prop(ctx, cfg.image, [1258, 867])}${PINS.map((rows, i) => rows ? `<div class="fig-trial" data-at="${i}">${rows.map(([pair, parts]) => `${hand(pair)}${pins(parts)}`).join('')}${i === 0 ? hand(['aquí se dibujan 24 para poder comparar', '24 are drawn here for comparison'], '', 'is-small') : i === 3 ? hand(['sin diferencias entre los dos', 'no differences between the two'], '', 'is-small') : ''}</div>` : '').join('')}
      <div class="fig-trial is-same" data-at="2">${[['depresión', 'depression'], ['desesperanza', 'hopelessness'], ['ideas de suicidio', 'suicidal ideation'], ['razones para vivir', 'reasons for living']].map((pair, i) => `<p class="fig-hand" style="--i:${i}">${t(pair)}<b>=</b></p>`).join('')}${hand(['igual en los dos grupos', 'the same in both groups'], '', 'is-small')}</div>`),
  });
  scene.go(0);
}

export const KINDS = { registrador, balancin, dilemas, supuestos, puerta, escalera, sala, tarjeta, cadena, batea, dialecticas, vias, resultados, ...skills.KINDS };
export const GLYPHS = {
  registrador:'<path d="M5 6H35V34H5ZM5 24H10L13 12L16 27L19 20H35M5 30H35"/>',
  balancin:'<path d="M3 26L37 14M20 20V36M3 26V31M37 14V19"/>',
  dilemas:'<path d="M20 4V36M6 10L34 30M34 10L6 30"/><circle cx="20" cy="20" r="4"/>',
  supuestos:'<path d="M8 6V34M8 22H18V34M32 6V34M32 22H22V34"/>',
  puerta:'<path d="M8 36V5H32V36M8 5L22 9V36M18 22H19"/>',
  escalera:'<path d="M13 4V36M27 4V36M13 10H27M13 17H27M13 24H27M13 31H27"/>',
  sala:'<path d="M6 5H34V19H6ZM10 34V26H30V34M6 30V36M34 30V36"/>',
  tarjeta:'<path d="M5 8H35V32H5ZM5 14H35M12 8V32M20 14V32M28 14V32M5 20H35M5 26H35"/>',
  cadena:'<rect x="3" y="15" width="15" height="10" rx="5"/><rect x="13" y="15" width="15" height="10" rx="5"/><rect x="23" y="15" width="14" height="10" rx="5"/>',
  batea:'<path d="M4 16H36L28 31H12Z"/><circle cx="21" cy="24" r="2.500"/>',
  dialecticas:'<path d="M20 5V35M5 20H35M9 9L31 31M31 9L9 31"/><circle cx="20" cy="20" r="6"/>',
  vias:'<path d="M17 36Q18 22 7 6M23 36Q22 22 33 6M15 31H25M15 25H25"/>',
  resultados:'<path d="M5 34H35M9 34V16M16 34V10M25 34V22M32 34V18"/>',
  ...skills.GLYPHS,
};
