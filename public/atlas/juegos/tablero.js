import { $, $$, escapeHtml, focusOn, text, wait } from './kit.js';
import { dayNumber, dayKey, judge, shuffle } from './core.js';

// «Mismo gesto, otro nombre»: lo que las escuelas comparten aunque lo llamen de otra manera.
const LIVES = 4;
export function start(stage, kit, match, { steps, done }) {
  const { boards } = kit.data, { progress } = kit;
  const fresh = boards.filter(board => !progress.boards.includes(board.id));
  const board = match.daily ? boards[(dayNumber(dayKey()) - 1 + boards.length * 1000) % boards.length] : (fresh.length ? fresh : boards)[Math.floor(match.rng() * (fresh.length || boards.length))];
  let words = shuffle(board.grupos.flatMap(group => group.w.map(word => word.n)), match.rng), chosen = [], lives = LIVES, busy = false;
  const marks = [], solved = [], tried = new Set();
  stage.className = 'play-stage tablero';
  stage.innerHTML = `<h2 class="ask">${text('Busca cuatro que vayan juntas', 'Find four that go together')}</h2><div class="board-solved"></div><div class="board"></div><div class="board-foot"><p aria-live="polite" class="board-say"></p><div class="board-lives" role="img"></div><button type="button" data-mix>${text('Mezclar', 'Shuffle')}</button><button type="button" data-clear>${text('Quitar', 'Clear')}</button><button type="button" class="go" data-send disabled>${text('Comprobar', 'Check')}</button></div>`;
  const grid = $('.board', stage), say = value => { $('.board-say', stage).textContent = value; };
  function draw() {
    steps([], 0, 0);
    grid.innerHTML = words.map(word => `<button type="button" aria-pressed="${chosen.includes(word)}" data-word="${escapeHtml(word)}" style="--long:${Math.max(...word.split(/[ -]/).map(part => part.length))}"${word.length > 20 ? ' class="is-long"' : ''}>${escapeHtml(word)}</button>`).join('');
    $('.board-lives', stage).innerHTML = Array.from({ length: LIVES }, (_, i) => `<i class="${i < lives ? '' : 'is-gone'}"></i>`).join('');
    $('.board-lives', stage).setAttribute('aria-label', text(`Te quedan ${lives} errores`, `${lives} mistakes left`));
    $('[data-send]', stage).disabled = chosen.length !== 4;
  }
  grid.addEventListener('click', event => {
    const word = event.target.closest('[data-word]')?.dataset.word;
    if (!word || busy) return;
    if (chosen.includes(word)) chosen = chosen.filter(item => item !== word); else if (chosen.length < 4) chosen.push(word); else return;
    kit.sound('tap'); say('');
    $$('[data-word]', grid).forEach(button => button.setAttribute('aria-pressed', String(chosen.includes(button.dataset.word))));
    $('[data-send]', stage).disabled = chosen.length !== 4;
  });
  $('[data-mix]', stage).addEventListener('click', () => { if (!busy) { words = shuffle(words); draw(); } });
  $('[data-clear]', stage).addEventListener('click', () => { if (!busy) { chosen = []; draw(); } });
  $('[data-send]', stage).addEventListener('click', send);
  function settle(index) {
    const group = board.grupos[index]; solved.push(index);
    words = words.filter(word => !group.w.some(item => item.n === word)); chosen = [];
    const people = [...new Set(group.w.map(word => word.m))].filter(id => id >= 0).map(id => kit.models[id]);
    $('.board-solved', stage).insertAdjacentHTML('beforeend', `<section class="group" style="--school:${people[0] ? kit.color(people[0]) : 'var(--atlas-accent)'}"><div class="group-pics is-${people.length}">${people.map(model => kit.img(model, 's', true)).join('')}</div><div><h3>${escapeHtml(group.t)}</h3><p>${escapeHtml(group.w.map(word => word.n).join(' · '))}</p><p class="group-why">${escapeHtml(group.y)}</p></div></section>`);
    return people;
  }
  async function send() {
    if (busy || chosen.length !== 4) return;
    const key = [...chosen].sort().join('|');
    if (tried.has(key)) return say(text('Ese grupo ya lo has probado.', 'You’ve already tried that group.'));
    tried.add(key); busy = true;
    const { group, near } = judge(board, chosen);
    if (group >= 0) {
      marks.push(true); kit.sound('ok'); grid.classList.add('is-ok'); await wait(420); grid.classList.remove('is-ok');
      settle(group).forEach(model => match.learn(model, true)); say(''); draw();
    } else {
      marks.push(false); lives--; kit.sound('no'); grid.classList.add('is-no'); say(near ? text('Casi: tres de las cuatro van juntas.', 'So close: three of the four go together.') : text('Estas cuatro no van juntas.', 'These four don’t go together.'));
      await wait(520); grid.classList.remove('is-no'); draw();
    }
    busy = false;
    if (solved.length === 4 || !lives) end();
  }
  async function end() {
    const won = solved.length;
    busy = true;
    for (const index of [0, 1, 2, 3].filter(i => !solved.includes(i))) { await wait(350); settle(index).forEach(model => match.learn(model, false)); }
    draw(); stage.classList.add('is-told');
    if (won === 4 && !progress.boards.includes(board.id)) { progress.boards.push(board.id); kit.save(); }
    if (won === 4) kit.sound('win');
    $('.ask', stage).textContent = won === 4 ? text('Las cuatro. Míralas juntas.', 'All four. Look at them together.') : text('Así iban juntas', 'This is how they went together');
    $('.board-foot', stage).innerHTML = `<button type="button" class="go">${text('Continuar', 'Continue')}</button>`;
    const go = $('.go', stage); go.focus({ preventScroll: true });
    go.addEventListener('click', () => done({ marks, right: won, total: 4 }));
  }
  draw(); focusOn($('.ask', stage));
  return {};
}
