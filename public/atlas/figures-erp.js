// Escenas de la Exposición con Prevención de Respuesta (ERP). Casos, frases y datos de sus fuentes; la página de cada texto está en figures-refs.js.
// Con foto a pantalla completa: fogon, grifos, corcho, pizarra, barra, casa, carro, bache, prueba, umbral y huerto.
// Con objetos recortados: ritos y normas. Gráficos y planos hechos por código: partes, escala, agenda, plano, cifras y linea.
import { calm, credit, esc } from './figures.js';
import { L, hand, photo, prop, story, told, wide } from './figures-tablero.js';

const FULL = [1672, 941];
const free = (name, inside, more = '') => `<div class="fig-stage is-free"><div class="fig-sheet fig-${name}" ${more}>${inside}</div></div>`;
const on = (nodes, test) => nodes.forEach((node, i) => { node.dataset.on = Boolean(test(node, i)); });
const at = (scene, to) => on(scene.all('[data-at]'), (node) => node.dataset.at.split(' ').includes(String(to)));
const t = (pair) => esc(L(pair)).replace(/\|/g, '<br>');
const timeline = () => { let list = []; return { stop(){ list.forEach(clearTimeout); list = []; }, at(ms, run){ if (calm.matches) run(); else list.push(setTimeout(run, ms)); } }; };
const button = (key, pair, main) => `<button type="button" ${main ? 'class="is-main"' : ''} data-do="${key}">${t(pair)}</button>`;
const note = (steps, x, y, pair, c = '', more = '') => hand(pair, `data-at="${steps}" style="left:${x}%;top:${y}%;${more}"`, c);
const pick = (scene, key) => scene.bar.querySelectorAll('[data-do]').forEach((node) => node.setAttribute('aria-pressed', node.dataset.do === key));
const num = (value) => String(value).replace('.', L([',', '.']));
const pct = (value) => `${num(value)}${L([' %', '%'])}`;

