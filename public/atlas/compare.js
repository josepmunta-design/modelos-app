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

export function initComparison(doc, win) {
  const buttons = [doc.getElementById('atlasCompareLibrary'), doc.getElementById('atlasCompareProfile')].filter(Boolean);
  if (!buttons.length || typeof win.HTMLDialogElement?.prototype.showModal !== 'function') return;
  const english = doc.documentElement.lang === 'en';
  const base = english ? '/en/models/' : '/modelos/';
  const copy = english ? {
    open: 'Compare', title: 'Compare two models', help: 'Read the public Atlas entries side by side.',
    pick: 'Choose a model', filter: 'Filter by model or author', first: 'First model', second: 'Second model',
    close: 'Close', share: 'Copy link', copied: 'Link copied.', link: 'Comparison link',
    select: 'Choose two different models.', loading: 'Loading models…',
    missing: 'One model in this link is no longer available. Choose another.',
    failed: 'Could not load the models.', retry: 'Try again', empty: 'Not listed on the public profile.',
    author: 'Authors', school: 'School and year', theory: 'Theory of change', ideas: 'Core ideas',
    influences: 'Influences', profile: 'Open profile'
  } : {
    open: 'Comparar', title: 'Comparar dos modelos', help: 'Consulta en paralelo lo que dicen las fichas públicas del Atlas.',
    pick: 'Elige un modelo', filter: 'Filtrar por modelo o autor', first: 'Primer modelo', second: 'Segundo modelo',
    close: 'Cerrar', share: 'Copiar enlace', copied: 'Enlace copiado.', link: 'Enlace de la comparación',
    select: 'Elige dos modelos distintos.', loading: 'Cargando modelos…',
    missing: 'Uno de los modelos del enlace ya no está disponible. Elige otro.',
    failed: 'No se pudieron cargar los modelos.', retry: 'Reintentar', empty: 'No consta en la ficha pública.',
    author: 'Autores', school: 'Escuela y año', theory: 'Teoría del cambio', ideas: 'Ideas fundamentales',
    influences: 'Influencias', profile: 'Abrir ficha'
  };
  const make = (tag, text, cls) => {
    const node = doc.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const button = (text) => {
    const node = make('button', text, 'atlas-compare-button');
    node.type = 'button';
    return node;
  };
  const dialog = make('dialog', '', 'atlas-compare');
  dialog.setAttribute('aria-labelledby', 'atlasCompareTitle');
  const title = make('h2', copy.title);
  title.id = 'atlasCompareTitle';
  const close = button(copy.close);
  const header = make('header', '', 'atlas-compare-header');
  header.append(title, close);
  const help = make('p', copy.help, 'atlas-compare-help');
  const inputs = make('div', '', 'atlas-compare-inputs');
  const result = make('div', '', 'atlas-compare-result');
  const status = make('p', '', 'atlas-compare-status');
  status.setAttribute('role', 'status');
  const actions = make('div', '', 'atlas-compare-actions');
  const share = button(copy.share);
  const retry = button(copy.retry);
  const shareUrl = make('input');
  shareUrl.readOnly = true;
  shareUrl.hidden = true;
  shareUrl.setAttribute('aria-label', copy.link);
  retry.hidden = true;
  share.disabled = true;
  actions.append(share, retry, shareUrl);
  const fields = [copy.first, copy.second].map((label, index) => {
    const field = make('div', '', 'atlas-compare-field');
    const select = make('select');
    select.id = 'atlasCompareModel' + index;
    const caption = make('label', label);
    caption.htmlFor = select.id;
    const filter = make('input');
    filter.type = 'search';
    filter.autocomplete = 'off';
    filter.placeholder = copy.filter;
    filter.setAttribute('aria-label', label + ': ' + copy.filter);
    field.append(caption, filter, select);
    inputs.append(field);
    return { select, filter };
  });
  dialog.append(header, help, inputs, status, result, actions);
  doc.body.append(dialog);

  let catalog;
  let catalogRequest;
  let selected = ['', ''];
  let lastTrigger;
  let openRun = 0;
  let requested = [];
  let unavailable = false;
  const chosen = (id) => catalog?.get(id);
  const setStatus = (message) => { status.textContent = message; };
  const setControls = (disabled) => {
    fields.forEach(({ select, filter }) => { select.disabled = filter.disabled = disabled; });
  };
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
  function options(index) {
    const { select, filter } = fields[index];
    const query = searchable(filter.value).trim().split(/\s+/).filter(Boolean);
    const option = (id, label) => {
      const row = make('option', label);
      row.value = id;
      return row;
    };
    select.replaceChildren(option('', copy.pick));
    for (const [id, model] of catalog ?? []) {
      if (id === selected[1 - index]) continue;
      const haystack = searchable([model.title, model.authors, model.school, id].join(' '));
      if (id !== selected[index] && !query.every(word => haystack.includes(word))) continue;
      select.append(option(id, model.title + (model.authors ? ' · ' + model.authors : '')));
    }
    select.value = selected[index];
  }
  function update() {
    const a = chosen(selected[0]);
    const b = chosen(selected[1]);
    result.replaceChildren();
    share.disabled = !(a && b);
    shareUrl.hidden = true;
    if (!a || !b) {
      setStatus(unavailable ? copy.missing : copy.select);
      return;
    }
    setStatus('');
    const pair = [a, b];
    const heading = make('div', '', 'atlas-compare-columns atlas-compare-models');
    for (const model of pair) {
      const info = make('div');
      const link = make('a', copy.profile + ': ' + model.title);
      link.href = base + encodeURIComponent(model.id);
      info.append(make('h3', model.title), link);
      heading.append(info);
    }
    result.append(heading);
    const rows = [
      [copy.author, m => m.authors],
      [copy.school, m => [m.school, m.year].filter(Boolean).join(' · ')],
      [copy.theory, m => m.theory],
      [copy.ideas, m => m.ideas],
      [copy.influences, m => m.influences]
    ];
    rows.forEach(([label, value]) => {
      const section = make('section', '', 'atlas-compare-row');
      const content = make('div', '', 'atlas-compare-columns');
      for (const model of pair) {
        const cell = make('div', '', 'atlas-compare-cell');
        cell.append(make('h5', model.title, 'atlas-compare-mobile-name'));
        const data = value(model);
        if (Array.isArray(data) && data.length) {
          const list = make('ul');
          data.forEach(item => list.append(make('li', item)));
          cell.append(list);
        } else cell.append(make('p', typeof data === 'string' && data ? data : copy.empty));
        content.append(cell);
      }
      section.append(make('h4', label), content);
      result.append(section);
    });
  }
  async function fill() {
    const run = ++openRun;
    setControls(true);
    retry.hidden = true;
    share.disabled = true;
    shareUrl.hidden = true;
    result.replaceChildren();
    selected = ['', ''];
    fields.forEach(({ filter }, i) => { filter.value = ''; options(i); });
    setStatus(copy.loading);
    try {
      catalog = await load();
      if (run !== openRun || !dialog.open) return;
      unavailable = requested.length === 2 && requested.some(id => !chosen(id));
      selected = [0, 1].map(i => chosen(requested[i]) ? requested[i] : '');
      options(0); options(1);
      setControls(false);
      update();
    } catch {
      if (run !== openRun || !dialog.open) return;
      setStatus(copy.failed);
      retry.hidden = false;
    }
  }
  function open(pair, trigger) {
    requested = pair;
    lastTrigger = trigger;
    if (!dialog.open) dialog.showModal();
    fill();
  }
  for (const [index, { select, filter }] of fields.entries()) {
    filter.addEventListener('input', () => options(index));
    select.addEventListener('change', () => {
      selected[index] = chosen(select.value) && select.value !== selected[1 - index] ? select.value : '';
      unavailable = false;
      options(1 - index);
      update();
    });
  }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    openRun++;
    if (lastTrigger?.isConnected && !lastTrigger.hidden) lastTrigger.focus();
  });
  retry.addEventListener('click', fill);
  share.addEventListener('click', async () => {
    const url = comparisonLink(win.location.origin, base, [...selected]);
    try {
      await win.navigator.clipboard.writeText(url);
      setStatus(copy.copied);
    } catch {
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
      const id = path.startsWith(base) ? path.slice(base.length).replace(/\/$/, '') : '';
      open(ID.test(id) ? [id] : [], trigger);
    });
  });
  const shared = comparisonPair(win.location.search);
  if (shared.length) open(shared);
  return dialog;
}

if (typeof document !== 'undefined') initComparison(document, window);
