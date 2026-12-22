// Linaje teórico de la ficha: de dónde viene el modelo y qué salió de él.
// Recibe los nodos ya resueltos ({ label, id, href, year, authors, image, color,
// why }) y no conoce la biblioteca. Un nodo sin href es una corriente sin ficha.

const VISIBLE = 6;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const byYear = (a, b) => (Number(a.year) || 9999) - (Number(b.year) || 9999);

export function shortAuthors(value) {
  const names = String(value || '').split(';').map(name => name.trim()).filter(Boolean);
  return names.length > 2 ? `${names[0]} et al.` : names.join(', ');
}

// Primero las que tienen ficha, respetando el orden editorial de los datos; una
// vez elegidas, se leen en orden cronológico, con las corrientes sin fecha al final.
export function splitNodes(nodes, limit = VISIBLE) {
  const ranked = [...nodes.filter(node => node.href), ...nodes.filter(node => !node.href)];
  // Un único nodo oculto ocupa menos que el botón que lo anuncia.
  const cut = ranked.length <= limit + 1 ? ranked.length : limit;
  return { main: ranked.slice(0, cut).sort(byYear), rest: ranked.slice(cut).sort(byYear) };
}

const caption = node => [node.year, shortAuthors(node.authors)].filter(Boolean).join(' · ');
const link = (node, className, inner) => node.href
  ? `<a class="${className}" href="${escapeHtml(node.href)}" data-action="open-influence-model" data-id="${escapeHtml(node.id)}">${inner}</a>`
  : `<div class="${className} is-plain">${inner}</div>`;

function row(node, text) {
  const line = caption(node);
  const still = node.image ? `<span class="lin-still"><img src="${escapeHtml(node.image)}" width="640" height="360" alt="" loading="lazy" decoding="async"></span>` : '';
  const why = node.why ? `<details class="lin-why"><summary>${escapeHtml(text.why)}</summary><p>${escapeHtml(node.why)}</p></details>` : '';
  return `<li${node.color ? ` style="--lin-color:${escapeHtml(node.color)}"` : ''}>${link(node, 'lin-node', `<span class="lin-copy"><strong>${escapeHtml(node.label)}</strong>${line ? `<small>${escapeHtml(line)}</small>` : ''}</span>${still}`)}${why}</li>`;
}

function side(nodes, kind, title, text) {
  const { main, rest } = splitNodes(nodes);
  // Fuera de la columna: al desplegarse no arrastra la tarjeta central.
  const more = rest.length ? `<details class="lin-more is-${kind}"><summary>${escapeHtml(text.more(rest.length))}</summary><ul>${rest.map(node => `<li>${link(node, 'lin-extra', `<span>${escapeHtml(node.label)}</span>${node.year ? `<small>${escapeHtml(node.year)}</small>` : ''}`)}</li>`).join('')}</ul></details>` : '';
  return `<section class="lin-side is-${kind}"><h5>${escapeHtml(title)}</h5><ol>${main.map(node => row(node, text)).join('')}</ol></section>${more}`;
}

export function renderLineage({ model, up, down, epistemologies, text }) {
  if (!up.length && !down.length) return '';
  const sides = up.length && down.length ? 'both' : up.length ? 'up' : 'down';
  const line = shortAuthors(model.authors);
  const frames = epistemologies.map(node => link(node, 'lin-frame', escapeHtml(node.label))).join('');
  return `<div class="lin" data-sides="${sides}">
    <svg class="lin-lines" aria-hidden="true"></svg>
    ${up.length ? side(up, 'up', text.up, text) : ''}
    <div class="lin-center">
      <div class="lin-card">${model.image ? `<img src="${escapeHtml(model.image)}" width="1000" height="563" alt="" loading="lazy" decoding="async">` : ''}<div class="lin-card-copy">${model.year ? `<b>${escapeHtml(model.year)}</b>` : ''}<strong>${escapeHtml(model.label)}</strong>${line ? `<small>${escapeHtml(line)}</small>` : ''}</div></div>
      ${frames ? `<div class="lin-frames"><span>${escapeHtml(text.epistemology)}</span>${frames}</div>` : ''}
      ${sides === 'both' ? '' : `<p class="lin-note">${escapeHtml(sides === 'up' ? text.noDown : text.noUp)}</p>`}
    </div>
    ${down.length ? side(down, 'down', text.down, text) : ''}
  </div>`;
}

