// Terapia dialéctica conductual: las habilidades del manual (LM) y los protocolos del libro del tratamiento (L3).
// A pantalla completa: pozo, ola, manta, telefono, equipo. Con objetos recortados: cinta, letras, mando, cuidados, opuesta, crisis.
import { calm, esc } from './figures.js';
import { L, hand, photo, prop } from './figures-tablero.js';
import { button, free, note, on, put, scenery, t, tell } from './figures-linehan-base.js';

/* ---- Mente sabia: el pozo ---- */
const WELL = [
  [['No se puede vencer a la mente emocional con la racional, ni crear emociones a base de razones.', '“You cannot overcome emotion mind with reasonable mind. Nor can you create emotions with reasonableness.”'], 'LM 66'],
  [['«Estás en la mente emocional cuando tus emociones mandan».', '“You are in emotion mind when your emotions are in control.”'], 'LM 65'],
  [['«La mente sabia es como un pozo profundo en la tierra». El agua del fondo, todo el océano que hay debajo, es la mente sabia.', '“Wise mind is like a deep well in the ground.” The water at the bottom, “the entire underground ocean”, is wise mind.'], 'LM 66'],
  [['¿Cómo distinguirlas? Si la emoción es intensa, hay que darse tiempo. Si la certeza sigue ahí después, en calma, quizá era sabia.', 'How can one tell them apart? If emotion is intense, give it time. If certainty remains afterwards, in calm, it may have been wise.'], 'LM 66'],
  [['Tener mente sabia es como tener corazón: «todo el mundo tiene uno, lo note o no».', 'Wise mind is like having a heart: “everyone has one, whether they experience it or not.”'], 'LM 66'],
];
const HATCH = [[['cerrada con llave', 'locked'], 'pieza-llavevieja', ['usar la llave', 'use the key']], [['clavada', 'nailed shut'], 'pieza-martillo', ['usar el martillo', 'use the hammer']], [['pegada', 'glued shut'], 'pieza-cincel', ['usar el cincel', 'use the chisel']], [['abierta', 'open'], null, ['cerrarla otra vez', 'close it again']]];
function pozo(ctx, cfg){
  let tool = 0;
  const scene = tell(ctx, 'pozo', cfg, {
    tales:WELL, wide:true,
    stage:scenery(ctx, 'well', cfg.image, `<i class="fig-tint"></i><i class="fig-water"></i>${prop(ctx, 'pieza-trampilla', [578, 592], 'data-hatch')}${HATCH.slice(0, 3).map(([, name], i) => prop(ctx, name, [[223, 654], [331, 703], [101, 674]][i], `data-tool="${i}"`)).join('')}
      ${note(['¿qué dicen|los hechos?', 'what do|the facts say?'], '0', 45, 12)}${note(['fría', 'cool'], '0', 45, 25, 'is-small')}${note(['¡siempre|me pasa igual!', 'this always|happens to me!'], '1', 45, 12)}${note(['caliente', 'hot'], '1', 45, 25, 'is-small')}${note(['se sabe,|en calma', 'one knows,|calmly'], '2', 45, 12)}<p class="fig-hand fig-hatch-name" data-at="3"></p><p class="fig-hand fig-breath" data-at="4"></p>`, { whole:true }),
    actions:(now) => now === 3 ? button('open', HATCH[tool][2], true) : '',
    act(_, api){ tool = (tool + 1) % 4; hatch(); api.buttons(); },
    show(to){ sheet.dataset.view = to; tool = 0; hatch(); if (to === 4) breathe(0); },
  });
  const sheet = scene.$('.fig-well'), name = scene.$('.fig-hatch-name'), breath = scene.$('.fig-breath');
  function hatch(){ sheet.dataset.hatch = scene.now === 3 ? tool : ''; name.innerHTML = t(HATCH[tool][0]); on(scene.all('[data-tool]'), (_, i) => scene.now === 3 && i === tool); }
  function breathe(n){ breath.innerHTML = t(n % 2 ? ['sale el aire', 'breathe out'] : ['entra el aire,|hasta el fondo', 'breathe in,|to the bottom']); sheet.dataset.breath = n % 2 ? 'out' : 'in'; if (!calm.matches) scene.line.at(4000, () => breathe(n + 1)); }
  scene.go(0);
}

/* ---- «Qué» y «cómo»: la cinta ---- */
const BELT = [
  [['«Sé como un guardia a la puerta del palacio», atento a cada pensamiento, emoción y acto que entra.', '“Be like a guard at the palace gate, alert to every thought, feeling, and action that comes through the gate of your mind.”'], 'LM 111'],
  [['El ejercicio es del manual: la mente es una cinta transportadora y cada cosa que llega va a su caja.', 'The exercise is from the manual: the mind is a conveyor belt, and each thing that arrives goes into its box.'], 'LM 67'],
  [['Como quien baila bien: «uno con la música y con tu pareja».', 'Like “a skillful dancer on the dance floor, one with the music and your partner.”'], 'LM 111'],
  [['«Los juicios se disfrazan a menudo de hechos».', '“Judgments often masquerade as statements of fact.”'], 'LM 68'],
  [['«Cuando comas, come. Cuando andes, anda».', '“When you are eating, eat. When you are walking, walk.”'], 'LM 113'],
  [['Lo contrario es «cortarse la nariz para fastidiar a la cara».', 'The opposite is to “cut off your nose to spite your face.”'], 'LM 113'],
];
const BOXES = { 1:[['pensamiento', 'thought'], ['sensación', 'sensation'], ['impulso', 'urge']], 3:[['hecho', 'fact'], ['juicio', 'judgement']] };
const CARGO = {
  0:[[['una silla|que cruje', 'a creaking|chair']], [['frío en|las manos', 'cold|hands']], [['«¿habré cerrado|la puerta?»', '“did I lock|the door?”']]],
  1:[[['«no puedo|con esto»', '“I can’t|do this”'], 0], [['el estómago|encogido', 'a tight|stomach'], 1], [['ganas de|levantarme', 'wanting to|get up'], 2], [['«se están|aburriendo»', '“they are|getting bored”'], 0], [['calor en|la cara', 'a hot|face'], 1], [['ganas de|mirar el móvil', 'wanting to|check the phone'], 2]],
  3:[[['«soy tonta»', '“I am stupid”'], 1], [['«he faltado a la cita|por tercera vez»', '“I missed my appointment|for the third time”'], 0], [['«fue una cena|horrible»', '“dinner was|horrible”'], 1], [['«nadie habló|durante diez minutos»', '“nobody spoke|for ten minutes”'], 0]],
};
function cinta(ctx, cfg){
  let turn = 0;
  const scene = tell(ctx, 'cinta', cfg, {
    tales:BELT,
    stage:free(ctx, 'belt', `${prop(ctx, cfg.image, [1670, 560], put(0, 45, 100))}<p class="fig-hand fig-cargo"></p><div class="fig-boxes"></div>
      ${note(['uno con|la música', 'one with|the music'], '2', 38, 8, 'is-big')}${note(['comer', 'eating'], '4', 40, 10, 'is-big')}${note(['el mensaje', 'the message'], '4', 8, 5, 'is-dim')}${note(['la discusión de ayer', 'yesterday’s argument'], '4', 66, 4, 'is-dim')}${note(['¿qué funciona aquí?', 'what works here?'], '5', 26, 4, 'is-big')}${note(['tener razón', 'being right'], '5', 12, 23, 'is-dim is-cut')}${note(['llegar a donde quiero', 'getting where I want'], '5', 50, 23)}<p class="fig-hand fig-check"></p>`),
    act(what, api, node){ const right = CARGO[scene.now][turn][1], put = Number(node.dataset.box); if (put !== right){ check.innerHTML = t(scene.now === 3 ? ['¿lo vería una cámara?', 'would a camera see it?'] : ['mira otra vez', 'look again']); return; } check.innerHTML = t(['eso es', 'that’s it']); cargo.dataset.drop = put; scene.line.at(700, () => send(turn + 1)); },
    show(to){ belt.dataset.view = to; check.textContent = ''; boxes.innerHTML = (BOXES[to] || []).map((pair, i) => `<button type="button" class="fig-hand" data-do="sort" data-box="${i}">${t(pair)}</button>`).join(''); boxes.dataset.count = BOXES[to]?.length || 0; if (CARGO[to]) send(0); else { cargo.textContent = ''; } },
  });
  const belt = scene.$('.fig-belt'), cargo = scene.$('.fig-cargo'), boxes = scene.$('.fig-boxes'), check = scene.$('.fig-check');
  function send(n){ const list = CARGO[scene.now]; turn = n % list.length; cargo.innerHTML = t(list[turn][0]); delete cargo.dataset.drop; cargo.classList.remove('is-coming'); void cargo.offsetWidth; cargo.classList.add('is-coming'); if (n) check.textContent = ''; if (scene.now === 0 && !calm.matches) scene.line.at(4200, () => send(turn + 1)); }
  scene.go(0);
}

