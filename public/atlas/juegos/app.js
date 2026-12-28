import { $, $$, GAMES, RANK_NAMES, calm, createKit, escapeHtml, face, focusOn, readLink, text, wait } from './kit.js';
import { RANKS, dayKey, dayNumber, pick, random, shuffle } from './core.js';
import { createWall } from './wall.js';

// Conductor de los juegos: portada, partida, resultado e historial.
const root = $('#juegos'), base = location.pathname;
let kit, tiles, current = null, wall = null, seats = null;

const address = (game = '', daily = false) => base + (game ? `?j=${game}${daily ? '&hoy=1' : ''}` : '');
const nameOf = id => GAMES.find(game => game.id === id).name;
const number = value => new Intl.NumberFormat(document.documentElement.lang).format(value);
function go(url, replace) { history[replace ? 'replaceState' : 'pushState']({}, '', url); route(); }

function route() {
  current = null; wall?.stop(); wall = null; seats?.disconnect(); seats = null;
  const params = new URLSearchParams(location.search), game = GAMES.find(item => item.id === params.get('j'));
  root.className = `juegos ${game ? 'is-playing' : 'is-hub'}`;
  if (game) open(game, params.has('hoy')); else hub();
  root.scrollTop = 0;
}

// ---- Retratos en el mosaico ----
const tile = (i, cls = '') => tiles ? `<i class="tile ${cls}" style="background-image:url(${tiles.url});background-size:${tiles.columns * 100}% ${tiles.rows * 100}%;background-position:${i % tiles.columns / (tiles.columns - 1) * 100}% ${Math.floor(i / tiles.columns) / Math.max(1, tiles.rows - 1) * 100}%"></i>` : '';

