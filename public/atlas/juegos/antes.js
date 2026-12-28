import { $, $$, calm, escapeHtml, face, focusOn, text, wait } from './kit.js';
import { pick, placeOf, placeOk } from './core.js';

// «Antes y después»: una línea del tiempo que se construye carta a carta.
const LIVES = 3, GOAL = 15;
export function start(stage, kit, match, { steps, done }) {
  const known = kit.models.filter(model => model.w >= 3), all = kit.models.filter(model => model.w >= 2);
  // Se empieza por los más conocidos y se va abriendo.
  const first = pick(known, 1, model => model.w ** 2, match.rng), early = pick(known.filter(model => model !== first[0]), 7, match.weight, match.rng);
  const deck = [...early, ...pick(all.filter(model => model !== first[0] && !early.includes(model)), 30, match.weight, match.rng)];
  let row = [first[0]], card, lives = LIVES, right = 0, busy = false; const marks = [];
  stage.className = 'play-stage antes';
  stage.innerHTML = `<div class="antes-hand" aria-live="polite"></div><div class="antes-row"></div>`;
  const hand = $('.antes-hand', stage), line = $('.antes-row', stage);
  const slot = i => `<button type="button" class="slot" data-at="${i}" aria-label="${escapeHtml(i === 0 ? text(`Antes de ${row[0].b}, ${row[0].y}`, `Before ${row[0].b}, ${row[0].y}`) : i === row.length ? text(`Después de ${row[i - 1].b}, ${row[i - 1].y}`, `After ${row[i - 1].b}, ${row[i - 1].y}`) : text(`Entre ${row[i - 1].y} y ${row[i].y}`, `Between ${row[i - 1].y} and ${row[i].y}`))}"></button>`;
  function draw(fresh) {
    line.innerHTML = slot(0) + row.map((model, i) => `<div class="card${model === fresh ? ' is-new' : ''}" style="--school:${kit.color(model)}"><b>${model.y}</b>${kit.img(model, 's', true)}<strong>${escapeHtml(model.b)}</strong></div>${slot(i + 1)}`).join('');
    if (fresh) { const node = $('.is-new', line); line.scrollTo({ left: node.offsetLeft - (line.clientWidth - node.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }
  }
  function deal() {
    card = deck.shift(); steps(marks.slice(-GOAL), GOAL, marks.length, 0, lives);
    hand.innerHTML = `<div class="antes-lead"><h2 class="ask">${text('¿Cuándo nació?', 'When was it born?')}</h2><p>${text('Llévalo a su sitio en la línea, o toca un hueco.', 'Drag it to its place on the line, or tap a gap.')}</p></div>${face(kit, card, { tag: 'div', cls: 'is-hand', size: 'm', note: [card.a, card.c].filter(Boolean).join(' · ') })}<p class="antes-phrase">${card.f ? `<q>${escapeHtml(card.f)}</q>` : ''}</p>`;
    drag($('.is-hand', hand)); focusOn($('.ask', hand));
  }
  line.addEventListener('click', event => { const at = event.target.closest('.slot')?.dataset.at; if (at !== undefined) put(+at); });
  async function put(at) {
    if (busy) return; busy = true;
    const ok = placeOk(row, at, card.y), place = ok ? at : placeOf(row, card.y);
    marks.push(ok); match.learn(card, ok); kit.sound(ok ? 'ok' : 'no'); if (ok) right++; else lives--;
    row.splice(place, 0, card); draw(card);
    $('.is-new', line).classList.add(ok ? 'is-right' : 'is-wrong');
    const before = row[place - 1], after = row[place + 1];
    const where = before && after ? text(`entre ${before.b} y ${after.b}`, `between ${before.b} and ${after.b}`) : before ? text(`después de ${before.b}`, `after ${before.b}`) : text(`antes de ${after.b}`, `before ${after.b}`);
    hand.className = `antes-hand is-gone${ok ? '' : ' is-no'}`;
    hand.innerHTML = `<b class="antes-year">${card.y}</b><p>${escapeHtml(ok ? text(`Sí, ${where}.`, `Yes, ${where}.`) : text(`${card.b} iba ${where}.`, `${card.b} belonged ${where}.`))}</p>`;
    steps(marks.slice(-GOAL), GOAL, marks.length, 0, lives);
    await wait(ok ? 1250 : 2300); hand.className = 'antes-hand';
    if (!lives || right === GOAL || !deck.length) { if (right === GOAL) kit.sound('win'); return finish(); }
    busy = false; deal();
  }
  function finish() {
    hand.innerHTML = `<div class="antes-lead"><h2 class="ask">${right === GOAL ? text('Has completado la línea', 'You’ve completed the line') : text(`${right} en su sitio`, `${right} in place`)}</h2><p>${text(`De ${row[0].y} a ${row.at(-1).y}. Recórrela antes de seguir.`, `From ${row[0].y} to ${row.at(-1).y}. Take a look before moving on.`)}</p><button type="button" class="go">${text('Continuar', 'Continue')}</button></div>`;
    stage.classList.add('is-told');
    const go = $('.go', hand); go.focus({ preventScroll: true });
    go.addEventListener('click', () => done({ marks, right, total: GOAL, note: text(`${right} modelos en su sitio`, `${right} models in place`) }));
  }
  // Arrastrar la carta hasta un hueco. Tocar el hueco hace lo mismo.
  function drag(node) {
    let from = null, over = null;
    const nearest = (x, y) => { const box = line.getBoundingClientRect(); if (y < box.top - 70) return null; return $$('.slot', line).reduce((best, item) => { const at = item.getBoundingClientRect(), far = Math.abs(at.left + at.width / 2 - x); return !best || far < best.far ? { item, far } : best; }, null)?.item; };
    node.addEventListener('pointerdown', event => { if (busy || event.button) return; from = [event.clientX, event.clientY]; node.setPointerCapture(event.pointerId); node.classList.add('is-held'); event.preventDefault(); });
    node.addEventListener('pointermove', event => {
      if (!from) return;
      node.style.transform = `translate(${event.clientX - from[0]}px, ${event.clientY - from[1]}px) scale(.62) rotate(-2deg)`;
      const next = nearest(event.clientX, event.clientY);
      if (next !== over) { over?.classList.remove('is-over'); next?.classList.add('is-over'); over = next; }
      const box = line.getBoundingClientRect(); if (over) line.scrollLeft += event.clientX > box.right - 60 ? 12 : event.clientX < box.left + 60 ? -12 : 0;
    });
    const drop = () => { if (!from) return; from = null; node.classList.remove('is-held'); node.style.transform = ''; const at = over?.dataset.at; over?.classList.remove('is-over'); over = null; if (at !== undefined) put(+at); };
    node.addEventListener('pointerup', drop); node.addEventListener('pointercancel', () => { over?.classList.remove('is-over'); over = null; drop(); });
  }
  draw(); deal();
  return {};
}