/* ---- DEAR MAN, GIVE, FAST: letras de madera ---- */
const WORDS = [ // letra, palabra, qué se hace, cómo suena (pedir un cambio de turno)
  [['D', ['Describe', 'Describe'], ['describir los hechos', 'describe the facts'], ['«Este mes he hecho cuatro sábados».', '“I have worked four Saturdays this month.”'], 'LM 125'],
    ['E', ['Express', 'Express'], ['expresar lo que se siente', 'express feelings and opinions'], ['«Estoy agotado y echo de menos a mis hijos».', '“I am exhausted and I miss my children.”'], 'LM 125'],
    ['A', ['Assert', 'Assert'], ['pedir con claridad', 'ask clearly'], ['«Quiero librar este sábado».', '“I want this Saturday off.”'], 'LM 125'],
    ['R', ['Reinforce', 'Reinforce'], ['explicar qué gana el otro', 'explain what the other gains'], ['«Así el lunes vendré descansado».', '“That way I will come in rested on Monday.”'], 'LM 125'],
    ['M', ['Mindful', 'Mindful'], ['mantener el rumbo: disco rayado', 'stay on course: broken record'], ['«Lo entiendo. Y quiero librar el sábado».', '“I understand. And I want Saturday off.”'], 'LM 126'],
    ['A', ['Appear confident', 'Appear confident'], ['mostrar seguridad', 'appear confident'], ['Voz firme y mirada a los ojos, sin susurrar.', 'Steady voice and eye contact, no whispering.'], 'LM 126'],
    ['N', ['Negotiate', 'Negotiate'], ['negociar', 'negotiate'], ['«¿Y si cambio el turno con Ana? ¿Qué se le ocurre?».', '“What if I swap with Ana? What do you think we should do?”'], 'LM 126']],
  [['G', ['Gentle', 'Gentle'], ['con amabilidad, sin ataques ni amenazas', 'gently, no attacks or threats'], ['Se acepta un «no» sin castigar por ello.', 'A “no” is tolerated without punishing for it.'], 'LM 127'],
    ['I', ['Interested', 'Interested'], ['con interés: escuchar sin interrumpir', 'interested: listen, don’t interrupt'], ['«¿Cómo tienes tú el fin de semana?».', '“How does your weekend look?”'], 'LM 127'],
    ['V', ['Validate', 'Validate'], ['validar lo que siente el otro', 'validate the other’s feelings'], ['«Me doy cuenta de que esto te complica».', '“I realise this is hard for you.”'], 'LM 127'],
    ['E', ['Easy manner', 'Easy manner'], ['con ligereza y una sonrisa', 'light-hearted, with a smile'], ['Un poco de humor. Convencer, no empujar.', 'A little humour. “Soft sell” over “hard sell”.'], 'LM 127']],
  [['F', ['Fair', 'Fair'], ['ser justo con el otro y con uno mismo', 'be fair to the other and to yourself'], ['«Yo hice el tuyo en marzo».', '“I did yours in March.”'], 'LM 128'],
    ['A', ['(no) Apologies', '(no) Apologies'], ['no pedir perdón de más', 'no over-apologising'], ['Sin «perdona que te moleste, soy un desastre».', 'No “sorry to bother you, I’m hopeless”.'], 'LM 128'],
    ['S', ['Stick to values', 'Stick to values'], ['sostener los propios valores', 'stick to your own values'], ['No venderlos por algo que no lo merece.', 'Don’t sell them out for reasons that aren’t very important.'], 'LM 128'],
    ['T', ['Truthful', 'Truthful'], ['decir la verdad', 'be truthful'], ['Sin inventar un médico ni fingir que no se puede.', 'No made-up doctor’s visit, no acting helpless.'], 'LM 128']],
];
const HINDER = [[['falta de habilidad', 'lack of skill'], ['«no sé qué decir»', '“I don’t know what to say”']], [['preocupación', 'worry thoughts'], ['«va a pensar que soy tonto»', '“she will think I am stupid”']], [['emoción', 'emotions'], ['decide el enfado, no la habilidad', 'anger decides, not skill']], [['indecisión', 'indecision'], ['pedir demasiado o no pedir nada', 'asking too much or not at all']], [['entorno', 'environment'], ['quien manda no quiere, y punto', 'those in power won’t, full stop']]];
const LETTERS = [
  [['El manual aconseja decir «quiero» o «no quiero» en vez de «necesito», «deberías» o «no puedo».', 'The handout advises saying “I want” or “I don’t want” instead of “I need”, “you should” or “I can’t”.'], 'LM 125'],
  [['«Entiendo cómo te sientes, y…».', '“I can understand how you feel…”'], 'LM 127'],
  [['No hay que disculparse «por estar vivo» ni por pedir algo.', 'No apologising “for being alive, for making a request at all.”'], 'LM 128'],
  [['Frase para darse ánimo: «Que alguien me diga que no no significa que no debiera haberlo pedido».', 'A statement for encouragement: “The fact that someone says no to my request doesn’t mean I should not have asked in the first place.”'], 'LM 117, 119'],
];
function letras(ctx, cfg){
  let auto = true;
  const scene = tell(ctx, 'letras', cfg, {
    tales:LETTERS,
    stage:free(ctx, 'blocks', `${WORDS.map((list, i) => `<div class="fig-word is-w${list.length}" data-at="${i}">${list.map(([letter, word], k) => `<button type="button" data-do="letter" data-letter="${k}" aria-label="${esc(L(word))}" style="--url:url(/assets/escenas/${ctx.modelId}/pieza-bloque-m.webp);--turn:${[-2.500, 1.500, -1, 2.500, -2, 1, 2][k]}deg"><span>${letter}</span></button>`).join('')}</div>`).join('')}<div class="fig-spell" aria-live="polite"></div>
      <ol class="fig-hinder" data-at="3">${HINDER.map(([name, sample], i) => `<li style="--i:${i}">${hand(name)}${hand(sample, '', 'is-small')}</li>`).join('')}</ol>`),
    act(_, api, node){ scene.line.stop(); spell(Number(node.dataset.letter)); },
    show(to){ if (to < 3){ spell(0); if (!calm.matches) for (let k = 1; k < WORDS[to].length; k++) scene.line.at(k * 3600, () => spell(k)); } else box.innerHTML = ''; },
  });
  const box = scene.$('.fig-spell');
  function spell(k){ const list = WORDS[scene.now], [, word, what, sound, ref] = list[k]; scene.all(`[data-at="${scene.now}"] [data-letter]`).forEach((node, i) => { node.setAttribute('aria-pressed', i === k); }); box.innerHTML = `<p class="fig-english">${esc(L(word))}</p>${hand(what, '', 'is-do')}${hand(sound, '', 'is-sound')}<cite class="fig-ref">${esc(L(['Manual, p. ', 'Manual, p. ']))}${ref.slice(3)} · ${t(['el ejemplo es del atlas', 'the example is by the atlas'])}</cite>`; }
  scene.go(0);
}

