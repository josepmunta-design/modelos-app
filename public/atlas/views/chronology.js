import { modelYear } from '../data.js';
import { text, escapeHtml, loadAsset } from '../ui.js';
import { arrange, LANDMARKS, pick, readSchools, schoolIdOf, toggleSchool } from './chronology-layout.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const plainClick = event => !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button);
const size = (still, name) => still.replace(/-s\.webp$/, name ? `-${name}.webp` : '.webp');

// La historia de la psicoterapia de arriba abajo: un eje, las fotos a los lados
// y las obras mayores a todo el ancho. Detrás, la luz de la foto que se mira.
export async function createView(host, { data, library, select, setSchools, clearFilters }) {
  await Promise.all([loadAsset('/atlas/views/chronology.css', 'style'), library.stillsReady()]);
  host.innerHTML = `
    <div class="chron-glow" aria-hidden="true"><img alt=""><img alt=""></div>
    <div class="chron-scroll" tabindex="-1">
      <section class="chron-hero" aria-labelledby="chronTitle">
        <div class="chron-hero-image"></div>
        <div class="chron-hero-copy">
          <h1 id="chronTitle">${text('Cronología', 'Timeline')}</h1>
          <p class="chron-lead" role="status"></p>
          <div class="chron-filter"><p>${text('Elige una o varias escuelas', 'Choose one or more schools')}</p><div class="chron-schools" role="group" aria-label="${text('Escuelas', 'Schools')}"></div></div>
        </div>
        <p class="chron-hero-note"></p>
      </section>
      <div class="chron-body"><p class="chron-now" aria-hidden="true"></p><div class="chron-decades"></div></div>
      <p class="chron-end"><button type="button" data-top>${text('Volver al principio', 'Back to the beginning')}</button></p>
    </div>
    <div class="chron-bar" inert>
      <details class="chron-picker"><summary><span></span></summary><div class="chron-schools" role="group" aria-label="${text('Escuelas', 'Schools')}"></div></details>
      <p class="chron-count"></p>
      <label class="chron-jump"><span class="visually-hidden">${text('Ir a la década', 'Go to decade')}</span><select></select></label>
    </div>
    <nav class="chron-rail" aria-label="${text('Décadas', 'Decades')}"></nav>`;
  const $ = selector => host.querySelector(selector);
  const scroller = $('.chron-scroll'), hero = $('.chron-hero'), body = $('.chron-body'), decadesHost = $('.chron-decades');
  const bar = $('.chron-bar'), picker = $('.chron-picker'), rail = $('.chron-rail'), jump = $('.chron-jump select'), now = $('.chron-now');
  const glow = [...host.querySelectorAll('.chron-glow img')];

  const ids = new Map();
  const idOf = grupo => { if (!ids.has(grupo)) ids.set(grupo, schoolIdOf(library, grupo)); return ids.get(grupo); };
  const schoolLinks = [...document.querySelectorAll('#librarySchools .library-school')];
  const nameOf = grupo => schoolLinks.find(link => link.dataset.librarySchool === idOf(grupo))?.querySelector('.library-school-name')?.textContent || library.schoolLabel(grupo);
  const color = model => escapeHtml(library.color(model.grupo));
  const people = model => String(model.autores || '').split(';').map(name => name.trim()).filter(Boolean);
  const authors = model => { const all = people(model); return all.length > 2 ? `${all[0]} ${text('y otros', 'and others')}` : all.join(text(' y ', ' and ')); };
  const link = model => `href="${escapeHtml(library.pathOf(model.id))}" data-id="${escapeHtml(model.id)}"`;
  const modelCount = n => `${n} ${n === 1 ? text('modelo', 'model') : text('modelos', 'models')}`;
  const notice = text('Imagen recreada con IA', 'AI-recreated image');

  let signature = '', selected = [], schools = [], cards = [], sections = [], models = [], active = -1, saved = 0, running = false;

  // ---- Pintar ----
  const wideImage = (model, eager) => {
    const still = library.stillOf(model);
    return still ? `<img src="${escapeHtml(size(still, 'm'))}" srcset="${escapeHtml(`${still} 640w, ${size(still, 'm')} 1000w, ${size(still, '')} 1600w`)}" sizes="100vw" width="1600" height="900" alt="" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>` : '';
  };
  function card({ model, wide, side, row }) {
    const still = library.stillOf(model), year = modelYear(model) ?? '';
    const facts = [authors(model), library.cityLabel(model.ciudad)].filter(Boolean).map(value => `<span>${escapeHtml(value)}</span>`).join('');
    const copy = `<span class="chron-year">${year}</span><span class="chron-copy"><small class="chron-school">${escapeHtml(nameOf(model.grupo))}</small><strong>${escapeHtml(model.label)}</strong><small class="chron-facts">${facts}</small></span>`;
    if (wide) return `<li class="chron-item is-wide" style="--schoolColor:${color(model)};--row:${row}"><a ${link(model)}><span class="chron-photo">${wideImage(model)}</span><span class="chron-text">${copy}<q class="chron-quote" hidden></q></span></a><small class="chron-notice">${notice}</small></li>`;
    return `<li class="chron-item" data-side="${side}" style="--schoolColor:${color(model)};--row:${row}"><a ${link(model)}><span class="chron-photo">${still ? `<img src="${escapeHtml(still)}" width="640" height="360" alt="" loading="lazy" decoding="async">` : `<b aria-hidden="true">${escapeHtml(people(model)[0]?.split(' ').pop() || model.label)}</b>`}</span><span class="chron-text">${copy}</span></a></li>`;
  }
  function decade({ decade: year, gap, schools: shares, models: list, items }) {
    const total = list.length, name = year ?? text('Sin fecha', 'Undated');
    const parts = shares.length > 1 ? `<div class="chron-shares" aria-hidden="true">${shares.map(({ grupo, count }) => `<i style="flex-grow:${count};background:${escapeHtml(library.color(grupo))}"></i>`).join('')}</div>` : '';
    const legend = shares.length === 1 && selected.length === 1 ? '' : `<ul class="chron-legend">${shares.map(({ grupo, count }) => `<li style="--schoolColor:${escapeHtml(library.color(grupo))}">${escapeHtml(nameOf(grupo))} <b>${count}</b></li>`).join('')}</ul>`;
    return `${gap ? `<p class="chron-gap"><span>${text(`${gap} años después`, `${gap} years later`)}</span></p>` : ''}
      <section class="chron-decade" data-decade="${year ?? ''}" aria-labelledby="chron-${year ?? 'none'}">
        <div class="chron-decade-head"><h2 id="chron-${year ?? 'none'}" tabindex="-1">${name}</h2><p>${modelCount(total)}</p>${parts}${legend}</div>
        <ol>${items.map(card).join('')}</ol></section>`;
  }
  const button = ({ grupo, id, count }) => `<button type="button" data-school="${escapeHtml(id)}" aria-pressed="${selected.includes(id)}" style="--schoolColor:${escapeHtml(library.color(grupo))}">${escapeHtml(nameOf(grupo))} <small>${count}</small></button>`;

  function render({ base, filter }) {
    const { decades, range } = arrange(models, model => LANDMARKS.has(String(model.id)) || LANDMARKS.has(library.publicId(model.id)));
    const first = models.find(model => modelYear(model) !== null && library.stillOf(model)) || models[0];
    $('.chron-lead').textContent = !range ? text('Ningún modelo coincide con esta selección.', 'No model matches this selection.')
      : text(`${modelCount(models.length)}, de ${range[0]} a ${range[1]}.`, `${modelCount(models.length)}, from ${range[0]} to ${range[1]}.`);
    const heroImage = $('.chron-hero-image');
    if (heroImage.dataset.id !== String(first?.id ?? '')) {
      heroImage.dataset.id = first?.id ?? '';
      heroImage.innerHTML = first ? wideImage(first, true) : '';
    }
    $('.chron-hero-note').innerHTML = first && library.stillOf(first) ? `<a ${link(first)}>${modelYear(first) ?? ''} · ${escapeHtml(first.label)}</a> <small>${notice}</small>` : '';
    const buttons = `${filter ? `<button type="button" data-clear aria-label="${escapeHtml(text(`Quitar el filtro ${filter}`, `Remove the filter ${filter}`))}">${escapeHtml(filter)} <small>×</small></button>` : ''}<button type="button" data-school="" aria-pressed="${!selected.length}">${text('Todas', 'All')} <small>${base.length}</small></button>${schools.map(button).join('')}`;
    host.querySelectorAll('.chron-schools').forEach(group => {
      // El botón pulsado se repinta: conserva el foco del teclado.
      const focused = group.contains(document.activeElement) ? document.activeElement.dataset.school : null;
      group.innerHTML = buttons;
      if (focused !== null) group.querySelector(`[data-school="${CSS.escape(focused || '')}"]`)?.focus({ preventScroll: true });
    });
    const names = selected.map(id => nameOf(schools.find(school => school.id === id)?.grupo));
    picker.querySelector('summary span').textContent = !names.length ? text('Todas las escuelas', 'All schools') : names.length > 2 ? `${names.length} ${text('escuelas', 'schools')}` : names.join(text(' y ', ' and '));
    picker.style.setProperty('--schoolColor', names.length === 1 ? library.color(schools.find(school => school.id === selected[0]).grupo) : '');
    $('.chron-count').textContent = modelCount(models.length);
    decadesHost.innerHTML = decades.map(decade).join('');
    const most = Math.max(1, ...decades.map(item => item.models.length));
    rail.innerHTML = decades.map(item => `<button type="button" data-decade="${item.decade ?? ''}" aria-label="${escapeHtml(`${item.decade ?? text('Sin fecha', 'Undated')}: ${modelCount(item.models.length)}`)}"><span>${item.decade ?? '—'}</span><i style="width:${Math.round(4 + 40 * item.models.length / most)}px"></i></button>`).join('');
    jump.innerHTML = decades.map(item => `<option value="${item.decade ?? ''}">${item.decade ?? text('Sin fecha', 'Undated')}</option>`).join('');
    const byId = new Map(models.map(model => [String(model.id), model]));
    cards = [...decadesHost.querySelectorAll('.chron-item')].map(node => { const id = node.querySelector('a').dataset.id; return { node, id, model: byId.get(id), top: 0 }; });
    sections = [...decadesHost.querySelectorAll('.chron-decade')].map(node => ({ node, decade: node.dataset.decade, top: 0, list: 0 }));
    active = -1;
    decadesHost.querySelectorAll('.is-wide').forEach(node => quotes.observe(node));
    measure();
  }
  // La frase de las fotos a todo el ancho está en su ficha: se pide al acercarse.
  const quotes = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      quotes.unobserve(target);
      const model = cards.find(item => item.node === target)?.model, quote = target.querySelector('.chron-quote');
      if (model) library.publicModel(model).then(full => { if (full?.frase && full.__publicTranslated) { quote.textContent = full.frase; quote.hidden = false; } }).catch(() => {});
    }
  }, { root: scroller, rootMargin: '900px' });

  // ---- Leer: el año, la luz y la década de lo que se tiene delante ----
  const topOf = node => node.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
  let bodyTop = 0, bodyHeight = 1;
  function measure() {
    if (!host.clientHeight) return;
    bodyTop = topOf(body); bodyHeight = body.offsetHeight || 1;
    // offsetTop no cuenta las transformaciones de entrada; `ol` y `section` no son su referencia.
    const offset = node => { let top = 0; for (let at = node; at && at !== scroller; at = at.offsetParent) top += at.offsetTop; return top; };
    for (const item of cards) {
      const from = offset(item.node), height = item.node.querySelector('.chron-photo').offsetHeight, wide = item.node.classList.contains('is-wide');
      item.top = from + height * (wide ? .3 : .6); item.cover = wide ? [from - 30, from + height + 30] : null;
    }
    for (const item of sections) { item.top = offset(item.node); item.list = item.top + item.node.querySelector('.chron-decade-head').offsetHeight; item.end = item.top + item.node.offsetHeight; item.node.querySelector('ol').style.setProperty('--from', `${item.list - bodyTop}px`); }
    read();
  }
  function read() {
    const top = scroller.scrollTop, middle = top + scroller.clientHeight * .5, started = top > hero.offsetHeight * .55;
    host.classList.toggle('is-started', started);
    bar.inert = !started;
    if (!started) picker.open = false;
    body.style.setProperty('--done', `${Math.max(0, Math.min(bodyHeight, middle - bodyTop))}px`);
    let next = -1;
    for (let i = 0; i < cards.length && cards[i].top <= middle; i++) next = i;
    const section = sections.findLast(item => item.top <= middle) || sections[0];
    if (section && rail.dataset.at !== section.decade) {
      rail.dataset.at = section.decade; jump.value = section.decade;
      rail.querySelectorAll('button').forEach(item => item.dataset.decade === section.decade ? item.setAttribute('aria-current', 'true') : item.removeAttribute('aria-current'));
    }
    // El contador calla sobre lo que ya dice el año en grande: la década y las fotos anchas.
    now.classList.toggle('is-over', !section || middle < section.list || middle > section.end || cards.some(({ cover }) => cover && middle > cover[0] && middle < cover[1]));
    if (next === active) return;
    cards[active]?.node.classList.remove('is-now');
    active = next;
    const item = cards[active];
    now.classList.toggle('is-on', !!item && modelYear(item.model) !== null);
    if (!item) return light(null);
    item.node.classList.add('is-now');
    now.textContent = modelYear(item.model) ?? '';
    body.style.setProperty('--nowColor', library.color(item.model.grupo));
    light(item.model);
  }
  // Se espera a que el lector se detenga un instante: al bajar deprisa no parpadea.
  let lightTimer = 0, lit = 0;
  function light(model) {
    clearTimeout(lightTimer);
    lightTimer = setTimeout(async () => {
      const still = model && library.stillOf(model);
      if (!still) { glow.forEach(image => image.classList.remove('is-on')); return; }
      const next = glow[1 - lit];
      next.src = still;
      await next.decode().catch(() => {});
      lit = 1 - lit;
      glow[lit].classList.add('is-on'); glow[1 - lit].classList.remove('is-on');
    }, 140);
  }
  let queued = false;
  scroller.addEventListener('scroll', () => {
    if (queued || !running) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; if (running) { saved = scroller.scrollTop; read(); } });
  }, { passive: true });
  new ResizeObserver(() => { if (running) measure(); }).observe(body);

  // ---- Elegir ----
  const go = (top, smooth = true) => scroller.scrollTo({ top, behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
  function goDecade(value) {
    const item = sections.find(section => section.decade === value);
    if (!item) return;
    // De una punta a otra no se recorre todo: se llega y ya está.
    go(item.top - bar.offsetHeight, Math.abs(item.top - scroller.scrollTop) < scroller.clientHeight * 6);
    item.node.querySelector('h2').focus({ preventScroll: true });
  }
  // Al cambiar de escuelas se sigue en el mismo año, y las fotos que continúan
  // viajan a su nuevo sitio en lugar de aparecer de golpe.
  const onScreen = () => cards.filter(({ node }) => { const box = node.getBoundingClientRect(); return box.bottom > 0 && box.top < innerHeight; });
  function change(apply) {
    const started = host.classList.contains('is-started'), year = started && active >= 0 ? modelYear(cards[active].model) : null, id = cards[active]?.id;
    const update = () => {
      apply();
      if (year === null) return;
      const same = cards.find(item => item.id === id) || cards.find(item => (modelYear(item.model) ?? 9999) >= year) || cards.at(-1);
      if (same) { go(same.top - scroller.clientHeight * .5 + 4, false); read(); }
    };
    if (!document.startViewTransition || calm.matches || !running) return update();
    const name = on => { for (const { node, id: key } of onScreen()) node.querySelector('.chron-photo').style.viewTransitionName = on ? `chron-${key.replace(/[^\w-]/g, '_')}` : ''; };
    document.documentElement.classList.add('chron-moving');
    name(true);
    const transition = document.startViewTransition(() => { name(false); update(); name(true); });
    transition.finished.catch(() => {}).finally(() => { name(false); document.documentElement.classList.remove('chron-moving'); });
  }
  host.addEventListener('click', event => {
    const target = event.target.closest('button, a[data-id]');
    if (!target) return;
    if (target.matches('a')) {
      if (!plainClick(event)) return;
      event.preventDefault();
      const wrap = target.closest('.chron-item, .chron-hero');
      select(target.dataset.id, null, wrap.querySelector('img'));
    } else if (target.dataset.school !== undefined) setSchools(toggleSchool(selected, target.dataset.school, schools.map(school => school.id)).join());
    else if (target.dataset.decade !== undefined) goDecade(target.dataset.decade);
    else if (target.matches('[data-clear]')) clearFilters();
    else if (target.matches('[data-top]')) { go(0); scroller.focus({ preventScroll: true }); }
  });
  jump.addEventListener('change', () => goDecade(jump.value));
  document.addEventListener('pointerdown', event => { if (picker.open && !picker.contains(event.target)) picker.open = false; });
  picker.addEventListener('keydown', event => { if (event.key === 'Escape' && picker.open) { event.stopPropagation(); picker.open = false; picker.querySelector('summary').focus(); } });

  return {
    update(_, state) {
      // La búsqueda o el tag que se traían de la Lista también acotan la historia.
      const filter = state.query ? `«${state.query}»` : state.group === 'tags' && state.target ? library.tagTargetLabel(state.target) : '';
      const base = filter ? data.filtered() : data.models(), counts = new Map();
      for (const model of base) { const id = idOf(model.grupo); if (id) counts.set(id, { id, grupo: model.grupo, count: (counts.get(id)?.count || 0) + 1 }); }
      const order = schoolLinks.map(item => item.dataset.librarySchool), place = id => { const at = order.indexOf(id); return at < 0 ? 99 : at; };
      const available = [...counts.values()].sort((a, b) => place(a.id) - place(b.id));
      const wanted = readSchools(state.schools).filter(id => counts.has(id));
      const chosen = pick(base, wanted, idOf);
      const next = `${filter}|${wanted}|${base.length}|${chosen.map(model => model.id).join()}`;
      if (next === signature) return;
      const redraw = () => { schools = available; selected = wanted; models = chosen; render({ base, filter }); };
      const animate = !!signature;
      signature = next;
      animate ? change(redraw) : redraw();
    },
    activate() {
      if (running) return;
      running = true;
      measure(); go(saved, false); read();
    },
    deactivate() { running = false; picker.open = false; clearTimeout(lightTimer); },
    // Al cerrar una ficha se vuelve a su foto, aunque se haya pasado a otras.
    reveal(id) {
      const item = cards.find(entry => entry.id === String(id));
      if (!item) return;
      const top = item.top - scroller.clientHeight * .5;
      if (Math.abs(top - scroller.scrollTop) > scroller.clientHeight * .5) go(top, false);
      item.node.querySelector('a').focus({ preventScroll: true });
      read();
    },
    destroy() { running = false; quotes.disconnect(); clearTimeout(lightTimer); host.replaceChildren(); },
  };
}
