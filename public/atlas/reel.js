import { text, escapeHtml } from './ui.js';
import { FRONTIER, nearest, offered } from './views/affinity-layout.js';
import { cityName, readCities } from './views/map-globe-layout.js';
import { pick, readSchools, schoolIdOf } from './views/chronology-layout.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const plainClick = event => !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button);
const byYear = (a, b) => (Number(a.year) || 9999) - (Number(b.year) || 9999) || String(a.label).localeCompare(String(b.label));

// Los otros modelos, sin columna: la ficha ocupa toda la pantalla y sus vecinos
// van en una tira de fotogramas al pie de la portada. Al leer, la barra lleva
// anterior, siguiente y el índice con todas las escuelas.
export function createReel({ library, panel, openModel, close }) {
  const info = document.getElementById('modelInfo'), picker = document.getElementById('librarySchoolPicker');
  let current = '', list = [], shape = '', context = null, ready = false, focusNext = false;

  // ---- Tira de la portada ----
  const strip = document.createElement('nav');
  strip.className = 'reel';
  strip.innerHTML = `<div class="reel-head"><p class="reel-place"></p><button class="reel-open" type="button" aria-haspopup="dialog">${text('Otros modelos', 'Other models')}</button></div>
    <ul class="reel-track"></ul>
    ${[-1, 1].map(step => `<button class="reel-arrow" type="button" data-step="${step}" tabindex="-1" aria-hidden="true">${step < 0 ? '‹' : '›'}</button>`).join('')}`;
  const track = strip.querySelector('.reel-track');

  // ---- Barra de lectura ----
  const tools = document.createElement('div');
  tools.className = 'smh-tools';
  tools.innerHTML = `<span class="reel-steps"></span><button class="reel-open" type="button" aria-haspopup="dialog">${text('Otros modelos', 'Other models')}</button>
    <button class="reel-close" type="button" aria-label="${text('Cerrar ficha', 'Close profile')}"></button>`;
  const steps = tools.querySelector('.reel-steps');

  const image = url => url ? `<img src="${escapeHtml(url)}" width="640" height="360" alt="" loading="lazy" decoding="async">` : '';
  const idOf = model => String(model.id);
  const attrs = model => `href="${escapeHtml(library.pathOf(model.id))}" data-reel-id="${escapeHtml(model.id)}" style="--schoolColor:${escapeHtml(library.color(model.grupo))}"`;
  const authors = model => String(model.autores || '').split(';').map(name => name.trim()).filter(Boolean).slice(0, 2).join(text(' y ', ' and '));
  const card = model => `<li><a class="show-card" ${attrs(model)}${idOf(model) === current ? ' aria-current="page"' : ''}>${image(library.stillOf(model))}<span class="show-card-copy"><strong>${escapeHtml(model.label)}</strong><small>${escapeHtml([authors(model), model.year].filter(Boolean).join(' · '))}</small></span></a></li>`;

  const schoolOf = model => schoolIdOf(library, model?.grupo);
  const schoolLink = id => id ? picker.querySelector(`[data-library-school="${CSS.escape(id)}"]`) : null;

  // La tira muestra la búsqueda o la etiqueta de la que viene el lector; si la
  // ficha no está en ella, o no la hay, su escuela.
  function neighbours(model, state) {
    // Desde la Cronología, anterior y siguiente lo son en el tiempo.
    if (state.origin === 'chronology') {
      const base = state.query || state.group === 'tags' ? library.filteredModels() : library.models();
      const models = pick(base, readSchools(state.schools), grupo => schoolIdOf(library, grupo));
      if (models.some(item => idOf(item) === current)) return { name: text('Cronología', 'Timeline'), color: library.color(model.grupo), models };
    }
    if (state.query || state.group === 'tags') {
      const found = library.filteredModels();
      if (found.some(item => idOf(item) === current)) {
        return { name: state.query ? `«${state.query}»` : library.tagTargetLabel(state.target), color: library.tagColor, models: [...found].sort(byYear) };
      }
    }
    // Desde el globo, los modelos de la misma ciudad.
    if (state.origin === 'map') {
      const city = readCities(library.models()).find(item => item.models.some(entry => idOf(entry) === current));
      if (city) return { name: cityName(city, library.cityLabel), color: library.color(model.grupo), models: city.models };
    }
    // Desde la Red, primero el modelo del centro y después sus afines, del más al menos.
    const [plane, focus] = (state.origin === 'network' && state.net || '').split(/:(.*)/);
    if (plane === 'model') {
      const kind = state.by === 'dimension' ? 'dimension' : 'process', { rows } = library.affinity(kind), row = rows.find(item => item.id === focus);
      const models = row ? [row.model, ...nearest(kind, row, offered(rows, row.model.grupo === FRONTIER), 13).map(item => item.row.model)] : [];
      if (models.some(item => idOf(item) === current)) return { name: `${text('Afines a', 'Closest to')} ${row.model.templabel || row.model.label}`, color: library.color(model.grupo), models };
    }
    const route = library.routeForSchool(model.grupo);
    return { name: schoolLink(schoolOf(model))?.querySelector('.library-school-name').textContent || library.schoolLabel(model.grupo), color: library.color(model.grupo), models: route ? library.modelsOf(route) : [model] };
  }
  function sync(state) {
    const shown = !!state && !!library.findModel(state.modelId);
    if (!shown) { current = ''; strip.remove(); onScroll(); return; }
    const model = library.findModel(state.modelId), moved = idOf(model) !== current;
    current = idOf(model);
    context = neighbours(model, state);
    list = context.models;
    const next = `${context.name}|${ready}|${list.map(idOf).join()}`;
    if (next !== shape) {
      shape = next;
      track.innerHTML = list.map(item => `<li><a class="reel-frame" ${attrs(item)}>${image(library.stillOf(item))}<span>${escapeHtml(item.label)}</span></a></li>`).join('');
    } else if (!moved) return attach();
    const index = list.findIndex(item => idOf(item) === current);
    strip.setAttribute('aria-label', `${text('Otros modelos', 'Other models')}: ${context.name}`);
    strip.style.setProperty('--reelColor', context.color);
    strip.querySelector('.reel-place').innerHTML = `<b>${escapeHtml(context.name)}</b> <span>${index + 1} ${text('de', 'of')} ${list.length}</span>`;
    track.querySelectorAll('.reel-frame').forEach((frame, i) => {
      frame.tabIndex = i === index ? 0 : -1;
      if (i === index) frame.setAttribute('aria-current', 'page'); else frame.removeAttribute('aria-current');
    });
    steps.innerHTML = [[-1, 'prev', text('Anterior', 'Previous')], [1, 'next', text('Siguiente', 'Next')]].map(([step, rel, label]) => {
      const item = list[index + step];
      return item ? `<a class="reel-step" rel="${rel}" ${attrs(item)} aria-label="${escapeHtml(`${label}: ${item.label}`)}"><i></i><span class="reel-preview" aria-hidden="true">${image(library.stillOf(item))}<small>${label}</small><b>${escapeHtml(item.label)}</b></span></a>`
        : `<span class="reel-step" aria-hidden="true"><i></i></span>`;
    }).join('');
    attach(true);
  }
  // La ficha se vuelve a pintar entera más de una vez: la tira se recoloca sola.
  function attach(center = false) {
    if (!current) return;
    const hero = info.querySelector('.ed-hero'), bar = panel.querySelector('.smh-overlay');
    if (bar && tools.parentElement !== bar) bar.append(tools);
    if (!hero) return;
    if (strip.parentElement !== hero) { hero.append(strip); center = true; }
    if (center) centerFrame();
  }
  function centerFrame() {
    const frame = track.querySelector('[aria-current]')?.parentElement;
    if (frame) track.scrollLeft = frame.offsetLeft - (track.clientWidth - frame.offsetWidth) / 2;
    syncArrows();
  }
  function syncArrows() {
    const [back, forward] = strip.querySelectorAll('.reel-arrow');
    back.hidden = track.scrollLeft < 8;
    forward.hidden = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
  }
  new MutationObserver(() => attach()).observe(info, { childList: true });
  new ResizeObserver(() => { if (strip.isConnected) centerFrame(); }).observe(track);
  track.addEventListener('scroll', syncArrows, { passive: true });
  function onScroll() { document.body.classList.toggle('atlas-reading', !!current && panel.scrollTop > 60); }
  panel.addEventListener('scroll', onScroll, { passive: true });

  strip.addEventListener('keydown', event => {
    const frames = [...track.querySelectorAll('.reel-frame')], at = frames.indexOf(document.activeElement);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: frames.length - 1 }[event.key];
    if (at < 0 || !frames[to]) return;
    event.preventDefault();
    frames[at].tabIndex = -1; frames[to].tabIndex = 0;
    frames[to].focus({ preventScroll: true });
    frames[to].parentElement.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  });
  function choose(event) {
    const link = event.target.closest('a[data-reel-id]');
    if (!link || !plainClick(event)) return;
    event.preventDefault();
    const id = link.dataset.reelId, source = link.classList.contains('reel-step') ? null : link.querySelector('img');
    if (id === current) { if (index?.open) index.close(); return; }
    focusNext = true;
    openModel(id, source);
    if (index?.open) index.close();
  }
  for (const node of [strip, tools]) node.addEventListener('click', event => {
    const arrow = event.target.closest('.reel-arrow');
    if (arrow) track.scrollBy({ left: Number(arrow.dataset.step) * track.clientWidth * .8, behavior: calm.matches ? 'auto' : 'smooth' });
    else if (event.target.closest('.reel-open')) openIndex();
    else if (event.target.closest('.reel-close')) close();
    else choose(event);
  });

  // ---- Índice: todas las escuelas, sin salir de la ficha ----
  let index = null, school = '';
  function buildIndex() {
    index = document.createElement('dialog');
    index.className = 'reel-index';
    index.setAttribute('aria-labelledby', 'reelIndexTitle');
    const schools = [...picker.querySelectorAll('.library-school')].filter(link => link.dataset.librarySchool).map(link =>
      `<button type="button" data-school="${escapeHtml(link.dataset.librarySchool)}" style="${escapeHtml(link.getAttribute('style') || '')}">${escapeHtml(link.querySelector('.library-school-name').textContent)} <small>${escapeHtml(link.querySelector('.library-school-count')?.textContent || '')}</small></button>`);
    index.innerHTML = `<div class="reel-bar"><h2 id="reelIndexTitle" tabindex="-1">${text('Otros modelos', 'Other models')}</h2>
      <input type="search" placeholder="${text('Modelo, autor o problema', 'Model, author or problem')}" aria-label="${text('Buscar un modelo, autor o problema en todas las escuelas', 'Search every school for a model, author or problem')}" autocomplete="off">
      <button class="reel-close" type="button" aria-label="${text('Cerrar', 'Close')}"></button></div>
      <nav aria-label="${text('Escuelas', 'Schools')}">${schools.join('')}</nav>
      <div class="reel-results"><p class="visually-hidden" role="status"></p><ul></ul></div>`;
    document.body.append(index);
    const input = index.querySelector('input');
    input.addEventListener('input', () => showResults());
    index.addEventListener('click', event => {
      const button = event.target.closest('[data-school]');
      if (button) { input.value = ''; school = button.dataset.school; showResults(); }
      else if (event.target.closest('.reel-close')) index.close();
      else choose(event);
    });
    // Escape borra primero la búsqueda, como en cualquier buscador, y luego cierra.
    index.addEventListener('cancel', event => { if (input.value) { event.preventDefault(); input.value = ''; showResults(); } });
  }
  function showResults() {
    const input = () => index.querySelector('input'), query = input().value.trim(), results = index.querySelector('.reel-results');
    // Un problema («toc») se busca en las etiquetas, que llegan aparte la primera vez.
    if (query) library.pendingSearchTags(query)?.then(() => { if (input().value.trim() === query) showResults(); });
    const models = query ? library.search(query) : library.modelsOf(library.routeForSchool(school) || {});
    index.querySelectorAll('[data-school]').forEach(button => button.setAttribute('aria-pressed', String(!query && button.dataset.school === school)));
    results.querySelector('[role=status]').textContent = `${models.length} ${text('modelos', 'models')}`;
    results.querySelector('ul').innerHTML = models.map(card).join('')
      || `<li class="reel-none">${text(`Ningún modelo coincide con «${escapeHtml(query)}». Prueba con un autor, con parte del nombre o con un problema.`, `No model matches “${escapeHtml(query)}”. Try an author, part of the name or a problem.`)}</li>`;
    results.scrollTop = 0;
  }
  function openIndex() {
    if (!index) buildIndex();
    school = schoolOf(library.findModel(current)) || index.querySelector('[data-school]').dataset.school;
    index.querySelector('input').value = '';
    showResults();
    index.showModal();
    index.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    index.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
    // Con teclado físico se puede escribir ya; en táctil no se abre el del móvil.
    (matchMedia('(hover: hover)').matches ? index.querySelector('input') : index.querySelector('h2')).focus({ preventScroll: true });
  }

  // ---- Paso de una ficha a otra ----
  // El fotograma elegido crece hasta ser la portada: es la misma foto. Tapa la
  // espera y se funde cuando la ficha nueva está pintada y su imagen lista. La
  // promesa se cumple cuando ya no se ve lo de debajo y se puede cambiar.
  let flight = null;
  function fly(id, source) {
    flight?.remove(); flight = null;
    const model = library.findModel(id), url = source?.currentSrc || (model && library.stillOf(model));
    if (calm.matches || !url) return Promise.resolve();
    const layer = flight = document.createElement('div'), box = source?.getBoundingClientRect();
    const now = info.querySelector('.ed-hero-bg img'), position = now ? getComputedStyle(now).objectPosition : '50% 28%';
    layer.className = 'reel-flight'; layer.dataset.id = id; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `<i></i><div><img src="${escapeHtml(url)}" alt=""><span></span></div>`;
    document.body.append(layer);
    const [veil, frame] = layer.children, fade = [{ opacity: 0 }, { opacity: 1 }];
    const timing = { duration: box ? 640 : 280, easing: 'cubic-bezier(.3, .7, .1, 1)', fill: 'both' };
    const dark = veil.animate(fade, { duration: 200, fill: 'both' });
    const grown = frame.animate(box ? [{ left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` }, { left: 0, top: 0, width: '100%', height: '100%' }] : fade, timing);
    if (box) frame.firstChild.animate([{ objectPosition: '50% 50%' }, { objectPosition: position }], timing);
    frame.lastChild.animate(fade, timing);
    layer.grown = grown.finished.catch(() => {});
    setTimeout(() => land(layer), 9000); // sin red, la pantalla nunca se queda tapada
    return dark.finished.catch(() => {});
  }
  async function land(layer) {
    if (!layer?.isConnected || layer.landing) return;
    layer.landing = true;
    const hero = info.querySelector('.ed-hero-bg img');
    await Promise.all([layer.grown, Promise.race([hero?.decode().catch(() => {}), new Promise(done => setTimeout(done, 2500))])]);
    await layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: 'ease-out', fill: 'both' }).finished.catch(() => {});
    layer.remove();
    if (flight === layer) flight = null;
  }
  document.addEventListener('atlas:profile-ready', () => {
    if (flight && String(library.selectedId()) === flight.dataset.id) land(flight);
    if (!focusNext || !current) return;
    focusNext = false;
    attach();
    track.querySelector('[aria-current]')?.focus({ preventScroll: true });
  });
  library.stillsReady().then(() => { ready = true; document.dispatchEvent(new Event('atlas:reel-stills')); });
  return { sync, fly };
}