/* ---- Intensidad: el mando ---- */
const LEVELS = { ask:[['ni pedir|ni insinuar', 'don’t ask,|don’t hint'], ['indirecta velada;|acepta el no', 'hint indirectly,|take no'], ['indirecta clara;|acepta el no', 'hint openly,|take no'], ['pedir con tiento;|acepta el no', 'ask tentatively,|take no'], ['pedir con firmeza;|acepta el no', 'ask firmly,|take no'], ['pedir con firmeza;|resistir el no', 'ask firmly,|resist no'], ['pedir con firmeza|e insistir', 'ask firmly,|insist']],
  no:[['hacerlo antes|de que lo pida', 'do it without|being asked'], ['mostrar dudas,|decir que sí', 'express hesitancy,|say yes'], ['mostrar desgana,|decir que sí', 'express unwillingness,|but say yes'], ['mostrar|desgana', 'express|unwillingness'], ['negarse y estar|dispuesto a revisarlo', 'refuse firmly,|but reconsider'], ['negarse y|resistir', 'refuse firmly,|resist giving in'], ['negarse con|firmeza y no ceder', 'refuse firmly,|don’t give in']] };
const CHECKS = [[['¿puede dármelo?', 'can they give it?'], ['¿tengo lo que pide?', 'do I have what they want?']], [['¿es buen momento?', 'is it a good time?'], ['¿es mal momento para negarme?', 'is it a bad time to say no?']], [['¿voy preparado?', 'am I prepared?'], ['¿está claro lo que pide?', 'is the request clear?']], [['¿es asunto mío lo que hace?', 'is what they do my business?'], ['¿manda sobre mí?', 'are they in authority over me?']], [['¿tengo derecho?', 'do I have a right to it?'], ['¿negarme vulnera un derecho suyo?', 'does no violate their rights?']], [['¿encaja en esta relación?', 'does it fit the relationship?'], ['¿es apropiado que lo pida?', 'is the request appropriate?']], [['¿pido menos de lo que doy?', 'am I asking less than I give?'], ['¿le debo algo?', 'do I owe them?']], [['¿importa a la larga?', 'does it matter long term?'], ['¿negarme estorba a la larga?', 'does no hurt long term?']], [['¿actúo como alguien capaz?', 'am I acting competent?'], ['¿la mente sabia dice que sí?', 'does wise mind say yes?']]];
const DIAL = [
  [['Alta intensidad: intentar cambiar la situación. Baja: aceptarla como está.', 'High intensity: try to change the situation. Low intensity: “accept the situation as it is.”'], 'LM 121'],
  [['En el 3 se expresa que no apetece, sin más. Por debajo ya se está diciendo que sí.', 'At 3 one expresses unwillingness, no more. Below that, one is already saying yes.'], 'LM 121'],
  [['Si la relación está en la cuerda floja, quizá convenga bajar. Si está en juego el respeto propio, que la fuerza encaje con los valores.', 'If the relationship is very tenuous, consider reducing intensity. If self-respect is on the line, “intensity should fit values.”'], 'LM 121-122'],
  [['Marca las respuestas y mira el mando. La hoja solo dice: más síes, pide; más noes, niégate. El número lo calcula el atlas.', 'Mark the answers and watch the dial. The sheet only says: more yeses, ask; more noes, say no. The number is worked out by the atlas.'], 'LM 131'],
];
function mando(ctx, cfg){
  let mode = 'ask', level = 3, yes = [];
  const scene = tell(ctx, 'mando', cfg, {
    tales:DIAL,
    stage:free(ctx, 'dial', `<div class="fig-knob">${prop(ctx, cfg.image, [1110, 1129])}</div>${Array.from({ length:7 }, (_, n) => { const turn = (-135 + n * 45) * Math.PI / 180; return `<button type="button" class="fig-notch" data-do="level" data-level="${n}" style="left:${(30 + Math.sin(turn) * 25).toFixed(2)}%;top:${(47 - Math.cos(turn) * 37).toFixed(2)}%">${n}</button>`; }).join('')}<p class="fig-hand fig-level"></p>
      <div class="fig-weigh" data-at="2">${[['objetivo muy importante', 'objective very important', '↑'], ['relación muy frágil', 'very tenuous relationship', '↓'], ['respeto propio en juego', 'self-respect on the line', '=']].map(([es, en, sign], i) => `<p class="fig-hand" style="--i:${i}"><b>${sign}</b>${t([es, en])}</p>`).join('')}${hand(['y nueve preguntas de sí o no', 'and nine yes-or-no questions'], '', 'is-small')}</div>
      <ol class="fig-checks" data-at="3">${CHECKS.map((_, i) => `<li><button type="button" class="fig-hand" data-do="check" data-check="${i}" aria-pressed="false"></button></li>`).join('')}</ol>`),
    actions:(now) => now < 2 ? button('up', level < 6 ? ['Subir un grado', 'One degree up'] : ['Volver a cero', 'Back to zero'], true) : now === 3 ? button('mode', mode === 'ask' ? ['Ahora, para decir que no', 'Now, to say no'] : ['Ahora, para pedir', 'Now, to ask'], true) : '',
    act(what, api, node){ if (what === 'check'){ const i = Number(node.dataset.check); yes[i] = !yes[i]; count(); return; } if (what === 'mode'){ mode = mode === 'ask' ? 'no' : 'ask'; yes = []; count(); } else set(what === 'level' ? Number(node.dataset.level) : level < 6 ? level + 1 : 0); api.buttons(); },
    show(to){ mode = to === 1 ? 'no' : 'ask'; if (to === 3){ yes = [true, false, true, false, true, true, false, true, false]; count(); } else set(3); },
  });
  const sheet = scene.$('.fig-dial'), text = scene.$('.fig-level'), notches = scene.all('.fig-notch'), checks = scene.all('[data-check]');
  function set(to){ level = to; sheet.style.setProperty('--turn', `${-135 + to * 45}deg`); text.innerHTML = t(LEVELS[mode][to]); on(notches, (_, i) => i === to); }
  function count(){ checks.forEach((node, i) => { node.setAttribute('aria-pressed', Boolean(yes[i])); node.innerHTML = `<b>${t(yes[i] ? ['sí', 'yes'] : ['no', 'no'])}</b>${t(CHECKS[i][mode === 'ask' ? 0 : 1])}`; }); const n = checks.filter((_, i) => Boolean(yes[i]) === (mode === 'ask')).length; set(Math.round(n / 9 * 6)); }
  scene.go(0);
}

