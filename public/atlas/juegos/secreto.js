import { $, $$, calm, escapeHtml, face, focusOn, percent, readLink, text, wait } from './kit.js';
import { clues, fits, likeness, pick, shuffle } from './core.js';

// «El modelo secreto»: acercarse por el parecido, como en la Red de afinidades, pero a ciegas.
const TRIES = 6, BOARD = 24;
export function start(stage, kit, match, { steps, done }) {
  const pool = kit.models.filter(model => model.v && model.w >= 2);
  const secret = pick(pool, 1, match.weight, match.rng)[0];
  // Un tercio son de su misma escuela o se le parecen: si no, sería cuestión de descartar.
  const near = pool.filter(model => model !== secret).sort((a, b) => likeness(b.v, secret.v) - likeness(a.v, secret.v)).slice(0, 24);
  const close = pick(near, 8, model => model.w, match.rng), rest = pick(pool.filter(model => model !== secret && !close.includes(model)), BOARD - 9, model => model.w ** 2, match.rng);
  const board = shuffle([secret, ...close, ...rest], match.rng).sort((a, b) => a.y - b.y), log = [], marks = [];
  const names = kit.data.processes, main = secret.v.indexOf(Math.max(...secret.v));
  let over = false;
  steps(marks, TRIES, 0);
  stage.className = 'play-stage secreto';
  stage.innerHTML = `<div class="secreto-board">${board.map((model, i) => face(kit, model, { tag: 'button', attrs: `type="button" data-n="${i}"`, note: model.y })).join('')}</div>
    <aside class="secreto-side"><h2 class="ask">${text('¿Cuál es?', 'Which one is it?')}</h2><p class="secreto-hint">${text('Una pista: lo que más trabaja es', 'One clue: what it works on most is')} <b>${escapeHtml(names[main].toLowerCase())}</b>.</p>
    <p class="secreto-left" aria-live="polite">${text('Prueba con cualquiera. Los que no encajen se apagarán.', 'Try any of them. Those that don’t fit will go dark.')}</p><ol class="secreto-log"></ol></aside>`;
  const cards = $$('.face', stage);
  cards.forEach(card => card.addEventListener('click', () => guess(board[card.dataset.n], card)));
  focusOn($('.ask', stage));

  async function guess(model, card) {
    if (over || log.some(entry => entry.guess === model)) return;
    const hit = model === secret, clue = clues(model, secret);
    log.push({ guess: model, clue }); marks.push(hit); steps(marks, TRIES, log.length);
    kit.sound(hit ? 'win' : 'tap'); card.classList.add(hit ? 'is-right' : 'is-tried');
    if (hit || log.length === TRIES) { over = true; if (!hit) kit.sound('no'); match.learn(secret, hit); }
    if (!hit) {
      const facts = [
        clue.when > 0 ? text(`posterior a ${model.y}`, `later than ${model.y}`) : clue.when < 0 ? text(`anterior a ${model.y}`, `earlier than ${model.y}`) : text(`también de ${model.y}`, `also from ${model.y}`),
        clue.school ? text('de su misma escuela', 'from the same school') : text('de otra escuela', 'from another school'),
        clue.country ? text('del mismo país', 'from the same country') : text('de otro país', 'from another country'),
      ];
      $('.secreto-log', stage).insertAdjacentHTML('afterbegin', `<li style="--school:${kit.color(model)};--like:${clue.like}">${kit.img(model, 's', true)}<div><b>${percent(clue.like)}</b> <span>${text('de parecido con', 'alike with')} ${escapeHtml(model.b)}</span><i></i><p>${text('El secreto es', 'The secret one is')} ${facts.join(', ')}${clue.more >= 0 ? text(`. Trabaja más: ${names[clue.more].toLowerCase()}`, `. It works more on: ${names[clue.more].toLowerCase()}`) : ''}.</p></div></li>`);
    }
    cards.forEach((item, i) => { const out = !fits(board[i], log.filter(entry => entry.guess !== secret)); item.classList.toggle('is-out', over ? board[i] !== secret : out); });
    const left = board.filter(item => fits(item, log)).length;
    $('.secreto-left', stage).textContent = over ? '' : left === 1 ? text('Solo queda uno encendido.', 'Only one is still lit.') : text(`Quedan ${left} posibles.`, `${left} still possible.`);
    if (!over && log.length === 4 && secret.f) $('.secreto-hint', stage).innerHTML = `${text('Otra pista, en sus palabras:', 'Another clue, in its words:')} <q>${escapeHtml(secret.f)}</q>`;
    if (!over && innerWidth <= 900) $('.secreto-log', stage).scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    if (over) { await wait(hit ? 900 : 1300); reveal(hit); }
  }
  function reveal(hit) {
    const best = log.filter(entry => entry.guess !== secret).sort((a, b) => b.clue.like - a.clue.like)[0];
    const shared = best && secret.v.map((value, i) => Math.min(value, best.guess.v[i])).reduce((out, value, i) => value >= 3 ? [...out, names[i].toLowerCase()] : out, []).slice(0, 3);
    stage.classList.add('is-told');
    stage.insertAdjacentHTML('beforeend', `<div class="secreto-reveal" style="--school:${kit.color(secret)}">${kit.img(secret, '', true)}<div><small>${hit ? text(`Encontrado en ${log.length} ${log.length === 1 ? 'intento' : 'intentos'}`, `Found in ${log.length} ${log.length === 1 ? 'guess' : 'guesses'}`) : text('Se te ha escapado. Era', 'It got away. It was')}</small><h2>${escapeHtml(secret.b)}</h2><p>${escapeHtml(secret.a)}, ${secret.y}. ${escapeHtml(secret.c)}</p>${secret.f ? `<q>${escapeHtml(secret.f)}</q>` : ''}${best && shared.length ? `<p>${text('Lo más cercano que probaste fue', 'The closest you tried was')} <b>${escapeHtml(best.guess.b)}</b>. ${text('Los dos trabajan a fondo:', 'Both work deeply on:')} ${escapeHtml(shared.join(', '))}.</p>` : ''}<div class="tell-actions">${readLink(kit, secret)}<button type="button" class="go">${text('Continuar', 'Continue')}</button></div></div></div>`);
    const go = $('.secreto-reveal .go', stage); go.focus({ preventScroll: true });
    go.addEventListener('click', () => done({ marks, right: hit ? TRIES + 1 - log.length : 0, total: TRIES, ratio: !hit ? 0 : log.length < 3 ? 1 : .75, note: hit ? text(`Encontrado en ${log.length} de ${TRIES}`, `Found in ${log.length} of ${TRIES}`) : text('Hoy no ha habido suerte', 'No luck this time') }));
  }
  return {};
}
