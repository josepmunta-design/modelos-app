import { loadAsset } from './ui.js';

const ID = /^[a-z0-9][a-z0-9_-]{0,180}$/;

export function comparisonPair(search) {
  const values = new URLSearchParams(search).get('compare')?.split(',') ?? [];
  return values.length === 2 && values[0] !== values[1] && values.every(value => ID.test(value)) ? values : [];
}

export function comparisonLink(origin, libraryPath, pair) {
  const url = new URL(libraryPath, origin);
  url.searchParams.set('compare', pair.join(','));
  return url.href;
}

export function searchable(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

// Entrada ligera: el comparador y sus estilos solo se descargan al abrirlo.
export function initComparison(doc, win) {
  const buttons = [doc.getElementById('atlasCompareLibrary'), doc.getElementById('atlasCompareProfile')].filter(Boolean);
  if (!buttons.length || typeof win.HTMLDialogElement?.prototype.showModal !== 'function') return;
  const english = doc.documentElement.lang === 'en';
  const base = english ? '/en/models/' : '/modelos/';
  let pending;
  const view = () => pending ??= Promise.all([import('./compare-view.js'), loadAsset('/atlas/compare.css', 'style')])
    .then(([module]) => module.createComparison({ doc, win, english, base }))
    .catch(error => { pending = undefined; throw error; });
  const open = (pair, trigger) => {
    trigger?.setAttribute('aria-busy', 'true');
    return view().then(comparison => comparison.open(pair, trigger))
      .catch(error => console.error('[Atlas] comparison failed', error))
      .finally(() => trigger?.removeAttribute('aria-busy'));
  };
  buttons.forEach(trigger => {
    trigger.textContent = english ? 'Compare' : 'Comparar';
    trigger.hidden = false;
    trigger.addEventListener('pointerenter', () => { view().catch(() => {}); }, { once: true });
    trigger.addEventListener('click', () => {
      const path = win.location.pathname;
      const pathId = path.startsWith(base) ? path.slice(base.length).replace(/\/$/, '') : '';
      const selectedId = win.TMPS_ATLAS?.getState().modelId || win.__CURRENT_MODEL_ID;
      const currentId = win.TMPS_ATLAS?.publicId?.(selectedId) || selectedId;
      const id = (trigger.id === 'atlasCompareProfile' && currentId) || pathId;
      void open(ID.test(id) ? [id] : [], trigger);
    });
  });
  // Otras vistas piden comparar dos modelos sin conocer el comparador.
  doc.addEventListener('atlas:compare', event => { void open(event.detail.pair.filter(id => ID.test(id)), event.detail.trigger); });
  const shared = comparisonPair(win.location.search);
  if (shared.length) void open(shared);
}

if (typeof document !== 'undefined') initComparison(document, window);
