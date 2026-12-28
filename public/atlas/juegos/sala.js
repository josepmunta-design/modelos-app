import { $, $$, calm, escapeHtml, face, focusOn, readLink, text } from './kit.js';
import { rounds } from './core.js';

// «La sala»: la misma frase del paciente, y las terapias se distinguen por lo que contestan.
export function start(stage, kit, match, { steps, done }) {
  const { models } = kit, list = rounds(kit.data.sala, 8, match.rng, id => match.weight(models[id]));
  const marks = []; let at = -1, combo = 0;
  const quote = value => `<q>${escapeHtml(value)}</q>`;
  function next() {
    if (++at === list.length) return done({ marks, right: marks.filter(Boolean).length, total: list.length });
    steps(marks, list.length, at);
    const { kind, case: item, answer, options } = list[at], who = models[answer.m];
    stage.className = `play-stage sala is-${kind}`;
    stage.innerHTML = kind === 'face'
      ? `<div class="sala-talk"><p class="sala-client"><span>${text('Alguien dice', 'Someone says')}</span>${quote(item.q)}</p><p class="sala-line">${quote(answer.t)}</p><h2 class="ask">${text('¿Quién le contesta así?', 'Who replies like this?')}</h2></div>
        <div class="faces">${options.map((option, i) => face(kit, models[option.m], { tag: 'button', attrs: `type="button" data-n="${i}"`, extra: '<span class="face-said"></span>' })).join('')}</div>`
      : `<div class="sala-self" style="--school:${kit.color(who)}">${kit.img(who, 'm', true)}<div><small>${text('Hoy pasas consulta tú, y trabajas con', 'Today you’re the therapist, and you work with')}</small><h2>${escapeHtml(who.b)}</h2><p>${escapeHtml(who.a)}, ${who.y}</p></div></div>
        <div class="sala-talk"><p class="sala-client"><span>${text('Te dicen', 'You hear')}</span>${quote(item.q)}</p><h2 class="ask">${text('¿Qué contestas?', 'What do you reply?')}</h2>
        <div class="lines">${options.map((option, i) => `<button type="button" data-n="${i}" class="line" style="--school:${kit.color(models[option.m])}">${quote(option.t)}<span class="line-who"></span></button>`).join('')}</div></div>`;
    stage.insertAdjacentHTML('beforeend', '<div class="tell" aria-live="polite"></div>');
    $$('[data-n]', stage).forEach(button => button.addEventListener('click', () => choose(+button.dataset.n)));
    focusOn($('.ask', stage));
  }
  function choose(n) {
    if (stage.classList.contains('is-told')) return;
    const { kind, case: item, answer, options } = list[at], right = options[n] === answer, who = models[answer.m];
    marks.push(right); combo = right ? combo + 1 : 0;
    match.learn(who, right); if (!right) match.learn(models[options[n].m], false);
    kit.sound(right ? 'ok' : 'no'); stage.classList.add('is-told'); steps(marks, list.length, at, combo);
    $$('[data-n]', stage).forEach((button, i) => {
      const option = options[i];
      button.classList.toggle('is-right', option === answer); button.classList.toggle('is-wrong', i === n && !right);
      button.setAttribute('aria-disabled', 'true');
      // Lo que habría dicho cada una: ahí se ve la diferencia.
      if (kind === 'face') $('.face-said', button).textContent = option === answer ? '' : text('Habría dicho: ', 'Would have said: ') + option.t;
      else $('.line-who', button).textContent = `${models[option.m].b} · ${option.k}`;
    });
    $('.tell', stage).innerHTML = `<p><b>${escapeHtml(answer.k)}.</b> ${escapeHtml(answer.y)}</p><div>${readLink(kit, who)}<button type="button" class="go">${at + 1 === list.length ? text('Ver el resultado', 'See the result') : text('Siguiente', 'Next')}</button></div>`;
    const go = $('.go', stage); go.addEventListener('click', next); go.focus({ preventScroll: true });
    if (innerWidth < 760) $('.is-right', stage).scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  next();
  return { key: event => { if (/^[1-4]$/.test(event.key)) choose(event.key - 1); } };
}