/* ---- Modelo de la emoción: la ola ---- */
const SEA = [
  [['María no soporta a Susana ni a Juana. Susana se enfada: piensa en todo lo que ha hecho por ella. Juana se asusta. El hecho es el mismo.', 'Mary doesn’t like Susan or Jenny. Susan gets angry, thinking how much she has done for Mary; Jenny gets afraid. The event is the same.'], 'LM 87'],
  [['Las emociones van y vienen. «Son como olas en el mar». La mayoría dura de segundos a minutos.', '“Emotions come and go. They are like waves in the sea.” Most last only from seconds to minutes.'], 'LM 87'],
  [['Quien monta a caballo y pelea con él no lo gobierna. Quien va a una con él, sí.', 'A rider who fights the horse cannot control it. One who is “one” with the horse can.'], 'LM 89'],
  [['«Una vez que una emoción empieza, se vuelve a poner en marcha una y otra vez».', '“Once an emotion starts, it keeps restarting itself.”'], 'LM 87, 89'],
  [['El error más corriente es tomarla por un hecho: «Si me siento incompetente, es que lo soy».', 'The commonest mistake is treating it as a fact: “If I feel incompetent, I am.”'], 'LM 153'],
  [['«Recuerda: tú no eres tu emoción».', '“Remember: you are not your emotion.”'], 'LM 160'],
];
const CREST = [[['suceso', 'event'], ['no me ha|saludado', 'they didn’t|say hello'], 46.500, 60], [['interpretación', 'interpretation'], ['«está enfadada»', '“she’s angry”'], 54, 43, 1], [['cuerpo', 'body'], ['calor, pulso', 'heat, pulse'], 62, 51], [['impulso', 'urge'], ['irme', 'to leave'], 71, 38, 1], [['expresión y acto', 'expression and act'], ['bajo la vista', 'I look down'], 79, 51], [['nombre', 'name'], ['vergüenza', 'shame'], 87, 44, 1], [['efectos', 'aftereffects'], ['le doy vueltas', 'I dwell on it'], 92.500, 63]];
const PARTS = [[0, 1], [2, 3], [4, 5], [6]];
function ola(ctx, cfg){
  const scene = tell(ctx, 'ola', cfg, {
    tales:SEA, wide:true,
    stage:scenery(ctx, 'sea', cfg.image, `${CREST.map(([name, sample, x, y, high], i) => `<div class="fig-crest ${high ? 'is-high' : ''}" data-part="${i}" style="left:${x}%;top:${y}%"><b>${t(name)}</b>${hand(sample)}</div>`).join('')}<i class="fig-float"></i>
      ${note(['comunica|a los demás', 'communicates|to others'], '4', 48, 30)}${note(['prepara|para actuar', 'prepares|for action'], '4', 65, 22)}${note(['informa|de lo que pasa', 'tells you what|is going on'], '4', 83, 30)}${note(['viene…', 'it comes…'], '5', 48, 49)}${note(['…y se va', '…and goes'], '5', 87, 47)}${note(['ni frenarla ni agarrarla', 'neither block it nor hold on to it'], '5', 60, 24, 'is-small')}`, { py:.4 }),
    actions:(now) => now === 5 ? button('pass', ['Dejar pasar otra', 'Let another one pass'], true) : '',
    act(){ drift(); },
    show(to){ on(scene.all('[data-part]'), (_, i) => to < 4 && PARTS.slice(0, to + 1).flat().includes(i)); scene.all('[data-part]').forEach((node, i) => { node.dataset.now = to < 4 && PARTS[to].includes(i); }); dot.classList.remove('is-going'); dot.hidden = to !== 5; if (to === 5) drift(); },
  });
  const dot = scene.$('.fig-float');
  function drift(){ dot.classList.remove('is-going'); void dot.offsetWidth; dot.classList.add('is-going'); }
  scene.go(0);
}

/* ---- PLEASE MASTER y experiencias positivas ---- */
const CARE = [
  [['«Estar enfermo baja la resistencia a las emociones negativas».', '“Being sick lowers your resistance to negative emotions.”'], 'LM 92'],
  [['También comer de menos tiene efectos, y el manual pide hablar de ellos.', 'Eating too little has effects too, and the manual asks leaders to discuss them.'], 'LM 92, 154'],
  [['Bajan la resistencia, igual que algunos alimentos.', '“Alcohol and drugs, like certain foods, can lower resistance to negative emotions.”'], 'LM 92'],
  [['«Intenta dormir las horas que te hagan sentir bien».', '“Try to get the amount of sleep that helps you feel good.”'], 'LM 154'],
  [['«Haz algún tipo de ejercicio todos los días».', '“Do some sort of exercise every day.”'], 'LM 154'],
  [['«Intenta hacer una cosa al día que te haga sentir capaz y con control».', '“Try to do one thing a day to make yourself feel competent and in control.”'], 'LM 154'],
  [['Las tarjetas son de la lista de Linehan, con su número.', 'The cards are from Linehan’s list, with their number.'], 'LM 155, 157-159'],
  [['«Evita evitar».', '“Avoid avoiding.”'], 'LM 155'],
];
const THINGS = [['pieza-medicina', [259, 379]], ['pieza-plato', [475, 362]], ['pieza-copa', [186, 415]], ['pieza-almohada', [545, 325]], ['pieza-zapatillas', [530, 508]], ['pieza-calceta', [733, 454]]];
const PLEASANT = [[85, 'escribir poemas o artículos', 'writing poems or articles'], [92, 'cuidar el jardín', 'gardening'], [94, 'café temprano y el periódico', 'early morning coffee and newspaper'], [95, 'jugar al tenis', 'playing tennis'], [84, 'ir de excursión', 'going hiking'], [83, 'cocinar', 'cooking'], [77, 'tocar un instrumento', 'playing musical instruments'], [79, 'hacer un regalo para alguien', 'making a gift for someone'], [109, 'pasear por el bosque', 'walks in the woods'], [113, 'recoger conchas', 'collecting shells'], [123, 'leer novelas', 'reading fiction'], [155, 'encender velas', 'lighting candles'], [130, 'bailar', 'dancing'], [135, 'comer con un amigo', 'having lunch with a friend'], [146, 'hacer punto', 'knitting'], [147, 'hacer crucigramas', 'doing crossword puzzles'], [169, 'sentarse en una terraza', 'sitting in a sidewalk cafe'], [175, 'hacer un puzle', 'making jigsaw puzzles'], [176, 'pensar: «soy alguien que puede con las cosas»', 'thinking I’m a person who can cope'], [112, 'terminar una tarea', 'completing a task']];
function cuidados(ctx, cfg){
  let at = 0;
  const scene = tell(ctx, 'cuidados', cfg, {
    tales:CARE,
    stage:free(ctx, 'shelf', `${THINGS.map(([name, size], i) => `<div class="fig-thing is-${name.slice(6)}" data-thing="${i}">${prop(ctx, name, size)}</div>`).join('')}<p class="fig-letters">${[['P', 0], ['L', 0], ['E', 1], ['A', 2], ['S', 3], ['E', 4], [' ', -1], ['M', 5], ['A', 5], ['S', 5], ['T', 5], ['E', 5], ['R', 5]].map(([letter, of]) => `<span data-of="${of}">${letter}</span>`).join('')}</p>
      <div class="fig-slip" data-at="6"><b></b><p class="fig-hand"></p></div><ol class="fig-goal" data-at="7">${[['una meta: volver a estudiar', 'a goal: going back to school'], ['pedir el programa', 'ask for the prospectus'], ['visitar el centro', 'visit the school'], ['matricularse en una asignatura', 'enrol in one course']].map((pair, i) => `<li class="fig-hand" style="--i:${i}">${t(pair)}</li>`).join('')}</ol>`),
    actions:(now) => now === 6 ? button('draw', ['Sacar otra tarjeta', 'Draw another card'], true) : '',
    act(){ draw(at + 7); },
    show(to){ shelf.dataset.view = to; on(scene.all('[data-thing]'), (_, i) => i === to); on(scene.all('[data-of]'), (node) => Number(node.dataset.of) === to); if (to === 6) draw(2); },
  });
  const shelf = scene.$('.fig-shelf'), slip = scene.$('.fig-slip');
  function draw(n){ at = n % PLEASANT.length; const [number, es, en] = PLEASANT[at]; slip.classList.remove('is-new'); void slip.offsetWidth; slip.classList.add('is-new'); slip.firstElementChild.textContent = `n.º ${number}`.replace('n.º', L(['n.º', 'no.'])); slip.lastElementChild.innerHTML = t([es, en]); }
  scene.go(0);
}