/* ---- Gráficos ---- */
const round = (v) => Math.round(v * 10) / 10;
const plot = (x0, x1, y0, y1, [a, b], [c, d]) => ({ x0, x1, y0, y1, X:(v) => x0 + (v - a) / (b - a) * (x1 - x0), Y:(v) => y1 - (v - c) / (d - c) * (y1 - y0) });
const line = (p, points) => `M${points.map(([x, y]) => `${round(p.X(x))} ${round(p.Y(y))}`).join('L')}`;
const words = (x, y, pair, c = '', step = 34) => L(pair).split('|').map((row, i) => `<text class="${c}" x="${round(x)}" y="${round(y + i * step)}">${esc(row)}</text>`).join('');
const axes = (p, ys, xs, name) => `<g class="is-axis">${ys.map((v) => `<path d="M${p.x0} ${round(p.Y(v))}H${p.x1}"/><text class="is-end" x="${p.x0 - 12}" y="${round(p.Y(v)) + 8}">${v}</text>`).join('')}${xs.map(([v, label]) => `<text class="is-mid" x="${round(p.X(v))}" y="${p.y1 + 34}">${esc(label)}</text>`).join('')}${name ? words(p.x0, p.y0 - 22 - 30 * (L(name).split('|').length - 1), name, 'is-axis-name', 30) : ''}</g>`;
const table = (caption, head, rows) => `<table class="fig-er-table"><caption>${t(caption)}</caption><thead><tr>${head.map((cell) => `<th scope="col">${esc(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, i) => i ? `<td>${esc(cell)}</td>` : `<th scope="row">${esc(cell)}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
// Línea vertical que sigue al ratón (o a las flechas del teclado) y dice el valor de cada serie en ese punto.
function probe(sheet, svg, wide = 1000){
  const tip = document.createElement('div'), rule = document.createElementNS('http://www.w3.org/2000/svg', 'path'); let now = null, spot = -1;
  tip.className = 'fig-er-tip'; tip.hidden = true; rule.setAttribute('class', 'is-rule'); sheet.append(tip);
  const hide = () => { tip.hidden = true; rule.remove(); spot = -1; };
  const put = (i) => { if (!now) return; spot = Math.max(0, Math.min(now.xs.length - 1, i)); const x = now.p.X(now.xs[spot]); rule.setAttribute('d', `M${round(x)} ${now.p.y0}V${now.p.y1}`); svg.append(rule);
    tip.replaceChildren(...now.rows(now.xs[spot]).map(([value, label, color]) => { const row = document.createElement('p'), key = document.createElement('i'), strong = document.createElement('b'); if (color) key.style.background = color; strong.textContent = value; row.append(...color ? [key] : [], strong, ` ${label}`); return row; })); tip.hidden = false; tip.style.left = `${x / wide * 100}%`; tip.dataset.side = x > (now.p.x0 + now.p.x1) / 2 ? 'left' : 'right'; };
  svg.addEventListener('pointermove', (event) => { if (!now) return; const box = svg.getBoundingClientRect(), x = (event.clientX - box.left) / box.width * wide, y = (event.clientY - box.top) / box.width * wide; if (x < now.p.x0 - 30 || x > now.p.x1 + 30 || y < now.p.y0 - 20 || y > now.p.y1 + 20){ hide(); return; } let best = 0; now.xs.forEach((v, i) => { if (Math.abs(now.p.X(v) - x) < Math.abs(now.p.X(now.xs[best]) - x)) best = i; }); put(best); });
  svg.addEventListener('pointerleave', hide); svg.addEventListener('blur', hide); svg.addEventListener('focus', () => { if (svg.matches(':focus-visible')) put(0); });
  svg.addEventListener('keydown', (event) => { const move = { ArrowRight:1, ArrowLeft:-1 }[event.key]; if (move && now){ event.preventDefault(); put(spot + move); } });
  return (p, xs, rows) => { hide(); now = p ? { p, xs, rows } : null; };
}

/* ---- El fogón ---- */
const STOVE = [
  [['«Las obsesiones aumentan el malestar y las compulsiones buscan reducirlo».', '“Obsessions increase obsessional distress and compulsions aim at reducing this distress.”'], 'FY 14'],
  [['«Evitar o hacer el ritual reduce el malestar durante un tiempo».', '“Avoiding or ritualizing reduces the distress temporarily.”'], 'FY 51'],
  [['«Esta repetición refuerza el círculo vicioso, que se mantiene solo».', '“This repetition serves to strengthen the self-perpetuating vicious cycle.”'], 'AB 16'],
  [['«La conducta compulsiva impide que los pacientes descubran que sus miedos obsesivos no son realistas».', '“Compulsive behavior in OCD blocks patients from finding out that their obsessional fears are unrealistic.”'], 'AB 16'],
  [['Quien revisa el fogón «necesita vivir la experiencia de que sabe apagar el gas a la primera».', 'A person who checks the stove “needs to experience his ability to turn off the gas on the first try.”'], 'FK 27'],
];
const TOOTH = [[0, 12], [.55, 60], [.8, 60], [1, 14], [1.5, 12]], ALONE = [[0, 12], [.55, 62], [1.3, 72], [2.1, 68], [3.1, 50], [4.2, 30], [5.4, 16], [6.6, 11]];
function fogon(ctx, cfg){
  let looks = 0, left = false; const line_ = timeline();
  const scene = story(ctx, 'erp-fogon', ctx.get(cfg.module), {
    tales:STOVE, wide:true,
    stage:wide(ctx, 'er-hob', `<div class="fig-er-room">${photo(ctx, cfg.image, FULL)}</div><svg class="fig-er-ink" viewBox="0 0 1672 941" role="img" aria-label="${esc(L(['La angustia sube con la duda y baja con cada comprobación. Sin comprobar, sube más y baja sola.', 'Anxiety rises with doubt and drops with each check. Without checking, it rises further and goes down by itself.']))}"></svg><p class="fig-hand fig-er-count"></p>`, 'style="--py:.5;--px:0"'),
    actions:(now) => now ? button('look', ['Mirar el fogón otra vez', 'Check the stove again']) + button('leave', ['Salir sin mirar', 'Leave without looking']) : '',
    act(what, api){ line_.stop(); if (what === 'look'){ if (left || looks > 6){ looks = 0; left = false; } looks++; flash(); } else { if (left) looks = 0; left = true; } draw(true); },
    show(to){ line_.stop(); left = to === 4; looks = [0, 1, 1, 2, 1][to]; draw(true); if (to === 2) [1, 2, 3].forEach((n) => line_.at(n * 1100, () => { if (calm.matches && n < 3) return; looks = n + 1; flash(); draw(true); })); },
  });
  const svg = scene.$('.fig-er-ink'), count = scene.$('.fig-er-count'), room = scene.$('.fig-er-room');
  function flash(){ room.classList.remove('is-look'); void room.offsetWidth; room.classList.add('is-look'); }
  function draw(fresh){
    const to = scene.now, start = !looks && !left, span = start ? 1.5 : looks * 1.5 + (left ? 6.6 : .35), p = plot(866, 1290, 262, 690, [0, Math.max(3, span)], [0, 100]); let x = 0, html = '';
    const base = `<path class="is-frame" d="M866 236V690H1298"/>${words(866, 218, ['angustia', 'anxiety'])}${words(1298, 726, ['tiempo', 'time'], 'is-end')}`;
    if (start) html = `<path class="is-line is-new" pathLength="1" d="${line(p, TOOTH.slice(0, 2).concat([[1.2, 62]]))}"/>${words(p.X(1.2) - 60, p.Y(62) - 74, ['«¿y si me he dejado|el gas abierto?»', '“what if I left|the gas on?”'], 'is-warm')}`;
    for (let i = 0; i < looks; i++){ const last = i === looks - 1 && !left; html += `<path class="is-line ${last && fresh ? 'is-new' : ''}" pathLength="1" d="${line(p, TOOTH.map(([a, b]) => [a + x, b]))}"/><circle class="is-eye" cx="${round(p.X(x + .8))}" cy="${round(p.Y(60))}" r="8"/>${last && looks < 5 && to !== 3 ? words(p.X(x + .8) + 14, p.Y(60) - 14, ['mira', 'looks']) : ''}`; if (to === 3 && last) html += `<path class="is-line is-ghost" d="${line(p, [[x + .8, 60], [x + 1.1, 66], [x + 1.5, 62]].filter(([v]) => v <= span + .2))}"/>`; x += 1.5; }
    if (to === 3 && !left && looks) html += words(p.X(x) - 150, p.Y(66) - 58, ['¿y si hubiera|esperado?', 'and if they|had waited?'], 'is-warm');
    if (left) html += `<path class="is-line is-calm ${fresh ? 'is-new' : ''}" pathLength="1" d="${line(p, ALONE.map(([a, b]) => [a + x, b]))}"/>${words(p.X(x + 2.6) - 20, p.Y(74) - 10, ['sin mirar,|baja sola', 'without looking,|it drops by itself'], 'is-warm')}`;
    svg.innerHTML = base + html; count.innerHTML = looks && !left ? t(looks === 1 ? ['1 comprobación', '1 check'] : [`${looks} comprobaciones|y la duda sigue`, `${looks} checks|and still in doubt`]) : ''; pick(scene, '');
  }
  scene.go(0);
}

/* ---- Rituales y evitación ---- */
const RITES = [
  [['«Lavarse mucho las manos, ducharse durante mucho tiempo o lavar la ropa varias veces».', '“Washing hands excessively, taking long showers, or washing clothes several times.”'], 'FY 10'],
  [['Un círculo de «comprobar, dudar y volver a comprobar».', 'A “frustrating cycle of checking, doubting, and checking again.”'], 'FY 10'],
  [['«Si se golpean la pierna derecha con una mesa, tienen que golpearse a propósito la izquierda para igualar la sensación».', '“If they bump their right leg against a table, they feel compelled to purposely bump their left leg to ‘even out’ the sensation.”'], 'FY 11'],
  [['Repasa el trayecto «como si estuviera viendo una cinta de vídeo».', 'She reviews her drive “as if she were watching a videotape.”'], 'FY 12'],
  [['«¿Seguro que no maté al abuelo?», preguntaba Hayden a sus padres.', '“Are you sure I didn’t kill Grandpa?” Hayden kept asking his parents.'], 'AB 18'],
  [['«Usar los codos o papel de cocina para abrir las puertas».', '“Using paper towels or elbows to open doors.”'], 'FY 10'],
  [['«Mientras hagan rituales de cualquier tipo, seguirán creyendo que los rituales los protegen».', '“As long as they do any kind of rituals, they will continue to believe that the rituals protect them.”'], 'FY 123'],
];
const THINGS = [
  ['pieza-jabon', [419, 319], 60, ['«para no|enfermar»', '“so as not|to fall ill”']], ['pieza-candado', [389, 576], 38, ['«para que|no entren»', '“so no one|breaks in”']], ['pieza-lapices', [272, 531], 30, ['«hasta que|quede bien»', '“until it|feels right”']],
  ['pieza-cinta', [338, 672], 31, ['«para repasar|qué pasó»', '“to go over|what happened”']], ['pieza-telefono', [667, 548], 64, ['«para estar|seguro»', '“to be|sure”']], ['pieza-guante', [338, 762], 28, ['«para no|tocarlo»', '“so as not|to touch it”']],
];
function ritos(ctx, cfg){
  const scene = story(ctx, 'erp-ritos', ctx.get(cfg.module), {
    tales:RITES,
    stage:free('er-rites', `${THINGS.map(([name, size, width, front], i) => `<div class="fig-er-rite" style="--i:${i};--w:${width}%"><div>${prop(ctx, name, size)}</div><button type="button" class="fig-er-tag" data-do="turn${i}" aria-label="${esc(L(['Dar la vuelta a la etiqueta', 'Turn the tag over']))}"><span class="fig-hand">${t(front)}</span><span class="fig-hand is-back">${t(['la angustia|baja un rato', 'anxiety drops|for a while'])}</span></button></div>`).join('')}${credit(ctx)}`),
    actions:() => button('all', scene?.$('[data-turned="true"]') ? ['Volver a la cara de delante', 'Back to the front'] : ['¿Para qué sirve? Darle la vuelta', 'What is it for? Turn it over'], true),
    act(what, api){ const shown = scene.all('.fig-er-rite').filter((node) => node.dataset.on === 'true'); if (what === 'all'){ const turned = shown.some((node) => node.dataset.turned === 'true'); shown.forEach((node) => { node.dataset.turned = !turned; }); } else { const node = scene.all('.fig-er-rite')[Number(what[4])]; node.dataset.turned = node.dataset.turned !== 'true'; } api.buttons(); },
    show(to){ sheet = scene.$('.fig-er-rites'); sheet.dataset.view = to === 6 ? 'all' : 'one'; scene.all('.fig-er-rite').forEach((node, i) => { node.dataset.on = to === 6 || i === to; node.dataset.turned = false; node.querySelector('button').tabIndex = to === 6 || i === to ? 0 : -1; }); },
  });
  let sheet; scene.go(0);
}

/* ---- Los dos casos de Meyer ---- */
const MEYER = [
  [['«Si se convence o se obliga a la persona obsesiva a seguir ante lo que teme y se le impiden los rituales, puede descubrir que las consecuencias temidas ya no ocurren».', '“If the obsessional is persuaded or forced to remain in feared situations and prevented from carrying out the rituals, he may discover that the feared consequences no longer take place.”'], 'MY 275'],
  [['Pasaba casi todo el tiempo «lavando y volviendo a lavar la ropa y fregando la casa».', 'She “spent most of her time washing and rewashing clothes and scrubbing her house.”'], 'MY 276'],
  [['«Se cerraron los grifos de su habitación y se controló de forma estricta lo que usaba para limpiar».', '“The taps in her room were turned off and a strict control over her cleansing agents exerted.”'], 'MY 277'],
  [['«Ahora somos una familia unida», dijo el marido en la última entrevista.', '“Now we are a united family,” her husband said at the last interview.'], 'MY 278'],
  [['Consideraba sus rituales «actos de arrepentimiento por ser una pecadora».', 'She regarded her rituals as “acts of repentance for being a sinner.”'], 'MY 277'],
  [['«Las expectativas de “consecuencias desastrosas” de los pacientes no se cumplieron».', '“The patients’ expectations of ‘disastrous consequences’ were not fulfilled.”'], 'MY 279'],
];
const DAILY = [[80, ['antes', 'before']], [20, ['primeras|semanas', 'first|weeks']], [6.5, ['con más|libertad', 'with more|freedom']], [2, ['al alta', 'on|discharge']], [4, ['1 año y|10 meses', '1 year,|10 months']]];
function grifos(ctx, cfg){
  const p = plot(850, 1590, 250, 690, [0, 5], [0, 80]), bar = (x, y, w, h, c = '') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const scene = story(ctx, 'erp-grifos', ctx.get(cfg.module), {
    tales:MEYER, wide:true,
    stage:wide(ctx, 'er-taps', `<div class="fig-er-room">${photo(ctx, cfg.image, FULL)}</div>
      ${note('0', 55, 22, ['fobia:|puede alejarse', 'phobia:|can move away'])}${note('0', 75, 22, ['obsesión:|no puede alejarse', 'obsession:|cannot move away'], 'is-warm', '--i:1')}
      ${note('1', 53, 20, ['«cualquier contacto con la suciedad|nos pondrá enfermas»', '“any contact with dirt|will make us ill”'], 'is-big')}
      <svg class="fig-er-ink" data-at="2" viewBox="0 0 1672 941" aria-hidden="true"><path class="is-off" pathLength="1" d="M1012 470L1118 566M1118 470L1012 566"/><path class="is-off" pathLength="1" d="M1286 460L1392 556M1392 460L1286 556" style="--i:1"/></svg>${note('2', 55, 22, ['cuatro semanas|sin agua en la habitación', 'four weeks|with no water in her room'], 'is-warm')}
      <svg class="fig-er-ink" data-at="3" viewBox="0 0 1672 941" role="img" aria-label="${esc(L(['Gasto semanal en limpieza: 70 chelines antes y 15 catorce meses después', 'Weekly spending on cleaning: 70 shillings before and 15 fourteen months later']))}">${words(850, 196, ['gasto semanal en jabón y desinfectantes', 'weekly spending on soap and disinfectants'])}${bar(850, 226, 700, 24)}${words(850, 286, ['antes: 70 chelines', 'before: 70 shillings'], 'is-small')}${bar(850, 312, 150, 24, 'is-key')}${words(850, 372, ['14 meses después: 15 chelines', '14 months later: 15 shillings'], 'is-small')}</svg>
      <svg class="fig-er-ink" data-at="4" viewBox="0 0 1672 941" role="img" aria-label="${esc(L(['Rituales al día: 80 antes, 20 en las primeras semanas, 6,5 después, 2 al alta y 4 al cabo de un año y diez meses', 'Rituals per day: 80 before, 20 in the first weeks, 6.5 later, 2 on discharge and 4 after one year and ten months']))}">${words(850, 196, ['rituales al día', 'rituals per day'])}<path class="is-frame" d="M836 690H1604"/>${DAILY.map(([value, pair], i) => `<g class="is-rise" style="--i:${i}">${bar(p.X(i + .5) - 12, p.Y(value), 24, p.y1 - p.Y(value), i === 3 ? 'is-key' : '')}<text class="is-mid is-num" x="${p.X(i + .5)}" y="${p.Y(value) - 16}">${num(value)}</text>${words(p.X(i + .5), 726, pair, 'is-mid is-small', 28)}</g>`).join('')}</svg>
      ${note('5', 54, 21, ['sin ritual,|la angustia no se disparó', 'without the ritual,|anxiety did not soar'])}${note('5', 54, 37, ['y la desgracia no llegó', 'and the disaster never came'], 'is-warm', '--i:1')}`, 'style="--py:.55;--px:0"'),
    show(to){ sheet.dataset.view = to; at(scene, to); },
  });
  const sheet = scene.$('.fig-er-taps'); scene.go(0);
}

/* ---- La red del miedo ---- */
const NETWORK = [
  [['La estructura contiene «información sobre la situación de estímulo que se teme».', 'The structure includes “information about the feared stimulus situation.”'], 'FK 21'],
  [['Se trata de «un programa para escapar del peligro o evitarlo».', 'It is “a program for escape or avoidance behavior.”'], 'FK 21'],
  [['Correr delante de un rival que lleva un testigo y delante de un agresor que lleva un palo activa casi los mismos movimientos. Cambia el significado.', 'Running ahead of a competitor carrying a baton and of an assailant carrying a club involves nearly the same movements. The meaning is what differs.'], 'FK 21'],
  [['«Primero hay que activar la estructura del miedo».', '“First, the fear structure must be activated.”'], 'FK 21'],
  [['«Después hay que incorporar información incompatible con sus elementos patológicos».', '“Next, information incompatible with its pathological elements must be incorporated.”'], 'FK 21'],
  [['La red queda «menos unida» y «es más difícil que la despierte» algo que solo se parece en parte.', 'The network becomes less “unitized” and “is less readily evoked” by something that matches only some of it.'], 'FK 26-27'],
];
const NODES = { // tipo (0 estímulo, 1 respuesta, 2 significado), x, y en % de la foto y texto
  yo:[0, 53, 76, ['yo', 'myself']], mercado:[0, 68, 77, ['el mercado', 'the market']], gente:[0, 81, 71, ['la gente', 'the crowd']], lejos:[0, 91, 79, ['lejos de casa', 'far from home']],
  corazon:[1, 55, 47, ['el corazón|va deprisa', 'heart|racing']], respirar:[1, 77, 52, ['respiro|deprisa', 'breathing|fast']], andar:[1, 60, 64, ['camino', 'walking']],
  infarto:[2, 56, 29, ['me dará|un infarto', 'heart|attack']], peligro:[2, 69, 25, ['es peligroso', 'it is|dangerous']], malo:[2, 81, 29, ['es horrible', 'it is bad']], ahogo:[2, 92, 36, ['me ahogaré', 'I will|suffocate']], miedo:[2, 67, 40, ['tengo miedo', 'I am afraid']], siempre:[2, 91, 55, ['no se acabará|nunca', 'it will last|forever']],
};
const LINKS = [['peligro', 'malo', 1], ['infarto', 'peligro', 1], ['infarto', 'malo', 1], ['ahogo', 'peligro', 1], ['ahogo', 'malo', 1], ['corazon', 'respirar', 1], ['yo', 'andar', 1], ['andar', 'mercado', 1], ['andar', 'gente', 1], ['andar', 'lejos', 1], ['mercado', 'gente', 1], ['mercado', 'lejos', 1],
  ['corazon', 'infarto', 'infarto'], ['respirar', 'ahogo', 'infarto'], ['corazon', 'miedo', 'fin'], ['respirar', 'siempre', 'fin'], ['miedo', 'malo', 'fin'], ['siempre', 'malo', 'fin'], ['mercado', 'corazon', 'calma'], ['gente', 'respirar', 'calma']];
const CUTS = [['calma', ['El corazón se calma allí mismo', 'The heart calms down right there']], ['infarto', ['El infarto no llega', 'The heart attack does not come']], ['fin', ['El miedo se acaba', 'The fear ends']]];
function corcho(ctx, cfg){
  const line_ = timeline(); let cut = new Set();
  const arc = ([a, b]) => { const [, x1, y1] = NODES[a], [, x2, y2] = NODES[b], px = (v) => v * 16.72, py = (v) => v * 9.41; return `M${px(x1)} ${py(y1)}Q${px((x1 + x2) / 2)} ${py((y1 + y2) / 2) + 16} ${px(x2)} ${py(y2)}`; };
  const scene = story(ctx, 'erp-corcho', ctx.get(cfg.module), {
    tales:NETWORK, wide:true,
    stage:wide(ctx, 'er-cork', `<div class="fig-er-room">${photo(ctx, cfg.image, FULL)}</div><svg class="fig-er-ink fig-er-threads" viewBox="0 0 1672 941" aria-hidden="true">${LINKS.map((link, i) => `<path data-link="${i}" d="${arc(link)}"/>`).join('')}</svg>${Object.entries(NODES).map(([key, [kind, x, y, pair]], i) => `<button type="button" class="fig-er-card is-${['stim', 'body', 'mean'][kind]}" data-do="node-${key}" style="left:${x}%;top:${y}%;--turn:${(i * 37 % 7 - 3) * .8}deg"><span class="fig-hand">${t(pair)}</span></button>`).join('')}`, 'style="--py:.5;--px:0"'),
    actions:(now) => now === 4 ? CUTS.filter(([key]) => !cut.has(key)).map(([key, pair]) => button(`cut-${key}`, pair)).join('') : now === 3 || now === 5 ? button('node-mercado', ['Entrar en el mercado', 'Enter the market'], true) : '',
    act(what, api){ const [verb, key] = what.split('-'); if (verb === 'cut'){ cut.add(key); snap(); api.buttons(); } else light(key); },
    show(to){ cut = new Set(to === 5 ? CUTS.map(([key]) => key) : []); snap(); line_.stop(); dim((kind) => to > 2 || kind === to); if (to === 3) line_.at(700, () => light('mercado')); if (to === 5) line_.at(700, () => light('mercado')); },
  });
  const cards = scene.all('.fig-er-card'), threads = scene.all('[data-link]'), keyOf = (node) => node.dataset.do.slice(5);
  function dim(test){ cards.forEach((node) => { node.dataset.lit = false; node.dataset.dim = !test(NODES[keyOf(node)][0]); }); threads.forEach((node, i) => { node.dataset.lit = false; node.dataset.dim = !test(NODES[LINKS[i][0]][0]) || !test(NODES[LINKS[i][1]][0]); }); }
  function snap(){ threads.forEach((node, i) => { node.dataset.cut = cut.has(LINKS[i][2]); }); }
  function light(from){ // lo que se toca enciende todo lo que sigue unido a ello
    line_.stop(); dim(() => true); const seen = new Map([[from, 0]]), queue = [from];
    while (queue.length){ const now = queue.shift(); LINKS.forEach(([a, b, group]) => { if (cut.has(group) || (a !== now && b !== now)) return; const next = a === now ? b : a; if (!seen.has(next)){ seen.set(next, seen.get(now) + 1); queue.push(next); } }); }
    cards.forEach((node) => { const far = seen.get(keyOf(node)); if (far != null) line_.at(far * 480, () => { node.dataset.lit = true; }); else node.dataset.dim = scene.now === 5; });
    threads.forEach((node, i) => { const [a, b, group] = LINKS[i]; if (seen.has(a) && !cut.has(group)) line_.at(Math.min(seen.get(a), seen.get(b)) * 480 + 240, () => { node.dataset.lit = true; }); });
  }
  scene.go(0);
}

/* ---- La pizarra de la habituación ---- */
const CURVES = [
  [['«La línea discontinua muestra la reducción inmediata de la angustia cuando se hace un ritual».', '“The dashed line depicts the immediate reduction in anxiety that occurs if a safety-seeking ritual is performed.”'], 'AB 160'],
  [['«Tu angustia no se queda siempre en un nivel alto ni se sale de control».', '“Your anxiety does not stay at high levels forever or spiral ‘out of control.’”'], 'AB 227'],
  [['«Hay que invertir angustia ahora para tener un futuro más tranquilo».', '“You must invest anxiety now to have a calmer future.”'], 'AB 228'],
  [['«En la cuarta sesión, el malestar del paciente era mínimo».', '“During the fourth exposure session, the patient’s level of distress was very minimal.”'], 'AB 97'],
  [['«La exposición prolongada y continua es más eficaz que la corta e interrumpida».', '“Prolonged, continuous exposure is more effective than short, interrupted exposure.”'], 'FY 19'],
  [['«Hoy la angustia no ha bajado mucho. Seguiremos con esto hasta que resulte más fácil».', '“Today your anxiety did not decrease by much. We will continue to work on this item until it gets easier.”'], 'FY 97'],
];
const TEN = [10, 20, 30, 40, 50, 60], FIVE = Array.from({ length:19 }, (_, i) => i * 5);
const DRAWN = [[80, 78, 66, 60, 48, 30], [67, 60, 35, 32, 30, 20], [45, 47, 30, 26, 20, 7], [30, 15, 10, 7, 10, 5]], SAFE = [80, 5, 5, 4, 3, 2]; // Abramowitz, 2006, fig. 7.1
const GERMS = [[40, 65, 86, 80, 85, 76, 70, 70, 73, 70, 70, 68, 65, 58, 43, 40, 40, 42, 40], [36, 76, 70, 55, 50, 50, 45, 44, 42, 40, 30, 28, 25, 20, 20, 25, 20, 20, 20], [20, 55, 45, 44, 40, 35, 36, 30, 27, 27, 26, 20, 5, 5, 5, 0, 0, 0, 0], [0, 25, 25, 25, 27, 22, 20, 15, 6, 5, 2, 0, 0, 0, 0, 0, 0, 0, 0]]; // fig. 5.1, leída del gráfico
const INK = ['#0d366b', '#1c5cab', '#3987e5', '#6da7ec'], ORD = [['1.ª sesión', 'session 1'], ['2.ª', '2'], ['3.ª', '3'], ['4.ª', '4']];
function pizarra(ctx, cfg){
  let only = -1;
  const scene = story(ctx, 'erp-pizarra', ctx.get(cfg.module), {
    tales:CURVES, wide:true,
    stage:wide(ctx, 'er-board', `${photo(ctx, cfg.image, FULL)}<svg class="fig-er-ink is-marker" viewBox="0 0 1672 941" tabindex="0" role="img" aria-label="${esc(L(['Curvas de angustia de 0 a 100 durante la exposición', 'Anxiety curves from 0 to 100 during exposure']))}"></svg><div class="fig-er-data"></div>`, 'style="--py:.42;--px:0"'),
    actions:(now) => now === 2 || now === 3 ? ORD.map((pair, i) => button(`s${i}`, [`Sesión ${i + 1}`, `Session ${i + 1}`])).join('') : '',
    act(what){ const i = Number(what[1]); only = only === i ? -1 : i; draw(); pick(scene, only < 0 ? '' : what); },
    show(){ only = -1; draw(true); },
  });
  const svg = scene.$('.fig-er-ink'), data = scene.$('.fig-er-data'), feed = probe(scene.$('.fig-er-board'), svg, 1672);
  function draw(fresh){
    const to = scene.now, real = to > 2, xs = real ? FIVE : TEN, sets = real ? GERMS : DRAWN, p = real ? plot(900, 1560, 212, 690, [0, 90], [0, 90]) : plot(900, 1560, 212, 690, [5, 62], [0, 90]), shown = { 0:[], 1:[0], 2:[0, 1, 2, 3], 3:[0, 1, 2, 3], 4:[0], 5:[0] }[to];
    const start = real ? [[62, 69], [73, 25], [44, 13], [15, 13]] : [[11, 85], [11, 71], [11, 50], [11, 34]];
    let html = axes(p, [0, 30, 60, 90], (real ? [0, 30, 60, 90] : [10, 20, 30, 40, 50, 60]).map((v) => [v, String(v)]), ['angustia (SUDS)', 'anxiety (SUDS)']) + words(p.x1, p.y1 + 66, ['minutos', 'minutes'], 'is-end is-axis-name');
    if (to === 4) html = `<rect class="is-band" x="${p.X(45)}" y="${p.y0}" width="${p.X(90) - p.X(45)}" height="${p.y1 - p.y0}"/>` + html;
    if (to < 2) html += `<path class="is-line is-safe ${fresh ? 'is-shown' : ''}" d="${line(p, xs.map((x, i) => [x, SAFE[i]]))}"/>${words(p.X(22), p.Y(12), ['con ritual', 'with the ritual'], 'is-red')}`;
    shown.forEach((i) => { const points = xs.map((x, k) => [x, sets[i][k]]); html += `<g data-dim="${only >= 0 && only !== i}"><path class="is-line ${fresh ? 'is-new' : ''}" pathLength="1" style="stroke:${INK[i]};--i:${i}" d="${line(p, points)}"/>${words(p.X(start[i][0]), p.Y(start[i][1]) - (real ? 8 : 4), to === 1 ? ['sin ritual', 'without the ritual'] : ORD[i])}</g>`; });
    if (to === 4) html += `<circle class="is-dot" cx="${p.X(10)}" cy="${p.Y(86)}" r="9"/>${words(p.X(47), p.y0 + 34, ['entre 45 y 90 minutos', '45 to 90 minutes'])}${words(p.X(3), p.Y(24), ['si se va en el minuto 10,|se lleva un 86', 'leaving at minute 10|means leaving at 86'], 'is-red')}`;
    if (to === 5) html += `<circle class="is-dot" cx="${p.X(60)}" cy="${p.Y(65)}" r="9"/>${words(p.X(38), p.Y(20), ['a la hora seguía en 65;|un cuarto de hora después, en 40', 'after an hour, still at 65;|a quarter of an hour later, 40'], 'is-red')}`;
    svg.innerHTML = html;
    feed(p, xs, (x) => { const k = xs.indexOf(x), rows = shown.map((i) => [String(sets[i][k]), L([`sesión ${i + 1}`, `session ${i + 1}`]), INK[i]]); return [[L([`minuto ${x}`, `minute ${x}`]), ''], ...to < 2 ? [[String(SAFE[k]), L(['con ritual', 'with the ritual']), '#b0321f']] : [], ...rows]; });
    data.innerHTML = table(real ? ['Angustia de un paciente en cuatro sesiones, leída del gráfico del libro', 'One patient’s anxiety over four sessions, read from the graph in the book'] : ['Curvas que dibuja el terapeuta', 'Curves drawn by the therapist'], [L(['minuto', 'minute']), ...to < 2 ? [L(['con ritual', 'with the ritual'])] : [], ...shown.map((i) => L([`sesión ${i + 1}`, `session ${i + 1}`]))], xs.map((x, k) => [x, ...to < 2 ? [SAFE[k]] : [], ...shown.map((i) => sets[i][k])]));
  }
  scene.go(0);
}

/* ---- Exposición y prevención, por separado y juntas ---- */
const PARTS = [
  [['«La exposición es mejor que la prevención de respuesta para reducir el miedo obsesivo».', '“Exposure is superior to response prevention for decreasing obsessional fear.”'], 'AB 98'],
  [['«La prevención de respuesta es mejor que la exposición para reducir los rituales».', '“Response prevention is superior to exposure in decreasing compulsive rituals.”'], 'AB 98'],
  [['«La ERP fue más eficaz que cualquiera de sus dos partes».', '“ERP was more effective than either of its individual components.”'], 'AB 98'],
  [['«Produjo la mayor reducción de la angustia y de las ganas de hacer el ritual, a corto y a largo plazo».', 'It “led to the greatest short- and long-term reduction of anxiety and urges to ritualize.”'], 'AB 98'],
  [['«Con la prevención de respuesta, la buena salud no se puede atribuir a los lavados».', 'With response prevention, “good health cannot be attributed to washing rituals.”'], 'AB 98'],
];
const ARMS = [ // Foa et al., 1984, en Abramowitz, 2006, fig. 5.2 (leído del gráfico): antes, después y seguimiento
  { name:['solo exposición', 'exposure only'], color:'#c98500', fear:[85, 41, 57], ritual:[6.8, 5.1, 5.6] }, { name:['solo prevención', 'prevention only'], color:'#3987e5', fear:[92, 75, 64], ritual:[6.9, 4, 5.1] }, { name:['las dos', 'both'], color:'#d55181', fear:[87, 11, 33], ritual:[7.2, 2.2, 3.5] },
];
const TIMES = [['antes', 'before'], ['después', 'after'], ['meses|después', 'months|later']];
function partes(ctx, cfg){
  let state = [true, false];
  const p = [plot(90, 455, 230, 590, [0, 2], [0, 100]), plot(585, 950, 230, 590, [0, 2], [0, 8])];
  const scene = story(ctx, 'erp-partes', ctx.get(cfg.module), {
    tales:PARTS,
    stage:free('er-parts', `<div class="fig-er-switches">${[['Exposición', 'Exposure'], ['Prevención de respuesta', 'Response prevention']].map((pair, i) => `<button type="button" role="switch" data-do="sw${i}"><i></i>${t(pair)}</button>`).join('')}</div><svg viewBox="0 0 1000 740" tabindex="0" role="img" aria-label="${esc(L(['Dos gráficos: angustia ante lo temido y gravedad de los rituales, antes, después y meses después', 'Two graphs: anxiety when facing what is feared and severity of rituals, before, after and months later']))}"></svg>${table(['Datos leídos del gráfico del libro', 'Data read from the graph in the book'], [L(['grupo', 'group']), ...['fear', 'ritual'].flatMap((key) => TIMES.map((pair) => `${L(key === 'fear' ? ['angustia', 'anxiety'] : ['rituales', 'rituals'])}, ${L(pair).replace('|', ' ')}`))], ARMS.map((arm) => [L(arm.name), ...arm.fear, ...arm.ritual].map((v) => num(v))))}`),
    act(what){ const i = Number(what[2]); state[i] = !state[i]; draw(true); },
    show(to){ state = [to !== 1, to > 0]; draw(true); },
  });
  const svg = scene.$('.fig-er-parts > svg'), switches = scene.all('[role="switch"]'), feed = probe(scene.$('.fig-er-parts'), svg);
  function draw(fresh){
    const to = scene.now, now = state[0] && state[1] ? 2 : state[0] ? 0 : state[1] ? 1 : -1; switches.forEach((node, i) => { node.setAttribute('aria-checked', state[i]); });
    svg.innerHTML = ['fear', 'ritual'].map((key, side) => { const q = p[side], last = to === 0 || to === 1 || to === 2 ? 1 : 2; return axes(q, side ? [0, 2, 4, 6, 8] : [0, 25, 50, 75, 100], [], side ? ['gravedad de|los rituales', 'severity of|rituals'] : ['angustia ante|lo temido', 'anxiety when facing|what is feared']) + TIMES.map((pair, i) => words(q.X(i), 626, pair, `is-mid is-tick ${i > last ? 'is-off' : ''}`, 28)).join('')
      + ARMS.map((arm, i) => { const points = arm[key].slice(0, last + 1).map((v, k) => [k, v]), big = i === now; return `<g class="is-arm" data-dim="${!big}"><path class="is-line ${fresh && big ? 'is-new' : ''}" pathLength="1" style="stroke:${arm.color}" d="${line(q, points)}"/>${points.map(([x, y]) => `<circle cx="${round(q.X(x))}" cy="${round(q.Y(y))}" r="${big ? 7 : 5}" fill="${arm.color}"/>`).join('')}${big ? `<text class="is-num is-mid" x="${round(q.X(last)) - (last === 2 ? 14 : 0)}" y="${round(q.Y(points[last][1])) + (i === 1 && !side ? -20 : 38)}">${num(points[last][1])}</text>` : ''}</g>`; }).join(''); }).join('')
      + (now < 0 ? words(500, 420, ['sin ninguna de las dos no hay tratamiento', 'with neither, there is no treatment'], 'is-mid') : '') + ARMS.map((arm, i) => `<g class="is-key-row" data-dim="${i !== now}"><path style="stroke:${arm.color}" d="M${90 + i * 300} 712h34"/><text x="${134 + i * 300}" y="720">${esc(L(arm.name))}</text></g>`).join('');
  }
  svg.addEventListener('pointermove', (event) => { const box = svg.getBoundingClientRect(), side = (event.clientX - box.left) / box.width > .52 ? 1 : 0; if (svg.dataset.side !== String(side)){ svg.dataset.side = side; const key = side ? 'ritual' : 'fear'; feed(p[side], [0, 1, 2], (x) => [[L(TIMES[x]).replace('|', ' '), ''], ...ARMS.map((arm) => [num(arm[key][x]), L(arm.name), arm.color])]); } });
  scene.go(0);
}

/* ---- La barra sucia: dos asociaciones ---- */
const COUNTER = [
  [['«Si toco una barra sucia, me pondré enfermo».', '“I will get sick if I touch a dirty counter.”'], 'LB 1168'],
  [['«Es poco probable ponerse enfermo por tocar una barra sucia».', '“The chances of getting sick from touching a dirty counter are low.”'], 'LB 1168'],
  [['«La extinción no borra el recuerdo condicionado».', '“Extinction does not erase the conditioned memory.”'], 'LB 1168'],
  [['Al final se repite lo más difícil «de muchas maneras distintas».', 'In the end the hardest items are repeated “in a variety of ways.”'], 'FY 52'],
  [['El objetivo es enseñar que «la experiencia de malestar se puede soportar».', 'The goal is to teach that “the experience of distress is bearable.”'], 'LB 1168'],
];
const RETURNS = [['t', ['Pasa el tiempo', 'Time passes'], ['ha pasado|el tiempo', 'time has|passed']], ['c', ['Otro bar', 'Another bar'], ['otro bar,|otra luz', 'another bar,|another light']], ['s', ['Otro susto', 'Another scare'], ['justo después|de otro susto', 'just after|another scare']]];
const PLACES = [['en este bar', 'in this bar'], ['en el autobús', 'on the bus'], ['en el hospital', 'at the hospital'], ['en casa', 'at home'], ['un mal día', 'on a bad day']];
function barra(ctx, cfg){
  const line_ = timeline();
  const scene = story(ctx, 'erp-barra', ctx.get(cfg.module), {
    tales:COUNTER, wide:true,
    stage:wide(ctx, 'er-counter', `<div class="fig-er-room">${photo(ctx, cfg.image, FULL)}</div><p class="fig-hand fig-er-old">${t(['si la toco,|me pondré enfermo', 'if I touch it,|I will get sick'])}</p><p class="fig-hand is-warm fig-er-new">${t(['es poco|probable', 'it is|unlikely'])}</p><p class="fig-hand fig-er-why"></p>
      ${PLACES.map((pair, i) => hand(pair, `data-at="3" style="left:${[73, 83, 71, 85, 70][i]}%;top:${16 + i * 5.6}%;--i:${i + 1}"`, 'is-place')).join('')}${note('4', 52, 19, ['«tengo miedo, no estoy seguro,|y no me lavo»', '“I’m scared, I’m not sure,|and I don’t wash”'], 'is-warm is-big')}`, 'style="--py:.4;--px:0"'),
    actions:(now) => now === 2 ? RETURNS.map(([key, pair]) => button(key, pair)).join('') : '',
    act(what){ line_.stop(); back(what); },
    show(to){ line_.stop(); at(scene, to); sheet.dataset.view = to; sheet.dataset.scene = ''; why.innerHTML = ''; weigh(...[[1, 0], [.62, 1], [.62, 1], [.5, 1.1], [0, 0]][to]); if (to === 2) line_.at(1600, () => back('t')); },
  });
  const sheet = scene.$('.fig-er-counter'), why = scene.$('.fig-er-why');
  function weigh(a, b){ sheet.style.setProperty('--old', a); sheet.style.setProperty('--new', b); }
  function back(key){ const [, , pair] = RETURNS.find(([name]) => name === key); sheet.dataset.scene = key; why.innerHTML = t(pair); weigh(1.05, .6); pick(scene, key); }
  scene.go(0);
}

/* ---- La jerarquía ---- */
const SCALE = [
  [['«¿Puedes recordar una situación en la que lo pasaste mal pero aún era llevadera? La llamaremos tu 50».', '“Can you identify a situation in which you were distressed but still found it manageable? We’ll call that your 50.”'], 'FY 81'],
  [['«Si lo más difícil provoca 100 SUDS, se elige primero algo de 50».', '“If the top item evokes 100 SUDS, a 50-SUDS item is chosen first.”'], 'FY 84'],
  [['«Se animó a Amy a seguir llevando todo lo que temía por toda la casa, sin dejar ningún refugio».', '“Amy was encouraged to continue to spread all her feared contaminants into her entire home, leaving no ‘safe havens.’”'], 'FY 87'],
  [['Después de cada acción tenía que «salir de la habitación enseguida y pensar en que no lo había comprobado».', 'After each action he had to “leave the room immediately and focus his attention on his failure to check.”'], 'FY 88'],
  [['Ryan temía «convertirse en otra persona» y perder su propia «esencia».', 'Ryan feared “turning into someone else” and losing his own “essence.”'], 'FY 89'],
  [['«El plan debe usarse como un modelo para cambiar que han acordado los dos».', '“The plan should be used as a mutually agreed-upon template for change.”'], 'FY 85'],
];
const LADDERS = [ // [SUDS, sesión en que entra, texto]
  [[50, 3, ['pomos', 'door knobs']], [60, 3, ['periódicos usados', 'used newspapers']], [75, 4, ['sudor de otros', 'other people’s sweat']], [80, 6, ['ir al baño sin lavarse', 'using the toilet, no washing']], [90, 7, ['aseos públicos', 'public toilets']], [100, 8, ['sangre', 'blood']]],
  [[50, 3, ['luces y fogón', 'lights and stove']], [60, 4, ['puertas y ventanas', 'doors and windows']], [75, 5, ['imaginar un accidente|de su hija', 'imagining an accident|to his daughter']], [85, 6, ['llevar a su hija|en brazos', 'carrying his daughter']], [100, 8, ['conducir sin|volver atrás', 'driving without|going back']]],
  [[50, 3, ['decir su nombre', 'saying the name']], [60, 4, ['la biblioteca', 'the library']], [70, 5, ['la piscina', 'the swimming pool']], [80, 6, ['la mochila en casa', 'the book bag at home']], [90, 7, ['su propia cama', 'his own bed']]],
];
function escala(ctx, cfg){
  const p = plot(96, 960, 70, 610, [1, 17], [0, 100]);
  const scene = story(ctx, 'erp-escala', ctx.get(cfg.module), {
    tales:SCALE,
    stage:free('er-scale', `<svg viewBox="0 0 1000 740" role="img" aria-label="${esc(L(['Escala de angustia de 0 a 100 y sesión en la que se trabaja cada situación', 'Anxiety scale from 0 to 100 and the session in which each situation is worked on']))}"></svg><div class="fig-er-data"></div>`),
    show(to){ draw(to); },
  });
  const svg = scene.$('.fig-er-scale > svg'), data = scene.$('.fig-er-data');
  function draw(to){
    const who = to < 2 ? -1 : to === 5 ? 0 : to - 2, free_ = who === 2, frame = axes(p, [0, 25, 50, 75, 100], [], ['angustia (SUDS)', 'anxiety (SUDS)']); let html = frame;
    if (to === 0) html += [[0, ['0: ningún malestar', '0: no discomfort']], [50, ['50: difícil, pero llevadero', '50: difficult but manageable']], [100, ['100: lo peor que he sentido', '100: the worst I have ever felt']]].map(([v, pair], i) => `<g class="is-step" style="--i:${i}"><path class="is-peg" d="M96 ${p.Y(v)}H${230 + i * 40}"/><circle class="is-stop" cx="${230 + i * 40}" cy="${p.Y(v)}" r="9"/>${words(256 + i * 40, p.Y(v) + (v === 100 ? 34 : -14), pair, 'is-hand')}</g>`).join('');
    if (to === 1) html += `<path class="is-stairs is-new" pathLength="1" d="M${p.X(1)} ${p.Y(50)}H${p.X(3)}L${p.X(8)} ${p.Y(100)}H${p.X(15)}"/><circle class="is-stop" cx="${p.X(3)}" cy="${p.Y(50)}" r="9"/><circle class="is-stop" cx="${p.X(8)}" cy="${p.Y(100)}" r="9"/>${words(p.X(3) + 18, p.Y(50) + 36, ['se empieza por la mitad', 'start halfway'], 'is-hand is-warm')}${words(p.X(8) - 10, p.Y(100) + 46, ['lo más difícil,|hacia la 8.ª sesión', 'the hardest,|around session 8'], 'is-hand')}<path class="is-low" d="M${p.X(1)} ${p.Y(25)}H${p.X(6)}"/>${words(p.X(1) + 10, p.Y(25) + 38, ['esto se puede saltar', 'this can be skipped'], 'is-hand is-faint')}`;
    if (who >= 0){ const list = LADDERS[who], old = to === 5; let d = `M${p.X(3) - 26} ${p.Y(list[0][0])}`; list.forEach(([v, s], i) => { const x = p.X(s) + (i && list[i - 1][1] === s ? 26 : 0); d += `H${x}V${p.Y(v)}`; }); d += free_ ? `H${p.X(9)}` : `H${p.X(15)}`;
      html += `<path class="is-stairs ${old ? 'is-old' : 'is-new'}" pathLength="1" d="${d}"/>${old ? '' : list.map(([v, s, pair], i) => { const x = p.X(s) + (i && list[i - 1][1] === s ? 26 : 0); return `<g class="is-step" style="--i:${i + 1}"><circle class="is-stop" cx="${x}" cy="${p.Y(v)}" r="9"/><text class="is-end is-num" x="${x - 16}" y="${p.Y(v) - 12}">${v}</text>${words(x + 18, p.Y(v) + 34, pair, 'is-hand', 28)}</g>`; }).join('')}`;
      if (!free_ && !old) html += words(p.X(9.4), p.Y(100) - 16, ['sesiones 9 a 15: repetir de otras maneras', 'sessions 9 to 15: repeat in other ways'], 'is-hand is-small');
      if (old) html += `<path class="is-stairs is-detour is-new" pathLength="1" d="M${p.X(3) - 26} ${p.Y(50)}H${p.X(3) + 26}V${p.Y(60)}H${p.X(4)}V${p.Y(75)}H${p.X(5)}V${p.Y(66)}H${p.X(7)}V${p.Y(80)}H${p.X(8)}V${p.Y(90)}H${p.X(9)}V${p.Y(100)}H${p.X(15)}"/><circle class="is-stop" cx="${p.X(5)}" cy="${p.Y(66)}" r="9"/>${words(p.X(5) + 6, p.Y(66) + 38, ['un paso más fácil|también vale', 'an easier step|is fine too'], 'is-hand is-warm')}${words(p.X(9.4), p.Y(100) + 40, ['se llega igual,|un poco más tarde', 'they still get there,|a little later'], 'is-hand')}${words(p.X(1) + 4, p.Y(88), ['lo previsto', 'as planned'], 'is-hand is-faint')}<path class="is-low" d="M${p.X(2.7)} ${p.Y(86)}L${p.X(3.9)} ${p.Y(77)}"/>`; }
    html += free_ ? words(528, 650, ['el libro no detalla sus sesiones', 'the book does not list his sessions'], 'is-mid is-tick') : to ? [1, 3, 8, 15, 17].map((v) => `<text class="is-mid is-tick" x="${p.X(v)}" y="644">${v}</text>`).join('') + words(p.x1, 682, ['sesión', 'session'], 'is-end is-tick') : '';
    svg.innerHTML = html; svg.dataset.view = to; data.innerHTML = who < 0 ? '' : table(['Jerarquía del caso', 'Hierarchy of the case'], ['SUDS', L(['situación', 'situation']), ...free_ ? [] : [L(['sesión', 'session'])]], LADDERS[who].map(([v, s, pair]) => [v, L(pair).replace('|', ' '), ...free_ ? [] : [s]]));
  }
  scene.go(0);
}

/* ---- La agenda ---- */
const PLAN = [
  [['«Juntos ordenaréis estas situaciones en una jerarquía según el malestar que producen».', '“Together, you will then arrange these situations in a hierarchy according to the degree of distress they generate.”'], 'FY 75'],
  [['«Cada cinco minutos pregunta: “¿qué nivel de angustia tienes ahora, de 0 a 100?”».', '“Every 5 minutes ask the patient, ‘What is your level of anxiety or discomfort from 0 to 100 right now?’”'], 'FY 95'],
  [['«Lo que más angustia da debería llegar hacia la mitad del tratamiento».', '“The most disturbing items should be reached approximately during the midpoint of treatment.”'], 'FY 85'],
  [['Una estación de tren y «una sala de espera de hospital donde la gente va a sacarse sangre».', 'A train station and “a hospital waiting room where people come to get blood drawn.”'], 'FY 87'],
  [['«Pídele que diga qué haría si volvieran los síntomas».', '“Ask them what they would do if their OCD symptoms came back.”'], 'FY 119'],
  [['«Os pido que hagáis estas exposiciones unas dos horas cada día».', '“I’ll ask you to do these exposures for approximately 2 hours each day.”'], 'FY 98'],
];
const HOUR = [[5, ['revisar las notas', 'reviewing the notes']], [80, ['exposición', 'exposure']], [15, ['practicar en casa', 'practising at home']], [5, ['elegir los ejercicios', 'choosing the exercises']], [5, ['normas', 'rules']], [5, ['tareas', 'homework']], [5, ['fijar la llamada', 'arranging the call']]];
const CALL = 'M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.100.4 2.300.6 3.600.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.400 0-17-7.600-17-17 0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.200.2 2.400.6 3.600.1.3 0 .7-.2 1z';
function agenda(ctx, cfg){
  const col = (d) => 120 + d * 122, row = (w) => 92 + w * 58, days = [['lun', 'Mon'], ['mar', 'Tue'], ['mié', 'Wed'], ['jue', 'Thu'], ['vie', 'Fri'], ['sáb', 'Sat'], ['dom', 'Sun']]; let html = days.map((pair, d) => `<text class="is-mid is-tick" x="${col(d) + 52}" y="72">${esc(L(pair))}</text>`).join(''), n = 0;
  for (let w = 0; w < 9; w++){ html += `<text class="is-end is-tick" x="104" y="${row(w) + 33}">${w + 1}</text>`; for (let d = 0; d < 7; d++){ const main = (d === 1 || d === 4) && n < 17; if (main){ n++; html += `<g class="is-day" data-n="${n}"><rect x="${col(d)}" y="${row(w)}" width="104" height="48" rx="4"/><text class="is-mid" x="${col(d) + 52}" y="${row(w) + 34}">${n}</text></g>`; } else if (n && (n < 17)) html += `<g class="is-between"><circle cx="${col(d) + 52}" cy="${row(w) + 24}" r="7"/>${d === 3 ? `<path transform="translate(${col(d) + 34} ${row(w) + 6}) scale(1.5)" d="${CALL}"/>` : ''}</g>`; } }
  const BANDS = [[1, 2], [3, 3], [4, 8], [9, 15], [16, 17]];
  const scene = story(ctx, 'erp-agenda', ctx.get(cfg.module), {
    tales:PLAN,
    stage:free('er-diary', `<svg viewBox="0 0 1000 740" role="img" aria-label="${esc(L(['Calendario de nueve semanas con 17 sesiones, dos por semana, y práctica los demás días', 'Nine-week calendar with 17 sessions, two a week, and practice on the other days']))}">${words(20, 72, ['semana', 'week'], 'is-tick')}${html}${words(col(0), 660, ['sesión con el terapeuta (los días son un ejemplo)', 'session with the therapist (the days are an example)'], 'is-hand is-foot')}<g class="is-legend"><circle cx="${col(0) + 8}" cy="694" r="7"/>${words(col(0) + 30, 703, ['práctica en casa', 'practice at home'], 'is-hand')}<path transform="translate(${col(3) - 16} 676) scale(1.5)" d="${CALL}"/>${words(col(3) + 30, 703, ['llamada semanal', 'weekly call'], 'is-hand')}</g></svg>
      <div class="fig-er-hour" data-at="1"><p class="fig-hand">${t(['los 120 minutos de la tercera sesión', 'the 120 minutes of the third session'])}</p><ol>${HOUR.map(([m, pair]) => `<li style="--m:${m}" class="${m === 80 ? 'is-key' : ''}"><i></i><b>${m}</b> ${t(pair)}</li>`).join('')}</ol></div>`),
    show(to){ at(scene, to); sheet.dataset.view = to; scene.all('.is-day').forEach((node) => { const i = Number(node.dataset.n), [a, b] = BANDS[to] || [0, 0]; node.dataset.lit = i >= a && i <= b; }); },
  });
  const sheet = scene.$('.fig-er-diary'); scene.go(0);
}

/* ---- La casa: en vivo o en imaginación ---- */
const HOUSE = [
  [['«Si todo lo que teme el paciente se puede afrontar en la vida real, es preferible la exposición en vivo».', '“If the patient’s feared situations/stimuli can all be confronted in real life (in vivo), it is preferable to use in vivo exposure.”'], 'FY 57'],
  [['«No sería buena idea proponerle que queme su casa».', '“It would not be a good idea to suggest that the person burn his house down.”'], 'FY 150'],
  [['Para consecuencias lejanas «que no se pueden detectar enseguida».', 'For “long-term future consequences that cannot be detected immediately.”'], 'FY 105'],
  [['«Por lo general es imprescindible para quienes hacen rituales mentales».', 'It is “generally a must for those […] who are ‘mental ritualizers.’”'], 'FY 105'],
  [['«Si al paciente le cuesta formar una imagen viva de la situación, la exposición en imaginación no ayudará».', 'If the patient has difficulty bringing “a vivid image” to mind, “imaginal exposure will not be helpful.”'], 'FY 57'],
];
const FEARS = [[['«este pomo tiene|gérmenes»', '“this door knob|has germs”'], 0], [['«provocaré un|incendio»', '“I will start|a fire”'], 1], [['«tendré cáncer|dentro de 20 años»', '“I will get cancer|in 20 years”'], 1], [['«la puerta no|está cerrada»', '“the door|is not locked”'], 0], [['«iré al|infierno»', '“I will|go to hell”'], 1]];
function casa(ctx, cfg){
  let i = 0;
  const scene = story(ctx, 'erp-casa', ctx.get(cfg.module), {
    tales:HOUSE, wide:true,
    stage:wide(ctx, 'er-house', `<div class="fig-er-room">${photo(ctx, cfg.image, [1664, 936])}</div><div class="fig-er-fire">${photo(ctx, 'casa-fuego', FULL)}</div><i class="fig-er-night"></i>
      ${note('0', 51, 74, ['dejar la luz encendida y salir', 'leave the light on and go out'], 'is-warm')}${note('1', 51, 76, ['quemarla, solo en la imaginación', 'burn it down, only in imagination'], 'is-warm')}
      ${note('2', 52, 30, ['dentro de|veinte años…', 'in twenty|years…'], 'is-big')}${note('2', 74, 30, ['después de|la muerte…', 'after|death…'], 'is-big', '--i:1')}${note('2', 52, 56, ['hoy nadie puede comprobarlo', 'nobody can check it today'], 'is-warm', '--i:2')}
      ${note('3', 53, 34, ['«¿y si le hago daño|a mi familia?»', '“what if I hurt|my family?”'], 'is-big')}${note('3', 53, 56, ['desde fuera no se ve nada', 'nothing can be seen from outside'], 'is-warm', '--i:1')}<p class="fig-hand is-big fig-er-fear" data-at="4"></p><p class="fig-hand is-warm fig-er-verdict" data-at="4"></p>`, 'style="--py:.62;--px:0"'),
    actions:(now) => now === 4 ? button('v0', ['En vivo', 'In vivo']) + button('v1', ['En imaginación', 'In imagination']) : '',
    after:(to) => to === 4 ? `<p class="fig-er-ask">${t(['¿Cómo se trabajaría este miedo?', 'How would this fear be worked on?'])}</p>` : '',
    act(what, api){ const right = FEARS[i][1] === Number(what[1]); pick(api, what); verdict.innerHTML = t(right ? FEARS[i][1] ? ['sí: no se puede hacer|o no se puede comprobar', 'yes: it cannot be done|or cannot be checked'] : ['sí: está aquí|y se puede tocar', 'yes: it is right here|and can be touched'] : FEARS[i][1] ? ['mejor en imaginación:|no se puede comprobar', 'better in imagination:|it cannot be checked'] : ['mejor en vivo:|se puede hacer hoy', 'better in vivo:|it can be done today']); sheet.dataset.fire = i === 1; api.bar.querySelectorAll('[data-do]').forEach((node) => { node.disabled = true; }); setTimeout(() => { if (api.now !== 4) return; i = (i + 1) % FEARS.length; ask(); api.buttons(); }, 2600); },
    show(to){ at(scene, to); sheet.dataset.view = to; sheet.dataset.fire = to === 1; if (to === 4){ i = 0; ask(); } },
  });
  const sheet = scene.$('.fig-er-house'), fear = scene.$('.fig-er-fear'), verdict = scene.$('.fig-er-verdict');
  function ask(){ fear.innerHTML = t(FEARS[i][0]); verdict.textContent = ''; sheet.dataset.fire = false; }
  scene.go(0);
}

/* ---- El guion ---- */
const SCRIPT = [
  [['«¿Qué tendría eso de malo?» o «¿cómo acaba?».', '“What is so bad about that?” or “How does it end?”'], 'FY 56'],
  [['«Dejo el carro solo mientras voy a por la fruta y la verdura».', '“I am leaving my cart unattended while I go to the fruits and vegetables stand.”'], 'FY 106'],
  [['«Todos me miran». El guion debe «llegar hasta el extremo».', '“All eyes are on me.” The script should “go to the extreme.”'], 'FY 56, 107'],
  [['«No como si te contaran una historia, sino como si lo estuvieras viviendo ahora, aquí mismo».', '“Not like you’re being told a story, but as if you are experiencing it now, right here.”'], 'FY 106'],
  [['Sirve para demostrar que «tener malos pensamientos no es lo mismo que hacer cosas malas».', 'It is used to show that “thinking bad thoughts is not the same as doing bad things.”'], 'FY 105'],
];
const LINES = {
  0:[['¿y si la comida está mala?', 'what if the food is off?'], ['¿qué tendría eso de malo?', 'what is so bad about that?'], ['mis hijos enfermarían', 'my children would fall ill'], ['¿y cómo acaba?', 'and how does it end?'], ['morirían, y sería culpa mía', 'they would die, and it would be my fault']],
  1:[['Compro sin mirar las fechas.', 'I am buying without checking the dates.'], ['Dejo el carro solo.', 'I am leaving my cart unattended.'], ['Cojo la fruta de encima.', 'I am taking the fruit from the top.'], ['Me mancho las manos de gasolina.', 'I am getting petrol on my hands.'], ['Hago la cena.', 'I am making dinner.']],
  2:[['A mis cuatro hijos les duele la tripa.', 'My four children have stomachaches.'], ['Vamos corriendo a urgencias.', 'I am rushing them to the emergency room.'], ['Los han envenenado con la comida.', 'They were poisoned by something they ate.'], ['Todo es culpa mía.', 'It is all my fault.'], ['pero seguro que no pasa…', 'but surely it won’t happen…']],
};
function carro(ctx, cfg){
  const line_ = timeline();
  const scene = story(ctx, 'erp-carro', ctx.get(cfg.module), {
    tales:SCRIPT, wide:true,
    stage:wide(ctx, 'er-cart', `<div class="fig-er-room">${photo(ctx, cfg.image, FULL)}</div><i class="fig-er-night"></i><ol class="fig-er-lines"></ol>
      ${note('3', 53, 28, ['dos veces al día,|con los ojos cerrados', 'twice a day,|with eyes closed'], 'is-big')}${note('3', 53, 50, ['angustia al empezar · en el peor momento · al acabar', 'anxiety at the start · at its worst · at the end'], 'is-warm', '--i:2')}${note('4', 50, 26, ['pensarlo', 'thinking it'], 'is-big')}${note('4', 50, 40, ['no es hacerlo', 'is not doing it'], 'is-big is-warm', '--i:1')}`, 'style="--py:.5;--px:0"'),
    show(to){ line_.stop(); at(scene, to); sheet.dataset.view = to; const rows = LINES[to] || []; list.innerHTML = rows.map((pair, i) => `<li class="fig-hand ${to === 0 && i % 2 ? 'is-warm' : ''} ${to === 2 && i === 4 ? 'is-struck' : ''}">${t(pair)}</li>`).join(''); [...list.children].forEach((node, i) => line_.at(250 + i * 800, () => { node.dataset.on = true; })); },
  });
  const sheet = scene.$('.fig-er-cart'), list = scene.$('.fig-er-lines'); scene.go(0);
}

/* ---- Las normas ---- */
const RULES = [
  [['«Nada de lavarse las manos, ni enjuagarlas, ni toallas mojadas».', '“No hand washing, no rinsing, no wet towels.”'], 'FY 158'],
  [['«Las duchas se permiten cada tres días, durante diez minutos cada una».', '“Showers are permitted every 3 days, for 10 minutes each.”'], 'FY 158'],
  [['Se permiten «salvo que su uso reduzca la sensación de contaminación».', 'They are permitted “unless you find that use of these items reduces your feeling of contamination.”'], 'FY 158'],
  [['«Una sola comprobación de las cerraduras».', '“One check of door locks.”'], 'FY 158'],
  [['Pídele «que se quede contigo hasta que las ganas bajen a un nivel llevadero».', 'Ask them “to remain with you until the urge decreases to a manageable level.”'], 'FY 158-159'],
  [['No hay que esperar que dejen los rituales «de golpe».', 'Patients cannot be expected to quit their ritualizing “cold turkey.”'], 'FY 58'],
];
const KIT = [['pieza-cepillo', [256, 621], 9.5, ['lavarse', 'washing'], 'no'], ['pieza-ducha', [307, 640], 11, ['cada tres días', 'every three days'], 'si'], ['pieza-minutero', [344, 380], 15, ['diez minutos', 'ten minutes'], 'si'], ['pieza-vaso', [374, 581], 14, ['los dientes', 'teeth'], 'si'],
  ['pieza-maquinilla', [242, 545], 10.5, ['sin agua', 'no water'], 'si'], ['pieza-crema', [249, 654], 9, ['¿para qué?', 'what for?'], ''], ['pieza-llave', [234, 630], 8.500, ['una vez', 'once'], 'si'], ['pieza-sobre', [475, 621], 16, ['ninguna', 'never'], 'no']];
const LIT = [[0], [1, 2, 3, 4], [5], [6, 7], [], []];
function normas(ctx, cfg){
  const mark = (kind) => `<svg class="fig-er-mark" viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="${kind === 'si' ? 'M6 22L16 32L35 8' : 'M8 8L32 32M32 8L8 32'}"/></svg>`;
  const scene = story(ctx, 'erp-normas', ctx.get(cfg.module), {
    tales:RULES,
    stage:free('er-rules', `<div class="fig-er-kit">${KIT.map(([name, size, width, pair, kind]) => `<div class="fig-er-item" data-kind="${kind}" style="--w:${width}">${prop(ctx, name, size)}${mark('si')}${mark('no')}<p class="fig-hand">${t(pair)}</p></div>`).join('')}</div>
      <svg class="fig-er-urge" data-at="4" viewBox="0 0 1000 420" role="img" aria-label="${esc(L(['Las ganas de hacer el ritual suben y después bajan solas', 'The urge to ritualise rises and then goes down by itself']))}"><path class="is-frame" d="M60 40V360H960"/>${words(60, 24, ['ganas de hacer el ritual', 'urge to ritualise'])}<path class="is-line is-new" pathLength="1" d="M60 330C190 310 230 90 350 84C520 76 560 210 680 270S880 330 950 334"/><path class="is-stay" d="M330 384H700"/>${words(515, 412, ['alguien se queda al lado', 'someone stays close by'], 'is-mid is-warm')}</svg>
      <ol class="fig-er-half" data-at="5">${[[100, ['antes: todos', 'before: all of them']], [50, ['primeras sesiones: la mitad, por ejemplo', 'first sessions: half, for example']], [0, ['la meta: ninguno', 'the aim: none']]].map(([v, pair], i) => `<li style="--v:${v}%;--i:${i}"><i></i><span class="fig-hand">${t(pair)}</span></li>`).join('')}</ol>${credit(ctx)}`),
    actions:(now) => now === 2 ? button('dry', ['«Tengo la piel seca»', '“My skin is dry”']) + button('dirty', ['«Aún me siento sucio»', '“I still feel dirty”']) : '',
    act(what){ items[5].dataset.kind = what === 'dry' ? 'si' : 'no'; items[5].querySelector('p').innerHTML = t(what === 'dry' ? ['es una crema', 'it is hand cream'] : ['es un ritual', 'it is a ritual']); pick(scene, what); },
    show(to){ at(scene, to); sheet.dataset.view = to; items[5].dataset.kind = ''; items[5].querySelector('p').innerHTML = t(KIT[5][3]); items.forEach((node, i) => { node.dataset.lit = LIT[to].includes(i); }); },
  });
  const sheet = scene.$('.fig-er-rules'), items = scene.all('.fig-er-item'); scene.go(0);
}

/* ---- El bache ---- */
const BUMP = [
  [['«He atropellado a alguien y está tirado en la carretera».', '“I hit someone and they’re lying in the road.”'], 'FY 12'],
  [['«Las obsesiones son mentales, pero las compulsiones pueden ser conductas o actos mentales».', '“While obsessions are indeed mental events, compulsions can be either behavioral or mental.”'], 'FY 12'],
  [['«No pasa nada. Solo ha sido un bache. Es imposible que haya atropellado a alguien».', '“It’s okay. It was just a pothole. There’s no way I hit someone.”'], 'FY 12'],
  [['«Si los pensamientos sirven para bajar la angustia, son rituales».', '“If the thoughts function to decrease anxiety, they are rituals and must be prevented.”'], 'FY 100'],
  [['«Se trata de no huir de la angustia, sino de provocarla».', '“The idea is to not run away from anxiety, but rather to bring it on.”'], 'FY 101'],
];
const SAID = [[['«está tirado|en la carretera»', '“they’re lying|in the road”'], 1], [['«solo ha sido|un bache»', '“it was just|a pothole”'], 0], [['repasar otra vez|el trayecto', 'going over|the drive again'], 0], [['«¿y si era|un niño?»', '“what if it|was a child?”'], 1], [['«soy buena|persona»', '“I am a|good person”'], 0]];
function bache(ctx, cfg){
  let i = 0; const line_ = timeline();
  const scene = story(ctx, 'erp-bache', ctx.get(cfg.module), {
    tales:BUMP, wide:true,
    stage:wide(ctx, 'er-road', `<div class="fig-er-room">${photo(ctx, cfg.image, FULL)}</div><div class="fig-er-gauge"><p class="fig-hand">${t(['angustia', 'anxiety'])}</p><i></i></div><p class="fig-hand is-big fig-er-thought"></p><p class="fig-hand is-warm fig-er-verdict"></p>`, 'style="--py:.72;--px:0"'),
    actions:(now) => now === 1 ? button('again', ['Rebobinar otra vez', 'Rewind again'], true) : now === 3 ? button('up', ['La sube', 'It raises it']) + button('down', ['La baja', 'It lowers it']) : '',
    after:(to) => to === 3 ? `<p class="fig-er-ask">${t(['¿Qué hace este pensamiento con la angustia?', 'What does this thought do to anxiety?'])}</p>` : '',
    act(what, api){ if (what === 'again'){ rewind(); return; } const up = SAID[i][1], right = up === Number(what === 'up'); level(up ? 88 : 18); pick(api, what); say(verdict, up ? [`${right ? 'sí' : 'no, la sube'}: es una obsesión|se deja estar`, `${right ? 'yes' : 'no, it raises it'}: it is an obsession|leave it alone`] : [`${right ? 'sí' : 'no, la baja'}: es un ritual|no se hace`, `${right ? 'yes' : 'no, it lowers it'}: it is a ritual|don’t do it`]); api.bar.querySelectorAll('[data-do]').forEach((node) => { node.disabled = true; }); line_.at(3000, () => { if (calm.matches) return; i = (i + 1) % SAID.length; ask(); api.buttons(); }); if (calm.matches){ i = (i + 1) % SAID.length; } },
    show(to){ line_.stop(); sheet.dataset.view = to; say(verdict, ['', '']); room.classList.remove('is-back');
      if (to === 0){ level(12); say(thought, ['un golpe', 'a bump']); line_.at(1200, () => { level(88); say(thought, ['«he atropellado|a alguien»', '“I hit|someone”']); }); } if (to === 1){ level(88); say(thought, ['◀◀ repasar|la cinta', '◀◀ replaying|the tape']); line_.at(300, rewind); }
      if (to === 2){ level(88); say(thought, ['«solo ha sido|un bache»', '“it was just|a pothole”']); line_.at(900, () => { level(26); say(verdict, ['tranquiliza,|así que es un ritual', 'it reassures,|so it is a ritual']); }); } if (to === 3){ i = 0; ask(); }
      if (to === 4){ level(80); say(thought, ['«puede que sí,|y sigo conduciendo»', '“maybe I did,|and I keep driving”']); line_.at(2600, () => { level(34); say(verdict, ['baja más tarde,|sin ritual', 'it goes down later,|without a ritual']); }); } },
  });
  const sheet = scene.$('.fig-er-road'), room = scene.$('.fig-er-room'), thought = scene.$('.fig-er-thought'), verdict = scene.$('.fig-er-verdict');
  function level(v){ sheet.style.setProperty('--level', v); } function say(node, pair){ node.innerHTML = t(pair); node.animate?.([{ opacity:0 }, { opacity:1 }], calm.matches ? 0 : 600); }
  function rewind(){ line_.stop(); level(88); room.classList.remove('is-back'); void room.offsetWidth; room.classList.add('is-back'); line_.at(1500, () => { level(22); say(verdict, ['alivio, hasta|la próxima duda', 'relief, until|the next doubt']); }); if (!calm.matches) line_.at(4200, () => { level(74); }); }
  function ask(){ say(thought, SAID[i][0]); say(verdict, ['', '']); level(50); }
  scene.go(0);
}

/* ---- La exposición como prueba ---- */
const TESTS = [
  [['«Mi angustia seguirá en 80. No será más fácil nunca».', '“My anxiety will continue to be at a distress level of an 80. It will never get easier.”'], 'FY 60'],
  [['«Mi angustia será tan mala que me volveré loco».', '“My anxiety will be so bad that I’ll just go crazy.”'], 'FY 60'],
  [['«Lo sabré mañana por la mañana». «Estoy seguro al cien por cien».', '“I will know if I have one by tomorrow morning.” “I’m 100% sure.”'], 'FY 61'],
  [['«Aunque lo piensen muy a propósito, sus pensamientos no son actos».', '“Even if they think about this very deliberately, their thoughts do not equal actions.”'], 'FY 62'],
  [['«Después de hacer tus rituales, ¿te sientes seguro al cien por cien?».', '“Even after doing your rituals, do you feel 100% sure?”'], 'FY 63'],
];
const TRY = [[['Pasa el tiempo', 'Time passes'], ['', '']], [['Mirar al final de la sesión', 'Look at the end of the session'], ['angustia, sí.|loco, no', 'anxious, yes.|crazy, no']], [['Mirar al día siguiente', 'Look the next day'], ['es la mañana siguiente:|ahora se comprueba', 'it is the next morning:|now they check']], [['Pensar en que se caiga', 'Think of it falling'], ['sigue en su sitio', 'it has not moved']], [['Mirar el buzón otra vez', 'Look in the mailbox again'], ['', '']]];
const GUESSED = [['«seguirá en 80»', '“it will stay at 80”'], ['«me volveré|loco»', '“I will|go crazy”'], ['«mañana estaré|enfermo»|100 % seguro', '“I will be ill|tomorrow”|100% sure'], ['«si lo pienso,|se caerá»', '“if I think it,|it will fall”'], ['«¿habrá caído|la carta?»', '“did the letter|drop in?”']];
function prueba(ctx, cfg){
  let tries = 0; const p = plot(830, 1190, 300, 620, [0, 60], [0, 100]), real = [[0, 80], [10, 84], [20, 74], [30, 62], [40, 48], [50, 38], [60, 30]], names = ['pomo', 'pomo', 'aseo', 'estanteria', 'buzon'];
  const scene = story(ctx, 'erp-prueba', ctx.get(cfg.module), {
    tales:TESTS, wide:true,
    stage:wide(ctx, 'er-test', `${['pomo', 'aseo', 'estanteria', 'buzon'].map((name) => `<div class="fig-er-shot" data-shot="${name}">${photo(ctx, name, FULL)}</div>`).join('')}<svg class="fig-er-ink" data-at="0" viewBox="0 0 1672 941" role="img" aria-label="${esc(L(['La predicción es una línea plana en 80; la angustia real va bajando', 'The prediction is a flat line at 80; actual anxiety goes down']))}"></svg><p class="fig-hand is-big fig-er-guess"></p><p class="fig-hand is-warm is-big fig-er-found"></p>`, 'style="--py:.5;--px:0"'),
    actions:(now) => button('try', TRY[now][0], true),
    act(){ tries++; result(true); },
    show(to){ tries = 0; at(scene, to); sheet.dataset.view = to; sheet.dataset.shot = names[to]; scene.all('[data-shot]').forEach((node) => { node.dataset.on = node.dataset.shot === names[to]; }); guess.innerHTML = to ? t(GUESSED[to]) : ''; found.innerHTML = ''; if (!to) graph(calm.matches ? 6 : 1); },
  });
  const sheet = scene.$('.fig-er-test'), svg = scene.$('.fig-er-ink'), guess = scene.$('.fig-er-guess'), found = scene.$('.fig-er-found');
  function graph(n){ svg.innerHTML = axes(p, [0, 50, 100], [[0, '0'], [30, '30'], [60, '60 min']], ['angustia', 'anxiety']) + `<path class="is-line is-ghost" d="${line(p, [[0, 80], [60, 80]])}"/>${words(p.X(12), p.Y(80) - 40, GUESSED[0])}<path class="is-line is-calm" d="${line(p, real.slice(0, n + 1))}"/><circle class="is-eye" cx="${p.X(real[n][0])}" cy="${p.Y(real[n][1])}" r="9"/>${n === 6 ? words(p.X(8), p.Y(20), ['lo que se apuntó (ejemplo)', 'what was written down (example)'], 'is-warm') : ''}`; }
  function result(){ const to = scene.now; if (to === 0){ graph(tries % 6 ? 1 + tries % 6 : 6); return; } if (to === 4){ found.innerHTML = t([tries < 5 ? 'casi seguro…|' + (tries > 1 ? `y van ${tries} veces` : 'mejor mirar otra vez') : 'nunca llega|al cien por cien', tries < 5 ? 'almost sure…|' + (tries > 1 ? `${tries} times so far` : 'better look again') : 'it never reaches|one hundred per cent']); return; } found.innerHTML = t(TRY[to][1]); found.animate?.([{ opacity:0 }, { opacity:1 }], calm.matches ? 0 : 700); sheet.dataset.day = to === 2; }
  scene.go(0);
}

/* ---- El plano de la casa ---- */
const HOME = [
  [['La visita sirve para llevar lo aprendido «adonde vive el TOC».', 'The visit takes what was learned to “where the OCD lives.”'], 'FY 64'],
  [['El TOC señala lugares como «lo más sagrado»: los más «seguros» o «limpios».', 'The OCD designates places as the “Holy of Holies”: the most “safe” or “clean.”'], 'FY 65'],
  [['«Es importante romper la frontera entre lo “seguro” y lo “inseguro”, lo “limpio” y lo “sucio”».', '“It is important to break the boundaries between ‘safe/unsafe’ or ‘clean/dirty.’”'], 'FY 65'],
  [['Años de adaptarse crean «costumbres familiares difíciles de romper».', 'Years of accommodation establish “familial habits that are hard to break.”'], 'FY 127'],
  [['La familia no debería enfrentar al paciente a lo que teme «hasta que esté preparado».', 'Family members should not expose patients to feared situations “until they are ready.”'], 'FY 127'],
  [['«Si respondo a la pregunta, te sentirás mejor un rato, pero hará más fuerte tu TOC».', '“If I answer the question, it’s likely that you’ll feel better for a short while, but it will make your OCD stronger.”'], 'FY 127'],
];
const WAY = { basement:'M90 700V640H250V560H330V470H400V430H600V330', front:'M640 720V640V560H690V400' };
function plano(ctx, cfg){
  const T = (x, y, pair, c = '') => words(x, y, pair, `is-hand ${c}`, 32);
  const scene = story(ctx, 'erp-plano', ctx.get(cfg.module), {
    tales:HOME,
    stage:free('er-plan', `<svg viewBox="0 0 1000 760" role="img" aria-label="${esc(L(['Plano de la casa: el sótano, la ducha, el salón con el sofá, el dormitorio y la puerta principal', 'Floor plan of the house: basement, shower, living room with the sofa, bedroom and front door']))}">
      <rect class="is-dirty" x="60" y="430" width="330" height="190"/><rect class="is-clean" x="400" y="60" width="540" height="560"/>
      <g data-at="2" class="is-spread">${Array.from({ length:90 }, (_, i) => { const x = 415 + (i * 173) % 512, y = 75 + (i * 97) % 532; return `<circle cx="${x}" cy="${y}" r="${5 + i % 4}" style="--i:${Math.round(Math.hypot(x - 640, y - 620) / 45)}"/>`; }).join('')}</g>
      <path class="is-wall" d="M60 60H940V620H700M580 620H60V430M60 370V60M400 60V370M400 490V620M400 300H640M760 300H940M60 430H250M330 430H400"/><path class="is-thin" d="M700 620A120 120 0 0 0 580 620"/>
      ${T(84, 112, ['dormitorio', 'bedroom'])}${T(270, 606, ['sótano', 'basement'])}${T(424, 112, ['cocina', 'kitchen'])}${T(424, 596, ['salón', 'living room'])}${T(716, 662, ['puerta principal', 'front door'])}
      <path class="is-thin" d="M90 150H210V260H90ZM90 185H210"/><g class="is-shower"><path class="is-thin" d="M70 440H150V520H70Z"/><path class="is-thin" d="M92 452v14M108 452v14M124 452v14M100 474v14M116 474v14"/></g>
      <g class="is-sofa"><path d="M600 338H800V400H600ZM600 338V318H800V338M584 330H600V404H584ZM800 330H816V404H800Z"/></g>
      <g data-at="0 4" data-way="basement"><path class="is-way" pathLength="1" d="M90 720V640M90 640V480M110 480H300V400H420V470H560"/>${T(116, 700, ['entra por aquí', 'he comes in here'], 'is-warm')}${T(168, 524, ['se desnuda|y se ducha', 'undresses|and showers'], 'is-warm')}</g>
      <g data-at="4"><path class="is-way is-red" pathLength="1" d="M640 740V640V470H700V412"/>${T(716, 470, ['de golpe,|sin avisar', 'suddenly,|without warning'], 'is-red')}</g>
      <g data-at="1"><ellipse class="is-halo" cx="700" cy="366" rx="160" ry="78"/>${T(590, 480, ['aquí no se sienta nadie|que venga de la calle', 'nobody who comes from|outside sits here'], 'is-warm')}</g>
      <g data-at="2">${T(560, 480, ['ninguna zona segura', 'no safe area left'], 'is-warm is-back')}</g>
      <g data-at="3">${T(440, 230, ['él comprueba|las ventanas', 'he checks|the windows'], 'is-warm')}${T(690, 230, ['él abre|los grifos', 'he turns on|the taps'], 'is-warm')}${T(560, 480, ['él contesta|las mismas preguntas', 'he answers|the same questions'], 'is-warm')}</g>
      <g data-at="5"><path class="is-bubble" d="M432 440H850V500H620L596 528L600 500H432Z"/>${T(452, 480, ['«¿seguro que está limpio?»', '“are you sure it is clean?”'])}</g></svg><p class="fig-hand is-warm fig-er-answer"></p>`),
    actions:(now) => now === 5 ? button('yes', ['«Sí, está limpio»', '“Yes, it is clean”']) + button('ask', ['«¿Crees que es un ritual?»', '“Do you think it is a ritual?”']) + button('walk', ['«¿Damos un paseo?»', '“Shall we go for a walk?”']) : '',
    act(what){ pick(scene, what); answer.innerHTML = t(what === 'yes' ? ['alivio, y dentro de un rato lo volverá a preguntar', 'relief, and soon they will ask again'] : what === 'ask' ? ['recuerda lo acordado, y la duda se queda sin respuesta', 'it recalls what was agreed, and the doubt stays unanswered'] : ['ayuda a no hacer el ritual, sin tapar la duda', 'it helps not to ritualise, without covering up the doubt']); },
    show(to){ at(scene, to); sheet.dataset.view = to; answer.innerHTML = ''; },
  });
  const sheet = scene.$('.fig-er-plan'), answer = scene.$('.fig-er-answer'); scene.go(0);
}

/* ---- Cruzar la puerta ---- */
const DOOR = [
  [['Deshacerlo «está pensado para que vuelva la angustia».', '“The undoing is designed to bring back his anxiety.”'], 'FY 121'],
  [['«A veces uno se descubre haciendo pequeñas cosas que sustituyen a las compulsiones más largas. ¿Te ha pasado?».', '“Sometimes people find themselves doing little things that substitute for the longer compulsive acts. Has this happened to you?”'], 'FY 123'],
  [['Hay que «buscar la angustia en lugar de huir de ella».', '“You should ‘seek the anxiety’ instead of running away from it.”'], 'FY 124'],
  [['«Siento que te cueste decidirte. Te apoyaré todo lo que pueda».', '“I’m sorry to see that you are having trouble deciding to do this. I’ll support you as much as I can.”'], 'FY 125'],
  [['«A veces es mejor dejar la exposición para la siguiente sesión».', '“Sometimes it is best to postpone the exposure practice until the next session.”'], 'FY 126'],
];
function umbral(ctx, cfg){
  let count = 0; const line_ = timeline();
  const scene = story(ctx, 'erp-umbral', ctx.get(cfg.module), {
    tales:DOOR, wide:true,
    stage:wide(ctx, 'er-door', `<div class="fig-er-room">${photo(ctx, cfg.image, FULL)}</div><i class="fig-er-night"></i><svg class="fig-er-ink fig-er-tally" data-at="0" viewBox="0 0 1672 941" aria-hidden="true"></svg><p class="fig-hand is-big fig-er-even" data-at="0"></p>
      ${note('1', 51, 24, ['ponerse crema', 'putting on cream'])}${note('1', 51, 34, ['sacudirse las manos', 'brushing off hands'], '', '--i:1')}${note('1', 51, 44, ['soplarse los dedos', 'blowing on fingers'], '', '--i:2')}${note('1', 51, 59, ['lo mismo, en pequeño', 'the same, in miniature'], 'is-warm', '--i:3')}
      ${note('2', 51, 28, ['«paso cuando|abra otro»', '“I’ll go through|when someone opens”'], 'is-big')}${note('2', 51, 50, ['así no toca el pomo', 'so he never touches the knob'], 'is-warm', '--i:1')}
      ${note('3', 51, 26, ['cruzarla', 'going through'], 'is-big')}${note('3', 51, 42, ['tocar el marco', 'touching the frame'], 'is-warm', '--i:1')}${note('3', 51, 52, ['quedarse delante', 'standing in front'], '', '--i:2')}${note('4', 51, 32, ['hoy se habla', 'today we talk'], 'is-big is-warm')}${note('4', 51, 46, ['la puerta puede esperar', 'the door can wait'], '', '--i:1')}`, 'style="--py:.6;--px:0"'),
    actions:(now) => now === 0 ? button('cross', ['Cruzar una vez más', 'Go through once more'], true) : '',
    act(){ line_.stop(); count = count >= 10 ? 1 : count + 1; tally(true); },
    show(to){ line_.stop(); at(scene, to); sheet.dataset.view = to; if (to === 0){ count = calm.matches ? 5 : 0; tally(); if (!calm.matches) [1, 2, 3, 4, 5].forEach((n) => line_.at(n * 900 + (n === 5 ? 1500 : 0), () => { count = n; tally(true); })); } },
  });
  const sheet = scene.$('.fig-er-door'), svg = scene.$('.fig-er-tally'), even = scene.$('.fig-er-even'), room = scene.$('.fig-er-room');
  function tally(fresh){ svg.innerHTML = Array.from({ length:count }, (_, i) => { const group = Math.floor(i / 5), k = i % 5, x = 860 + group * 170 + k * 26; return `<path class="is-line ${fresh && i === count - 1 ? 'is-new' : ''}" pathLength="1" d="${k < 4 ? `M${x} 210l${i % 2 ? 4 : -3} 86` : `M${x - 122} 284L${x - 8} 222`}"/>`; }).join(''); even.dataset.even = count % 2 === 0; even.innerHTML = count ? t(count % 2 ? [`${count}: impar|vuelve la angustia`, `${count}: odd|anxiety returns`] : [`${count}: par|«así está bien»`, `${count}: even|“just right”`]) : ''; if (fresh){ room.classList.remove('is-step'); void room.offsetWidth; room.classList.add('is-step'); } }
  scene.go(0);
}

/* ---- El huerto ---- */
const GARDEN = [
  [['«Si arrancaras las malas hierbas pero dejaras unas cuantas, ¿qué pasaría con tu huerto?».', '“If you weeded your garden, but left some weeds behind, what would happen to your garden?”'], 'FY 129'],
  [['«Vaya, qué pensamiento tan raro».', '“Hmmm, that’s an unusual thought!”'], 'FY 114'],
  [['El tratamiento «enseña a los pacientes a ser sus propios terapeutas».', 'Treatment “teaches patients to be their own therapists.”'], 'FY 114'],
  [['La costumbre de «inclinarse hacia la angustia» anuncia un buen resultado a largo plazo.', 'The habit of “leaning into anxiety” is “predictive of a good long-term outcome.”'], 'FY 114-115'],
  [['«Renuncia a la necesidad de estar seguro de todo al cien por cien».', '“Give up your need to be 100% certain about things.”'], 'FY 119'],
];
function huerto(ctx, cfg){
  let wild = false;
  const scene = story(ctx, 'erp-huerto', ctx.get(cfg.module), {
    tales:GARDEN, wide:true,
    stage:wide(ctx, 'er-garden', `<div class="fig-er-room">${photo(ctx, cfg.image, FULL)}</div><div class="fig-er-wild">${photo(ctx, 'bancal-hierbas', FULL)}</div>
      <svg class="fig-er-ink" data-at="1" viewBox="0 0 1672 941" aria-hidden="true"><circle class="is-ring" pathLength="1" cx="1138" cy="454" r="46"/></svg><p class="fig-hand is-big fig-er-season" data-at="0"></p>${note('1', 72, 53, ['una hierba suelta|no es un huerto perdido', 'one stray weed|is not a lost garden'], 'is-warm')}
      ${note('2', 51, 24, ['¿qué harías si volviera?', 'what would you do|if it came back?'], 'is-big')}${note('3', 51, 24, ['agacharse y arrancarla,|en lugar de no mirar', 'bend down and pull it up,|instead of looking away'], 'is-big')}
      <ol class="fig-er-lines" data-at="4">${[['no evitar por miedo', 'don’t avoid out of fear'], ['siempre es menos difícil de lo que parece', 'it is always less difficult than it seems'], ['dejar de buscar el cien por cien', 'stop seeking one hundred per cent'], ['a quién llamar', 'whom to call']].map((pair, i) => `<li class="fig-hand" data-on="true" style="--i:${i}">${t(pair)}</li>`).join('')}</ol>`, 'style="--py:.45;--px:0"'),
    actions:(now) => now === 0 ? button('grow', wild ? ['Volver al principio', 'Back to the start'] : ['Dejar unas cuantas y esperar', 'Leave a few and wait'], true) : '',
    act(_, api){ grow(!wild); api.buttons(); },
    show(to){ at(scene, to); sheet.dataset.view = to; grow(false); },
  });
  const sheet = scene.$('.fig-er-garden'), season = scene.$('.fig-er-season');
  function grow(yes){ wild = yes; sheet.dataset.wild = yes; season.innerHTML = t(yes ? ['unos meses después', 'a few months later'] : ['quedan cuatro o cinco', 'four or five are left']); }
  scene.go(0);
}

/* ---- Los resultados ---- */
const FINDINGS = [
  [['«La mayoría de los pacientes mantiene la mejoría después del tratamiento».', '“Most patients maintain their gains following treatment.”'], 'FY 21'],
  [['Los tres tratamientos superaron al placebo. El combinado «no se diferenció» de la terapia sola.', 'All three treatments did better than placebo. Combined treatment “did not differ from that for CBT alone.”'], 'PD 1969'],
  [['En el seguimiento, las medias de los dos grupos «no eran significativamente diferentes».', 'At follow-up the two group means “were not significantly different.”'], 'A3 396'],
  [['Más del 90 % de los pacientes quedó muy satisfecho con el formato concentrado.', '“More than 90% of the patients expressed a high degree of satisfaction with the concentrated ERP.”'], 'HV 319'],
  [['Más de un tercio de los terapeutas encuestados decía que la exposición les resulta agotadora: el 37,3 %.', 'More than a third of the therapists surveyed, 37.3%, agreed that exposure is strenuous for them.'], 'LB 1170'],
];
const REMIT = [[53.6, ['ERP y sertralina', 'ERP and sertraline']], [39.3, ['solo ERP', 'ERP only']], [21.4, ['solo sertralina', 'sertraline only']], [3.6, ['placebo', 'placebo']]];
const PACE = [{ name:['a diario', 'daily'], color:'#c98500', y:[25.75, 11.8, 13.75] }, { name:['dos por semana', 'twice a week'], color:'#3987e5', y:[25.55, 15.3, 14.7] }], SEVERE = [[0, 7, ['casi sin síntomas', 'almost no symptoms']], [8, 15, ['leve', 'mild']], [16, 23, ['moderado', 'moderate']], [24, 31, ['grave', 'severe']], [32, 40, ['extremo', 'extreme']]];
function cifras(ctx, cfg){
  let later = false; const q = plot(250, 900, 90, 610, [0, 2], [0, 40]);
  const people = (total, lit, cols, x0, y0, gap, size) => Array.from({ length:total }, (_, i) => `<rect class="is-person ${i < lit ? 'is-lit' : ''}" style="--i:${i}" x="${x0 + i % cols * gap}" y="${y0 + Math.floor(i / cols) * gap}" width="${size}" height="${size}" rx="3"/>`).join('');
  const range = (y, a, b, pair) => `${words(90, y - 26, pair, 'is-hand')}<path class="is-track" d="M90 ${y}H910"/><path class="is-range" d="M${90 + a * 8.2} ${y}H${90 + b * 8.2}"/><text class="is-num" x="${90 + b * 8.2 + 18}" y="${y + 10}">${a}-${pct(b)}</text>`;
  const scene = story(ctx, 'erp-cifras', ctx.get(cfg.module), {
    tales:FINDINGS,
    stage:free('er-figures', `<svg viewBox="0 0 1000 740" tabindex="0" role="img"></svg><div class="fig-er-data"></div>`),
    actions:(now) => now === 0 ? button('later', later ? ['Ver al terminar', 'See the end of treatment'] : ['Ver tiempo después', 'See some time later'], true) : '',
    act(_, api){ later = !later; draw(0); api.buttons(); },
    show(to){ later = false; draw(to); },
  });
  const svg = scene.$('.fig-er-figures > svg'), data = scene.$('.fig-er-data'), feed = probe(scene.$('.fig-er-figures'), svg);
  function draw(to){
    feed(null); let html = '', label = ['', ''], rows = null;
    if (to === 0){ const n = later ? 76 : 83; label = [`${n} de cada 100`, `${n} out of 100`]; html = `${words(110, 100, [`${n} de cada 100`, `${n} out of 100`], 'is-hero')}${words(110, 146, later ? ['seguían bien en el seguimiento (16 estudios, 376 pacientes)', 'were still well at follow-up (16 studies, 376 patients)'] : ['respondieron al tratamiento (12 estudios, 330 pacientes)', 'responded to treatment (12 studies, 330 patients)'], 'is-hand')}${people(100, n, 20, 110, 190, 41, 32)}${words(110, 460, ['no todos los que empiezan llegan al final:|estas cifras son de quienes terminaron', 'not everyone who starts reaches the end:|these figures are for those who finished'], 'is-hand is-faint')}`; }
    if (to === 1){ label = ['Porcentaje de niños y adolescentes casi sin síntomas', 'Percentage of children and adolescents almost without symptoms']; rows = REMIT.map(([v, pair]) => [L(pair), pct(v)]); html = `${words(90, 90, ['casi sin síntomas al terminar', 'almost without symptoms at the end'], 'is-hand')}${REMIT.map(([v, pair], i) => { const y = 160 + i * 124; return `<g class="is-grow" style="--i:${i}"><text x="90" y="${y}">${esc(L(pair))}</text><rect class="${i < 2 ? 'is-key' : ''}" x="90" y="${y + 18}" width="${v * 13}" height="24" rx="4"/><text class="is-num" x="${90 + v * 13 + 14}" y="${y + 40}">${pct(v)}</text></g>`; }).join('')}`; }
    if (to === 2){ label = ['Gravedad media de 0 a 40 antes, después y a los tres meses', 'Mean severity from 0 to 40 before, after and at three months']; rows = PACE.map((s) => [L(s.name), ...s.y.map(num)]);
      html = `${words(60, 50, ['gravedad (Y-BOCS, de 0 a 40)', 'severity (Y-BOCS, 0 to 40)'], 'is-hand')}${SEVERE.map(([a, b, pair], i) => `<rect class="is-zone" data-odd="${i % 2}" x="250" y="${q.Y(b + (b === 40 ? 0 : 1))}" width="650" height="${q.Y(a) - q.Y(b + (b === 40 ? 0 : 1))}"/><text class="is-end is-tick" x="236" y="${(q.Y(a) + q.Y(b + 1)) / 2 + 9}">${esc(L(pair))}</text>`).join('')}${[['antes', 'before'], ['al terminar', 'at the end'], ['3 meses después', '3 months later']].map((pair, i) => words(q.X(i), 646, pair, `${i === 2 ? 'is-end' : i ? 'is-mid' : ''} is-tick`)).join('')}${PACE.map((s, i) => `<path class="is-line is-new" pathLength="1" style="stroke:${s.color}" d="${line(q, s.y.map((v, k) => [k, v]))}"/>${s.y.map((v, k) => `<circle cx="${q.X(k)}" cy="${q.Y(v)}" r="7" fill="${s.color}"/>`).join('')}<text class="is-num is-mid" x="${q.X(1)}" y="${q.Y(s.y[1]) + (i ? -18 : 36)}">${num(s.y[1])}</text><path class="is-key-line" style="stroke:${s.color}" d="M${250 + i * 260} 700h34"/><text x="${294 + i * 260}" y="709">${esc(L(s.name))}</text>`).join('')}`;
      feed(q, [0, 1, 2], (x) => PACE.map((s) => [num(s.y[x]), L(s.name), s.color])); }
    if (to === 3){ label = ['27 de 35 personas', '27 of 35 people']; html = `${words(110, 100, ['27 de 35', '27 of 35'], 'is-hero')}${words(110, 146, ['recuperadas a los seis meses de cuatro días de tratamiento', 'recovered six months after four days of treatment'], 'is-hand')}${people(35, 27, 7, 110, 190, 78, 62)}${words(700, 260, ['4 días', '4 days'], 'is-hero')}${words(700, 306, ['en grupo,|con un terapeuta|para cada uno', 'in a group,|with one|therapist each'], 'is-hand')}`; }
    if (to === 4){ label = ['Entre 25 y 30 % abandona; entre 50 y 60 % de quienes terminan mejora con claridad', '25 to 30% drop out; 50 to 60% of those who finish improve clearly']; html = `${range(180, 25, 30, ['lo deja antes de terminar', 'drop out before finishing'])}${range(360, 50, 60, ['de quienes terminan, mejora con claridad', 'of those who finish, improve clearly'])}${words(90, 470, ['va peor si la familia se adapta mucho al TOC|o si la persona está segura de que ocurrirá lo que teme', 'it goes worse if the family accommodates a lot|or if the person is certain that what they fear will happen'], 'is-hand is-warm')}<text class="is-tick" x="90" y="620">0</text><path class="is-track" d="M90 590H910"/><text class="is-mid is-tick" x="500" y="620">50</text><text class="is-end is-tick" x="910" y="620">${pct(100)}</text>`; }
    svg.innerHTML = html; svg.setAttribute('aria-label', L(label)); data.innerHTML = rows ? table(label, ['', ...to === 2 ? [L(['antes', 'before']), L(['al terminar', 'at the end']), L(['3 meses después', '3 months later'])] : ['%']], rows) : '';
  }
  scene.go(0);
}

/* ---- La línea del tiempo ---- */
const YEARS = [
  [['«Las compulsiones se mantienen porque, en efecto, reducen el miedo».', '“Compulsions are maintained because they indeed reduce the fear.”'], 'FY 14'],
  [['«El objetivo principal del tratamiento fue modificar las expectativas de los pacientes».', '“The main purpose of the treatment was the modification of the patients’ expectations.”'], 'MY 280'],
  [['«Los pacientes prefieren la exposición gradual».', '“Patients express a preference for gradual exposure.”'], 'FY 50'],
  [['«La mayoría de los pacientes recibió el tratamiento sin estar ingresada».', '“For the majority of patients, treatment was conducted as outpatients rather than as inpatients.”'], 'FY 16'],
  [['El tratamiento reduce el miedo activándolo e incorporando «información incompatible».', 'Treatment reduces fear by activating it and incorporating “incompatible” information.'], 'FK 20-21'],
  [['La gravedad se mide en diez preguntas, «cada una de 0 a 4».', 'Severity is rated on ten items, “each item rated from 0 […] to 4.”'], 'GD 1006'],
  [['La frecuencia óptima de las sesiones «está aún por establecer».', '“The optimal frequency of exposure sessions has yet to be established.”'], 'FY 20'],
  [['La ERP debería centrarse «en tolerar el malestar, más que en la habituación».', '“ERP should then focus on distress tolerance rather than habituation.”'], 'LB 1168'],
];
const MILES = [[1950, 1950, 1, ['Dollard y Miller', 'Dollard and Miller']], [1966, 1966, 0, ['Meyer', 'Meyer']], [1971, 1975, 0, ['Rachman, Hodgson y Marks', 'Rachman, Hodgson and Marks']], [1978, 1984, 0, ['Foa y su equipo', 'Foa and her team']], [1986, 1986, 1, ['Foa y Kozak', 'Foa and Kozak']], [1989, 1989, 0, ['Goodman: la Y-BOCS', 'Goodman: the Y-BOCS']], [2003, 2014, 0, ['Abramowitz; Havnen', 'Abramowitz; Havnen']], [2014, 2019, 1, ['Craske; Law y Boisseau', 'Craske; Law and Boisseau']]];
const IDEAS = [[1950, 1986, ['el miedo se aprende|y se extingue', 'fear is learned|and extinguished'], 470], [1966, 1986, ['cambia lo que|se espera', 'expectations|change'], 566], [1986, 2014, ['se corrige una red|de la memoria', 'a network in memory|is corrected'], 470], [2014, 2020, ['se aprende|a tolerar', 'learning to|tolerate'], 566]];
function linea(ctx, cfg){
  const X = (year) => 50 + (year - 1948) / 72 * 900;
  const scene = story(ctx, 'erp-linea', ctx.get(cfg.module), {
    tales:YEARS,
    stage:free('er-years', `<svg viewBox="0 0 1000 740" role="img" aria-label="${esc(L(['Línea del tiempo de 1950 a 2019: arriba, lo que se hace; abajo, cómo se explica', 'Timeline from 1950 to 2019: above, what is done; below, how it is explained']))}">${words(50, 128, ['lo que se hace', 'what is done'], 'is-hand')}${words(50, 668, ['cómo se explica', 'how it is explained'], 'is-hand')}<path class="is-frame" d="M50 400H950"/>${[1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map((year) => `<path class="is-frame" d="M${X(year)} 394v12"/><text class="is-mid is-tick" x="${X(year)}" y="432">${year}</text>`).join('')}
      ${IDEAS.map(([a, b, pair, y], i) => `<g class="is-idea" data-idea="${i}"><path d="M${X(a)} ${y}H${X(b) - 4}"/>${words(i === 3 ? 950 : X(a), y + 34, pair, `is-hand ${i === 3 ? 'is-end' : ''}`, 28)}</g>`).join('')}
      ${MILES.map(([a, b, theory, pair], i) => { const y = 330 - [0, 1, 2, 3, 0, 1, 2, 0][i] * 62, end = i > 5, x = X(a); return `<g class="is-mile" data-do="go${i}" data-mile="${i}"><path d="M${x} 400V${theory ? 400 : y}"/>${b > a && !theory ? `<path class="is-span" d="M${x} ${y}H${X(b)}"/>` : ''}<circle cx="${x}" cy="${theory ? 400 : y}" r="9"/>${theory ? '' : `<text class="${end ? 'is-end' : ''}" x="${end ? 950 : x + 18}" y="${y - 14}">${esc(L(pair))}</text>`}</g>`; }).reverse().join('')}</svg><p class="fig-er-when"><b></b><span class="fig-hand"></span></p>`),
    act(what, api){ api.go(Number(what[2])); },
    show(to){ const [a, b, , pair] = MILES[to]; scene.all('.is-mile').forEach((node) => { node.dataset.on = Number(node.dataset.mile) === to; }); scene.all('.is-idea').forEach((node, i) => { node.dataset.on = { 0:[0], 1:[1], 2:[0], 3:[0], 4:[2], 5:[2], 6:[2], 7:[3] }[to].includes(i); }); const [year, name] = scene.$('.fig-er-when').children; year.textContent = b > a ? `${a}-${b}` : a; name.textContent = L(pair); },
  });
  scene.go(0);
}

export const KINDS = { 'erp-fogon':fogon, 'erp-ritos':ritos, 'erp-grifos':grifos, 'erp-corcho':corcho, 'erp-pizarra':pizarra, 'erp-partes':partes, 'erp-barra':barra, 'erp-escala':escala, 'erp-agenda':agenda, 'erp-casa':casa, 'erp-carro':carro, 'erp-normas':normas, 'erp-bache':bache, 'erp-prueba':prueba, 'erp-plano':plano, 'erp-umbral':umbral, 'erp-huerto':huerto, 'erp-cifras':cifras, 'erp-linea':linea };
// Iconos de 40 × 40 para la tira de láminas.
export const GLYPHS = {
  'erp-fogon':'<path d="M5 34V6M5 34H36M7 30L12 14L15 28L21 14L24 28L30 14L33 28"/>', 'erp-ritos':'<path d="M6 12L16 4H34V28H16L6 20ZM34 28V36H18"/><circle cx="14" cy="16" r="2.5"/>', 'erp-grifos':'<path d="M8 36V18Q8 10 17 10H26V16H31V22H22V16M13 10V5M8 5H18M26 28V31M26 34V36"/>', 'erp-corcho':'<path d="M9 10L30 8L32 30L11 32ZM9 10L32 30M30 8L11 32"/><circle cx="9" cy="10" r="3"/><circle cx="30" cy="8" r="3"/><circle cx="32" cy="30" r="3"/><circle cx="11" cy="32" r="3"/>',
  'erp-pizarra':'<path d="M4 5H36V29H4ZM9 11Q15 9 20 17T31 24M9 17Q14 17 18 23T28 26M12 29V36M28 29V36"/>', 'erp-partes':'<path d="M4 9H18A5 5 0 0 1 18 19H9A5 5 0 0 1 9 9M22 23H31A5 5 0 0 1 31 33H22A5 5 0 0 1 22 23"/><circle cx="18" cy="14" r="3"/><circle cx="31" cy="28" r="3"/>', 'erp-barra':'<path d="M3 26H37M6 26V36M34 26V36M12 26V16H24V26M24 18H29V23H24M15 11Q13 8 15 5M21 11Q19 8 21 5"/>', 'erp-escala':'<path d="M4 34H12V26H20V18H28V10H36M4 34V37M36 10V5"/>',
  'erp-agenda':'<path d="M5 8H35V35H5ZM5 15H35M12 4V11M28 4V11M11 22H15M18 22H22M25 22H29M11 29H15M18 29H22"/>', 'erp-casa':'<path d="M5 20L20 6L35 20M9 17V35H31V17M20 31Q14 28 18 22Q19 25 21 20Q26 27 20 31Z"/>', 'erp-carro':'<path d="M3 6H9L14 26H31L35 12H11"/><circle cx="16" cy="32" r="3"/><circle cx="29" cy="32" r="3"/>', 'erp-normas':'<path d="M5 9L9 13L16 5M5 27L15 37M15 27L5 37M21 9H36M21 32H36"/>',
  'erp-bache':'<path d="M14 4L4 36M26 4L36 36M20 5V9M20 13V17"/><path d="M12 27Q16 22 20 24T29 27Q25 32 20 30T12 27Z"/>', 'erp-prueba':'<circle cx="17" cy="17" r="11"/><path d="M25 25L36 36M12 17L16 21L23 13"/>', 'erp-plano':'<path d="M4 5H36V35H26M4 5V35H16M16 35A10 10 0 0 1 26 35M18 5V18H4M18 24H36"/>', 'erp-umbral':'<path d="M9 36V4H29V36M9 4L22 9V36L9 36M3 36H37M18 21V24"/>',
  'erp-huerto':'<path d="M4 32H36M10 32V22Q4 20 5 14Q11 15 10 22Q9 14 15 12Q17 19 10 22M27 32V14M27 24L33 18M27 20L21 14M27 14L30 6"/>', 'erp-cifras':'<path d="M5 34H36M9 34V10H15V34M19 34V17H25V34M29 34V24H35V34"/>', 'erp-linea':'<path d="M3 22H37M9 22V10M20 22V30M31 22V12"/><circle cx="9" cy="8" r="3"/><circle cx="20" cy="32" r="3"/><circle cx="31" cy="10" r="3"/>',
};