/* ---- Líneas ---- */

const SVG = 'http://www.w3.org/2000/svg';
const make = (name, attributes) => {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
};
let sequence = 0;

function draw(root, uid) {
  const svg = root.querySelector('.lin-lines'), box = root.getBoundingClientRect();
  svg.replaceChildren();
  // En columna no hay hueco entre los lados y la tarjeta: une el CSS.
  if (!box.width || getComputedStyle(svg).display === 'none') return;
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  const card = root.querySelector('.lin-card').getBoundingClientRect();
  for (const kind of ['up', 'down']) {
    const nodes = [...root.querySelectorAll(`.lin-side.is-${kind} .lin-node`)];
    nodes.forEach((node, index) => {
      const rect = node.getBoundingClientRect(), up = kind === 'up';
      const x = (up ? rect.right + 10 : rect.left - 10) - box.left, y = rect.top + rect.height / 2 - box.top;
      // Las llegadas se reparten por el lado de la tarjeta, en vez de amontonarse.
      const spread = nodes.length > 1 ? index / (nodes.length - 1) - .5 : 0;
      const cx = (up ? card.left : card.right) - box.left;
      const cy = card.top + card.height * (.5 + spread * Math.min(.62, nodes.length * .1)) - box.top;
      const bend = (cx - x) * .5, id = `${uid}-${kind}-${index}`;
      const color = getComputedStyle(node).getPropertyValue('--lin-color').trim() || '#8f8981';
      const gradient = make('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: x, y1: 0, x2: cx, y2: 0 });
      gradient.append(make('stop', { offset: 0, 'stop-color': color }), make('stop', { offset: 1, 'stop-color': color, 'stop-opacity': .3 }));
      const group = make('g', { class: 'lin-line' });
      group.style.setProperty('--lin-order', up ? index : index + 3);
      group.append(gradient,
        make('path', { d: `M${x} ${y}C${x + bend} ${y} ${cx - bend} ${cy} ${cx} ${cy}`, stroke: `url(#${id})`, pathLength: 1 }),
        make('circle', { cx: x, cy: y, r: 2.5, fill: color }));
      svg.append(group);
      node.linLine = group;
    });
  }
}

export function mountLineage(host, data) {
  const html = renderLineage(data);
  // Sin influencias en ninguna dirección, el apartado entero sobra.
  if (!html) { (host.closest('.ed-influences') || host).hidden = true; return; }
  host.innerHTML = html;
  const root = host.firstElementChild, uid = `lin${++sequence}`;
  const redraw = () => draw(root, uid);
  new ResizeObserver(() => requestAnimationFrame(redraw)).observe(root);
  document.fonts?.ready.then(redraw);
  redraw();

  const focus = node => {
    root.classList.toggle('is-tracing', !!node);
    root.querySelectorAll('.lin-line.is-on').forEach(line => line.classList.remove('is-on'));
    node?.linLine?.classList.add('is-on');
  };
  for (const type of ['pointerover', 'focusin']) root.addEventListener(type, event => focus(event.target.closest('.lin-node')));
  for (const type of ['pointerleave', 'focusout']) root.addEventListener(type, () => focus(null));

  if (typeof IntersectionObserver !== 'function') { root.classList.add('is-in'); return; }
  const reveal = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    reveal.disconnect(); root.classList.add('is-in');
  }, { threshold: .15 });
  reveal.observe(root);
}
