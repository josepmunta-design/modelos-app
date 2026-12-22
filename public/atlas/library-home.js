import { text } from './ui.js';

const GENERATED = '/modelos/generated-assets/';
const ES = document.documentElement.lang !== 'en';

// Cabecera de la Lista: título y texto del filtro activo, accesos a las escuelas
// y aviso de novedades. El build ya la escribe en la biblioteca y en cada escuela;
// aquí solo se mantiene al día cuando el lector filtra sin recargar.
export function createLibraryHome({ library, sidebar, showSchool, onTexts }) {
  const node = id => document.getElementById(id);
  let texts = null, loadingTexts = null, loadingFragment = null, last = null;

  sidebar.addEventListener('click', event => {
    const link = event.target.closest('a[data-library-school]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showSchool(link.dataset.librarySchool);
  });

  // Las fichas no traen la cabecera en su HTML: se pide al cerrar la primera.
  function ensureFragment() {
    if (node('libraryHome')) return true;
    loadingFragment ||= fetch(`${GENERATED}library-home-${ES ? 'es' : 'en'}.html`)
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.text(); })
      .then(html => {
        if (!node('libraryHome')) sidebar.insertAdjacentHTML('afterbegin', html);
        window.TMPS_MODELOS_I18N?.translateDom(node('libraryHome'));
        window.listaEspera?.iniciar();
        if (last) sync(last);
      })
      .catch(error => { loadingFragment = null; console.warn('[Atlas] library header unavailable', error); });
    return false;
  }
  function ensureTexts() {
    if (texts) return true;
    loadingTexts ||= fetch(`${GENERATED}escuelas.json`)
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
      .then(value => {
        texts = value[ES ? 'es' : 'en'] || {};
        window.TMPS_SCHOOL_TEXTS = texts;
        if (last) sync(last);
        onTexts();
      })
      .catch(error => { loadingTexts = null; console.warn('[Atlas] school texts unavailable', error); });
    return false;
  }
  function schoolIdOf(state) {
    const path = library.schoolPathFor?.(state.group, state.target) || '';
    return path ? decodeURIComponent(path.split('/').filter(Boolean).pop()) : '';
  }
  // En inglés no hay páginas propias de escuela: el texto sale del catálogo.
  function copyFor(id) {
    if (!id || texts[id]) return texts[id];
    const chip = document.querySelector(`[data-library-school="${CSS.escape(id)}"]`);
    const label = library.routeForSchool(id)?.target || '';
    const count = chip?.querySelector('span')?.textContent || '';
    const title = chip?.firstChild?.textContent.trim() || library.schoolLabel(label);
    return { eyebrow: count ? `${count} ${text('modelos', 'models')}` : '', title, lead: (library.schoolInfo(label)?.desc || '').replace(/\s+/g, ' ').trim(), more: [] };
  }
  function sync(state) {
    last = state;
    // El recuento solo aporta algo cuando hay búsqueda o etiquetas; si no, lo dice la escuela marcada.
    document.body.classList.toggle('atlas-list-filtered', !!state.query || state.group === 'tags');
    if (!ensureFragment()) return;
    const id = schoolIdOf(state);
    document.querySelectorAll('[data-library-school]').forEach(link => {
      if (link.dataset.librarySchool === id && state.group !== 'tags') link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (node('libraryHome').dataset.school === id) return;
    if (!ensureTexts()) return;
    const copy = copyFor(id);
    if (!copy) return;
    node('libraryHome').dataset.school = id;
    node('libraryEyebrow').textContent = copy.eyebrow;
    node('libraryTitle').textContent = copy.title;
    node('libraryLead').textContent = copy.lead;
    const more = node('libraryMore');
    more.hidden = !copy.more?.length; more.open = false;
    node('libraryMoreText').replaceChildren(...(copy.more || []).map(paragraph => {
      const p = document.createElement('p'); p.textContent = paragraph; return p;
    }));
  }
  function syncButtons(state, overviewOpen) {
    const overview = node('libraryOverviewButton'), tags = node('libraryTagsButton');
    if (overview) {
      overview.setAttribute('aria-pressed', String(overviewOpen));
      overview.textContent = overviewOpen ? library.uiText('library.timelineClose', 'Cerrar cronología') : library.uiText('library.timeline', 'Cronología');
    }
    tags?.setAttribute('aria-pressed', String(state.group === 'tags'));
  }
  return { sync, syncButtons };
}