/* ---- Acción opuesta: la brújula ---- */
const NEEDLE = [
  [['«Haz lo que temes hacer… una y otra vez».', '“Do what you are afraid of doing… over and over and over.”'], 'LM 161', ['evitar', 'avoid'], ['acercarse', 'approach'], ['hacer una lista de pasos|y dar el primero', 'make a list of small steps|and do the first']],
  [['«Acepta las consecuencias con elegancia. Después, suéltalo».', '“Accept the consequences gracefully. Then let it go.”'], 'LM 161', ['esconderse', 'hide'], ['reparar', 'repair'], ['pedir perdón,|arreglar, soltar', 'apologise,|make it better, let go']],
  [['Lo que da vergüenza se hace, no se evita.', '“Approach, don’t avoid.”'], 'LM 161', ['taparse', 'cover up'], ['mostrarse', 'be seen'], ['hacerlo una vez|y otra', 'do it over|and over']],
  [['«Actívate. Acércate, no evites».', '“Get active. Approach, don’t avoid.”'], 'LM 161', ['pararse', 'shut down'], ['activarse', 'get active'], ['algo que devuelva|la sensación de ser capaz', 'something that makes one|feel competent']],
  [['No es tapar la emoción: «Tienes que lanzarte entero a actuar de forma opuesta».', 'This is not masking the emotion: “You have to throw your entire self into acting opposite to the emotion.”'], 'LM 95, 161', ['atacar', 'attack'], ['apartarse|con suavidad', 'gently|step away'], ['hacer algo amable,|ponerse en su lugar', 'do something nice,|imagine their side']],
];
function opuesta(ctx, cfg){
  let turned = false;
  const scene = tell(ctx, 'opuesta', cfg, {
    tales:NEEDLE.map(([pair, ref]) => [pair, ref]),
    stage:free(ctx, 'compass', `${prop(ctx, 'pieza-brujula', [640, 884], put(22, 8, 46))}${prop(ctx, 'pieza-aguja', [55, 715], 'data-needle')}<div class="fig-pull"><small>${t(['la emoción empuja a', 'the emotion pushes to'])}</small><p class="fig-hand"></p></div><div class="fig-pull is-to"><small>${t(['lo opuesto', 'the opposite'])}</small><p class="fig-hand"></p><p class="fig-hand is-small"></p></div>`),
    actions:() => button('turn', turned ? ['Volver a lo que pide la emoción', 'Back to what the emotion asks'] : ['Hacer lo opuesto', 'Do the opposite'], true),
    act(_, api){ set(!turned); api.buttons(); },
    show(to){ const [, , from, goal, how] = NEEDLE[to]; pull.querySelector('p').innerHTML = t(from); const [name, more] = opposite.querySelectorAll('p'); name.innerHTML = t(goal); more.innerHTML = t(how); set(false); scene.line.at(2000, () => { set(true); scene.buttons(); }); },
  });
  const compass = scene.$('.fig-compass'), [pull, opposite] = scene.all('.fig-pull');
  function set(to){ turned = to; compass.dataset.turned = to; }
  scene.go(0);
}

