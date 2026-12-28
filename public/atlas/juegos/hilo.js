import { $, $$, escapeHtml, face, focusOn, text, wait } from './kit.js';
import { distances, exits, graph, shortest, threads } from './core.js';

// «El hilo»: las influencias entre modelos, recorridas a mano.
const ROUNDS = 3, SPARE = 3;
export function start(stage, kit, match, { steps, done }) {
  const { models } = kit, next = graph(models, kit.data.edges), marks = [];
  const list = [2, 3, 4].slice(0, ROUNDS).flatMap(length => threads(models, next, length, match.rng, 1, match.weight));
  let round = -1, path, busy;
  function open() {
    if (++round === list.length) return done({ marks, right: marks.filter(Boolean).length, total: list.length });
    path = [list[round].from]; busy = false; draw();
  }
  function draw() {
    const { to, steps: par } = list[round], at = path.at(-1), end = models[to], used = path.length - 1, left = par + SPARE - used;
    steps(marks, list.length, round);
    const options = exits(next, at, to, models, match.rng).filter(id => !path.includes(id));
    stage.className = 'play-stage hilo';
    stage.innerHTML = `<div class="hilo-head"><h2 class="ask">${text(`Llega hasta ${end.b}`, `Reach ${end.b}`)}</h2><p>${text(`El camino más corto tiene ${par} pasos. Te quedan ${left}.`, `The shortest path takes ${par} steps. You have ${left} left.`)}</p></div>
      <ol class="hilo-line">${path.map((id, i) => `<li class="${i === path.length - 1 ? 'is-here' : ''}">${face(kit, models[id])}</li>`).join('')}<li class="is-gap" aria-hidden="true"></li><li class="is-end">${face(kit, end)}</li></ol>
      <div class="hilo-next"><p>${options.length ? text(`<b>${escapeHtml(models[at].b)}</b> influyó en…`, `<b>${escapeHtml(models[at].b)}</b> influenced…`) : text('De aquí no sale ningún camino.', 'No path leads on from here.')}</p><div class="faces is-${options.length}">${options.map(id => face(kit, models[id], { tag: 'button', attrs: `type="button" data-id="${id}"` })).join('')}</div>${path.length > 1 ? `<button type="button" class="plain" data-back>${text('Volver un paso', 'Go back one step')}</button>` : ''}</div>`;
    $$('[data-id]', stage).forEach(button => button.addEventListener('click', () => go(+button.dataset.id, button)));
    $('[data-back]', stage)?.addEventListener('click', () => { path.pop(); draw(); });
    const row = $('.hilo-line', stage); row.scrollLeft = row.scrollWidth; focusOn($('.ask', stage));
  }
  async function go(id, button) {
    if (busy) return; busy = true;
    const { to, steps: par } = list[round], far = distances(next, to), closer = far[id] < far[path.at(-1)];
    path.push(id); button.classList.add(closer ? 'is-right' : 'is-wrong'); kit.sound(id === to ? 'win' : closer ? 'ok' : 'tap');
    await wait(420); busy = false;
    const used = path.length - 1;
    // Sin salida, o demasiado lejos para llegar con lo que queda: se enseña el camino.
    if (id === to) return tell(true); if (used + far[id] > par + SPARE) return tell(false);
    draw();
  }
  function tell(won) {
    const { from, to, steps: par } = list[round], best = shortest(next, from, to), exact = won && path.length - 1 === par, shown = won ? path : best;
    marks.push(won); shown.slice(1).forEach(id => match.learn(models[id], won)); if (!won) kit.sound('no'); steps(marks, list.length, round);
    stage.className = 'play-stage hilo is-told';
    stage.innerHTML = `<div class="hilo-head"><h2 class="ask">${won ? exact ? text('El camino más corto', 'The shortest path') : text('Has llegado', 'You made it') : text('Por ahí no se llegaba a tiempo', 'You couldn’t get there in time that way')}</h2><p>${won ? exact ? text('Cada uno aprendió del anterior.', 'Each one learned from the one before.') : text(`En ${path.length - 1} pasos. El más corto tenía ${par}.`, `In ${path.length - 1} steps. The shortest took ${par}.`) : text('Este era un camino posible.', 'This was one possible path.')}</p></div>
      <ol class="hilo-line is-full">${shown.map(id => `<li>${face(kit, models[id], { extra: models[id].f ? `<q>${escapeHtml(models[id].f)}</q>` : '' })}</li>`).join('')}</ol><div class="tell-actions"><button type="button" class="go">${round + 1 === list.length ? text('Ver el resultado', 'See the result') : text('Siguiente hilo', 'Next thread')}</button></div>`;
    const button = $('.go', stage); button.addEventListener('click', open); button.focus({ preventScroll: true });
  }
  open();
  return {};
}
