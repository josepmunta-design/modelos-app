import { text } from './ui.js';

const GENERATED = '/modelos/generated-assets/';
const ES = document.documentElement.lang !== 'en';
const plainClick = event => !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);

// Portada de la Lista: cartelera, cabecera de cada escuela y selector. El build
// ya la escribe en el HTML; aquí se le da vida y se mantiene al día cuando el
// lector filtra sin recargar.
export function createLibraryHome({ library, sidebar, showSchool, openModel, onTexts }) {
  const node = id => document.getElementById(id);
  const picker = node('librarySchoolPicker');
  let texts = null, images = {}, loadingTexts = null, loadingFragment = null, last = null;

  sidebar.addEventListener('click', event => {
    if (!plainClick(event)) return;
    const school = event.target.closest('a[data-library-school]'), model = event.target.closest('a[data-model-id]');
    const frame = event.target.closest('button[data-slide]'), arrow = event.target.closest('button[data-step]');
    if (school) { event.preventDefault(); picker.open = false; showSchool(school.dataset.librarySchool); }
    else if (model) {
      const row = model.closest('.show-row');
      event.preventDefault();
      const image = (model.closest('.show-slide') || model).querySelector('img');
      openModel(model.dataset.modelId, { school: row?.dataset.listSchool, tags: row?.dataset.listTags }, image);
    }
    else if (frame) showSlide(Number(frame.dataset.slide));
    else if (arrow) {
      const track = arrow.parentElement.querySelector('.show-track');
      track.scrollBy({ left: Number(arrow.dataset.step) * track.clientWidth * .85, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  });
  // Un desplegable se cierra al elegir fuera de él o con Escape.
  document.addEventListener('pointerdown', event => {
    for (const menu of sidebar.querySelectorAll('.library-schools[open], .library-news[open], .tagFacet[open]')) if (!menu.contains(event.target)) menu.open = false;
  });
  sidebar.addEventListener('keydown', event => {
    const menu = event.key === 'Escape' && event.target.closest('.library-schools[open], .library-news[open], .tagFacet[open]');
    if (menu) { event.stopPropagation(); menu.open = false; menu.querySelector('summary').focus(); }
  });
  sidebar.addEventListener('scroll', () => document.body.classList.toggle('atlas-list-scrolled', sidebar.scrollTop > 24), { passive: true });

  // ---- Cartelera ----
  let slideRequest = 0;
  async function showSlide(index) {
    const slides = [...document.querySelectorAll('.show-slide')], image = slides[index]?.querySelector('img');
    if (!image) return;
    const request = ++slideRequest;
    document.querySelectorAll('.show-frame').forEach((frame, i) => frame.setAttribute('aria-pressed', String(i === index)));
    if (image.dataset.src) {
      image.srcset = image.dataset.srcset; image.src = image.dataset.src;
      delete image.dataset.src; delete image.dataset.srcset;
    }
    // Se funde cuando ya está decodificada; si falla, la ficha se muestra igual.
    await image.decode().catch(() => {});
    if (request !== slideRequest) return;
    slides.forEach((slide, i) => { slide.classList.toggle('is-active', i === index); slide.inert = i !== index; });
  }
  // Las flechas son un añadido para el ratón: con teclado o tacto la fila ya se desliza.
  const seen = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) { seen.unobserve(target); addArrows(target); }
  }, { root: sidebar, rootMargin: '300px' });
  function addArrows(row) {
    const track = row.querySelector('.show-track');
    const arrows = [-1, 1].map(step => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'show-arrow'; button.dataset.step = step; button.tabIndex = -1;
      button.setAttribute('aria-hidden', 'true'); button.textContent = step < 0 ? '‹' : '›';
      row.append(button); return button;
    });
    const update = () => {
      arrows[0].hidden = track.scrollLeft < 8;
      arrows[1].hidden = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(track);
  }
  const prepareRows = () => {
    document.querySelectorAll('.show-row').forEach(row => seen.observe(row));
    // Las miniaturas de la cabecera esperan en data-src a que llegue la imagen grande.
    document.querySelectorAll('.show-frame img[data-src]').forEach(img => { img.src = img.dataset.src; delete img.dataset.src; });
  };
  prepareRows();

  // Las fichas no traen la portada en su HTML: se pide al cerrar la primera.
  function ensureFragment() {
    if (node('libraryHome')) return true;
    loadingFragment ||= fetch(`${GENERATED}library-home-${ES ? 'es' : 'en'}.html`)
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.text(); })
      .then(html => {
        if (!node('libraryHome')) sidebar.insertAdjacentHTML('afterbegin', html);
        // Un script insertado como texto no se ejecuta: se repone el que elige la ficha destacada.
        const picker = sidebar.querySelector('script[data-picker]');
        if (picker) {
          const live = document.createElement('script');
          live.textContent = picker.textContent; picker.replaceWith(live);
        }
        window.TMPS_MODELOS_I18N?.translateDom(node('libraryHome'));
        window.listaEspera?.iniciar();
        prepareRows();
        document.dispatchEvent(new Event('atlas:profile-ready')); // la vista ya puede pasar a cartelera
      })
      .catch(error => { loadingFragment = null; console.warn('[Atlas] library header unavailable', error); });
    return false;
  }
  function ensureTexts() {
    if (texts) return true;
    loadingTexts ||= fetch(`${GENERATED}escuelas.json`)
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
      .then(value => {
        texts = value[ES ? 'es' : 'en'] || {}; images = value.imagenes || {};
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
  const linkOf = id => picker.querySelector(`[data-library-school="${CSS.escape(id)}"]`);
  const nameOf = id => linkOf(id)?.querySelector('.library-school-name')?.textContent || '';
  // En inglés no hay páginas propias de escuela: el texto sale del catálogo.
  function copyFor(id) {
    if (!id || texts[id]) return texts[id];
    const label = library.routeForSchool(id)?.target || '';
    const count = linkOf(id)?.querySelector('.library-school-count')?.textContent || '';
    return { eyebrow: count ? `${count} ${text('modelos', 'models')}` : '', title: nameOf(id) || library.schoolLabel(label), lead: (library.schoolInfo(label)?.desc || '').replace(/\s+/g, ' ').trim(), more: [] };
  }
  // El selector acompaña a todas las vistas, también junto a una ficha.
  function syncSchool(state) {
    const id = state.group === 'tags' ? null : schoolIdOf(state);
    picker.querySelectorAll('.library-school').forEach(link => {
      if (link.dataset.librarySchool === id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const tag = state.group === 'tags' ? library.tagTargetLabel(state.target) : '';
    node('librarySchoolCurrent').textContent = tag || nameOf(id || '');
    picker.style.setProperty('--schoolColor', tag ? library.tagColor : id ? linkOf(id)?.style.getPropertyValue('--schoolColor') || '' : '');
  }
  function syncStill(id) {
    const still = images[id], figure = node('libraryStill'), image = figure.querySelector('img');
    figure.hidden = !still;
    if (!still) return;
    const variant = size => still.image.replace(/\.\w+$/, `-${size}.webp`);
    image.removeAttribute('src');
    image.sizes = '100vw';
    image.srcset = `${variant('s')} 640w, ${variant('m')} 1000w, ${still.image} 1600w`;
    image.src = still.image;
    figure.querySelector('figcaption').textContent = ES ? still.caption : 'AI-recreated image';
  }
  function sync(state) {
    last = state;
    // El recuento solo aporta algo cuando hay búsqueda o etiquetas; si no, lo dice la escuela marcada.
    document.body.classList.toggle('atlas-list-filtered', !!state.query || state.group === 'tags');
    if (!ensureFragment()) return;
    const id = schoolIdOf(state), home = node('libraryHome');
    home.style.setProperty('--schoolColor', id ? linkOf(id)?.style.getPropertyValue('--schoolColor') || '' : '');
    if (home.dataset.school === id) return;
    if (!ensureTexts()) return;
    const copy = copyFor(id);
    if (!copy) return;
    home.dataset.school = id;
    node('libraryEyebrow').textContent = copy.eyebrow;
    node('libraryTitle').textContent = copy.title;
    node('libraryLead').textContent = copy.lead;
    syncStill(id);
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
  return { sync, syncSchool, syncButtons, hasShowcase: () => !!document.querySelector('.show-rows') };
}
