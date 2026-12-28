import { createStore, readRoute, routeUrl, VIEWS } from './state.js';
import { createAtlasData } from './data.js';
import { text } from './ui.js';
import { createLibraryHome } from './library-home.js';
import { createReel } from './reel.js';
import { schoolIdOf } from './views/chronology-layout.js';

// Vistas desde las que una ficha se abre a pantalla completa y al cerrarla se vuelve.
const WHOLE = ['chronology', 'network', 'map'];
// Salvo en sus formas originales, que enseñan la ficha a un lado.
const isClassic = ({ view, net, place }) => (view === 'network' && net === 'full') || (view === 'map' && place === 'flat');

export async function mountAtlas(library) {
  if (window.IS_EMBED || window.TMPS_ATLAS) return;
  const routeFromLocation = ({ includeSelected = false } = {}) => {
    const route = { ...readRoute(location.href), origin: '' };
    if (route.schoolId) Object.assign(route, library.routeForSchool?.(route.schoolId) || {});
    route.modelId = (includeSelected ? library.selectedId() : '') || library.modelIdFromPath() || library.indexId(route.modelId);
    // La URL de una ficha es solo la del modelo. Los filtros con los que se llegó
    // a ella están en el historial: así «atrás» o recargar no los pierden.
    const saved = history.state?.atlas;
    if (route.view === 'list' && route.modelId && saved?.modelId === route.modelId) {
      Object.assign(route, { group: saved.group, target: saved.target, query: saved.query });
      route.origin = saved.origin || '';
      Object.assign(route, { schools: saved.schools || '', net: saved.net || '', by: saved.by || '', place: saved.place || '' });
    }
    // Estas vistas no enseñan fichas a un lado: se abren enteras y se vuelve a ellas.
    if (WHOLE.includes(route.view) && !isClassic(route) && route.modelId) Object.assign(route, { origin: route.view, view: 'list' });
    return route;
  };
  const initial = routeFromLocation({ includeSelected: true });
  const store = createStore(initial), data = createAtlasData(library);
  const stage = document.getElementById('atlasStage'), notice = document.getElementById('atlasNotice');
  const panel = document.querySelector('.panel.right'), sidebar = document.querySelector('.panel.left');
  const header = document.getElementById('atlasHeader');
  const views = new Map(), loading = new Map();
  let transition = 0, selection = 0, applying = false, refreshQueued = false, profileFocus = null;
  let profileVisible = !!initial.modelId, homeScroll = 0;
  const home = createLibraryHome({ library, sidebar, showSchool, openModel: (id, context, image) => select(library.indexId(id), context, image), onTexts: () => { if (!store.get().modelId) library.syncLibrarySeo(); } });
  const reel = createReel({ library, panel, openModel: (id, image) => select(id, null, image), close: closeSelection });
  const labels = { list: text('Lista', 'List'), chronology: text('Cronología', 'Timeline'), network: text('Red de afinidades', 'Affinity network'), map: text('Mapamundi', 'World map'), genealogy: text('Genealogía', 'Genealogy') };
  // La red original se dibuja en el panel de la biblioteca; las demás vistas, en el escenario.
  const classicNetwork = () => store.get().view === 'network' && store.get().net === 'full';
  const classic = () => isClassic(store.get());
  const spatial = () => ['chronology', 'network', 'map', 'genealogy'].includes(store.get().view) && !classicNetwork();
  const openedFrom = () => { const { view, origin, modelId } = store.get(); return view === 'list' && modelId && WHOLE.includes(origin) ? origin : ''; };

  function writeHistory(replace = false) {
    const state = store.get();
    const schoolPath = library.schoolPathFor?.(state.group, state.target) || '';
    const next = routeUrl(location.href, { ...state, modelId: library.publicId(state.modelId) }, library.libraryPath(), schoolPath);
    if (next !== location.pathname + location.search + location.hash) history[replace ? 'replaceState' : 'pushState']({ atlas: state }, '', next);
    else history.replaceState({ atlas: state }, '', next);
    if (!state.modelId) library.syncLibrarySeo();
    window.TMPS_MODELOS_I18N?.updateLanguageLinks();
  }
  function syncControls() {
    const state = store.get();
    document.body.dataset.atlasView = !classic() && { network: 'affinity', map: 'globe' }[state.view] || state.view;
    // La vista de la que sale una ficha sigue detrás hasta que la ficha está pintada.
    const origin = openedFrom(), behind = views.has(origin) && document.body.classList.contains('model-info-pending');
    if (state.view === 'list') for (const [name, { host, view }] of views) {
      const shown = behind && name === origin;
      if (host.hidden === !shown) continue;
      host.hidden = !shown;
      if (!shown) view.deactivate();
    }
    document.body.classList.toggle('atlas-spatial', spatial() || behind);
    document.body.classList.toggle('atlas-has-selection', !!state.modelId);
    document.body.classList.toggle('atlas-profile-open', !!state.modelId && profileVisible);
    header.querySelectorAll('[data-view-mode]').forEach(button => {
      const active = button.dataset.viewMode === (openedFrom() || state.view);
      if (active && !button.classList.contains('is-active')) button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.getElementById('atlasProfileActions').hidden = !state.modelId || classicNetwork();
    panel.setAttribute('aria-label', classicNetwork() ? labels.network : text('Ficha del modelo', 'Model profile'));
    document.getElementById('atlasFiltersButton').textContent = text('Filtros', 'Filters');
    stage.hidden = !spatial() && !behind;
    syncListHome(state, behind);
  }
  // Sin ficha abierta, la lista es la página. Con ella, la ficha ocupa toda la
  // pantalla y los otros modelos van en su tira de fotogramas (reel.js).
  function syncListHome(state, behind) {
    const body = document.body;
    const profile = !!state.modelId && profileVisible && !body.classList.contains('model-info-pending');
    const isHome = state.view === 'list' && !profile && !behind;
    const wasHome = body.classList.contains('atlas-list-home');
    if (wasHome && !isHome) homeScroll = sidebar.scrollTop;
    body.classList.toggle('atlas-list-home', isHome);
    const isFicha = state.view === 'list' && profile;
    body.classList.toggle('atlas-ficha', isFicha);
    reel.sync(isFicha ? state : null);
    // Con toda la biblioteca a la vista, la lista se presenta como cartelera.
    // También mientras carga una ficha abierta desde ella: así no pierde su sitio.
    const wide = state.origin === 'home' ? { ...state, group: 'all', target: '', query: '' } : state;
    body.classList.toggle('atlas-showcase', isHome && wide.group === 'all' && !wide.query && home.hasShowcase());
    if (!body.classList.contains('atlas-showcase')) library.renderPendingList();
    home.syncSchool(state);
    if (isHome) {
      home.sync(wide);
      if (!wasHome) sidebar.scrollTop = homeScroll;
    }
    home.syncButtons(state);
  }
  // En la genealogía por planos, elegir escuela es ir a su árbol.
  function schoolTree({ group, target }) {
    const { view, tree } = store.get();
    return view !== 'genealogy' || tree === 'canvas' ? {} : { tree: group === 'school' && target ? `school:${target}` : '' };
  }
  async function showSchool(id) {
    const route = id ? library.routeForSchool(id) : { group: 'all', target: '' };
    if (!route) return;
    // En el mapa y la genealogía el selector filtra sin salir de la vista.
    const view = spatial() ? store.get().view : 'list';
    applying = true; profileVisible = false; homeScroll = 0;
    if (store.get().modelId) { store.set({ modelId: '' }); library.closeProfile(); }
    store.set({ ...route, origin: '', ...schoolTree(route) });
    await library.restoreFilters(store.get());
    await setView(view, { restore: true });
    writeHistory();
    sidebar.scrollTop = 0;
  }
  function report(message, error = false) {
    notice.replaceChildren(); notice.hidden = !message;
    notice.append(document.createTextNode(message));
    if (error) {
      const retry = document.createElement('button'); retry.type = 'button'; retry.textContent = text('Reintentar', 'Retry');
      retry.addEventListener('click', () => setView(store.get().view, { replace: true })); notice.append(retry);
    }
  }
  function refresh() {
    if (applying) return;
    const filters = library.filters(), current = store.get();
    // Si el lector cambia el filtro, al cerrar la ficha manda ese filtro.
    if (Object.keys(filters).some(key => filters[key] !== current[key])) Object.assign(filters, { origin: '' }, filters.group !== current.group || filters.target !== current.target ? schoolTree(filters) : {});
    store.set(filters); syncControls();
    const instance = views.get(store.get().view);
    if (instance) instance.view.update(data.filtered(), store.get());
  }
  function scheduleRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;
    queueMicrotask(() => { refreshQueued = false; refresh(); });
  }
  async function ensureView(name) {
    if (views.has(name)) return views.get(name);
    if (loading.has(name)) return loading.get(name);
    const promise = (async () => {
      await data.ready();
      const module = await import(`./views/${name}.js`);
      const host = document.createElement('section'); host.className = `atlas-view atlas-view-${name}`; host.hidden = true;
      stage.append(host);
      try {
        const view = await module.createView(host, {
          data, library, select, setSchools, clearFilters, travelNetwork, travelMap, color: library.color, schoolLabel: library.schoolLabel,
          mapGroups: library.mapGroups,
          still: library.stillOf, stillsReady: library.stillsReady, state: store.get, travel,
        });
        const instance = { host, view }; views.set(name, instance); return instance;
      } catch (error) { host.remove(); throw error; }
    })().finally(() => loading.delete(name));
    loading.set(name, promise); return promise;
  }
  async function setView(name, { replace = false, restore = false } = {}) {
    if (!VIEWS.includes(name)) return;
    const version = ++transition;
    applying = true;
    for (const instance of views.values()) { instance.view.deactivate(); instance.host.hidden = true; }
    const { modelId: retained, view: previous, tree, group, target } = store.get();
    // Se entra por el árbol del modelo abierto o de la escuela elegida.
    const entry = name === 'genealogy' && !restore && tree !== 'canvas' && (previous !== name || !tree)
      && (retained ? `model:${retained}` : group === 'school' && target ? `school:${target}` : '');
    store.set({ view: name, ...(entry ? { tree: entry } : {}) }); syncControls(); report('');
    if (!restore) writeHistory(replace);
    try {
      await library.setView(classicNetwork() ? 'network' : 'list');
      if (version !== transition) return;
      if (spatial()) {
        report(text('Preparando esta perspectiva del Atlas…', 'Preparing this Atlas perspective…'));
        const instance = await ensureView(name);
        if (version !== transition) return;
        instance.host.hidden = false;
        instance.view.update(data.filtered(), store.get()); instance.view.activate(); report('');
      }
      if (!classicNetwork() && retained && library.selectedId() !== retained) await library.openModel(retained);
      if (version !== transition) return;
      syncControls();
    } catch (error) {
      if (version === transition) report(text('No se ha podido cargar esta vista. Puedes seguir usando la biblioteca.', 'This view could not load. You can continue using the library.'), true);
      console.error('[Atlas] view load failed', error);
    } finally {
      if (version === transition) { applying = false; stage.removeAttribute('aria-busy'); refresh(); }
    }
  }
  // Desde la portada, la tira muestra la fila de la que sale la ficha: su
  // escuela o su tag. `origin` recuerda que al cerrarla se vuelve a la portada.
  function listContext(id, { school, tags } = {}) {
    if (tags) return { group: 'tags', target: tags };
    return library.routeForSchool(school || library.groupOf(id));
  }
  function setSchools(schools) {
    store.set({ schools }); writeHistory(true);
    views.get(store.get().view)?.view.update(data.filtered(), store.get());
  }
  // Moverse por la red deja huella en el historial, como en la genealogía.
  function travelNetwork(net, by = '') {
    const redraw = classicNetwork() || net === 'full';
    store.set({ net, by });
    if (redraw) return setView('network');
    writeHistory();
    views.get('network')?.view.update(data.filtered(), store.get());
  }
  function travelMap(place) {
    store.set({ place }); syncControls(); writeHistory();
    views.get('map')?.view.update(data.filtered(), store.get());
  }
  async function clearFilters() {
    applying = true;
    store.set({ group: 'all', target: '', query: '' });
    await library.restoreFilters(store.get());
    applying = false; writeHistory(true); refresh();
  }
  // Se entra con la escuela que se estaba mirando y en el modelo que estaba abierto.
  async function openWhole(name) {
    const { view, group, target, modelId, net, place } = store.get();
    if (view === name) { if (name === 'network' && net) travelNetwork('', store.get().by); else if (name === 'map' && place && place !== 'flat') travelMap(''); return; }
    if (openedFrom() === name) return closeSelection();
    const own = modelId ? schoolIdOf(library, library.groupOf(modelId)) : '';
    let schools = group === 'school' && target ? schoolIdOf(library, target) : store.get().schools;
    // La red y el globo cuentan con todas las escuelas; la historia, con la del modelo dentro.
    if (own && schools && (name !== 'chronology' || !schools.split(',').includes(own))) schools = '';
    if (modelId) { profileVisible = false; store.set({ modelId: '' }); library.closeProfile(); }
    store.set({ schools, origin: '', ...(name === 'network' ? { net: modelId ? `model:${modelId}` : '', by: '' } : name === 'map' ? { place: modelId ? `model:${modelId}` : '' } : {}) });
    await setView(name);
    if (modelId) views.get(name)?.view.reveal(modelId);
  }
  async function select(id, context, image) {
    // Al pasar de una ficha a otra se conserva a dónde volver al cerrar.
    if (!document.body.classList.contains('atlas-ficha')) profileFocus = document.activeElement;
    const { view } = store.get(), whole = WHOLE.includes(view) && !classic();
    if (view === 'list' || whole) {
      const request = ++selection;
      await reel.fly(id, image);
      if (request !== selection) return;
    }
    profileVisible = true;
    const route = context && document.body.classList.contains('atlas-showcase') && listContext(id, context);
    if (route) {
      store.set({ ...route, origin: 'home', modelId: id });
      library.setListFilters(route);
    }
    if (whole) store.set({ view: 'list', origin: view, modelId: id });
    recordSelection(id);
    await library.openModel(id);
    if (store.get().modelId !== id) return;
    syncControls();
    if (spatial() && matchMedia('(max-width: 980px)').matches) document.getElementById('atlasCloseProfile').focus();
  }
  function recordSelection(id, history = true) {
    if (!applying) profileVisible = !!id;
    const { view, tree } = store.get();
    store.set({ modelId: String(id || ''), ...(id && !applying && view === 'genealogy' && tree !== 'canvas' ? { tree: `model:${id}` } : {}) }); syncControls();
    if (history && !applying) writeHistory();
    views.get(store.get().view)?.view.update(data.filtered(), store.get());
  }
  // Moverse por la genealogía deja huella en el historial: «atrás» vuelve al plano anterior.
  function travel(tree) {
    store.set({ tree }); writeHistory();
    views.get('genealogy')?.view.update(data.filtered(), store.get());
  }
  function closeSelection() {
    profileVisible = false;
    const origin = openedFrom();
    if (origin) {
      const { modelId } = store.get();
      store.set({ view: origin, modelId: '', origin: '' });
      library.closeProfile();
      return setView(origin).then(() => views.get(origin)?.view.reveal(modelId));
    }
    if (store.get().origin === 'home') {
      store.set({ group: 'all', target: '', origin: '', modelId: '' });
      library.setListFilters(store.get(), { render: false });
    } else store.set({ modelId: '' });
    library.closeProfile(); syncControls(); writeHistory();
    views.get(store.get().view)?.view.update(data.filtered(), store.get());
    if (profileFocus?.isConnected) profileFocus.focus({ preventScroll: true });
    else header.querySelector(`[data-view-mode="${store.get().view}"]`)?.focus();
  }
  async function restoreRoute() {
    applying = true;
    const route = routeFromLocation();
    profileVisible = !!route.modelId;
    store.set(route);
    await library.restoreFilters(route);
    await setView(route.view, { restore: true });
    if (route.modelId && !classicNetwork()) await library.openModel(route.modelId);
    else library.closeProfile();
    syncControls();
  }
  function showSelectedInSpatialView(name) {
    if (store.get().modelId && matchMedia('(max-width: 980px)').matches) {
      profileVisible = false;
      library.dismissProfile?.();
      syncControls();
    }
    return setView(name);
  }
  // «Lista» siempre devuelve a la lista entera, también desde una ficha.
  function openView(name) {
    if (WHOLE.includes(name)) return openWhole(name);
    if (name !== 'list' || store.get().view !== 'list') return setView(name);
    if (openedFrom()) store.set({ origin: '' });
    if (store.get().modelId) closeSelection(); else syncControls();
  }
  window.TMPS_ATLAS = { setView: (name, options) => options ? setView(name, options) : openView(name), recordSelection, closeSelection, select, travelNetwork, getState: store.get, publicId: library.publicId };
  // The profile stays the same DOM node in every view, including its section
  // navigation, public/full access behaviour and cached model data.
  const profileActions = document.getElementById('atlasProfileActions'); panel.prepend(profileActions);
  for (const [name, label] of Object.entries(labels)) {
    header.querySelector(`[data-view-mode="${name}"]`).textContent = label;
  }
  Object.assign(document.getElementById('atlasGamesLink'), { textContent: text('Juegos', 'Games'), href: text('/juegos/', '/en/games/') });
  header.querySelector('.atlas-brand-title').textContent = text('Atlas de la psicoterapia', 'Atlas of psychotherapy');
  header.querySelector('.atlas-brand').href = library.libraryPath();
  stage.setAttribute('aria-label', text('Vista del Atlas', 'Atlas view'));
  document.getElementById('atlasViewLabel').textContent = text('Vista', 'View');
  document.getElementById('atlasCloseProfile').textContent = text('Cerrar ficha', 'Close profile');
  document.getElementById('atlasViewMap').textContent = text('Ver en mapa', 'View on map');
  document.getElementById('atlasViewGenealogy').textContent = text('Ver en genealogía', 'View in genealogy');
  header.querySelectorAll('[data-view-mode]').forEach(button => {
    if (['list', 'network'].includes(button.dataset.viewMode)) return; // library adapter owns the original buttons
    button.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openView(button.dataset.viewMode);
    });
  });
  document.getElementById('atlasViewMap').addEventListener('click', () => openWhole('map'));
  document.getElementById('atlasViewGenealogy').addEventListener('click', () => showSelectedInSpatialView('genealogy'));
  document.getElementById('atlasCloseProfile').addEventListener('click', closeSelection);
  document.getElementById('atlasFiltersButton').addEventListener('click', event => {
    const open = document.body.classList.toggle('atlas-filters-open'); event.currentTarget.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && spatial() && store.get().modelId) closeSelection();
  });
  sidebar.addEventListener('change', () => { scheduleRefresh(); setTimeout(() => { if (!applying) writeHistory(true); }, 0); });
  document.getElementById('libraryTagsButton')?.addEventListener('click', () => library.setGroup(store.get().group === 'tags' ? 'all' : 'tags'));
  panel.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const related = event.target.closest('a[data-related-id]'), school = event.target.closest('a.fiche-related-school');
    if (!related && !school) return;
    event.preventDefault();
    if (related) select(library.indexId(related.dataset.relatedId), null, related.querySelector('img'));
    else showSchool(readRoute(school.href).schoolId);
  });
  // La cuadrícula de una escuela abre sus fichas por su cuenta: aquí solo la imagen.
  sidebar.addEventListener('click', event => {
    const card = event.target.closest('.mi-item[data-id]');
    if (!card || store.get().view !== 'list' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    reel.fly(decodeURIComponent(card.dataset.id), card.querySelector('.mi-still img'));
  }, true);
  document.addEventListener('atlas:profile-ready', syncControls);
  document.addEventListener('atlas:reel-stills', syncControls);
  document.addEventListener('atlas:library-change', scheduleRefresh);
  document.addEventListener('atlas:filters-change', () => { scheduleRefresh(); queueMicrotask(() => { if (!applying) writeHistory(true); }); });
  window.addEventListener('popstate', restoreRoute);
  const resize = new ResizeObserver(() => document.documentElement.style.setProperty('--atlas-header-height', `${header.getBoundingClientRect().height}px`)); resize.observe(header);
  window.addEventListener('pagehide', () => { for (const instance of views.values()) instance.view.deactivate(); });
  window.addEventListener('pageshow', () => views.get(store.get().view)?.view.activate());
  library.hideWelcome();
  await library.restoreFilters(initial);
  await setView(initial.view, { replace: true });
  syncControls();
  // La Lista es la portada: conserva el evento con el que se medían las llegadas.
  if (document.body.classList.contains('atlas-list-home')) window.track?.('home_vista', { referrer: document.referrer || 'directo' });
}