// ---- Portada ----
function hub() {
  const { models } = kit, lit = kit.lit(), days = kit.days(), today = kit.today(), left = GAMES.filter(game => today[game.id] === undefined), rank = kit.rank();
  const next = RANKS[rank + 1], played = GAMES.length - left.length;
  const facts = [
    `<b>${number(lit)}</b> ${text(`de ${number(models.length)} retratos encendidos`, `of ${number(models.length)} portraits lit`)}`,
    lit ? `<b>${RANK_NAMES()[rank]}</b>${next ? ` ${text(`y a ${next - lit} de ${RANK_NAMES()[rank + 1]}`, `and ${next - lit} from ${RANK_NAMES()[rank + 1]}`)}` : ''}` : '',
    days ? `<b>${days}</b> ${days === 1 ? text('día de racha', 'day streak') : text('días de racha', 'days streak')}` : '',
  ].filter(Boolean);
  root.innerHTML = `<section class="hub-hero"><canvas class="hub-wall" aria-hidden="true"></canvas><div class="hub-copy"><h1>${text('Enciende el Atlas', 'Light up the Atlas')}</h1><p>${text('Detrás de cada retrato hay una manera de ayudar. Juega, acierta y se irán iluminando.', 'Behind every portrait is a way of helping. Play, get it right, and they’ll light up one by one.')}</p>
    <div class="hub-today"><a class="go" href="${address((left[0] || GAMES[0]).id, !!left.length)}">${!left.length ? text('Seguir jugando', 'Keep playing') : played ? text('Seguir con el reto de hoy', 'Continue today’s challenge') : text('Jugar el reto de hoy', 'Play today’s challenge')}</a><ol aria-label="${text('Reto de hoy', 'Today’s challenge')}">${GAMES.map(game => `<li class="${today[game.id] === undefined ? '' : 'is-done'}"><a href="${address(game.id, today[game.id] === undefined)}">${escapeHtml(game.name)}</a></li>`).join('')}</ol></div>
    <ul class="hub-facts">${facts.map(fact => `<li>${fact}</li>`).join('')}</ul></div><p class="hub-who" aria-hidden="true"></p></section>
    ${GAMES.map(band).join('')}${collection()}
    <p class="hub-credit">${text('Los retratos son recreaciones con IA a partir de imágenes públicas de los autores, con fines educativos. Las frases de «La sala» están escritas para el juego a partir de las técnicas de cada ficha: no son citas. Tu progreso se guarda solo en este navegador.', 'The portraits are AI recreations based on public images of the authors, for educational purposes. The lines in “The room” were written for the game from the techniques in each profile: they are not quotations. Your progress is stored only in this browser.')}</p>`;
  if (tiles) { wall = createWall($('.hub-wall', root), { ...tiles, count: models.length, level: i => kit.light(models[i]), calm, onLook: i => { $('.hub-who', root).innerHTML = i < 0 ? '' : `<b>${escapeHtml(models[i].b)}</b> ${escapeHtml(models[i].a)}, ${models[i].y}`; }, onPick: i => person(models[i]) }); }
  // Cada banda se enciende al llegar a ella.
  seats = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-seen'); seats?.unobserve(entry.target); } }), { root, rootMargin: '0px 0px -18% 0px' });
  $$('.band, .school-wall', root).forEach(node => seats.observe(node));
}
function band(game, n) {
  const { models, data, progress } = kit, rng = random(`${dayKey()}:portada:${game.id}`), best = progress.best[game.id];
  const known = models.filter(model => model.w >= 3);
  const scene = {
    sala: () => { const item = pick(data.sala, 1, () => 1, rng)[0], four = shuffle(item.r, rng).slice(0, 4); return `<q class="demo-q">${escapeHtml(item.q)}</q><div class="demo-faces">${four.map(answer => face(kit, models[answer.m], { note: '', extra: `<em>${escapeHtml(answer.t)}</em>` })).join('')}</div>`; },
    secreto: () => { const all = pick(known.filter(model => model.v), 15, () => 1, rng); return `<div class="demo-secret">${all.map((model, i) => `<span class="${i === 7 ? 'is-it' : i % 3 ? '' : 'is-off'}">${kit.img(model)}</span>`).join('')}</div>`; },
    tablero: () => { const board = data.boards[(dayNumber(dayKey()) + 5) % data.boards.length], words = shuffle(board.grupos.flatMap(group => group.w.map(word => word.n)), rng); const mine = board.grupos[0].w.map(word => word.n); return `<div class="board demo-board">${words.map(word => `<span class="${mine.includes(word) ? 'is-on' : ''}${word.length > 20 ? ' is-long' : ''}">${escapeHtml(word)}</span>`).join('')}</div>`; },
    antes: () => { const four = pick(known, 4, () => 1, rng).sort((a, b) => a.y - b.y); return `<div class="demo-line">${four.map((model, i) => `<div class="card${i === 2 ? ' is-it' : ''}" style="--school:${kit.color(model)}"><b>${i === 2 ? '?' : model.y}</b>${kit.img(model)}<strong>${escapeHtml(model.b)}</strong></div>`).join('')}</div>`; },
    hilo: () => { const ids = ['psicoanalisis-clasico-freud', 'terapia-gestalt-perls-1951', 'eft-greenberg-1990', 's13eftp1999'], four = ids.map(id => models.find(model => model.id === id)).filter(Boolean); return `<div class="demo-thread">${four.map(model => face(kit, model)).join('')}</div>`; },
  }[game.id]();
  return `<section class="band band-${game.id}${n % 2 ? ' is-flip' : ''}"><div class="band-copy"><h2><a href="${address(game.id)}">${escapeHtml(game.name)}</a></h2><p>${escapeHtml(game.line)}</p><span class="go">${text('Jugar', 'Play')}</span>${best ? `<small>${text('Tu mejor partida', 'Your best')}: ${escapeHtml(best.note || `${best.right} ${text('de', 'of')} ${best.total}`)}</small>` : ''}</div><div class="band-scene" aria-hidden="true">${scene}</div></section>`;
}
function collection() {
  const { models, data, progress } = kit, hard = models.filter(model => (progress.m[model.id]?.[1] || 0) > 0).sort((a, b) => progress.m[b.id][1] - progress.m[a.id][1]).slice(0, 6);
  const wallOf = (school, g) => { const own = models.map((model, i) => ({ model, i })).filter(item => item.model.g === g), lit = own.filter(item => kit.light(item.model)).length;
    return `<section class="school-wall" style="--school:${school.c}"><h3>${escapeHtml(school.n)} <small>${lit}/${own.length}</small></h3><div>${own.map(({ model, i }) => `<button type="button" data-person="${i}" class="lit-${kit.light(model)}" aria-label="${escapeHtml(`${model.b}, ${model.y}. ${kit.light(model) ? text('Encendido', 'Lit') : text('A oscuras', 'Dark')}`)}">${tile(i)}</button>`).join('')}</div></section>`; };
  return `<section class="collection"><h2>${text('Tu colección', 'Your collection')}</h2><p>${text('Cada retrato se enciende un poco con cada acierto. Al tercero, queda encendido del todo.', 'Each portrait brightens a little with every right answer. At the third, it’s fully lit.')}</p>
    ${hard.length ? `<div class="collection-hard"><h3>${text('Se te resisten. Volverán a salir pronto.', 'These resist you. They’ll come up again soon.')}</h3><div class="faces">${hard.map(model => face(kit, model, { tag: 'button', attrs: `type="button" data-person="${models.indexOf(model)}"` })).join('')}</div></div>` : ''}
    <div class="collection-schools">${data.schools.map((school, g) => ({ html: wallOf(school, g), size: models.filter(model => model.g === g).length })).sort((a, b) => b.size - a.size).map(item => item.html).join('')}</div></section>`;
}
// Un retrato de cerca, sin salir de los juegos.
function person(model) {
  const dialog = document.createElement('dialog'), level = kit.light(model); dialog.className = 'person'; dialog.style.setProperty('--school', kit.color(model));
  dialog.innerHTML = `${kit.img(model, '', true)}<div><small>${escapeHtml(kit.school(model))}</small><h2>${escapeHtml(model.b)}</h2><p>${escapeHtml(model.a)}, ${model.y}. ${escapeHtml(model.c)}</p>${model.f ? `<q>${escapeHtml(model.f)}</q>` : ''}<p class="person-level">${[text('Todavía a oscuras: acierta con él en cualquier juego para encenderlo.', 'Still dark: get it right in any game to light it up.'), text('Un acierto. Le faltan dos para brillar del todo.', 'One right answer. Two more and it’s fully lit.'), text('Dos aciertos. Le falta uno para brillar del todo.', 'Two right answers. One more and it’s fully lit.'), text('Encendido del todo.', 'Fully lit.')][level]}</p>${readLink(kit, model)}</div><button type="button" class="person-close" aria-label="${text('Cerrar', 'Close')}">×</button>`;
  root.append(dialog); dialog.addEventListener('close', () => dialog.remove());
  dialog.addEventListener('click', event => { if (event.target === dialog || event.target.closest('.person-close')) dialog.close(); });
  dialog.showModal();
}

