import { text, escapeHtml, loadAsset } from '../ui.js';
import { FRONTIER, contrast, devoted, leaning, nearest, offered, orbit, pack, poleAngle, ringLabel, sky, versus } from './affinity-layout.js';
import { LANDMARKS, readSchools, toggleSchool } from './chronology-layout.js';
import { authorsOf, createSchools, firstAuthor, stillSize } from './schools.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ES = document.documentElement.lang !== 'en';
const percent = value => `${Math.round(value * 100)}${ES ? ' ' : ''}%`;
const NAME_FONT = '400 15px "Instrument Serif", Georgia, serif';
const KINDS = {
  process: { label: text('Procesos', 'Processes'), all: text('Todos los procesos', 'All processes'), range: .3, short: ES
    ? { RF: 'cuerpo', RE: 'emociones', AP: 'experiencia', RI: 'uno mismo', N: 'significado', I: 'identidad', AG: 'agencia', R: 'relaciones' }
    : { RF: 'body', RE: 'emotions', AP: 'experience', RI: 'self-relation', N: 'meaning', I: 'identity', AG: 'agency', R: 'relationships' } },
  dimension: { label: text('Dimensiones', 'Dimensions'), all: text('Todas las dimensiones', 'All dimensions'), range: .4, short: ES
    ? { cognicion: 'cognición', afecto: 'afecto', atencion: 'atención', self: 'self', motivacion: 'motivación', conducta_manifiesta: 'conducta', biofisiologico: 'cuerpo', sociocultural: 'contexto' }
    : { cognicion: 'cognition', afecto: 'affect', atencion: 'attention', self: 'self', motivacion: 'motivation', conducta_manifiesta: 'behaviour', biofisiologico: 'body', sociocultural: 'context' } },
};