/* ---- Supervivencia en crisis: el botiquín ---- */
const KIT = [
  [['A', ['Activities', 'Activities'], ['actividades', 'activities'], ['ordenar, cocinar, llamar a un amigo', 'tidy up, cook, call a friend']], ['C', ['Contributing', 'Contributing'], ['contribuir', 'contributing'], ['hacer algo por otra persona', 'do something for someone else']], ['C', ['Comparisons', 'Comparisons'], ['comparar', 'comparisons'], ['recordar a quien está pasando por lo mismo', 'recall people coping the same as you']], ['E', ['Emotions', 'Emotions'], ['otra emoción', 'opposite emotions'], ['una comedia, música que cambie el ánimo', 'a comedy, music that shifts the mood']], ['P', ['Pushing away', 'Pushing away'], ['apartar', 'pushing away'], ['guardar el dolor en una caja por un rato', 'box the pain up for a while']], ['T', ['Thoughts', 'Thoughts'], ['otros pensamientos', 'other thoughts'], ['contar hasta diez, hacer un crucigrama', 'count to ten, do a puzzle']], ['S', ['Sensations', 'Sensations'], ['otras sensaciones', 'other sensations'], ['tener hielo en la mano, una ducha caliente', 'hold ice in the hand, a hot shower']]],
  [['1', ['Vision', 'Vision'], ['vista', 'vision'], ['encender una vela y mirar la llama', 'light a candle and watch the flame']], ['2', ['Hearing', 'Hearing'], ['oído', 'hearing'], ['escuchar la lluvia o una canción', 'listen to the rain or a song']], ['3', ['Smell', 'Smell'], ['olfato', 'smell'], ['hervir canela, hornear pan', 'boil cinnamon, bake bread']], ['4', ['Taste', 'Taste'], ['gusto', 'taste'], ['una infusión, despacio', 'a herbal tea, slowly']], ['5', ['Touch', 'Touch'], ['tacto', 'touch'], ['sábanas limpias, acariciar al perro', 'clean sheets, petting the dog']]],
  [['I', ['Imagery', 'Imagery'], ['imaginar', 'imagery'], ['un cuarto secreto donde nada hace daño', 'a secret room where nothing can hurt']], ['M', ['Meaning', 'Meaning'], ['dar sentido', 'meaning'], ['buscar un propósito en lo que duele', 'find some purpose in the pain']], ['P', ['Prayer', 'Prayer'], ['orar', 'prayer'], ['pedir fuerza, a Dios o a la mente sabia', 'ask for strength, from God or wise mind']], ['R', ['Relaxation', 'Relaxation'], ['relajarse', 'relaxation'], ['un baño caliente, tensar y soltar', 'a hot bath, tense and release']], ['O', ['One thing in the moment', 'One thing in the moment'], ['una sola cosa', 'one thing in the moment'], ['toda la atención en lavar los platos', 'full attention on the dishes']], ['V', ['Vacation', 'Vacation'], ['vacaciones breves', 'a brief vacation'], ['veinte minutos bajo las mantas', 'twenty minutes under the covers']], ['E', ['Encouragement', 'Encouragement'], ['darse ánimo', 'encouragement'], ['«puedo soportarlo», «esto pasará»', '“I can stand it”, “it won’t last forever”']]],
];
const GRID = [[['aguantar', 'tolerating'], ['a favor', 'pros'], ['mañana no me|arrepentiré', 'no regrets|tomorrow']], [['aguantar', 'tolerating'], ['en contra', 'cons'], ['ahora duele', 'it hurts now']], [['no aguantar', 'not tolerating'], ['a favor', 'pros'], ['alivio enseguida', 'relief at once']], [['no aguantar', 'not tolerating'], ['en contra', 'cons'], ['pierdo lo que llevo|un mes cuidando', 'I lose what I have|kept up for a month']]];
const FIRST = [
  [['Se nota antes y después: la hoja puntúa de 0, «una pesadilla», a 100, «pan comido».', 'One rates before and after: the sheet runs from 0, “no tolerance, a nightmare”, to 100, “easy tolerance, piece of cake”.'], 'LM 166, 178'],
  [['Hay quien no se consuela por principio: cree que deberían hacerlo otros.', 'Some people do not self-soothe as a matter of principle: they believe others should do it.'], 'LM 99, 167'],
  [['«Imagina que las emociones que te hieren salen de ti como el agua por una tubería».', '“Imagine hurtful emotions draining out of you like water out of a pipe.”'], 'LM 168-169'],
  [['Ayuda «recordar las veces en que el dolor ha terminado».', 'It helps to “remember times when pain has ended.”'], 'LM 100, 169, 179'],
];
function crisis(ctx, cfg){
  const scene = tell(ctx, 'crisis', cfg, {
    tales:FIRST,
    stage:free(ctx, 'kit', `${prop(ctx, cfg.image, [1080, 970], put(0, 41, 46))}${KIT.map((list, i) => `<div class="fig-tabs" data-at="${i}">${list.map(([letter, english, name], k) => `<button type="button" data-do="card" data-card="${k}"><b>${letter}</b><span>${t(name)}</span></button>`).join('')}</div>`).join('')}<div class="fig-file"><p class="fig-english"></p><p class="fig-hand is-do"></p><p class="fig-hand is-sound"></p></div>
      <div class="fig-four" data-at="3">${GRID.map(([row, col, sample], i) => `<div style="--i:${i}"><b>${t(row)}<br>${t(col)}</b>${hand(sample)}</div>`).join('')}</div>`),
    act(_, api, node){ scene.line.stop(); open(Number(node.dataset.card)); },
    show(to){ kit.dataset.view = to; if (to < 3){ open(0); if (!calm.matches) for (let k = 1; k < KIT[to].length; k++) scene.line.at(k * 3400, () => open(k)); } },
  });
  const kit = scene.$('.fig-kit'), file = scene.$('.fig-file');
  function open(k){ const [, english, name, sample] = KIT[scene.now][k]; scene.all(`[data-at="${scene.now}"] [data-card]`).forEach((node, i) => { node.setAttribute('aria-pressed', i === k); }); const [a, b, c] = file.children; a.textContent = L(['es', 'en']) === 'es' ? L(english) : ''; b.innerHTML = t(name); c.innerHTML = t(sample); file.classList.remove('is-new'); void file.offsetWidth; file.classList.add('is-new'); }
  scene.go(0);
}