// ---- Partida ----
async function open(game, daily) {
  if (daily && kit.today()[game.id] !== undefined) { go(address(game.id), true); return; }
  root.innerHTML = `<section class="play"><div class="play-bar"><a class="plain" href="${address()}">${text('Juegos', 'Games')}</a><strong>${escapeHtml(game.name)}</strong>${daily ? `<span class="play-day">${text('Reto', 'Challenge')} ${dayNumber(dayKey())}</span>` : ''}<div class="play-steps" role="img"></div><span class="play-combo" aria-live="polite"></span><button type="button" class="plain" data-sound aria-pressed="${kit.progress.sound}">${text('Sonido', 'Sound')}</button></div><div class="play-stage"></div><p class="play-credit">${text('Imágenes recreadas con IA', 'AI-recreated images')}</p></section>`;
  const stage = $('.play-stage', root), match = kit.match(game.id, daily), mine = {}; current = mine;
  $('[data-sound]', root).addEventListener('click', event => { kit.progress.sound = !kit.progress.sound; kit.save(); event.currentTarget.setAttribute('aria-pressed', String(kit.progress.sound)); kit.sound('ok'); });
  const steps = (marks, total, at, combo = 0, lives) => {
    if (current !== mine) return;
    const host = $('.play-steps', root);
    host.innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < marks.length ? marks[i] ? 'is-ok' : 'is-no' : i === at ? 'is-at' : ''}"></i>`).join('') + (lives === undefined ? '' : `<span class="play-lives">${Array.from({ length: 3 }, (_, i) => `<b class="${i < lives ? '' : 'is-gone'}"></b>`).join('')}</span>`);
    host.setAttribute('aria-label', text(`${marks.filter(Boolean).length} aciertos, ${marks.filter(mark => !mark).length} fallos`, `${marks.filter(Boolean).length} right, ${marks.filter(mark => !mark).length} wrong`) + (lives === undefined ? '' : text(`. Te quedan ${lives} vidas`, `. ${lives} lives left`)));
    $('.play-combo', root).textContent = combo > 2 ? text(`${combo} seguidas`, `${combo} in a row`) : '';
  };
  try {
    const module = await import(`./${game.id}.js`);
    if (current !== mine) return;
    Object.assign(mine, module.start(stage, kit, match, { steps, done: result => { if (current === mine) finish(game, match, result); } }));
  } catch (error) { console.error('[Juegos]', error); stage.innerHTML = `<p class="play-error">${text('No se ha podido abrir este juego.', 'This game could not open.')} <a href="${address()}">${text('Volver a los juegos', 'Back to the games')}</a></p>`; }
}
async function finish(game, match, result) {
  const { progress } = kit, before = progress.best[game.id], record = !before || result.right > before.right;
  if (record && result.right) progress.best[game.id] = { right: result.right, total: result.total, note: result.note || '' };
  if (match.daily) progress.d[dayKey()] = { ...kit.today(), [game.id]: result.ratio ?? result.right / result.total };
  kit.save();
  const today = kit.today(), left = GAMES.filter(item => today[item.id] === undefined), days = kit.days();
  const lit = [...match.seen].filter(([, item]) => item.now > item.before).map(([model, item]) => ({ model, ...item })), hard = [...match.seen].filter(([, item]) => !item.right).map(([model]) => model);
  const shown = lit.slice(0, 12), ratio = result.ratio ?? result.right / result.total;
  const title = ratio === 1 ? text('Perfecto', 'Perfect') : ratio >= .7 ? text('Muy bien', 'Very good') : ratio >= .4 ? text('Vas entrando', 'Getting there') : text('Otra y ya verás', 'One more and you’ll see');
  const other = match.daily ? left[0] : GAMES[(GAMES.indexOf(game) + 1) % GAMES.length];
  const marks = result.marks.map(mark => mark ? '🟨' : '⬛').join('');
  root.innerHTML = `<section class="end"><div class="end-head"><h2 class="ask">${title}</h2><p>${escapeHtml(result.note || text(`${result.right} de ${result.total}`, `${result.right} of ${result.total}`))}${record && before && result.right ? text('. Es tu mejor partida', '. Your best yet') : ''}${match.daily && days > 1 ? text(`. ${days} días de racha`, `. ${days}-day streak`) : ''}.</p>
      <div class="end-actions">${other ? `<a class="go" href="${address(other.id, match.daily)}">${match.daily ? text('Siguiente del reto', 'Next in the challenge') : text('Probar', 'Try')}: ${escapeHtml(other.name)}</a>` : ''}<a class="${other ? 'plain' : 'go'}" href="${address(game.id)}">${text('Otra partida', 'Play again')}</a><button type="button" class="plain" data-share>${text('Compartir', 'Share')}</button><a class="plain" href="${address()}">${text('Ver mi muro', 'See my wall')}</a></div>
      ${match.daily && !left.length ? `<p class="end-daily">${text('Reto de hoy completo. Mañana hay otro.', 'Today’s challenge is complete. There’s another tomorrow.')}</p>` : ''}</div>
    ${shown.length ? `<div class="end-lit"><h3>${text(lit.length === 1 ? 'Has encendido un retrato' : `Has encendido ${lit.length} retratos`, lit.length === 1 ? 'You lit one portrait' : `You lit ${lit.length} portraits`)}</h3><div class="faces">${shown.map(({ model, now }, i) => face(kit, model, { tag: 'a', cls: `is-lighting to-${now}`, attrs: `href="${kit.page(model)}" target="_blank" rel="noopener" data-i="${i}"` })).join('')}</div></div>` : ''}
    ${hard.length ? `<p class="end-hard">${text('Para repasar', 'To review')}: ${hard.slice(0, 6).map(model => `<a href="${kit.page(model)}" target="_blank" rel="noopener">${escapeHtml(model.b)}</a>`).join(', ')}.</p>` : ''}</section>`;
  root.className = 'juegos is-end'; root.scrollTop = 0; focusOn($('.ask', root));
  const mine = current = {};
  $('[data-share]', root).addEventListener('click', async event => {
    const button = event.currentTarget, message = `${text('Atlas de la psicoterapia', 'Atlas of psychotherapy')} · ${game.name}${match.daily ? ` ${dayNumber(dayKey())}` : ''}\n${marks}`, url = location.origin + base;
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text: message, url }); else { await navigator.clipboard.writeText(`${message}\n${url}`); button.textContent = text('Copiado', 'Copied'); } } catch { /* se ha cancelado */ }
  });
  await wait(500);
  for (const node of $$('.is-lighting', root)) { if (current !== mine) return; node.classList.add('is-lit'); if (+node.dataset.i < 6) kit.sound('lit'); await wait(190); }
}

