const ID = /^[a-z0-9][a-z0-9_-]{0,180}$/;
const SEARCH_LIMIT = 8;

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

async function loadProfileCover(win, image, model) {
  await win.ensureVidaImageIndexPromise?.();
  let url = win.getValidatedModelHeaderLifeImageUrl?.(model);
  if (!url && image.isConnected) {
    await win.ensureAuthorPhotoIndexPromise?.();
    url = await win.ensureModelHeaderLifeImage?.(model);
  }
  if (url && image.isConnected) win.setImgSrcWithPrivateProxy?.(image, url);
}

export function initComparison(doc, win) {
  const buttons = [doc.getElementById('atlasCompareLibrary'), doc.getElementById('atlasCompareProfile')].filter(Boolean);
  if (!buttons.length || typeof win.HTMLDialogElement?.prototype.showModal !== 'function') return;
  const english = doc.documentElement.lang === 'en';
  const base = english ? '/en/models/' : '/modelos/';
  const copy = english ? {
    open: 'Compare', title: 'Compare models', atlas: 'Atlas of psychotherapy',
    help: 'Explore how two approaches understand therapeutic change.',
    pick: 'Choose a model', change: 'Change', cancel: 'Cancel',
    filter: 'Search by model, author or school', first: 'First model', second: 'Second model',
    none: 'No matches. Try a different name or school.', more: 'Showing the first 8 matches. Type to narrow your search.',
    close: 'Close comparison', share: 'Copy link', copied: 'Link copied.', link: 'Comparison link',
    loading: 'Loading models…', missing: 'One model in this link is no longer available. Choose another.',
    failed: 'Could not load the models.', retry: 'Try again', empty: 'Not listed on the public profile.',
    theory: 'Theory of change', ideas: 'Core ideas', influences: 'Influences', profile: 'Open profile'
  } : {
    open: 'Comparar', title: 'Comparar modelos', atlas: 'Atlas de la psicoterapia',
    help: 'Explora cómo entienden el cambio terapéutico dos enfoques.',
    pick: 'Elegir modelo', change: 'Cambiar', cancel: 'Cancelar',
    filter: 'Buscar por modelo, autor o escuela', first: 'Primer modelo', second: 'Segundo modelo',
    none: 'No hay coincidencias. Prueba otro nombre o escuela.', more: 'Primeras 8 coincidencias. Escribe para acotar la búsqueda.',
    close: 'Cerrar comparación', share: 'Copiar enlace', copied: 'Enlace copiado.', link: 'Enlace de la comparación',
    loading: 'Cargando modelos…', missing: 'Uno de los modelos del enlace ya no está disponible. Elige otro.',
    failed: 'No se pudieron cargar los modelos.', retry: 'Reintentar', empty: 'No consta en la ficha pública.',
    theory: 'Teoría del cambio', ideas: 'Ideas fundamentales', influences: 'Influencias', profile: 'Abrir ficha'
  };
  const make = (tag, text, cls) => {
    const node = doc.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const button = (text, modifier = '') => {
    const node = make('button', text, `atlas-compare-button ${modifier}`.trim());
    node.type = 'button';
    return node;
  };

  const dialog = make('dialog', '', 'atlas-compare');
  dialog.setAttribute('aria-labelledby', 'atlasCompareTitle');
  dialog.setAttribute('aria-describedby', 'atlasCompareHelp');
  const title = make('h2', copy.title);
  title.id = 'atlasCompareTitle';
  const help = make('p', copy.help, 'atlas-compare-help');
  help.id = 'atlasCompareHelp';
  const heading = make('div');
  heading.append(make('p', copy.atlas, 'atlas-compare-kicker'), title, help);
  const close = button('×', 'atlas-compare-close');
  close.setAttribute('aria-label', copy.close);
  const header = make('div', '', 'atlas-compare-header');
  header.append(heading, close);

  const body = make('div', '', 'atlas-compare-body');
  const cards = make('div', '', 'atlas-compare-columns atlas-compare-cards');
  const picker = make('section', '', 'atlas-compare-picker');
  picker.id = 'atlasComparePicker';
  picker.hidden = true;
  const pickerHeading = make('div', '', 'atlas-compare-picker-heading');
  const pickerTitle = make('h3');
  pickerTitle.id = 'atlasComparePickerTitle';
  picker.setAttribute('aria-labelledby', pickerTitle.id);
  const cancel = button(copy.cancel);
  pickerHeading.append(pickerTitle, cancel);
  const filter = make('input');
  filter.type = 'search';
  filter.autocomplete = 'off';
  filter.placeholder = copy.filter;
  filter.setAttribute('aria-label', copy.filter);
  const options = make('ul', '', 'atlas-compare-options');
  const searchStatus = make('p', '', 'atlas-compare-status');
  searchStatus.setAttribute('role', 'status');
  picker.append(pickerHeading, filter, options, searchStatus);
  const result = make('div', '', 'atlas-compare-result');
  const status = make('p', '', 'atlas-compare-status');
  status.setAttribute('role', 'status');
  const retry = button(copy.retry);
  retry.hidden = true;
  body.append(cards, picker, status, retry, result);

  const footer = make('footer', '', 'atlas-compare-footer');
  const share = button(copy.share, 'atlas-compare-share');
  share.disabled = true;
  const shareStatus = make('p', '', 'atlas-compare-status');
  shareStatus.setAttribute('role', 'status');
  const shareUrl = make('input');
  shareUrl.readOnly = true;
  shareUrl.hidden = true;
  shareUrl.setAttribute('aria-label', copy.link);
  footer.append(share, shareStatus, shareUrl);
  dialog.append(header, body, footer);
  doc.body.append(dialog);

  let catalog;
  let catalogRequest;
  let selected = ['', ''];
  let lastTrigger;
  let openRun = 0;
  let requested = [];
  let activeSlot = null;
  let slots = [];
  const slotNames = [copy.first, copy.second];
  const chosen = id => catalog?.get(id);
  const metadata = model => [model.school, model.year].filter(Boolean).join(' · ');

  function load() {
    catalogRequest ??= win.fetch(base + 'compare-catalog.json', { credentials: 'same-origin' })
      .then(async response => {
        if (!response.ok) throw new Error('Catalog unavailable');
        const raw = await response.json();
        if (!Array.isArray(raw)) throw new Error('Invalid catalog');
        return new Map(raw.filter(item => ID.test(item?.id ?? '') && typeof item.title === 'string')
          .sort((a, b) => a.title.localeCompare(b.title, english ? 'en' : 'es')).map(item => [item.id, item]));
      }).catch(error => { catalogRequest = undefined; throw error; });
    return catalogRequest;
  }

  function renderCard(index) {
    const model = chosen(selected[index]);
    const card = make('article', '', 'atlas-compare-card');
    const cover = make('div', '', 'atlas-compare-cover');
    const info = make('div', '', 'atlas-compare-card-info');
    const name = slotNames[index];
    const edit = button(model ? copy.change : copy.pick);
    edit.disabled = !catalog;
    edit.setAttribute('aria-label', `${edit.textContent} · ${name}`);
    edit.setAttribute('aria-controls', picker.id);
    edit.setAttribute('aria-expanded', 'false');
    edit.addEventListener('click', () => activeSlot === index ? closePicker() : openPicker(index));
    info.append(make('p', name, 'atlas-compare-kicker'));
    if (model) {
      const image = make('img');
      image.alt = '';
      image.decoding = 'async';
      image.addEventListener('load', () => image.classList.add('is-loaded'), { once: true });
      cover.append(image);
      void loadProfileCover(win, image, { id: model.id, autores: model.authors }).catch(() => {});
      info.append(make('h3', model.title));
      if (model.authors) info.append(make('p', model.authors, 'atlas-compare-authors'));
      if (metadata(model)) info.append(make('p', metadata(model), 'atlas-compare-meta'));
    }
    const actions = make('div', '', 'atlas-compare-card-actions');
    actions.append(edit);
    if (model) {
      const link = make('a', copy.profile + ' ↗');
      link.href = base + encodeURIComponent(model.id);
      link.setAttribute('aria-label', copy.profile + ' · ' + model.title);
      actions.append(link);
    }
    card.append(cover, info, actions);
    if (slots[index]) slots[index].card.replaceWith(card);
    else cards.append(card);
    slots[index] = { card, edit };
  }

  function updateResult() {
    const pair = selected.map(chosen);
    const ready = pair.every(Boolean);
    share.disabled = !ready;
    shareStatus.textContent = '';
    shareUrl.hidden = true;
    result.replaceChildren();
    if (!ready) return;
    const rows = [
      [copy.theory, 'theory'], [copy.ideas, 'ideas'], [copy.influences, 'influences']
    ];
    for (const [label, key] of rows) {
      const section = make('section', '', 'atlas-compare-row');
      const content = make('div', '', 'atlas-compare-columns');
      for (const model of pair) {
        const cell = make('div', '', 'atlas-compare-cell');
        cell.append(make('h4', model.title, 'atlas-compare-cell-name'));
        const data = model[key];
        if (Array.isArray(data) && data.length) {
          const list = make('ul');
          data.forEach(item => list.append(make('li', item)));
          cell.append(list);
        } else {
          const text = typeof data === 'string' && data;
          cell.append(make('p', text || copy.empty, text ? '' : 'atlas-compare-empty'));
        }
        content.append(cell);
      }
      section.append(make('h3', label), content);
      result.append(section);
    }
  }

  function renderOptions() {
    const index = activeSlot;
    const query = searchable(filter.value).trim().split(/\s+/).filter(Boolean);
    const matches = [...catalog.values()].filter(model => {
      if (selected[1 - index] === model.id) return false;
      const haystack = searchable([model.title, model.authors, model.school, model.id].join(' '));
      return query.every(word => haystack.includes(word));
    });
    options.replaceChildren();
    for (const model of matches.slice(0, SEARCH_LIMIT)) {
      const item = make('li');
      const choice = button('', 'atlas-compare-option');
      choice.setAttribute('aria-pressed', String(selected[index] === model.id));
      choice.append(make('strong', model.title), make('span', [model.authors, metadata(model)].filter(Boolean).join(' · ')));
      choice.addEventListener('click', () => {
        selected[index] = model.id;
        status.textContent = '';
        closePicker(false);
        renderCard(index);
        updateResult();
        slots[index].edit.focus();
      });
      item.append(choice);
      options.append(item);
    }
    searchStatus.textContent = matches.length > SEARCH_LIMIT ? copy.more : matches.length ? '' : copy.none;
  }

  function openPicker(index) {
    if (activeSlot !== null) closePicker(false);
    activeSlot = index;
    slots[index].edit.setAttribute('aria-expanded', 'true');
    pickerTitle.textContent = slotNames[index];
    filter.value = '';
    picker.hidden = false;
    renderOptions();
    filter.focus();
  }

  function closePicker(restoreFocus = true) {
    if (activeSlot === null) return;
    const { edit } = slots[activeSlot];
    edit.setAttribute('aria-expanded', 'false');
    activeSlot = null;
    picker.hidden = true;
    if (restoreFocus) edit.focus();
  }

  async function fill() {
    const run = ++openRun;
    closePicker(false);
    retry.hidden = true;
    if (!catalog) status.textContent = copy.loading;
    try {
      catalog ??= await load();
      if (run !== openRun || !dialog.open) return;
      selected = [0, 1].map(i => chosen(requested[i]) ? requested[i] : '');
      status.textContent = requested.length === 2 && requested.some(id => !chosen(id)) ? copy.missing : '';
      renderCard(0);
      renderCard(1);
      updateResult();
    } catch {
      if (run !== openRun || !dialog.open) return;
      status.textContent = copy.failed;
      retry.hidden = false;
    }
  }

  function open(pair, trigger) {
    requested = pair;
    lastTrigger = trigger;
    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
    void fill();
  }

  renderCard(0);
  renderCard(1);
  filter.addEventListener('input', renderOptions);
  filter.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' && options.firstElementChild) {
      event.preventDefault();
      options.firstElementChild.firstElementChild.focus();
    } else if (event.key === 'Enter' && options.children.length === 1) {
      options.firstElementChild.firstElementChild.click();
    }
  });
  options.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const item = event.target.closest('li');
    const next = event.key === 'ArrowDown' ? item?.nextElementSibling : item?.previousElementSibling;
    event.preventDefault();
    (next?.firstElementChild || filter).focus();
  });
  cancel.addEventListener('click', () => closePicker());
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    if (!picker.hidden) {
      event.preventDefault();
      closePicker();
    }
  });
  dialog.addEventListener('close', () => {
    openRun++;
    if (lastTrigger?.isConnected && !lastTrigger.hidden) lastTrigger.focus();
  });
  retry.addEventListener('click', fill);
  share.addEventListener('click', async () => {
    const run = openRun;
    const url = comparisonLink(win.location.origin, base, selected);
    const isCurrent = () => dialog.open && run === openRun && url === comparisonLink(win.location.origin, base, selected);
    try {
      await win.navigator.clipboard.writeText(url);
      if (isCurrent()) shareStatus.textContent = copy.copied;
    } catch {
      if (!isCurrent()) return;
      shareUrl.value = url;
      shareUrl.hidden = false;
      shareUrl.focus();
      shareUrl.select();
    }
  });
  buttons.forEach(trigger => {
    trigger.textContent = copy.open;
    trigger.hidden = false;
    trigger.addEventListener('click', () => {
      const path = win.location.pathname;
      const pathId = path.startsWith(base) ? path.slice(base.length).replace(/\/$/, '') : '';
      const selectedId = win.TMPS_ATLAS?.getState().modelId || win.__CURRENT_MODEL_ID;
      const currentId = win.TMPS_ATLAS?.publicId?.(selectedId) || selectedId;
      const id = (trigger.id === 'atlasCompareProfile' && currentId) || pathId;
      const previous = selected.filter(Boolean);
      open(ID.test(id) && !previous.includes(id) ? [id] : previous, trigger);
    });
  });
  const shared = comparisonPair(win.location.search);
  if (shared.length) open(shared);
  return dialog;
}

if (typeof document !== 'undefined') initComparison(document, window);