/* ---- Aceptar la realidad: la manta ---- */
const LAWN = [
  [['Aprender a tolerar el malestar es como aprender a ser una manta en el suelo un día de otoño, «dejando que las hojas caigan como quieran».', 'Learning distress tolerance is like learning to be a blanket spread on the ground on a fall day, “letting leaves fall as they may without fighting them off.”'], 'L3 210; LM 102, 113'],
  [['El compromiso de aceptar no es todavía aceptar. «Solo te pone de cara al camino».', 'The commitment to accept is not yet acceptance. “It just turns you toward the path.”'], 'LM 176'],
  [['La vida es como una máquina que lanza bolas: no se para por llorar ni por enfadarse. Solo queda batear cada una lo mejor posible.', 'Life is like a pitching machine: defiance or crying does not make it stop. “A person’s job is just to do her best to hit each ball as it comes.”'], 'LM 103, 177'],
  [['Contar: al inspirar, «inspiro, 1»; al soltar el aire, «espiro, 1». Hasta 10, y vuelta a empezar.', 'Counting: “I am inhaling, 1”, “I am exhaling, 1”. Up to 10, then back to 1.'], 'LM 170'],
  [['Los tomó, con permiso, de «El milagro de mindfulness», de Thich Nhat Hanh.', 'She adapted them, with permission, from Thich Nhat Hanh’s The Miracle of Mindfulness.'], 'LM 172-173'],
  [['Se piensa en la amabilidad del suelo, que nos sostiene y nos da un camino para llegar a otras cosas.', '“Consider the kindness of the ground holding you up, providing a path for you to get to other things.”'], 'LM 174-175'],
];
const LEAVES = [['«no es justo»', '“it isn’t fair”'], ['«no debería|haber pasado»', '“it shouldn’t|have happened”'], ['«¿por qué a mí?»', '“why me?”'], ['ha llovido', 'it has rained'], ['me dijeron|que no', 'they said no'], ['hoy duele', 'today it hurts']];
const SPOTS = [[56, 36, 20], [74, 46, -30], [52, 60, 80], [91, 48, 10], [70, 70, -50], [85, 75, 45]];
const DRILLS = {
  3:[[['respirar hondo', 'deep breathing'], ['tumbado, diez respiraciones|desde el vientre', 'lying down, ten breaths|from the stomach']], [['medir con los pasos', 'measuring by footsteps'], ['andando despacio, alargar|la salida del aire un paso', 'walking slowly, lengthen|the exhalation by one step']], [['contar', 'counting'], ['de 1 a 10; si se pierde|la cuenta, volver al 1', 'from 1 to 10; if you lose|count, return to 1']], [['con música', 'with music'], ['seguir el aire sin perderse|en la canción', 'follow the breath without|getting lost in the music']], [['conversando', 'in conversation'], ['seguir el aire mientras|se escucha a un amigo', 'follow the breath while|listening to a friend']], [['seguir el aire', 'following the breath'], ['de principio a fin,|durante veinte respiraciones', 'from beginning to end,|for twenty breaths']], [['calmar cuerpo y mente', 'quieting mind and body'], ['muy ligero, muy suave', 'very lightly,|very gently']]],
  4:[[['al despertar', 'on waking'], ['una rama o una nota en el techo|para acordarse', 'a branch or a sign on the ceiling|as a reminder']], [['en ratos libres', 'in free moments'], ['mirando una hoja,|un cuadro, un niño', 'looking at a leaf,|a painting, a child']], [['con música', 'listening to music'], ['dos o tres minutos', 'two or three minutes']], [['al irritarse', 'when irritated'], ['en cuanto se nota:|tres respiraciones', 'as soon as you notice:|three breaths']], [['tumbado', 'lying down'], ['como un gato|junto al fuego', 'like a cat|before a warm fire']], [['sentado', 'sitting'], ['espalda recta,|pies en el suelo', 'straight back,|feet on the floor']], [['ante quien más se odia', 'facing the person you hate'], ['imaginar qué le hace feliz|y qué le hace sufrir', 'imagine what makes them happy|and what makes them suffer']]],
  5:[[['la postura', 'body position'], ['saber cómo se está|y para qué', 'know how you are placed|and why']], [['lo que sostiene', 'connection'], ['el suelo, la silla,|las sábanas', 'the ground, the chair,|the sheets']], [['hacer té o café', 'making tea or coffee'], ['cada gesto, despacio', 'each movement, slowly']], [['lavar los platos', 'washing the dishes'], ['como si fuera lo más|importante de la vida', 'as if it were the most|important thing in life']], [['lavar ropa a mano', 'hand-washing clothes'], ['tres o cuatro prendas,|no más', 'three or four items,|no more']], [['limpiar la casa', 'cleaning house'], ['tres veces más despacio|que de costumbre', 'three times more slowly|than usual']], [['un baño a cámara lenta', 'a slow-motion bath'], ['de treinta a cuarenta|y cinco minutos', 'thirty to forty-five|minutes']], [['meditar', 'meditation'], ['decir «uno» al inspirar|y «uno» al espirar', 'say “one” breathing in|and “one” breathing out']]],
};
function manta(ctx, cfg){
  let fallen = 0, turns = 0;
  const scene = tell(ctx, 'manta', cfg, {
    tales:LAWN, wide:true,
    stage:scenery(ctx, 'lawn', cfg.image, `${LEAVES.map((pair, i) => `<div class="fig-leaf" data-leaf="${i}" style="--x:${SPOTS[i][0]}%;--y:${SPOTS[i][1]}%;--r:${SPOTS[i][2]}deg">${prop(ctx, ['pieza-hoja-arce', 'pieza-hoja-roble', 'pieza-hoja-haya'][i % 3], [[332, 422], [265, 456], [236, 425]][i % 3])}<p class="fig-hand">${t(pair)}</p></div>`).join('')}
      <div class="fig-fork" data-at="1">${hand(['rechazar|la realidad', 'reject|reality'], '', 'is-no')}<svg viewBox="0 0 400 200" aria-hidden="true"><path d="M200 190V120Q200 70 70 40M200 120Q200 70 330 40"/><path class="is-hand" d="M200 122L200 40M186 58L200 38L214 58"/></svg>${hand(['aceptarla', 'accept|it'], '', 'is-yes')}<p class="fig-hand is-small fig-turns"></p></div>
      <div class="fig-versus" data-at="2"><div>${hand(['disposición', 'willingness'], '', 'is-head')}${[['hacer lo que toca', 'doing just what is needed'], ['escuchar a la mente sabia', 'listening to wise mind'], ['dejar entrar lo que hay', 'allowing what is']].map((pair) => hand(pair)).join('')}</div><div>${hand(['obstinación', 'willfulness'], '', 'is-head')}${[['cruzarse de brazos', 'sitting on one’s hands'], ['querer arreglarlo todo', 'trying to fix everything'], ['rendirse', 'giving up'], ['negarse a aguantar el momento', 'refusing to tolerate the moment']].map((pair) => hand(pair)).join('')}</div></div>
      <div class="fig-drill" data-at="3 4 5"><p class="fig-hand is-head"></p><p class="fig-hand is-how"></p><div class="fig-count"></div></div>`, { py:.62 }),
    actions:(now) => now === 0 ? button('leaf', fallen < 6 ? ['Dejar caer otra hoja', 'Let another leaf fall'] : ['Empezar otra vez', 'Start again'], true) : now === 1 ? button('turn', ['Volver a girar', 'Turn again'], true) : '',
    act(what, api, node){ if (what === 'leaf'){ fallen = fallen < 6 ? fallen + 1 : 0; leaves(); api.buttons(); } if (what === 'turn'){ turns++; turn(); } if (what === 'drill') drill(Number(node.dataset.drill)); },
    show(to){ fallen = 0; leaves(); if (to === 0) [1, 2].forEach((n) => scene.line.at(n * 1400 - 700, () => { fallen = n; leaves(); })); if (to === 1){ turns = 1; turn(); } if (to > 2) drill(0); },
  });
  const [head, how, dots] = scene.$('.fig-drill').children, fork = scene.$('.fig-fork');
  const leaves = () => on(scene.all('[data-leaf]'), (_, i) => i < fallen);
  function turn(){ fork.classList.remove('is-turned'); void fork.offsetWidth; fork.classList.add('is-turned'); scene.$('.fig-turns').innerHTML = t([`${turns} ${turns === 1 ? 'vez' : 'veces'}. y otra más`, `${turns} ${turns === 1 ? 'time' : 'times'}. and once more`]); }
  function drill(n){ const list = DRILLS[scene.now]; head.innerHTML = t(list[n][0]); how.innerHTML = t(list[n][1]); dots.innerHTML = list.map(([pair], i) => `<button type="button" data-do="drill" data-drill="${i}" aria-label="${esc(L(pair))}" aria-pressed="${i === n}">${i + 1}</button>`).join(''); }
  scene.go(0);
}

/* ---- Protocolos: el teléfono ---- */
const LISTS = [
  [['atender a la emoción', 'attend to affect'], ['explorar el problema, ahora', 'explore the problem now'], ['centrarse en resolver', 'focus on problem solving'], ['centrarse en tolerar', 'focus on affect tolerance'], ['acordar un plan', 'commit to a plan'], ['valorar el riesgo', 'assess suicide potential'], ['prever que vuelva', 'anticipate a recurrence']],
  [['valorar el riesgo', 'assess the risk'], ['apartar lo peligroso', 'remove what is dangerous'], ['decir claramente que no', 'emphatically say not to'], ['sostener que no es solución', 'maintain it is no solution'], ['dar esperanza y opciones', 'hopeful statements, solutions'], ['mantener el contacto', 'keep contact'], ['seguir el plan', 'keep to the treatment plan']],
];
const LINE = [
  [['Con la emoción alta se pierde de vista qué la encendió. Se pregunta por lo ocurrido desde el último contacto.', 'In high arousal one loses track of what set the emotion off. The question is what has happened since the last contact.'], 'L3 463-466'],
  [['Si usted o alguien cercano está en peligro ahora, llame al 024 o al 112 en España, o al servicio de urgencias de su país.', 'If you or someone close to you is in danger now, call your local emergency number or a suicide helpline: 988 in the United States, 116 123 in the United Kingdom.'], null],
  [['Quien llama se conoce ya las preguntas. «Hablar de habilidades todo el rato no es muy divertido», dijo una paciente.', 'Callers come to know the questions by heart. “Talking about skills all the time is not much fun,” said one patient.'], 'L3 500-501'],
  [['«No hace falta sentirse suicida para llamar al terapeuta».', '“She does not have to feel suicidal in order to call the therapist.”'], 'L3 498-500'],
  [['Hacer esperar una semana le parece a Linehan arbitrario y falto de compasión.', 'Making the person wait a week seems to Linehan arbitrary and “lacking in compassion.”'], 'L3 501'],
];
function telefono(ctx, cfg){
  const scene = tell(ctx, 'telefono', cfg, {
    tales:LINE, wide:true,
    stage:scenery(ctx, 'night', cfg.image, `${LISTS.map((list, i) => `<ol class="fig-guide" data-at="${i}">${list.map((pair, k) => `<li class="fig-hand" style="--i:${k}">${t(pair)}</li>`).join('')}</ol>`).join('')}
      <div class="fig-guide is-call" data-at="2">${[['¿qué pasa?', 'what is going on?'], ['¿qué habilidad ha probado?', 'which skill have you tried?'], ['¿qué otra podría servir?', 'which other one might help?'], ['pruébela y llámeme', 'try it and call me back']].map((pair, i) => hand(pair, `style="--i:${i}"`)).join('')}${hand(['10-20 minutos', '10-20 minutes'], '', 'is-red')}</div>
      <div class="fig-day" data-at="3"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="82"/><circle class="is-run" pathLength="1" cx="100" cy="100" r="82" transform="rotate(-90 100 100)"/></svg><p class="fig-hand is-figure">24 h</p><p class="fig-hand is-small"></p></div>
      ${note(['«Quería llamar solo|para arreglarlo»', '“I just wanted|to mend this”'], '4', 46, 9)}${note(['breve, para calmar;|lo demás, en la sesión', 'brief, to soothe;|the rest, in session'], '4', 46, 24, 'is-small')}`, { whole:true }),
    actions:(now) => now === 3 ? button('before', ['Llamar antes', 'Call beforehand'], true) + button('after', ['Llamar después', 'Call afterwards']) : '',
    act(what){ day(what); },
    show(to){ if (to === 3) day('after'); },
  });
  const ring = scene.$('.fig-day'), says = ring.querySelector('.is-small');
  function day(what){ ring.dataset.run = ''; void ring.offsetWidth; ring.dataset.run = what; says.innerHTML = t(what === 'before' ? ['hay llamada:|se trabaja la habilidad', 'the call goes ahead:|work on the skill'] : ['sin llamada con el terapeuta;|se habla en la próxima sesión', 'no call with the therapist;|discussed next session']); }
  scene.go(0);
}

