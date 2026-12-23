import { forestScene, genealogyRelations, graphOf, lineage, modelScene, openingScroll, schoolScene, schoolsOf } from './genealogy-scenes.js';
import { text, escapeHtml, loadAsset } from '../ui.js';

/*
 * Genealogía en tres planos: todos los árboles, el árbol de una escuela y el de un
 * modelo. Los nodos son siempre los mismos elementos y viajan de un plano a otro;
 * las líneas se dibujan en un lienzo que sigue su posición.
 */

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = value => Math.max(0, Math.min(1, value));
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const mix = (a, b, t) => a + (b - a) * t;
const TRAVEL = 850, DRAW = 650, OPENING = 2100;

export async function createView(host, context) {
  const [rawEdges, names] = await Promise.all([context.data.influences(), context.data.influenceNames(), loadAsset('/atlas/views/genealogy-trees.css', 'style')]);
  host.innerHTML = `
    <div class="atlas-view-tools gen-bar">
      <nav class="gen-path" aria-label="${text('Plano de la genealogía', 'Genealogy level')}">
        <button type="button" data-all>${text('Todos los árboles', 'All trees')}</button>
        <select data-school-jump aria-label="${text('Ir al árbol de una escuela', 'Go to a school tree')}"></select>
        <button type="button" data-model hidden></button>
      </nav>
      <label><input type="checkbox" data-cross checked> <span>${text('<i>Líneas </i>entre escuelas', '<i>Lines </i>across schools')}</span></label>
    </div>
    <div class="gen-scroll" tabindex="0" role="region" aria-label="${text('Genealogía de los modelos', 'Genealogy of the models')}">
      <div class="gen-plane"><canvas class="gen-lines" aria-hidden="true"></canvas><div class="gen-words"></div><div class="gen-nodes"></div><div class="gen-peek" aria-hidden="true"></div></div>
    </div>
    <p class="atlas-view-status" role="status"></p>`;
  const $ = selector => host.querySelector(selector);
  const scroll = $('.gen-scroll'), plane = $('.gen-plane'), canvas = $('.gen-lines'), words = $('.gen-words'), layer = $('.gen-nodes'), peek = $('.gen-peek');
  const crumbs = { all: $('[data-all]'), school: $('[data-school-jump]'), model: $('[data-model]') }, cross = $('[data-cross]'), status = $('[role="status"]');
  const ctx = canvas.getContext('2d');

  let catalog = [], all = {}, graph, schools = [], signature = '', active = false, opened = false;
  let place = { kind: 'forest' }, pinned = '', scene = null, edges = [], leaving = [], hot = null, selectedId = '', frameId = 0, started = 0, opening = false, size = '';
  const elements = new Map(), now = new Map();
  let from = new Map();

  const labelOf = school => context.schoolLabel(school);
  // En el tema claro, el blanco de «Otros» no se vería.
  const tone = group => { const color = context.color(group); return /^(#[ef].[ef].[ef].|#fff|white|rgba?\(2[3-5]\d, ?2[3-5]\d, ?2[3-5]\d.*)$/i.test(color.trim()) && document.body.classList.contains('theme-light') ? '#8b8f86' : color; };
  const colorOf = id => all[id] ? tone(all[id].grupo) : ink('--atlas-muted');
  let palette = {};
  const ink = name => palette[name] ||= getComputedStyle(host).getPropertyValue(name).trim();
  const phone = () => matchMedia('(max-width: 980px)').matches;
  const authors = model => String(model.autores || '').split(';').map(name => name.trim()).filter(Boolean).slice(0, 2).join(text(' y ', ' and '));
  const byLine = model => [model.year, authors(model)].filter(Boolean).join(' · ');
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const models = n => count(n, text('modelo', 'model'), text('modelos', 'models'));

  // ---- Catálogo ----
  function load() {
    const list = context.data.models(), next = list.map(model => `${model.id}:${model.year}:${model.grupo}:${model.label}`).join('|');
    if (next === signature) return;
    signature = next; catalog = list;
    const relations = genealogyRelations(catalog, rawEdges, names);
    all = relations.all; graph = graphOf(relations.edges); schools = schoolsOf(catalog);
    layer.replaceChildren(); elements.clear(); now.clear(); scene = null;
    crumbs.school.innerHTML = `<option value="">${text('Elegir escuela', 'Choose a school')}</option>` + schools.map(school => `<option value="${escapeHtml(school.label)}">${escapeHtml(labelOf(school.label))}</option>`).join('');
  }
  function elementOf(id) {
    if (elements.has(id)) return elements.get(id);
    const model = all[id], external = !model, element = document.createElement(external ? 'div' : 'button');
    element.className = `gen-node${external ? ' is-external' : ''}`; element.dataset.id = id;
    if (!external) element.type = 'button';
    element.style.setProperty('--schoolColor', external ? 'var(--atlas-muted)' : colorOf(id));
    const label = external ? id.replace(/^ext:\w+:/, '') : model.label;
    element.innerHTML = `<span class="gen-still"></span><span class="gen-name"><strong>${escapeHtml(label)}</strong>${external ? '' : `<small>${model.year || ''}</small>`}</span>`;
    if (external) element.title = label;
    else element.setAttribute('aria-label', [model.label, byLine(model), labelOf(model.grupo)].filter(Boolean).join(' · '));
    layer.append(element); elements.set(id, element);
    return element;
  }
  function photo(id) {
    const still = elements.get(id)?.querySelector('.gen-still'), url = all[id] && context.still?.(all[id]);
    if (!still || !url || still.firstChild) return;
    const image = new Image(); image.alt = ''; image.decoding = 'async'; image.src = url; still.append(image);
  }

  // ---- Planos ----
  const datedSchool = id => schools.find(school => school.nodes.some(node => node.id === id));
  function connections(id) {
    const order = new Map(schools.map((school, i) => [school.label, i]));
    const sort = ids => ids.filter(other => all[other]).sort((a, b) => (order.get(all[a].grupo) ?? 99) - (order.get(all[b].grupo) ?? 99) || (all[a].year || 9999) - (all[b].year || 9999));
    return { up: sort(graph.parents(id)).concat(all[id].extAsc.map(name => `ext:up:${name}`)), down: sort(graph.children(id)).concat(all[id].extDesc.map(name => `ext:down:${name}`)) };
  }
  function compose() {
    const box = { width: scroll.clientWidth, height: scroll.clientHeight, graph, lines: (id, tile) => id.startsWith('ext:') ? 0 : all[id].label.length * 6.4 > tile ? 2 : 1 };
    edges = [];
    if (place.kind === 'model') {
      const { up, down } = connections(place.id); scene = modelScene(place.id, up, down, box); scene.up = up; scene.down = down;
      up.forEach((id, i) => edges.push({ a: id, b: place.id, via: scene.via.get(id), alpha: .8, width: 1.6, late: i / up.length }));
      down.forEach((id, i) => edges.push({ a: place.id, b: id, via: scene.via.get(id), alpha: .8, width: 1.6, late: i / down.length }));
      return;
    }
    const school = place.kind === 'school' && schools.find(item => item.label === place.label);
    if (school) scene = schoolScene(school, box); else { place = { kind: 'forest' }; scene = forestScene(schools, box); }
    const forest = scene.kind === 'forest';
    for (const id of scene.nodes.keys()) {
      for (const parent of graph.parents(id)) {
        if (!scene.nodes.has(parent)) continue;
        const same = all[parent].grupo === all[id].grupo, trunk = all[id].parent === parent;
        if (!same && !cross.checked) { edges.push({ a: parent, b: id, alpha: 0, width: 1 }); continue; }
        edges.push({ a: parent, b: id, alpha: !same ? .055 : trunk ? .75 : .24, width: trunk && same ? (forest ? 1.3 : 1.9) : forest ? .8 : 1.1, late: (all[id].year - (school?.from || 1890)) / 160 });
      }
    }
  }
  function go(next, { animate = true, keepScroll = false } = {}) {
    if (!catalog.length || !scroll.clientWidth) { place = next; return; }
    const pivot = next.kind === 'model' ? next.id : place.kind === 'model' ? place.id : '', previous = scene;
    place = next; hot = null; leaving = animate ? edges : []; palette = {}; hidePeek();
    const seen = { x: scroll.scrollLeft, y: scroll.scrollTop };
    compose();
    // El plano se abre con el modelo del que se viene, o el elegido, a la vista.
    const land = keepScroll ? seen : { x: scene.kind === 'school' ? Math.max(0, scene.width - scroll.clientWidth) / 2 : 0, y: openingScroll(scene, scene.kind === 'forest' ? pinned : pivot, scroll.clientHeight) };
    const shift = { x: seen.x - land.x, y: seen.y - land.y };
    const origin = now.get(pivot)?.o > .05 ? now.get(pivot) : null;
    from = new Map();
    for (const [id, target] of scene.nodes) {
      elementOf(id); if (scene.kind !== 'forest') photo(id);
      const current = now.get(id);
      const start = current?.o > .05 ? current : origin && scene.kind === 'model' ? { ...origin, o: 0 } : { ...target, o: 0 };
      from.set(id, { ...start, x: start.x - (start === current || start.o === 0 && origin && scene.kind === 'model' ? shift.x : 0), y: start.y - (start === current || start.o === 0 && origin && scene.kind === 'model' ? shift.y : 0) });
    }
    for (const [id, current] of now) if (!scene.nodes.has(id) && current.o > .05) from.set(id, { ...current, x: current.x - shift.x, y: current.y - shift.y });
    for (const [id, element] of elements) {
      const shown = scene.nodes.has(id);
      element.dataset.size = shown ? (scene.kind === 'forest' ? 'dot' : id === scene.id ? 'hero' : 'tile') : 'gone';
      element.inert = !shown; element.hidden = !shown && !from.has(id);
      element.classList.remove('is-dim', 'is-lit');
    }
    plane.style.width = `${scene.width}px`; plane.style.height = `${scene.height}px`;
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(15e6 / (scene.width * scene.height)));
    canvas.width = Math.round(scene.width * ratio); canvas.height = Math.round(scene.height * ratio);
    canvas.style.width = `${scene.width}px`; canvas.style.height = `${scene.height}px`;
    if (!keepScroll) scroll.scrollTo({ left: land.x, top: land.y, behavior: 'instant' });
    host.dataset.plane = scene.kind;
    write(); hold(); describe();
    opening = animate && !previous && scene.kind === 'forest' && !opened; opened = true;
    if (pinned && scene.kind === 'forest') light(pinned);
    started = animate && !reduced() ? performance.now() : -1e9;
    cancelAnimationFrame(frameId); frame(performance.now());
  }

  // ---- Movimiento ----
  function frame(time) {
    const elapsed = time - started, moving = opening ? elapsed < OPENING + 400 : elapsed < TRAVEL + DRAW;
    const t = opening ? 1 : ease(clamp(elapsed / TRAVEL)), year = opening ? 1888 + clamp(elapsed / OPENING) * 146 : 9999;
    for (const [id, start] of from) {
      const target = scene.nodes.get(id), element = elements.get(id);
      const at = target ? { x: mix(start.x, target.x, t), y: mix(start.y, target.y, t), w: mix(start.w, target.w, t), h: mix(start.h, target.h, t), bottom: mix(start.bottom, target.bottom, t), o: opening ? clamp((year - all[id].year) / 5) : mix(start.o, 1, clamp(t * 1.6)) }
        : { ...start, o: start.o * (1 - clamp(t * 2.4)) };
      now.set(id, at);
      element.style.transform = `translate(${at.x - at.w / 2}px, ${at.y}px)`;
      element.style.width = `${at.w}px`; element.style.setProperty('--h', `${at.h}px`); element.style.opacity = at.o;
      if (!moving && !target) element.hidden = true;
    }
    draw(elapsed, year);
    if (moving) frameId = requestAnimationFrame(frame);
    else { leaving = []; opening = false; for (const id of [...from.keys()]) if (!scene.nodes.has(id)) { now.delete(id); if (id.startsWith('ext:')) { elements.get(id)?.remove(); elements.delete(id); } } }
  }
  function trace(edge, a, b) {
    ctx.beginPath();
    if (b.y - a.bottom < 6 && !edge.via?.length) { // casi a la vez: la línea sale por el costado
      const right = b.x >= a.x ? 1 : -1, x1 = a.x + right * a.w / 2, x2 = b.x - right * b.w / 2, y1 = a.y + a.h / 2, y2 = b.y + b.h / 2;
      const bend = Math.max(14, Math.abs(x2 - x1) * .45) * right;
      ctx.moveTo(x1, y1); ctx.bezierCurveTo(x1 + bend, y1, x2 - bend, y2, x2, y2);
      return Math.hypot(x2 - x1, y2 - y1) * 1.6 + 60;
    }
    let x = a.x, y = a.bottom, length = 0;
    ctx.moveTo(x, y);
    const curve = (toX, toY) => { const d = (toY - y) * .5; ctx.bezierCurveTo(x, y + d, toX, toY - d, toX, toY); length += Math.hypot(toX - x, toY - y) * 1.35 + 6; x = toX; y = toY; };
    for (const point of edge.via || []) { curve(point.x, point.y - point.run); ctx.lineTo(point.x, point.y + point.run); y = point.y + point.run; length += point.run * 2; }
    curve(b.x, b.y - (scene.kind === 'forest' ? 0 : 3));
    return length;
  }
  function draw(elapsed = 1e9, year = 9999) {
    const ratio = canvas.width / scene.width;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, scene.width, scene.height);
    ctx.setLineDash([]); ctx.lineWidth = 1; ctx.font = `12px ${ink('--atlas-sans') || 'sans-serif'}`; ctx.fillStyle = ink('--atlas-muted'); ctx.strokeStyle = ink('--atlas-line');
    for (const mark of scene.years) {
      ctx.globalAlpha = .55 * clamp(elapsed / 500); ctx.beginPath(); ctx.moveTo(0, mark.y); ctx.lineTo(scene.width, mark.y); ctx.stroke();
      ctx.globalAlpha = clamp(elapsed / 500); ctx.fillText(mark.year, scroll.clientWidth < 640 ? 5 : 14, mark.y - 6);
    }
    const stroke = (edge, alpha, progress, lit) => {
      const a = now.get(edge.a), b = now.get(edge.b);
      if (!a || !b || alpha < .004 || progress <= 0) return;
      const c1 = colorOf(edge.a), c2 = colorOf(edge.b);
      ctx.globalAlpha = alpha * Math.min(1, a.o * 1.4, b.o * 1.4 + (opening ? 1 : 0)); ctx.lineWidth = edge.width + (lit ? .7 : 0);
      if (c1 === c2) ctx.strokeStyle = c1;
      else { const tint = ctx.createLinearGradient(a.x, a.bottom, b.x, b.y); tint.addColorStop(.15, c1); tint.addColorStop(.85, c2); ctx.strokeStyle = tint; }
      const length = trace(edge, a, b);
      ctx.setLineDash(progress < 1 ? [length * progress, length * 3] : []); ctx.stroke();
    };
    const near = edge => hot.group || edge.a === hot.id || edge.b === hot.id; // el vínculo directo manda sobre el heredado
    const fade = 1 - clamp(elapsed / 260);
    if (fade > 0) for (const edge of leaving) stroke(edge, edge.alpha * fade, 1);
    for (const lit of [false, true]) for (const edge of edges) {
      if (!!hot?.edge(edge) !== lit) continue;
      const progress = opening ? clamp((year - all[edge.a].year) / Math.max(3, all[edge.b].year - all[edge.a].year))
        : ease(clamp((elapsed - TRAVEL * .55 - (edge.late || 0) * 260) / DRAW));
      stroke(edge, lit ? (near(edge) ? .95 : .4) : hot ? edge.alpha * .14 : edge.alpha, progress, lit && near(edge));
    }
    ctx.globalAlpha = 1;
  }

  // ---- Encender ramas ----
  function light(id, group = '') {
    if (id) {
      const { up, down } = lineage(id, graph), direct = scene.kind === 'model';
      hot = { id, up, down, node: other => other === id || (direct ? other === scene.id : up.has(other) || down.has(other)),
        edge: ({ a, b }) => direct ? (a === id || b === id) : (up.has(a) && (b === id || up.has(b))) || (down.has(b) && (a === id || down.has(a))) };
    } else if (group) hot = { group, node: other => all[other]?.grupo === group, edge: ({ a, b }) => all[a].grupo === group && all[b].grupo === group };
    else hot = null;
    for (const other of scene.nodes.keys()) {
      const element = elements.get(other), on = hot?.node(other);
      element.classList.toggle('is-dim', !!hot && !on); element.classList.toggle('is-lit', hot?.id === other);
    }
    host.classList.toggle('has-hot', !!hot);
    words.querySelectorAll('.gen-school').forEach(button => button.classList.toggle('is-dim', !!hot && !(hot.group ? hot.group === button.dataset.school : [...scene.nodes.keys()].some(other => hot.node(other) && all[other].grupo === button.dataset.school))));
    if (performance.now() - started > TRAVEL + DRAW && !opening) draw();
  }
  function rest() { hidePeek(); light(scene.kind === 'forest' ? pinned : ''); }
  function hidePeek() { peek.classList.remove('is-on'); }
  function showPeek(id) {
    const model = all[id], at = scene.nodes.get(id), { up, down } = lineage(id, graph), still = context.still?.(model), wide = 236;
    peek.style.setProperty('--schoolColor', colorOf(id));
    peek.innerHTML = `${still ? `<img src="${escapeHtml(still)}" alt="">` : ''}<span><strong>${escapeHtml(model.label)}</strong><small>${escapeHtml(byLine(model))}</small><small>${text('Viene de', 'Comes from')} ${up.size} · ${text('llega a', 'reaches')} ${down.size}</small></span>`;
    const right = at.x + 26 + wide < scroll.scrollLeft + scroll.clientWidth, tall = still ? 232 : 100;
    peek.style.transform = `translate(${right ? at.x + 22 : at.x - 22 - wide}px, ${Math.max(scroll.scrollTop + 8, Math.min(at.y - 60, scroll.scrollTop + scroll.clientHeight - tall - 8))}px)`;
    peek.classList.add('is-on');
  }

  // ---- Textos de cada plano ----
  function legend(ids) {
    const groups = new Map(); let outside = 0;
    for (const id of ids) if (all[id]) groups.set(all[id].grupo, (groups.get(all[id].grupo) || 0) + 1); else outside++;
    return [...groups].map(([group, n]) => `<li style="--schoolColor:${escapeHtml(tone(group))}">${escapeHtml(labelOf(group))}${n > 1 ? ` <b>${n}</b>` : ''}</li>`).join('') + (outside ? `<li style="--schoolColor:var(--atlas-muted)">${text('Fuera del atlas', 'Outside the atlas')} <b>${outside}</b></li>` : '');
  }
  function write() {
    if (scene.kind === 'forest') {
      words.innerHTML = scene.areas.map((area, i) => `<button type="button" class="gen-school" data-school="${escapeHtml(area.label)}" style="--schoolColor:${escapeHtml(tone(area.label))};left:${area.trunk - area.width / 2}px;width:${area.width}px;top:${area.y}px"><strong>${escapeHtml(labelOf(area.label))}</strong><small>${schools[i].nodes.length}</small></button>`).join('')
        + scene.hubs.map(hub => `<span class="gen-hub" aria-hidden="true" style="left:${hub.x}px;top:${hub.y}px">${escapeHtml(hub.label)}</span>`).join('');
    } else if (scene.kind === 'school') {
      const i = schools.findIndex(school => school.label === scene.label), school = schools[i];
      const step = (other, direction) => other ? `<button type="button" class="gen-step" data-school="${escapeHtml(other.label)}" style="--schoolColor:${escapeHtml(tone(other.label))}">${direction < 0 ? '‹ ' : ''}${escapeHtml(labelOf(other.label))}${direction > 0 ? ' ›' : ''}</button>` : '';
      words.innerHTML = `<div class="gen-head" style="--schoolColor:${escapeHtml(tone(scene.label))};width:${scroll.clientWidth}px"><h2>${escapeHtml(labelOf(scene.label))}</h2><p>${models(school.nodes.length)} · ${school.from}–${school.to}</p><div>${step(schools[i - 1], -1)}${step(schools[i + 1], 1)}</div></div>`;
    } else {
      const model = all[scene.id], hero = scene.hero, half = scene.width / 2;
      words.innerHTML = `<div class="gen-hero" style="--schoolColor:${escapeHtml(colorOf(scene.id))};--left:${half + hero.w / 2}px;--top:${hero.y}px;--h:${hero.h}px"><p>${escapeHtml(labelOf(model.grupo))}</p><h2>${escapeHtml(model.label)}</h2><small>${escapeHtml(byLine(model))}</small><div><button type="button" class="gen-open" data-open>${text('Abrir la ficha', 'Open the profile')}</button><button type="button" class="gen-text" data-lineage>${text('Ver todo su linaje', 'See its full lineage')}</button></div></div>
        <div class="gen-counts" style="--right:${half + hero.w / 2}px;--top:${hero.y}px;--h:${hero.h}px;--upY:${scene.upY}px;--downY:${scene.downY}px">
          <div class="gen-up"><strong>${scene.up.length ? text('Viene de', 'Comes from') + ` ${scene.up.length}` : text('Sin influencias registradas', 'No recorded influences')}</strong><ul>${legend(scene.up)}</ul></div>
          <div class="gen-down"><strong>${scene.down.length ? text('Influye en', 'Influences') + ` ${scene.down.length}` : text('Aún no influye en otros', 'No recorded followers')}</strong><ul>${legend(scene.down)}</ul></div></div>`;
    }
  }
  function describe() {
    const model = place.kind === 'model' ? all[place.id] : pinned && place.kind === 'forest' ? all[pinned] : null;
    crumbs.all.toggleAttribute('aria-current', place.kind === 'forest' && !pinned);
    crumbs.school.value = place.kind === 'school' ? place.label : place.kind === 'model' && datedSchool(place.id) ? all[place.id].grupo : '';
    crumbs.school.classList.toggle('is-current', place.kind === 'school');
    crumbs.model.hidden = !model; crumbs.model.textContent = model?.label || ''; crumbs.model.toggleAttribute('aria-current', place.kind === 'model');
    cross.closest('label').hidden = place.kind !== 'forest';
    if (place.kind === 'forest' && pinned) {
      const { up, down } = lineage(pinned, graph), groups = new Set([...up, ...down].map(id => all[id].grupo));
      status.textContent = text(`${model.label}: viene de ${models(up.size)} y llega a ${down.size}, en ${count(groups.size, 'escuela', 'escuelas')}. Pulsa el fondo para soltarlo.`, `${model.label}: comes from ${models(up.size)} and reaches ${down.size}, in ${count(groups.size, 'school', 'schools')}. Select the background to release it.`);
    } else if (place.kind === 'forest') {
      const total = scene.nodes.size, missing = catalog.length - total;
      status.textContent = text(`${models(total)} en el eje del tiempo. Cada línea es una influencia; cuanto mayor el punto, en más modelos influye. ${phone() ? 'Toca un punto para ver su árbol.' : 'Pasa por un punto para seguir su linaje y púlsalo para ver su árbol.'}`, `${models(total)} on the time axis. Each line is an influence; larger dots influence more models. ${phone() ? 'Tap a dot to see its tree.' : 'Hover a dot to follow its lineage and select it to see its tree.'}`) + (missing ? text(` ${missing} sin año registrado.`, ` ${missing} without a recorded year.`) : '');
    } else if (place.kind === 'school') status.textContent = text('El tiempo corre hacia abajo. Pulsa un modelo para ver de dónde viene y en quién influye, también fuera de su escuela.', 'Time runs downwards. Select a model to see where it comes from and whom it influences, also beyond its school.');
    else status.textContent = text(`${model.label}: viene de ${scene.up.length} e influye en ${scene.down.length}. Pulsa cualquiera para pasar a su árbol.`, `${model.label}: comes from ${scene.up.length} and influences ${scene.down.length}. Select any of them to move to its tree.`);
  }

  const hold = () => { const head = words.querySelector('.gen-head'); if (head) head.style.left = `${scroll.scrollLeft}px`; };
  scroll.addEventListener('scroll', hold, { passive: true });

  // ---- Elegir ----
  // Cada paso va a la dirección; el plano cambia cuando vuelve por update().
  const openTree = id => {
    // Con una ficha abierta al lado, la ficha acompaña al árbol.
    if (selectedId && selectedId !== id && !phone()) context.select(id); else context.travel(`model:${id}`);
  };
  const openSchool = label => context.travel(label ? `school:${label}` : '');
  function back() {
    if (place.kind === 'model') openSchool(datedSchool(place.id)?.label);
    else context.travel('');
  }
  crumbs.all.addEventListener('click', () => { if (place.kind !== 'forest' || pinned) context.travel(''); });
  crumbs.school.addEventListener('change', () => openSchool(crumbs.school.value));
  crumbs.model.addEventListener('click', () => { if (pinned) openTree(pinned); });
  cross.addEventListener('change', () => { compose(); light(pinned); draw(); });
  plane.addEventListener('click', event => {
    const node = event.target.closest('button.gen-node'), school = event.target.closest('[data-school]');
    if (node) { if (node.dataset.id === scene.id) context.select(scene.id); else openTree(node.dataset.id); }
    else if (school) openSchool(school.dataset.school);
    else if (event.target.closest('[data-open]')) context.select(scene.id);
    else if (event.target.closest('[data-lineage]')) context.travel(datedSchool(scene.id) ? `lineage:${scene.id}` : '');
    else if (scene.kind === 'forest') {
      if (pinned) { back(); return; }
      const x = event.clientX - plane.getBoundingClientRect().left, area = scene.areas.find(item => x >= item.x && x < item.x + item.width);
      if (area) openSchool(area.label);
    }
  });
  const target = event => event.target.closest?.('button.gen-node');
  const enter = event => {
    const node = target(event);
    if (node && !node.inert) { light(node.dataset.id); if (scene.kind === 'forest') showPeek(node.dataset.id); }
    else if (scene.kind === 'forest' && !pinned) { const school = event.target.closest?.('.gen-school'); if (school) light('', school.dataset.school); }
  };
  const leave = event => { if (event.target.closest?.('.gen-node, .gen-school') && !event.relatedTarget?.closest?.('.gen-node.is-lit')) rest(); };
  plane.addEventListener('pointerover', event => { if (event.pointerType === 'mouse') enter(event); });
  plane.addEventListener('pointerout', event => { if (event.pointerType === 'mouse') leave(event); });
  plane.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) enter(event); });
  plane.addEventListener('focusout', leave);
  host.addEventListener('keydown', event => { if (event.key === 'Escape' && !event.defaultPrevented && !selectedId && (place.kind !== 'forest' || pinned)) { event.preventDefault(); event.stopPropagation(); back(); scroll.focus({ preventScroll: true }); } });

  const observer = new ResizeObserver(() => {
    const next = `${scroll.clientWidth}x${scroll.clientHeight}`;
    if (!active || next === size || !scroll.clientWidth) return;
    const first = !scene; size = next;
    go(place, first ? {} : { animate: false, keepScroll: true });
  });
  observer.observe(scroll);
  context.stillsReady?.().then(() => { if (scene && scene.kind !== 'forest') for (const id of scene.nodes.keys()) photo(id); }).catch(() => {});

  // `school:…`, `model:…` y `lineage:…`; lo que no exista lleva a todos los árboles.
  function resolve(tree = '') {
    const [kind, ...rest] = tree.split(':'), value = rest.join(':');
    if (kind === 'school' && schools.some(school => school.label === value)) return { place: { kind, label: value }, pinned: '' };
    if (kind === 'model' && all[value]) return { place: { kind, id: value }, pinned: '' };
    return { place: { kind: 'forest' }, pinned: kind === 'lineage' && datedSchool(value) ? value : '' };
  }
  return {
    update(_filtered, state) {
      const before = signature; selectedId = state.modelId || ''; load();
      const next = resolve(state.tree), moved = next.place.kind !== place.kind || next.place.id !== place.id || next.place.label !== place.label;
      const released = pinned !== next.pinned; pinned = next.pinned;
      if (!active) place = next.place;
      else if (moved || !scene) go(next.place);
      else if (before !== signature) go(place, { animate: false });
      else if (released) { rest(); describe(); }
    },
    activate() { active = true; load(); size = `${scroll.clientWidth}x${scroll.clientHeight}`; go(place); },
    deactivate() { active = false; cancelAnimationFrame(frameId); started = -1e9; },
    destroy() { observer.disconnect(); cancelAnimationFrame(frameId); host.replaceChildren(); },
  };
}
