export const VIEWS = Object.freeze(['list', 'chronology', 'network', 'map', 'genealogy']);

// La biblioteca limpia abre el catalogo completo. Las escuelas son rutas y
// filtros de la misma app, no una pantalla intermedia obligatoria.
export const DEFAULT_GROUP = 'all';

export function schoolIdFromPath(url) {
  const pathname = new URL(url, 'https://atlas.local').pathname;
  const match = pathname.match(/^\/(?:modelos\/escuelas|en\/models\/schools)\/([^/]+)\/?$/i);
  return match ? decodeURIComponent(match[1]).trim() : '';
}

export function modelIdFromPath(url) {
  const pathname = new URL(url, 'https://atlas.local').pathname;
  const match = pathname.match(/^\/(?:modelos|en\/models)\/([^/]+)\/?$/i);
  const id = match ? decodeURIComponent(match[1]).trim() : '';
  return /^(?:escuelas|schools|index\.html)$/i.test(id) ? '' : id;
}

export function readRoute(url) {
  const parsed = new URL(url, 'https://atlas.local');
  const params = parsed.searchParams;
  const schoolId = schoolIdFromPath(parsed);
  return {
    view: VIEWS.includes(params.get('view')) ? params.get('view') : 'list',
    group: params.get('group') || DEFAULT_GROUP,
    target: params.get('target') || params.get('school') || schoolId,
    query: params.get('q') || '',
    modelId: params.get('open') || modelIdFromPath(parsed),
    tree: params.get('tree') || '',
    schools: params.get('schools') || '',
    net: params.get('net') || '',
    by: params.get('by') || '',
    place: params.get('place') || '',
    schoolId,
  };
}

export function routeUrl(url, state, libraryPath = '/modelos/', schoolPath = '') {
  const next = new URL(url, 'https://atlas.local');
  for (const key of ['view', 'group', 'target', 'q', 'open', 'school', 'schools', 'tree', 'net', 'by', 'place']) next.searchParams.delete(key);
  // En la lista, una ficha abierta tiene su propia dirección: es la canónica,
  // la que se comparte y la que Google conoce. Los filtros de los que venía el
  // lector viajan en history.state (ver atlas.js), no en la URL.
  if (state.view === 'list' && state.modelId) {
    next.pathname = libraryPath + encodeURIComponent(state.modelId);
    return next.pathname + next.search + next.hash;
  }
  // La Cronología, la Red y el globo llevan sus propias escuelas, una o varias.
  const ownSchools = state.view === 'chronology' || (state.view === 'network' && state.net !== 'full') || (state.view === 'map' && state.place !== 'flat');
  if (ownSchools && state.group === 'school') { schoolPath = ''; state = { ...state, group: DEFAULT_GROUP, target: '' }; }
  next.pathname = schoolPath || libraryPath;
  // La URL limpia ya es la lista. Solo las otras perspectivas necesitan indicar
  // la vista, tanto en la biblioteca general como en una escuela.
  if (state.view !== 'list') next.searchParams.set('view', state.view);
  // El grupo por defecto se omite de la URL; los filtros restantes conservan
  // URLs compartibles sin convertir la biblioteca limpia en otra portada.
  if (!schoolPath && state.group !== DEFAULT_GROUP) next.searchParams.set('group', state.group);
  if (!schoolPath && state.target) next.searchParams.set('target', state.target);
  if (state.query) next.searchParams.set('q', state.query);
  if (state.modelId) next.searchParams.set('open', state.modelId);
  // Genealogía: `school:…`, `model:…`, `lineage:…` o `canvas`. Vacío, todos los árboles.
  if (state.view === 'genealogy' && state.tree) next.searchParams.set('tree', state.tree);
  // Red: `zone:…`, `model:…` o `full`, la red original. Vacío, el cielo entero.
  if (state.view === 'network' && state.net) next.searchParams.set('net', state.net);
  if (state.view === 'network' && state.by) next.searchParams.set('by', state.by);
  // Mapamundi: `city:…`, `model:…` o `flat`, el mapa plano. Vacío, el globo entero.
  if (state.view === 'map' && state.place) next.searchParams.set('place', state.place);
  if (ownSchools && state.schools) next.searchParams.set('schools', state.schools);
  return next.pathname + next.search.replace(/%2C/g, ',') + next.hash;
}

// A small synchronous store. Transient view state (zoom/scroll/year) stays in
// the mounted view; URL state is the common, shareable exploration context.
export function createStore(initial) {
  let state = Object.freeze({ view: 'list', group: DEFAULT_GROUP, target: '', query: '', modelId: '', tree: '', schools: '', net: '', by: '', place: '', schoolId: '', ...initial });
  const listeners = new Set();
  return {
    get: () => state,
    set(patch) {
      const next = { ...state, ...patch };
      if (!VIEWS.includes(next.view)) throw new Error('Unknown Atlas view');
      if (Object.keys(next).every(key => next[key] === state[key])) return;
      const previous = state;
      state = Object.freeze(next);
      for (const listener of listeners) listener(state, previous);
    },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  };
}