/* ---- Equipo: tres metrónomos ---- */
const TEAM = [
  [['Las reuniones semanales ya eran parte de la investigación. Linehan acabó convencida de que hacen falta en cualquier sitio.', 'Weekly meetings were part of the research. Linehan became convinced that they are needed everywhere.'], 'L3 424'],
  [['El de falibilidad, dicho sin rodeos: «Todos los terapeutas son unos zopencos».', 'The fallibility agreement, put bluntly: “Therapists are all jerks.”'], 'L3 118'],
  [['«Es el equipo quien divide al equipo».', '“The staff splits the staff.”'], 'L3 432-433'],
  [['Un terapeuta de su equipo tuvo un hijo y sus límites, que eran muy anchos, se estrecharon. Se dice y ya está.', 'A therapist on her team had a baby, and his very broad limits narrowed. One simply says so.'], 'L3 321-323'],
];
const SIX = [['dialéctico', 'dialectical'], ['consulta al paciente', 'consultation to the patient'], ['consistencia', 'consistency'], ['observar los límites', 'observing limits'], ['empatía fenomenológica', 'phenomenological empathy'], ['falibilidad', 'fallibility']];
function equipo(ctx, cfg){
  let rested = false;
  const waves = [0, 1, 2].map((k) => `<path data-wave="${k}" d="M${Array.from({ length:81 }, (_, i) => `${i * 10} ${(120 - Math.sin(i / 80 * Math.PI * (3.200 + k * .9) + k * 1.9) * 78).toFixed(1)}`).join('L')}"/>`).join('');
  const scene = tell(ctx, 'equipo', cfg, {
    tales:TEAM, wide:true,
    stage:scenery(ctx, 'beats', cfg.image, `${[['mantener a cada uno|en la relación', 'keep each one in|the relationship'], ['ayudarle a no perder|el equilibrio', 'help them keep|their balance'], ['dar un marco|al tratamiento', 'provide the context|of treatment']].map((pair, i) => note(pair, '0', 46 + i * 18, 15 + (i % 2) * 7)).join('')}
      <ol class="fig-six" data-at="1">${SIX.map((pair, i) => `<li class="fig-hand" style="--i:${i}">${t(pair)}</li>`).join('')}</ol>
      <div class="fig-waves" data-at="2">${hand(['«es frágil»', '“the patient is fragile”'], '', 'is-top')}<svg viewBox="0 0 800 240" aria-hidden="true"><path class="is-gap" d="M236 30V214M650 30V214"/>${waves}</svg>${hand(['«hay que ponerse duros»', '“let’s get tough”'], '', 'is-low')}${hand(['aquí es fácil chocar', 'a clash is likely here'], '', 'is-clash')}</div>
      <div class="fig-limits" data-at="3"><i>${hand(['mis límites, hoy', 'my limits, today'])}</i><p class="fig-hand"></p></div>`, { whole:true }),
    actions:(now) => now === 3 ? button('rest', rested ? ['Una mala semana', 'A bad week'] : ['Una semana con descanso', 'A rested week'], true) : '',
    act(_, api){ rested = !rested; limits(); api.buttons(); },
    show(to){ rested = false; limits(); },
  });
  const band = scene.$('.fig-limits');
  function limits(){ band.dataset.wide = rested; band.lastElementChild.innerHTML = t(rested ? ['descansado y con apoyo:|se ensanchan', 'rested and supported:|they broaden'] : ['enfermo o con demasiado trabajo:|se estrechan', 'ill or overworked:|they narrow']); }
  scene.go(0);
}

export const KINDS = { pozo, cinta, letras, mando, ola, cuidados, opuesta, crisis, manta, telefono, equipo };
export const GLYPHS = {
  pozo:'<ellipse cx="20" cy="10" rx="14" ry="5"/><ellipse cx="20" cy="29" rx="8" ry="3"/><path d="M6 10L12 29M34 10L28 29"/>',
  cinta:'<path d="M4 22H36M4 28H36M14 12H26V22H14Z"/><circle cx="7" cy="25" r="3"/><circle cx="33" cy="25" r="3"/><circle cx="20" cy="25" r="3"/>',
  letras:'<path d="M4 14H16V26H4ZM22 14H34V26H22ZM13 4H25V14H13ZM8 18V22H11V18ZM26 18H30M28 18V23"/>',
  mando:'<circle cx="20" cy="21" r="10"/><path d="M20 21L26 14M8 32L10 30M5 21H7M10 10L12 12M20 5V7M30 10L28 12M35 21H33M32 32L30 30"/>',
  ola:'<path d="M3 29Q12 28 16 17Q21 5 30 11Q24 11 25 19Q27 28 37 29M3 34H37"/>',
  cuidados:'<path d="M5 28Q20 34 35 28V20Q20 26 5 20ZM9 20V15H31V20M20 5V11M16 8H24"/>',
  opuesta:'<circle cx="20" cy="20" r="15"/><path d="M20 8L24 20L20 32L16 20ZM16 20H24"/>',
  crisis:'<path d="M5 14H35V33H5ZM14 14V8H26V14M20 19V28M15.500 23.500H24.500"/>',
  manta:'<path d="M4 30L12 14H36L28 30ZM20 14L16 30M28 14L22 30M22 6Q28 4 28 9Q23 11 22 6"/>',
  telefono:'<path d="M5 13Q20 3 35 13V18H28V14Q20 11 12 14V18H5ZM11 20H29L33 34H7Z"/><circle cx="20" cy="27" r="4"/>',
  equipo:'<path d="M5 34L9 10H13L17 34ZM11 30L15 6M23 34L27 10H31L35 34ZM29 30L25 6"/>',
};