root.addEventListener('click', event => {
  const link = event.target.closest('a[href]'), who = event.target.closest('[data-person]');
  if (who) return person(kit.models[who.dataset.person]);
  if (link && !link.target && new URL(link.href).pathname === base && !event.metaKey && !event.ctrlKey && !event.shiftKey) { event.preventDefault(); kit.sound('tap'); return go(link.href); }
  // La banda entera es el botón.
  const whole = event.target.closest('.band'); if (whole) go($('h2 a', whole).href);
});
addEventListener('keydown', event => {
  if (event.target.closest?.('input, dialog') || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === 'Escape' && root.classList.contains('is-playing')) return go(address());
  current?.key?.(event);
});
addEventListener('popstate', () => { if (kit) route(); });
(async () => {
  try {
    const response = await fetch(root.dataset.src); if (!response.ok) throw new Error(`HTTP ${response.status}`);
    kit = createKit(await response.json());
    const [url, columns, rows] = root.dataset.wall.split('|'); tiles = url ? { url, columns: +columns, rows: +rows } : null;
    // En pantallas estrechas la cabecera se desplaza: que se vea dónde estamos.
    const here = $('.libraryViewToggle [aria-current]'), strip = here?.closest('.atlas-views'); if (strip) strip.scrollLeft = strip.scrollWidth;
    route(); window.TMPS_JUEGOS = kit;
  } catch (error) { console.error('[Juegos]', error); $('.hub-loading', root).innerHTML = `${text('No se han podido cargar los juegos.', 'The games could not load.')} <a href="">${text('Reintentar', 'Retry')}</a>`; }
})();