// Red de afinidades en tres planos, siempre con la misma regla: lo que está cerca
// se parece. El cielo (todos los modelos entre los ocho procesos), un proceso con
// los que más lo trabajan y un modelo con sus afines en órbitas medidas.
export async function createView(host, { library, select, setSchools, travelNetwork }) {
  await Promise.all([loadAsset('/atlas/views/network.css', 'style'), library.stillsReady(), library.loadProfiles()]);
  const schools = createSchools(library);
  host.innerHTML = `
    <div class="net-bar">
      <nav class="net-path" aria-label="${text('Dónde estás', 'Where you are')}"></nav>
      <div class="net-search"><input type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="netResults" placeholder="${text('¿A quién se parece…?', 'Who is it like…?')}" aria-label="${text('Buscar un modelo para ver sus afines', 'Find a model to see its closest ones')}"><ul id="netResults" role="listbox" hidden></ul></div>
      ${schools.picker()}
      <div class="net-switch" role="group" aria-label="${text('Qué se compara', 'What is compared')}">${Object.entries(KINDS).map(([id, kind]) => `<button type="button" data-kind="${id}">${kind.label}</button>`).join('')}</div>
      <button type="button" class="net-full" data-full>${text('Red completa', 'Full network')}</button>
    </div>
    <div class="net-main">
      <div class="net-stage">
        <div class="net-glow" aria-hidden="true"><img alt=""><img alt=""></div>
        <div class="net-sky"><canvas aria-hidden="true"></canvas><p class="net-peek" aria-hidden="true"></p></div>
        <div class="net-poles"></div>
        <div class="net-arrange net-switch" role="group" aria-label="${text('Cómo se colocan', 'How they are placed')}" hidden><button type="button" data-arrange="">${text('Entre escuelas', 'Between schools')}</button><button type="button" data-arrange="axes"></button></div>
        <svg class="net-lines" aria-hidden="true"></svg>
        <div class="net-rings" aria-hidden="true"></div>
        <div class="net-nodes"></div>
        <p class="net-try"></p>
        <p class="net-caption"></p>
      </div>
      <aside class="net-panel" aria-live="polite" hidden></aside>
    </div>`;
  const $ = selector => host.querySelector(selector);
  const main = $('.net-main'), stage = $('.net-stage'), skyHost = $('.net-sky'), canvas = $('canvas'), poles = $('.net-poles'), lines = $('.net-lines'), rings = $('.net-rings');
  const nodesHost = $('.net-nodes'), panel = $('.net-panel'), caption = $('.net-caption'), peek = $('.net-peek'), picker = $('.school-picker'), glow = [...host.querySelectorAll('.net-glow img')];
  const input = $('.net-search input'), results = $('.net-search ul'), arrange = $('.net-arrange'), tryHost = $('.net-try');
  schools.bindPicker(picker);

  const data = new Map();
  function dataFor(kind) {
    if (!data.has(kind)) {
      const { axes, rows } = library.affinity(kind);
      data.set(kind, { axes: axes.map(axis => ({ ...axis, short: KINDS[kind].short[axis.id] })), rows, byId: new Map(rows.map(row => [row.id, row])), sky: sky(kind, rows) });
    }
    return data.get(kind);
  }
  let missing = '', kind = 'process', at = {}, now = null, rows = [], selected = [], pinned = '', outside = false, active = false, signature = '', nodes = new Map(), stars = [], names = [], lit = -1, duel = null, colours = {}, size = { width: 0, height: 0 };

  const still = row => library.stillOf(row.model);
  const photo = (row, big = false) => { const url = still(row); return url ? `<img src="${escapeHtml(big ? stillSize(url, 'm') : url)}" alt="" decoding="async">` : `<b aria-hidden="true">${escapeHtml(firstAuthor(row.model).split(' ').pop() || row.model.label)}</b>`; };
  // El nombre corto. En inglés solo vale si es una sigla o está en el título: los demás siguen en español.
  const brief = model => { const short = String(model.templabel || ''), label = String(model.label || ''); return short && (ES || label.includes(short) || /^[A-Z0-9][A-Z0-9 /–-]*$/.test(short)) ? short : label; };
  // «Terapia cognitiva (depresión)» se queda en «Terapia cognitiva».
  const shortName = model => brief(model).replace(/\s*\([^)]*\)\s*$/, '').replace(/^(.{30}\S*)\s.*$/, '$1…');
  const color = row => library.color(row.model.grupo);
  const visible = row => !selected.length || selected.includes(schools.idOf(row.model.grupo));
  const frontier = () => selected.includes('fronteras') || (at.plane === 'model' && now.byId.get(at.id)?.model.grupo === FRONTIER);
  const pool = () => offered(now.rows.filter(visible), frontier());
  const aside = () => frontier() || selected.length ? '' : `<p class="net-facts net-aside">${text(`Las prácticas controvertidas de «${escapeHtml(schools.nameOf(FRONTIER))}» no se ofrecen aquí. Para verlas, elige esa escuela arriba.`, `The controversial practices under “${escapeHtml(schools.nameOf(FRONTIER))}” are not offered here. To see them, choose that school above.`)}</p>`;
  const small = () => size.width < 700;
  const list = names => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ${text(names.at(-1).match(/^i/i) ? 'e' : 'y', 'and')} ${names.at(-1)}`;
  const lower = value => value.charAt(0).toLowerCase() + value.slice(1);

  // ---- El cielo ----
  const spread = () => small() ? { x: size.width / 2, y: 188, rx: size.width * .4, ry: 132 } : { x: size.width / 2, y: size.height / 2, rx: Math.min(size.width * .4, size.width / 2 - 250) * .82, ry: size.height * .5 - 118 };
  function placeStars() {
    const { x, y, rx, ry } = spread(), before = new Map(stars.map(star => [star.row.id, star]));
    duel = isDuel() ? versus(now.rows.filter(visible), selected, row => schools.idOf(row.model.grupo)) : null;
    stars = now.rows.map(row => { const point = now.sky.get(row.id), old = before.get(row.id); return { row, from: old ? { x: old.x, y: old.y } : { x, y }, x: x + point.x * rx, y: y + point.y * ry, color: color(row), size: 1.7 + (Number(row.model.importance) || 1) * .55, on: visible(row) }; });
    if (duel) placeDuel(); else nameStars();
  }
  // ---- Unas escuelas frente a otras: los polos son ellas ----
  const isDuel = () => at.plane === 'sky' && !at.axes && selected.length > 1 && selected.length < 7;
  const NAME_HEIGHT = 21;
  function placeDuel() {
    const context = canvas.getContext('2d'), two = selected.length === 2, tiny = small();
    context.setTransform(1, 0, 0, 1, 0, 0); context.font = NAME_FONT;
    const gutter = tiny ? 12 : 40, bounds = { left: gutter, right: size.width - gutter, top: two ? tiny ? 146 : 134 : 46, bottom: size.height - (tiny ? 116 : 74) };
    const cy = (bounds.top + bounds.bottom) / 2, half = (bounds.bottom - bounds.top) / 2, cx = (bounds.left + bounds.right) / 2;
    const base = tiny ? 96 : Math.max(124, Math.min(190, size.width * .098)), wide = (bounds.right - bounds.left - base) / 2;
    const reach = two ? { x: wide, y: half * .86 } : { x: Math.min(size.width * .4, size.width / 2 - 150) * .92, y: size.height / 2 - 96 };
    // En tres o más, los rótulos de las escuelas también ocupan sitio.
    const labels = two ? [] : selected.map((_, g) => { const point = poleAt(g, selected.length); return { x: point.x - 100, y: point.y - 50, width: 200, height: 100 }; });
    const room = two ? bounds : { ...bounds, left: 0, right: size.width }, rank = item => Number(item.row.model.importance) || 0;
    const dots = duel.items.map(item => ({ item, x: cx + item.x * reach.x, y: cy + item.y * reach.y })).sort((a, b) => rank(b.item) - rank(a.item));
    // Las fotos no se pisan nunca: si no caben, se apilan mejor, menguan un poco o quedan menos.
    const photos = dots.filter(dot => dot.item.crosses).sort((a, b) => b.item.lean - a.item.lean);
    let card, placed, shown;
    search: for (const quota of [9, 2, 1, 0]) for (const scale of [1, .88, .76, .68]) for (const tight of two ? [false, true] : [false]) {
      card = { width: Math.round(base * scale), height: Math.round(base * scale * .567) };
      shown = photos.filter((dot, i) => photos.slice(0, i).filter(other => other.item.group === dot.item.group).length < quota).sort((a, b) => a.y - b.y);
      placed = pack([...labels, ...shown.map(dot => ({ x: dot.x - card.width / 2, y: tight ? room.top : dot.y - card.height / 2, width: card.width, height: card.height + 24 }))], room, two);
      if (placed.slice(labels.length).every(spot => spot.fits)) break search;
    }
    duel.place = { cx, wide, bounds, card };
    const cards = placed.slice(labels.length), order = [...shown.map(dot => dot.item), ...dots.map(dot => dot.item).filter(item => !shown.some(dot => dot.item === item))];
    for (const item of duel.items) item.crosses = shown.some(dot => dot.item === item);
    const fixed = [...labels, ...cards.map(({ x, y }) => ({ x, y, width: card.width, height: card.height + 24 }))];
    const boxes = [...cards.map(({ x, y }) => ({ x, y })), ...dots.filter(({ item }) => !item.crosses).map(({ item, x, y }) => {
      const label = shortName(item.row.model), width = Math.ceil(context.measureText(label).width) + 18;
      return { x: x - 7, alt: x - width + 7, y: y - NAME_HEIGHT / 2, width, height: NAME_HEIGHT, label };
    })];
    const spots = [...cards, ...pack([...fixed, ...boxes.slice(cards.length)], room, two).slice(fixed.length)], byId = new Map(stars.map(star => [star.row.id, star]));
    names = [];
    order.forEach((item, i) => {
      const star = byId.get(item.row.id), box = boxes[i], spot = spots[i];
      star.size = 3.4; star.crosses = item.crosses;
      if (item.crosses) { item.at = { x: spot.x + card.width / 2, y: spot.y + card.height / 2 }; Object.assign(star, item.at); return; }
      star.x = spot.flip ? spot.x + box.width - 7 : spot.x + 7; star.y = spot.y + NAME_HEIGHT / 2;
      if (spot.fits) names.push({ star, label: box.label, x: spot.flip ? spot.x + 2 : spot.x + 16, y: star.y, width: box.width - 14 });
    });
  }
  function drawDuel() {
    const two = selected.length === 2, { cx, wide, card } = duel.place;
    const name = id => schools.nameOf(schools.available(now.rows.map(row => row.model)).find(school => school.id === id).grupo);
    const tint = g => color(duel.items.find(item => item.group === g).row);
    const keep = new Set();
    for (const item of duel.items.filter(entry => entry.crosses)) {
      keep.add(item.row.id);
      place(item.row, 'orbit', { ...item.at, ...card, note: item.why >= 0 ? `${text('más', 'more')} ${now.axes[item.why].short}` : '' });
    }
    clearNodes(keep);
    poles.innerHTML = selected.map((id, g) => {
      const point = two ? null : poleAt(g, selected.length), traits = duel.traits[g].map(i => now.axes[i].short);
      return `<div class="net-side${two ? g ? ' is-right' : ' is-left' : ' is-around'}" style="--schoolColor:${tint(g)}${point ? `;--x:${point.x}px;--y:${point.y}px` : ''}"><strong>${escapeHtml(name(id))}</strong>${traits.length ? `<small>${text('más', 'more')} ${escapeHtml(list(traits))}</small>` : ''}</div>`;
    }).join('') + (two ? `<p class="net-even" style="--x:${cx}px">${text('igual de cerca de las dos', 'equally close to both')}</p>` : '');
    lines.innerHTML = two ? `<defs>${[0, 1].map(g => `<linearGradient id="netSide${g}" x1="${g}" x2="${1 - g}"><stop stop-color="${tint(g)}" stop-opacity=".2"/><stop offset="1" stop-color="${tint(g)}" stop-opacity="0"/></linearGradient>`).join('')}</defs>
      <rect width="${cx}" height="100%" fill="url(#netSide0)"/><rect x="${cx}" width="${size.width - cx}" height="100%" fill="url(#netSide1)"/><path class="net-middle" d="M${cx} ${small() ? 140 : 128}V${duel.place.bounds.bottom}"/>` : '';
    // La media de cada escuela, en su sitio exacto del eje.
    rings.innerHTML = two ? [-.5, .5].map((t, g) => `<i class="net-mean" style="--x:${cx + t / duel.reach * wide}px;--y:${small() ? 126 : 100}px;--schoolColor:${tint(g)}">${.5 / duel.reach * wide < 155 ? '' : `${ES ? `media de ${escapeHtml(name(selected[g]))}` : `${escapeHtml(name(selected[g]))} average`}`}</i>`).join('') : '';
  }

  // Los nombres que orientan: primero las obras de referencia. Solo se escribe el que cabe.
  function nameStars() {
    const context = canvas.getContext('2d'), taken = [];
    names = [];
    context.setTransform(1, 0, 0, 1, 0, 0); context.font = NAME_FONT;
    const hits = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    const known = star => (LANDMARKS.has(star.row.id) ? 10 : 0) + (Number(star.row.model.importance) || 0);
    const crowd = stars.filter(star => star.on), limit = small() ? 6 : selected.length ? 40 : 16;
    for (const star of crowd.filter(star => known(star) >= (selected.length ? 0 : 10)).sort((a, b) => known(b) - known(a))) {
      if (names.length === limit) break;
      const label = shortName(star.row.model), width = context.measureText(label).width + 6, gap = star.size + 5;
      const spots = [[gap, -9], [-gap - width, -9], [-width / 2, gap], [-width / 2, -gap - 18]].map(([x, y]) => ({ x: star.x + x, y: star.y + y, width, height: 18 }))
        .filter(box => box.x > 4 && box.x + width < size.width - 4 && !taken.some(other => hits(box, other)))
        .map(box => ({ ...box, cost: stars.filter(other => other !== star && other.on && other.x > box.x - 3 && other.x < box.x + width + 3 && other.y > box.y - 3 && other.y < box.y + 21).length }))
        .sort((a, b) => a.cost - b.cost);
      if (!spots.length || spots[0].cost > 1) continue;
      taken.push(spots[0]); names.push({ star, label, x: spots[0].x + 3, y: spots[0].y + 9 });
    }
  }
  function paint(grown = 1) {
    const scale = Math.min(devicePixelRatio || 1, 2), context = canvas.getContext('2d'), { x: cx, y: cy } = spread();
    const wide = Math.round(size.width * scale), high = Math.round(size.height * scale);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    context.setTransform(scale, 0, 0, scale, 0, 0); context.clearRect(0, 0, size.width, size.height);
    const pole = lit >= 0 ? poleAt(lit) : null;
    for (const star of stars) {
      if (duel && (!star.on || star.crosses)) continue;
      const x = star.from.x + (star.x - star.from.x) * grown, y = star.from.y + (star.y - star.from.y) * grown, weight = lit >= 0 ? shareWeight(star.row, lit) : 0;
      const strong = lit >= 0 && weight >= .62 && star.on, alpha = !star.on ? .1 : lit < 0 ? .86 : strong ? 1 : .16, radius = star.size * (strong ? 1.5 : 1);
      if (pole && strong) {
        context.globalAlpha = .05 + weight * .2; context.strokeStyle = star.color; context.lineWidth = .4 + weight;
        context.beginPath(); context.moveTo(pole.x, pole.y); context.quadraticCurveTo((pole.x + x) / 2 + (cy - y) * .08, (pole.y + y) / 2 + (x - cx) * .08, x, y); context.stroke();
      }
      const halo = context.createRadialGradient(x, y, 0, x, y, radius * 5.5);
      halo.addColorStop(0, star.color); halo.addColorStop(.3, `${star.color}55`); halo.addColorStop(1, `${star.color}00`);
      context.globalAlpha = alpha * .62; context.fillStyle = halo; context.beginPath(); context.arc(x, y, radius * 5.5, 0, 7); context.fill();
      context.globalAlpha = alpha; context.fillStyle = star.color; context.beginPath(); context.arc(x, y, radius, 0, 7); context.fill();
      context.globalAlpha = alpha * .8; context.fillStyle = '#fff'; context.beginPath(); context.arc(x, y, radius * .42, 0, 7); context.fill();
    }
    context.font = NAME_FONT; context.textBaseline = 'middle'; context.lineJoin = 'round'; context.lineWidth = 4;
    const ink = getComputedStyle(host), dark = ink.getPropertyValue('--atlas-bg').trim() || '#08070a', light = ink.getPropertyValue('--atlas-ink').trim() || '#f5efe6';
    for (const { star, label, x, y } of at.plane === 'sky' ? names : []) {
      context.globalAlpha = Math.max(0, grown * 4 - 3) * (lit < 0 || shareWeight(star.row, lit) >= .62 ? 1 : .2);
      context.strokeStyle = dark; context.strokeText(label, x, y); context.fillStyle = light; context.fillText(label, x, y);
    }
    context.globalAlpha = 1;
  }
  // De 0 a 1, cuánto lo trabaja. En dimensiones, un tercio del peso ya es mucho.
  const shareWeight = (row, index) => kind === 'dimension' ? Math.min(1, row.values[index] * 3) : row.values[index] / 4;
  let growth = 0;
  function unfold() {
    cancelAnimationFrame(growth);
    if (calm.matches) return paint();
    const start = performance.now();
    const step = time => { const t = Math.min(1, (time - start) / 1300); paint(1 - (1 - t) ** 4); if (t < 1) growth = requestAnimationFrame(step); };
    growth = requestAnimationFrame(step);
  }
  function poleAt(index, total = now.axes.length) {
    const { x, y } = duel && small() ? { x: size.width / 2, y: size.height / 2 - 20 } : spread(), angle = poleAngle(index, total);
    if (duel && small()) return { x: x + Math.cos(angle) * size.width * .3, y: y + Math.sin(angle) * (size.height / 2 - 90) };
    if (small()) return { x: x + Math.cos(angle) * size.width * .39, y: y + Math.sin(angle) * 158 };
    return { x: x + Math.cos(angle) * Math.min(size.width * .4, size.width / 2 - 150), y: y + Math.sin(angle) * (size.height / 2 - 78) };
  }
  function drawPoles() {
    const shown = pool();
    poles.innerHTML = now.axes.map((axis, index) => {
      const found = devoted(kind, index, shown), point = poleAt(index);
      return `<button type="button" class="net-pole" data-zone="${axis.id}" data-index="${index}" style="--x:${point.x}px;--y:${point.y}px"${found.length ? '' : ' disabled'}><span class="net-strip" aria-hidden="true">${found.filter(({ row }) => still(row)).slice(0, 3).map(({ row }) => `<i>${photo(row)}</i>`).join('')}</span><strong>${escapeHtml(axis.name)}</strong><small>${found.length} ${found.length === 1 ? text('modelo', 'model') : text('modelos', 'models')}</small></button>`;
    }).join('') + (small() ? now.axes.map((axis, index) => { const point = poleAt(index); return `<span class="net-tag" style="--x:${point.x}px;--y:${point.y}px" aria-hidden="true">${escapeHtml(axis.short)}</span>`; }).join('') : '');
  }
  function light(index) {
    if (index === lit) return;
    lit = index;
    poles.querySelectorAll('.net-pole').forEach(pole => pole.classList.toggle('is-lit', Number(pole.dataset.index) === index));
    host.classList.toggle('has-lit', index >= 0);
    paint();
  }
  // Mientras nadie toca nada, los procesos se van encendiendo: se ve qué significa el sitio.
  let tour = 0, toured = false;
  function startTour() {
    clearInterval(tour);
    if (toured || selected.length || calm.matches || !active || at.plane !== 'sky' || duel) return;
    let index = 0;
    tour = setInterval(() => { if (document.hidden) return; light(index); index = (index + 1) % now.axes.length; }, 2600);
  }
  const stopTour = () => { if (toured) return; toured = true; clearInterval(tour); light(-1); };

  // ---- Las órbitas ----
  // El mismo elemento viaja de un plano a otro; los nuevos salen de su punto en el cielo.
  function place(row, role, { x, y, width, height, badge = '', note = '' }) {
    let node = nodes.get(row.id);
    const fresh = !node;
    if (fresh) {
      node = document.createElement('button');
      node.type = 'button'; node.dataset.id = row.id;
      const from = stars.find(star => star.row.id === row.id) || { x, y };
      node.style.cssText = `--x:${from.x}px;--y:${from.y}px;--w:${width}px;--h:${height}px;--schoolColor:${color(row)}`;
      node.className = 'net-node is-away'; nodes.set(row.id, node); nodesHost.append(node);
    }
    node.innerHTML = `<span class="net-photo">${photo(row, role === 'centre')}</span><span class="net-name">${badge ? `<small>${badge}</small>` : ''}<strong>${escapeHtml(brief(row.model))}</strong></span>${note ? `<em>${escapeHtml(note)}</em>` : ''}`;
    if (fresh) node.getBoundingClientRect();
    node.style.setProperty('--x', `${x}px`); node.style.setProperty('--y', `${y}px`); node.style.setProperty('--w', `${width}px`); node.style.setProperty('--h', `${height}px`);
    node.className = `net-node is-${role}`;
    node.title = row.model.label; node.setAttribute('aria-label', [row.model.label, badge, note].filter(Boolean).join(', '));
    return node;
  }
  function clearNodes(keep = new Set()) {
    for (const [id, node] of nodes) {
      if (keep.has(id)) continue;
      const home = stars.find(star => star.row.id === id);
      if (home) { node.style.setProperty('--x', `${home.x}px`); node.style.setProperty('--y', `${home.y}px`); }
      node.className = 'net-node is-away'; node.tabIndex = -1; nodes.delete(id);
      setTimeout(() => node.remove(), calm.matches ? 0 : 700);
    }
  }
  function drawOrbits(centre, items, { rangeAt, marks }) {
    const wide = main.classList.contains('has-panel') && !small() && !matchMedia('(max-width: 980px)').matches ? panel.offsetWidth : 0;
    const area = { width: size.width - wide, height: size.height - (small() ? 74 : 56) };
    const roomy = area.width > 1150 && area.height > 740, photo = Math.round(Math.max(146, Math.min(240, area.width * .15, area.height * .24)));
    const node = small() ? { width: 92, height: 56 } : { width: photo, height: Math.round(photo * .567) };
    const middle = !centre.row ? { width: small() ? 116 : roomy ? 230 : 190, height: small() ? 54 : 76 } : small() ? { width: 102, height: 60 } : { width: Math.round(photo * 1.5), height: Math.round(photo * .845) };
    // El rótulo de la diferencia cuelga de la foto: cuenta como parte de ella.
    const box = { width: node.width, height: node.height + 20 };
    let layout, count = Math.min(items.length, small() ? 8 : 13);
    do { layout = orbit(items.slice(0, count).map(item => ({ t: rangeAt(item.value), angle: item.angle })), { ...area, node: box, centre: middle }); }
    while (layout.placed.some(point => point.cost > 0) && --count > 5);
    const cx = area.width / 2, cy = area.height / 2 + 6, keep = new Set();
    if (centre.row) { keep.add(centre.row.id); place(centre.row, 'centre', { x: cx, y: cy, ...middle }); }
    items.slice(0, count).forEach((item, i) => {
      keep.add(item.row.id);
      place(item.row, 'orbit', { x: cx + layout.placed[i].x, y: cy + layout.placed[i].y - 10, ...node, badge: percent(item.value), note: item.note });
    });
    clearNodes(keep);
    lines.innerHTML = `<g>${marks.map(mark => { const reach = layout.reach(rangeAt(mark)); return `<ellipse cx="${cx}" cy="${cy}" rx="${layout.rx * reach}" ry="${layout.ry * reach}"/>`; }).join('')}</g>${items.slice(0, count).map((item, i) => `<line x1="${cx}" y1="${cy}" x2="${cx + layout.placed[i].x}" y2="${cy + layout.placed[i].y - 10}" pathLength="1" data-line="${escapeHtml(item.row.id)}" style="stroke:${color(item.row)};--i:${i};--width:${(1 + (1 - rangeAt(item.value)) * 2.4).toFixed(2)}"/>`).join('')}`;
    const taken = [];
    rings.innerHTML = marks.map(mark => { const point = ringLabel(layout, rangeAt(mark), box, taken); taken.push(point); return `<span style="--x:${cx + point.x}px;--y:${cy + point.y}px">${percent(mark)}</span>`; }).join('');
    stage.style.setProperty('--cx', `${cx}px`); stage.style.setProperty('--cy', `${cy}px`); stage.style.setProperty('--free', `${wide}px`);
    return { count, cx, cy, middle };
  }

  // ---- Panel: por qué están cerca ----
  const facts = row => [authorsOf(row.model), row.model.year].filter(Boolean).join(' · ');
  const level = value => kind === 'dimension' ? Math.min(1, value / .4) : value / 4;
  const reading = value => kind === 'dimension' ? percent(value) : library.levelName(value > 0 ? Math.max(1, Math.round(value)) : 0);
  const bars = (a, b) => `<ul class="net-bars${b ? ' is-pair' : ''}">${now.axes.map((axis, i) => `<li><span>${escapeHtml(axis.name)}</span><i style="--v:${level(a.values[i])}" title="${escapeHtml(`${a.model.label}: ${reading(a.values[i])}`)}"></i>${b ? `<i style="--v:${level(b.values[i])}" title="${escapeHtml(`${b.model.label}: ${reading(b.values[i])}`)}"></i>` : ''}<span class="visually-hidden">${escapeHtml([a, b].filter(Boolean).map(row => `${row.model.label}: ${reading(row.values[i])}`).join('; '))}</span></li>`).join('')}</ul>`;
  const button = (action, id, label) => `<button type="button" data-action="${action}" data-target="${escapeHtml(id)}">${label}</button>`;
  function panelModel(focus, items) {
    const item = items.find(entry => entry.row.id === pinned);
    if (item) {
      const { shared, apart } = contrast(kind, focus.values, item.row.values), names = indexes => list(indexes.map(i => lower(now.axes[i].name)));
      const more = apart.filter(i => item.row.values[i] > focus.values[i]), less = apart.filter(i => item.row.values[i] < focus.values[i]), other = escapeHtml(brief(item.row.model));
      return `<div class="net-why" style="--schoolColor:${color(item.row)}"><p class="net-score">${percent(item.value)}<span>${kind === 'dimension' ? text('de coincidencia en dimensiones', 'match across dimensions') : text('de coincidencia en procesos', 'match across processes')}</span></p>
        <h2>${other}</h2><p class="net-facts">${escapeHtml(schools.nameOf(item.row.model.grupo))} · ${escapeHtml(facts(item.row))}</p>
        <p class="net-reason">${shared.length ? text(`Los dos trabajan a fondo: ${names(shared)}. `, `Both work deeply on: ${names(shared)}. `) : ''}${more.length ? text(`Este insiste más en: ${names(more)}. `, `This one puts more into: ${names(more)}. `) : ''}${less.length ? text(`Insiste menos en: ${names(less)}.`, `And less into: ${names(less)}.`) : ''}</p>
        <div class="net-actions">${button('centre', item.row.id, text('Ponerlo en el centro', 'Put it at the centre'))}${button('open', item.row.id, text('Abrir ficha', 'Open profile'))}${button('compare', item.row.id, text('Comparar', 'Compare'))}</div>
        <p class="net-legend"><b></b>${escapeHtml(brief(focus.model))}<b></b>${other}</p>${bars(focus, item.row)}</div>`;
    }
    return `<div style="--schoolColor:${color(focus)}"><p class="net-facts">${escapeHtml(schools.nameOf(focus.model.grupo))} · ${escapeHtml(facts(focus))}</p><h2>${escapeHtml(focus.model.label)}</h2>
      <p class="net-reason">${text('Toca una foto para ver en qué se parecen.', 'Select a photo to see what they share.')}</p>
      <div class="net-actions">${button('open', focus.id, text('Abrir ficha', 'Open profile'))}<label><input type="checkbox" data-outside${outside ? ' checked' : ''}> ${text('Solo de otras escuelas', 'Other schools only')}</label></div>
      <h3>${kind === 'dimension' ? text('Dónde pone el peso', 'Where it puts its weight') : text('Cuánto trabaja cada proceso', 'How much it works on each process')}</h3>${bars(focus)}${aside()}</div>`;
  }
  function panelZone(axis, found, count) {
    const rest = found.slice(count);
    return `<div><p class="net-facts">${kind === 'dimension' ? text('Dimensión de cambio', 'Dimension of change') : text('Proceso de cambio', 'Process of change')}</p><h2>${escapeHtml(axis.name)}</h2><p class="net-reason">${escapeHtml(axis.description)}</p>
      ${rest.length ? `<h3>${text(`Otros ${rest.length} que lo trabajan a fondo`, `${rest.length} more that work on it deeply`)}</h3><ul class="net-rest">${rest.map(({ row, value }) => `<li><button type="button" data-action="centre" data-target="${escapeHtml(row.id)}" style="--schoolColor:${color(row)}">${escapeHtml(brief(row.model))} <small>${percent(value)}</small></button></li>`).join('')}</ul>` : ''}${aside()}</div>`;
  }

  // ---- Los tres planos ----
  const planeOf = net => { const [plane, ...id] = String(net || '').split(':'); return ['zone', 'model'].includes(plane) && id.length ? { plane, id: id.join(':') } : { plane: 'sky', axes: plane === 'axes' }; };
  let lamp = 0;
  async function ambient(row) {
    const url = row && still(row);
    if (!url) { glow.forEach(image => image.classList.remove('is-on')); return; }
    const next = glow[1 - lamp];
    next.src = url; await next.decode().catch(() => {});
    lamp = 1 - lamp; glow[lamp].classList.add('is-on'); glow[1 - lamp].classList.remove('is-on');
  }
  // La invitación a comparar escuelas, con un par que se entiende a la primera.
  function tryPair() {
    const pair = ['sistemico', 'constructivista'], known = schools.available(now.rows.map(row => row.model));
    if (selected.length || !pair.every(id => known.some(school => school.id === id))) return '';
    return `<button type="button" data-pair="${pair}"><span>${text('Compara dos escuelas', 'Compare two schools')}</span> ${escapeHtml(list(pair.map(id => schools.nameOf(known.find(school => school.id === id).grupo))))}</button>`;
  }
  function draw({ fresh = true } = {}) {
    if (!stage.clientWidth || !now) return;
    const orbits = at.plane !== 'sky';
    main.classList.toggle('has-panel', orbits); panel.hidden = !orbits; host.dataset.plane = isDuel() ? 'versus' : at.plane;
    tryHost.innerHTML = '';
    arrange.hidden = orbits || selected.length < 2 || selected.length > 6;
    arrange.classList.toggle('is-side', selected.length !== 2);
    arrange.querySelectorAll('button').forEach(item => { item.setAttribute('aria-pressed', String(!!item.dataset.arrange === !!at.axes)); if (item.dataset.arrange) item.textContent = kind === 'dimension' ? text('Entre dimensiones', 'Between dimensions') : text('Entre procesos', 'Between processes'); });
    size = { width: stage.clientWidth, height: stage.clientHeight };
    placeStars();
    path();
    poles.inert = orbits;
    if (duel) {
      clearInterval(tour); lit = -1; host.classList.remove('has-lit'); poles.inert = false;
      skyHost.style.transform = ''; ambient(null); drawDuel();
      caption.innerHTML = selected.length === 2
        ? text('<b>Más a un lado, más se parece a esa escuela.</b> Con foto, los que más se acercan a la otra y lo que los acerca. Arriba o abajo no cuenta: solo junta a los parecidos.', '<b>The further to one side, the more like that school.</b> With a photo, those that come closest to the other one, and what brings them closer. Up or down does not count: it just groups similar ones.')
        : text('<b>Más cerca de una escuela, más se parece a ella.</b> Con foto, los de cada escuela que más se acercan a otra y lo que los acerca.', '<b>The closer to a school, the more like it.</b> With a photo, those from each school that come closest to another, and what brings them closer.');
      if (fresh) unfold(); else paint();
      return;
    }
    if (!orbits) {
      clearNodes(); lines.innerHTML = ''; rings.innerHTML = '';
      skyHost.style.transform = ''; ambient(null);
      caption.innerHTML = text(`Cada punto es un modelo: <b>cuanto más cerca de ${kind === 'dimension' ? 'una dimensión' : 'un proceso'}, más ${kind === 'dimension' ? 'pesa en él' : 'lo trabaja'}</b>. En el centro quedan los que reparten el trabajo.`, `Each dot is a model: <b>the closer to ${kind === 'dimension' ? 'a dimension' : 'a process'}, the more it works on it</b>. In the middle, those that spread their work.`);
      tryHost.innerHTML = tryPair();
      if (missing) caption.innerHTML = `<b>${escapeHtml(text(`«${missing}» todavía no tiene perfil: no se puede situar entre los demás.`, `“${missing}” has no profile yet, so it cannot be placed among the others.`))}</b>`;
      drawPoles();
      if (fresh) unfold(); else paint();
      startTour();
      return;
    }
    clearInterval(tour); lit = -1; host.classList.remove('has-lit'); peek.classList.remove('is-on'); cancelAnimationFrame(growth); paint();
    let result, centreStar;
    if (at.plane === 'zone') {
      const index = now.axes.findIndex(axis => axis.id === at.id), axis = now.axes[index], found = devoted(kind, index, pool());
      const mean = now.axes.map((_, i) => now.rows.reduce((sum, row) => sum + row.values[i], 0) / now.rows.length);
      const items = found.map(({ row, value }) => {
        const second = row.values.reduce((best, score, i) => i !== index && score > (best < 0 ? 0 : row.values[best]) ? i : best, -1);
        return { row, value, angle: leaning(mean, row.values, index) ?? 0, note: second < 0 ? '' : `${text('con', 'with')} ${now.axes[second].short}` };
      });
      const top = items.slice(0, small() ? 8 : 13).map(item => item.value), high = Math.max(...top, 0), low = Math.min(...top, 1), room = Math.max(.04, high - low) * .12;
      const step = high - low > .3 ? .2 : high - low > .12 ? .1 : .05, marks = [];
      for (let mark = Math.floor((high + 1e-6) / step) * step; mark >= low - 1e-6 && marks.length < 3; mark -= step) marks.push(mark);
      panel.innerHTML = panelZone(axis, found, 0);
      result = drawOrbits({}, items, { rangeAt: value => (high + room - value) / Math.max(.01, high - low + room * 2), marks });
      panel.innerHTML = panelZone(axis, found, result.count);
      poles.innerHTML = `<div class="net-sun" style="--x:${result.cx}px;--y:${result.cy}px;--w:${result.middle.width}px"><strong>${escapeHtml(axis.name)}</strong><small>${found.length} ${text('modelos', 'models')}</small></div>`;
      caption.innerHTML = text(`<b>Más cerca del centro, más parte de su trabajo</b> le dedica cada modelo. Debajo, con qué más lo combina.`, `<b>The closer to the centre, the larger the share of its work</b> each model gives it. Below, what it is combined with.`);
      centreStar = poleAt(index); ambient(items[0]?.row);
    } else {
      const focus = now.byId.get(at.id);
      const near = nearest(kind, focus, pool().filter(row => (!outside || row.model.grupo !== focus.model.grupo)), 13).map(({ row, value }) => {
        const extra = row.values.reduce((best, score, i) => score - focus.values[i] > row.values[best] - focus.values[best] ? i : best, 0), gap = row.values[extra] - focus.values[extra];
        return { row, value, angle: leaning(focus.values, row.values) ?? 0, note: gap >= (kind === 'dimension' ? .05 : .75) ? `${text('más', 'more')} ${now.axes[extra].short}` : '' };
      });
      if (!near.some(item => item.row.id === pinned)) pinned = '';
      panel.innerHTML = panelModel(focus, near);
      const range = KINDS[kind].range;
      result = drawOrbits({ row: focus }, near, { rangeAt: value => (1 - value) / range, marks: [.9, .8, ...(kind === 'dimension' ? [.7] : [])] });
      poles.innerHTML = '';
      caption.innerHTML = text(`<b>Más cerca del centro, más se parecen.</b> El ${percent(1)} serían dos perfiles idénticos en ${kind === 'dimension' ? 'las ocho dimensiones' : 'los ocho procesos'}. Debajo, lo que cada uno trabaja más que el del centro.`, `<b>The closer to the centre, the more alike.</b> ${percent(1)} would be two identical profiles across the eight ${kind === 'dimension' ? 'dimensions' : 'processes'}. Below, what each one does more than the one at the centre.`);
      centreStar = stars.find(star => star.row === focus); ambient(focus);
      pins();
    }
    // La cámara se acerca al punto del cielo que se ha elegido.
    skyHost.style.transformOrigin = `${centreStar.x}px ${centreStar.y}px`;
    skyHost.style.transform = `translate(${(result.cx - centreStar.x).toFixed(1)}px, ${(result.cy - centreStar.y).toFixed(1)}px) scale(2.4)`;
  }
  function pins() {
    nodesHost.classList.toggle('has-pin', !!pinned); lines.classList.toggle('has-pin', !!pinned);
    for (const [id, node] of nodes) { node.classList.toggle('is-pinned', id === pinned); if (id !== at.id) node.setAttribute('aria-pressed', String(id === pinned)); else node.removeAttribute('aria-pressed'); }
    lines.querySelectorAll('[data-line]').forEach(line => line.classList.toggle('is-pinned', line.dataset.line === pinned));
  }
  function path() {
    const axis = at.plane === 'zone' && now.axes.find(item => item.id === at.id), focus = at.plane === 'model' && now.byId.get(at.id);
    const here = axis ? axis.name : focus ? brief(focus.model) : '';
    $('.net-path').innerHTML = here ? `<button type="button" data-net="">${selected.length > 1 && selected.length < 7 ? text('Entre escuelas', 'Between schools') : KINDS[kind].all}</button><span aria-current="page">${escapeHtml(here)}</span>` : isDuel() ? `<button type="button" data-school="">${text('Todas las escuelas', 'All schools')}</button><span aria-current="page">${text('Escuelas frente a frente', 'Schools face to face')}</span>` : `<span aria-current="page">${KINDS[kind].all}</span>`;
    host.querySelectorAll('[data-kind]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.kind === kind)));
  }

  // ---- Elegir ----
  const go = (net, by = kind) => { toured = true; clearInterval(tour); travelNetwork(net, by === 'dimension' ? 'dimension' : ''); };
  host.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    const { kind: by, zone, net, school, action, id, pair, arrange: how } = target.dataset;
    if (by) go(at.plane === 'model' ? `model:${at.id}` : at.axes ? 'axes' : '', by);
    else if (pair) setSchools(pair);
    else if (how !== undefined) go(how);
    else if (zone) go(`zone:${zone}`);
    else if (net !== undefined) go(net);
    else if (target.matches('[data-full]')) travelNetwork('full', kind === 'dimension' ? 'dimension' : '');
    else if (school !== undefined) { const available = schools.available(now.rows.map(row => row.model)).map(item => item.id); setSchools(toggleSchool(selected, school, available).join()); }
    else if (action === 'centre') go(`model:${target.dataset.target}`);
    else if (action === 'open') { const node = nodes.get(target.dataset.target); select(target.dataset.target, null, node?.querySelector('img')); }
    else if (action === 'compare') document.dispatchEvent(new CustomEvent('atlas:compare', { detail: { pair: [library.publicId(at.id), library.publicId(target.dataset.target)], trigger: target } }));
    else if (target.matches('.net-node')) {
      if (at.plane !== 'model' || id === pinned) go(`model:${id}`);
      else {
        // La primera pulsación explica; la segunda sobre la misma foto la lleva al centro.
        pinned = id === at.id ? '' : id; draw({ fresh: false });
        if (pinned && matchMedia('(max-width: 980px)').matches) panel.scrollIntoView({ block: 'end', behavior: calm.matches ? 'auto' : 'smooth' });
      }
    }
  });
  host.addEventListener('change', event => { if (event.target.matches('[data-outside]')) { outside = event.target.checked; draw({ fresh: false }); panel.querySelector('[data-outside]')?.focus(); } });
  host.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || at.plane === 'sky' || event.defaultPrevented) return;
    event.stopPropagation();
    if (pinned) { const node = nodes.get(pinned); pinned = ''; draw({ fresh: false }); node?.focus(); } else go('');
  });
  for (const type of ['pointerover', 'focusin']) poles.addEventListener(type, event => { const pole = event.target.closest('.net-pole'); if (pole) { stopTour(); light(Number(pole.dataset.index)); } });
  for (const type of ['pointerleave', 'focusout']) poles.addEventListener(type, () => light(-1));
  poles.addEventListener('pointerout', event => { if (event.target.closest('.net-pole') && !event.relatedTarget?.closest?.('.net-pole')) light(-1); });
  // Un punto del cielo dice quién es al acercarse; al pulsarlo pasa al centro.
  const starAt = event => {
    if (at.plane !== 'sky') return null;
    const box = canvas.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
    let best = null, reach = event.pointerType === 'touch' ? 24 : 15;
    for (const star of stars) { const d = Math.hypot(star.x - x, star.y - y); if (star.on && !star.crosses && d < reach) { reach = d; best = star; } }
    // El nombre escrito también es el modelo.
    return best || (duel && names.find(name => x > name.x - 4 && x < name.x + name.width && Math.abs(y - name.y) < 11)?.star) || null;
  };
  let hovered = null;
  skyHost.addEventListener('pointermove', event => {
    const star = starAt(event);
    if (star === hovered) return;
    hovered = star; canvas.style.cursor = star ? 'pointer' : '';
    peek.classList.toggle('is-on', !!star);
    if (!star) return;
    stopTour();
    peek.style.setProperty('--x', `${Math.max(120, Math.min(size.width - 120, star.x))}px`); peek.style.setProperty('--y', `${star.y}px`); peek.style.setProperty('--schoolColor', star.color);
    peek.classList.toggle('is-below', star.y < 250);
    peek.innerHTML = `${still(star.row) ? photo(star.row) : ''}<strong>${escapeHtml(star.row.model.label)}</strong><small>${escapeHtml(schools.nameOf(star.row.model.grupo))} · ${escapeHtml(facts(star.row))}</small>`;
  });
  skyHost.addEventListener('pointerleave', () => { hovered = null; peek.classList.remove('is-on'); });
  skyHost.addEventListener('click', event => { const star = starAt(event); if (star) go(`model:${star.row.id}`); });

  // ---- Buscar ----
  let found = [], option = -1;
  function showResults() {
    const query = input.value.trim();
    found = query ? library.search(query).filter(model => now.byId.has(String(model.id))).slice(0, 8) : [];
    option = found.length ? 0 : -1;
    results.hidden = !query; input.setAttribute('aria-expanded', String(!!query));
    results.innerHTML = found.map((model, i) => `<li role="option" id="netOption${i}" data-id="${escapeHtml(model.id)}" aria-selected="${i === option}" style="--schoolColor:${escapeHtml(library.color(model.grupo))}"><strong>${escapeHtml(model.label)}</strong><small>${escapeHtml([firstAuthor(model), model.year].filter(Boolean).join(' · '))}</small></li>`).join('')
      || `<li class="is-none">${text('Ningún modelo con perfil coincide.', 'No model with a profile matches.')}</li>`;
    if (option >= 0) input.setAttribute('aria-activedescendant', 'netOption0'); else input.removeAttribute('aria-activedescendant');
  }
  const closeResults = () => { results.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const choose = id => { input.value = ''; closeResults(); input.blur(); go(`model:${id}`); };
  input.addEventListener('input', showResults);
  input.addEventListener('focus', () => { stopTour(); if (input.value.trim()) showResults(); });
  input.addEventListener('blur', () => setTimeout(closeResults, 150));
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && found[option]) { event.preventDefault(); choose(found[option].id); }
    else if (event.key === 'Escape' && input.value) { event.stopPropagation(); event.preventDefault(); input.value = ''; closeResults(); }
    else if (['ArrowDown', 'ArrowUp'].includes(event.key) && found.length) {
      event.preventDefault(); option = (option + (event.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length;
      results.querySelectorAll('[role=option]').forEach((item, i) => item.setAttribute('aria-selected', String(i === option)));
      input.setAttribute('aria-activedescendant', `netOption${option}`);
    }
  });
  results.addEventListener('pointerdown', event => { const item = event.target.closest('[data-id]'); if (item) { event.preventDefault(); choose(item.dataset.id); } });

  new ResizeObserver(() => { if (active && (stage.clientWidth !== size.width || stage.clientHeight !== size.height)) draw({ fresh: false }); }).observe(stage);

  return {
    update(_, next) {
      kind = next.by === 'dimension' ? 'dimension' : 'process';
      now = dataFor(kind);
      let target = planeOf(next.net);
      missing = '';
      if (target.plane === 'model' && !now.byId.has(target.id)) { missing = library.findModel(target.id)?.label || ''; target = { plane: 'sky' }; }
      if (target.plane === 'zone' && !now.axes.some(axis => axis.id === target.id)) target = { plane: 'sky' };
      const available = schools.available(now.rows.map(row => row.model));
      selected = readSchools(next.schools).filter(id => available.some(school => school.id === id));
      const mark = `${kind}|${target.plane}|${target.id || ''}|${target.axes ? 'axes' : ''}|${selected}|${now.rows.length}`;
      if (mark === signature) return;
      signature = mark; at = target; pinned = '';
      const options = { schools: available, selected, total: now.rows.length };
      schools.fill(picker.querySelector('.school-chips'), schools.chips(options)); schools.label(picker, options);
      main.scrollTop = 0;
      if (active) draw();
    },
    activate() { if (active) return; active = true; draw(); },
    deactivate() { active = false; clearInterval(tour); cancelAnimationFrame(growth); picker.open = false; },
    reveal(id) { (nodes.get(String(id)) || nodes.get(at.id))?.focus({ preventScroll: true }); },
    destroy() { active = false; clearInterval(tour); host.replaceChildren(); },
  };
}
