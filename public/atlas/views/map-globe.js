import { modelYear } from '../data.js';
import { text, escapeHtml, loadAsset } from '../ui.js';
import { readSchools, toggleSchool } from './chronology-layout.js';
import { authorsOf, createSchools, stillSize } from './schools.js';
import { cityName, arc, basis, firstYear, frame, petal, readCities, readRoutes, regionNames, turn, vector } from './map-globe-layout.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const REGION = {
  northAmerica: text('Norteamérica', 'North America'), europe: text('Europa', 'Europe'), asia: text('Asia', 'Asia'),
  latinAmerica: text('Latinoamérica', 'Latin America'), oceania: text('Oceanía', 'Oceania'), africa: text('África', 'Africa'),
};
// El Atlántico en medio: a un lado Viena y Londres, al otro Nueva York y California.
const HOME = { lat: 45, lon: -46, zoom: 1 };
const NAME_HEIGHT = 20;

// El globo: cada modelo es una luz en su ciudad y las ideas viajan de una a otra.
export async function createView(host, { data, library, select, setSchools, travelMap }) {
  const [land, edges] = await Promise.all([
    fetch('/atlas/views/land.json').then(response => { if (!response.ok) throw new Error('land'); return response.json(); }),
    data.influences().catch(() => []), loadAsset('/atlas/views/map-globe.css', 'style'), library.stillsReady(),
  ]);
  const schools = createSchools(library);
  host.innerHTML = `
    <div class="globe-bar">
      <nav class="globe-path" aria-label="${text('Dónde estás', 'Where you are')}"></nav>
      <div class="globe-regions" role="group" aria-label="${text('Ir a una región', 'Go to a region')}"></div>
      ${schools.picker()}
    </div>
    <div class="globe-main">
      <div class="globe-stage">
        <canvas role="img" aria-label="${text('Globo terráqueo con las ciudades donde nacieron los modelos', 'Globe with the cities where the models were born')}"></canvas>
        <div class="globe-labels"></div>
        <p class="globe-year" aria-hidden="true"></p>
        <p class="globe-caption"></p>
        <div class="globe-zoom" role="group" aria-label="Zoom"><button type="button" data-zoom="1.6" aria-label="${text('Acercar', 'Zoom in')}">+</button><button type="button" data-zoom=".625" aria-label="${text('Alejar', 'Zoom out')}">−</button></div>
      </div>
      <aside class="globe-panel" aria-live="polite" hidden></aside>
    </div>
    <div class="globe-time">
      <button type="button" data-play><i aria-hidden="true"></i><span></span></button>
      <div class="globe-years"><div class="globe-bars" aria-hidden="true"></div><input type="range" step="1" aria-label="${text('Hasta el año', 'Through year')}"><div class="globe-ticks" aria-hidden="true"></div></div>
    </div>`;
  const $ = selector => host.querySelector(selector);
  const main = $('.globe-main'), stage = $('.globe-stage'), canvas = $('canvas'), context = canvas.getContext('2d'), labelsHost = $('.globe-labels'), panel = $('.globe-panel');
  const slider = $('input[type=range]'), yearHost = $('.globe-year'), caption = $('.globe-caption'), picker = $('.school-picker'), play = $('[data-play]');
  schools.bindPicker(picker);

  // Los contornos, ya como vectores de la esfera.
  const rings = land.rings.map(ring => {
    const out = new Float32Array(ring.length / 2 * 3); let x = 0, y = 0;
    for (let i = 0; i < ring.length; i += 2) { x += ring[i]; y += ring[i + 1]; out.set(vector(y / land.scale, x / land.scale), i / 2 * 3); }
    return out;
  });

  let all = [], cities = [], routes = [], shownRoutes = [], selected = [], at = { plane: 'world' }, focus = null, highlighted = '', signature = '', active = false;
  let size = { width: 0, height: 0 }, camera = { ...HOME }, flight = null, matrix = basis(HOME), first = 1896, last = new Date().getFullYear(), year = last;
  let labels = new Map(), stale = true, raf = 0, drawn = 0, playing = null, pops = [], births = new Map(), ink = '#f5efe6', bg = '#0b0a0d', accent = '#d9aa3f', seen = new Set();

  const name = city => cityName(city, library.cityLabel);
  const color = model => library.color(model.grupo);
  const brief = model => model.templabel && (document.documentElement.lang !== 'en' || model.label.includes(model.templabel) || /^[A-Z0-9][A-Z0-9 /–-]*$/.test(model.templabel)) ? model.templabel : model.label;
  const inSchools = model => !selected.length || selected.includes(schools.idOf(model.grupo));
  const born = model => (modelYear(model) ?? first) <= year;
  const visible = model => inSchools(model) && born(model);
  const living = city => city.models.filter(visible);
  const still = model => library.stillOf(model);
  const cover = models => [...models].sort((a, b) => (Number(b.importance) || 0) - (Number(a.importance) || 0) || (modelYear(a) ?? 9999) - (modelYear(b) ?? 9999)).find(still) || models[0];
  const small = () => size.width < 700;
  const count = n => `${n} ${n === 1 ? text('modelo', 'model') : text('modelos', 'models')}`;

  // ---- Cámara ----
  const base = () => Math.max(size.width * .46, Math.min(size.height * .9, size.width * .8));
  const centre = () => ({ x: size.width / 2, y: size.height / 2 + (small() ? 10 : 24) });
  const radius = () => base() * camera.zoom;
  function project(v) { const [x, y, z] = turn(matrix, v), { x: cx, y: cy } = centre(), r = radius(); return { x: cx + x * r, y: cy - y * r, z }; }
  const clampZoom = zoom => Math.max(.42, Math.min(26, zoom));
  function setCamera(next) { camera = { lat: Math.max(-80, Math.min(80, next.lat)), lon: ((next.lon + 540) % 360) - 180, zoom: clampZoom(next.zoom) }; matrix = basis(camera); stale = true; wake(); }
  function fly(target, time = 1500) {
    if (!target) return;
    const from = { ...camera }, turnLon = ((target.lon - from.lon + 540) % 360) - 180, to = { ...target, zoom: clampZoom(target.zoom) };
    if (calm.matches || !active || !size.width) { flight = null; setCamera(to); settle(); return; }
    // En los viajes largos se aleja a mitad de camino, como un avión.
    const far = Math.hypot(turnLon * Math.cos(to.lat * Math.PI / 180), to.lat - from.lat), dip = Math.min(.8, far / 90) * Math.max(0, Math.log(Math.min(from.zoom, to.zoom) / .8));
    flight = { start: performance.now(), time, step(t) {
      const e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      setCamera({ lat: from.lat + (to.lat - from.lat) * e, lon: from.lon + turnLon * e, zoom: Math.exp(Math.log(from.zoom) + Math.log(to.zoom / from.zoom) * e - dip * Math.sin(Math.PI * e)) });
    } };
    wake();
  }

  // ---- Dibujo ----
  function wake() { if (active && !raf) raf = requestAnimationFrame(tick); }
  function tick(time) {
    raf = 0;
    if (!active) return;
    if (flight) {
      const t = Math.min(1, (time - flight.start) / flight.time); flight.step(t);
      if (t === 1) { flight = null; settle(); }
    }
    const moving = !calm.matches && (shownRoutes.length || births.size);
    // En reposo, las ideas viajan a media velocidad de refresco: basta y gasta menos.
    if (stale || time - drawn > 32) { paint(time); drawn = time; stale = false; place(); }
    if (flight || (moving && !document.hidden)) wake();
  }
  function disc(x, y, r) { context.beginPath(); context.arc(x, y, r, 0, Math.PI * 2); }
  function paint(time) {
    const scale = Math.min(devicePixelRatio || 1, 2), wide = Math.round(size.width * scale), high = Math.round(size.height * scale), { x: cx, y: cy } = centre(), r = radius();
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    context.setTransform(scale, 0, 0, scale, 0, 0); context.globalAlpha = 1; context.clearRect(0, 0, size.width, size.height);
    // Atmósfera y mar.
    if (r < 4000) {
      const air = context.createRadialGradient(cx, cy, r * .97, cx, cy, r * 1.16);
      air.addColorStop(0, `${accent}40`); air.addColorStop(.25, `${accent}18`); air.addColorStop(1, `${accent}00`);
      context.fillStyle = air; disc(cx, cy, r * 1.16); context.fill();
      context.fillStyle = bg; disc(cx, cy, r); context.fill();
      const sea = context.createRadialGradient(cx - r * .2, cy - r * .3, 0, cx, cy, r);
      sea.addColorStop(0, `${ink}0b`); sea.addColorStop(.8, `${ink}05`); sea.addColorStop(1, `${ink}14`);
      context.fillStyle = sea; disc(cx, cy, r); context.fill();
    }
    drawLand(cx, cy, r);
    const lines = shownRoutes.map(drawRoute).filter(Boolean);
    drawLights(time);
    for (const line of lines) drawTraveller(line, time);
  }
  function drawLand(cx, cy, r) {
    const [[a, b], [c, d, e], [f, g, h]] = matrix;
    context.save(); disc(cx, cy, r); context.clip(); context.beginPath();
    const left = -40, right = size.width + 40, top = -40, bottom = size.height + 40;
    for (const ring of rings) {
      let any = false, near = false, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      const path = [];
      for (let i = 0; i < ring.length; i += 3) {
        const x = ring[i], y = ring[i + 1], z = ring[i + 2], depth = f * x + g * y + h * z;
        let px = a * x + b * y, py = c * x + d * y + e * z;
        // Lo que queda detrás se recoge en el borde: el contorno sigue cerrado.
        if (depth < 0) { const l = Math.hypot(px, py) || 1; px /= l; py /= l; } else any = true;
        const sx = cx + px * r, sy = cy - py * r;
        path.push(sx, sy);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      near = any && x1 > left && x0 < right && y1 > top && y0 < bottom;
      if (!near) continue;
      context.moveTo(path[0], path[1]);
      for (let i = 2; i < path.length; i += 2) context.lineTo(path[i], path[i + 1]);
      context.closePath();
    }
    context.fillStyle = ink; context.globalAlpha = .1; context.fill('evenodd');
    context.strokeStyle = ink; context.globalAlpha = .3; context.lineWidth = .8; context.stroke();
    context.restore(); context.globalAlpha = 1;
  }
  const step = () => Math.max(2.3, Math.min(9, 2.5 * Math.sqrt(camera.zoom)));
  function drawLights(time) {
    const gap = step(), dot = Math.max(1.5, gap * .44), dim = focus && at.plane === 'city';
    for (const city of cities) {
      const models = living(city);
      if (!models.length) continue;
      const point = project(city.vector);
      if (point.z < 0.02 || point.x < -60 || point.x > size.width + 60 || point.y < -60 || point.y > size.height + 60) continue;
      const linked = !dim || city === focus || shownRoutes.some(route => route.from === city || route.to === city), strength = Math.min(1, point.z * 3) * (linked ? 1 : .34);
      const glow = gap * (2.6 + Math.sqrt(models.length) * 1.9), light = context.createRadialGradient(point.x, point.y, 0, point.x, point.y, glow), tone = color(cover(models));
      light.addColorStop(0, `${tone}90`); light.addColorStop(.4, `${tone}30`); light.addColorStop(1, `${tone}00`);
      context.globalAlpha = strength; context.fillStyle = light; disc(point.x, point.y, glow); context.fill();
      models.forEach((model, i) => {
        const [dx, dy] = petal(i, gap), mark = String(model.id) === highlighted;
        context.fillStyle = color(model); disc(point.x + dx, point.y + dy, mark ? dot * 1.9 : dot); context.fill();
        context.fillStyle = '#fff'; context.globalAlpha = strength * .75; disc(point.x + dx, point.y + dy, dot * .4); context.fill(); context.globalAlpha = strength;
      });
      const birth = births.get(city);
      if (birth) {
        const t = (time - birth.start) / 1700;
        if (t >= 1) births.delete(city);
        else { context.globalAlpha = (1 - t) * .9; context.strokeStyle = birth.color; context.lineWidth = 1.6; disc(point.x, point.y, 6 + t * 54); context.stroke(); }
      }
    }
    context.globalAlpha = 1;
  }
  // Un viaje: tenue al salir, vivo al llegar.
  function drawRoute(route) {
    const { x: cx, y: cy } = centre(), r = radius();
    const points = route.arc.map(v => { const p = project(v); return { ...p, seen: p.z > 0 || Math.hypot(p.x - cx, p.y - cy) > r }; });
    if (!points.some(p => p.seen)) return null;
    const strong = at.plane === 'city' || playing, width = Math.min(5, .9 + Math.sqrt(route.pairs.length) * .62);
    context.strokeStyle = route.color; context.lineCap = 'butt'; context.lineWidth = width;
    for (let i = 1; i < points.length; i++) {
      if (!points[i].seen || !points[i - 1].seen) continue;
      context.globalAlpha = (strong ? .16 : .1) + (strong ? .6 : .42) * (i / points.length) ** 1.4;
      context.beginPath(); context.moveTo(points[i - 1].x, points[i - 1].y); context.lineTo(points[i].x, points[i].y); context.stroke();
    }
    context.globalAlpha = 1;
    return { route, points };
  }
  function drawTraveller({ route, points }, time) {
    if (calm.matches) return;
    const t = (time / (2600 + route.arc.length * 20) + route.phase) % 1, at = t * (points.length - 1), i = Math.floor(at), p = points[i], q = points[i + 1];
    if (!p?.seen || !q?.seen) return;
    const x = p.x + (q.x - p.x) * (at - i), y = p.y + (q.y - p.y) * (at - i), fade = Math.sin(Math.PI * t);
    const halo = context.createRadialGradient(x, y, 0, x, y, 9);
    halo.addColorStop(0, '#fff'); halo.addColorStop(.25, route.color); halo.addColorStop(1, `${route.color}00`);
    context.globalAlpha = fade; context.fillStyle = halo; disc(x, y, 9); context.fill(); context.globalAlpha = 1;
  }

  // ---- Rótulos: foto en las ciudades que más pesan; nombre en las demás que caben ----
  let packed = null;
  function settle() {
    if (!size.width) return;
    context.font = '500 14px "Hanken Grotesk", system-ui, sans-serif';
    const wide = at.plane === 'city' && !matchMedia('(max-width: 980px)').matches ? panel.offsetWidth : 0, linked = new Set(shownRoutes.flatMap(route => [route.from, route.to]));
    const spots = cities.map(city => ({ city, models: living(city), point: project(city.vector) })).filter(({ models, point }) => models.length && point.z > .12 && point.x > 8 && point.x < size.width - wide - 8 && point.y > 8 && point.y < size.height - 8)
      .sort((a, b) => (b.city === focus) - (a.city === focus) || (at.plane === 'city' ? linked.has(b.city) - linked.has(a.city) : 0) || b.models.length - a.models.length || b.point.z - a.point.z);
    const card = small() ? { width: 92, height: 74 } : { width: 148, height: 109 }, bounds = { left: 10, top: 10, right: size.width - wide - 10, bottom: size.height - (small() ? 66 : 74) };
    const cards = playing ? 0 : small() ? 4 : 8, taken = [], out = new Map(), hits = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    for (const pop of pops) { const p = project(pop.city.vector); taken.push({ x: p.x - 104, y: pop.below ? p.y + 8 : p.y - 190, width: 208, height: 182 }); }
    // Las luces de las ciudades grandes no se tapan.
    const lights = spots.slice(0, 14).map(({ point, models }) => { const r = 5 + step() * Math.sqrt(models.length); return { x: point.x - r, y: point.y - r, width: r * 2, height: r * 2 }; });
    const free = box => box.x >= bounds.left && box.y >= bounds.top && box.x + box.width <= bounds.right && box.y + box.height <= bounds.bottom && !taken.some(other => hits(box, other)) && !lights.some(other => hits(box, other));
    const corner = $('.globe-zoom'); taken.push({ x: corner.offsetLeft - 6, y: corner.offsetTop - 6, width: corner.offsetWidth + 12, height: corner.offsetHeight + 12 });
    let used = 0;
    // En el mundo entero solo se nombran las ciudades con varios modelos, y las fotos se reparten.
    const whole = at.plane === 'world' && camera.zoom < 1.3 && !playing && spots.length > 30, shares = new Map();
    for (const { city, models, point } of spots) {
      const own = 6 + step() * Math.sqrt(models.length);
      if (whole && models.length < 2 && !['asia', 'africa', 'oceania', 'latinAmerica'].includes(city.region)) continue;
      if (city !== focus && used < cards && (at.plane === 'city' ? linked.has(city) : (models.length > 1 || camera.zoom > 1.6) && (!whole || (shares.get(city.region) || 0) < cards / 2)) && still(cover(models))) {
        let found = null;
        for (const far of [16, 46, 84, 130]) {
          for (let k = 0; k < 12 && !found; k++) {
            const angle = -Math.PI / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6, x = point.x + Math.cos(angle) * (own + far + card.width / 2) - card.width / 2, y = point.y + Math.sin(angle) * (own + far + card.height / 2) - card.height / 2;
            if (free({ x, y, ...card })) found = { x, y };
          }
          if (found) break;
        }
        if (found) { used++; shares.set(city.region, (shares.get(city.region) || 0) + 1); taken.push({ x: found.x - 6, y: found.y - 6, width: card.width + 12, height: card.height + 12 }); out.set(city.id, { city, models, card: true, dx: found.x - point.x, dy: found.y - point.y }); continue; }
      }
      const here = city === focus, width = context.measureText(name(city)).width * (here ? 1.6 : 1) + 26, high = here ? 30 : NAME_HEIGHT, places = [[own, -high / 2], [-own - width, -high / 2], [-width / 2, own], [-width / 2, -own - high]];
      const open = here && (places.find(([dx, dy]) => free({ x: point.x + dx, y: point.y + dy, width, height: high })) || places.find(([dx]) => point.x + dx >= bounds.left && point.x + dx + width <= bounds.right));
      for (const [dx, dy] of open ? [open] : places) if (here || free({ x: point.x + dx, y: point.y + dy, width, height: high })) { taken.push({ x: point.x + dx, y: point.y + dy, width, height: high }); out.set(city.id, { city, models, dx, dy }); break; }
      if (out.size > (small() ? 14 : 40)) break;
    }
    packed = out; renderLabels(); place();
  }
  function renderLabels() {
    for (const [id, node] of labels) if (!packed.has(id)) { node.classList.add('is-gone'); labels.delete(id); setTimeout(() => node.remove(), 350); }
    for (const [id, item] of packed) {
      let node = labels.get(id);
      if (!node) { node = document.createElement('button'); node.type = 'button'; node.dataset.city = id; labels.set(id, node); labelsHost.append(node); }
      const main = item.card && cover(item.models), key = `${item.card ? main.id : ''}|${item.models.length}|${item.city === focus}`;
      if (node.dataset.key === key) continue;
      node.dataset.key = key;
      node.className = `globe-label${item.card ? ' is-card' : ''}${item.city === focus ? ' is-here' : ''}`;
      node.style.setProperty('--schoolColor', color(cover(item.models)));
      node.innerHTML = item.card
        ? `<img src="${escapeHtml(still(main))}" alt="" decoding="async"><span><strong>${escapeHtml(name(item.city))}</strong><small>${item.models.length}</small></span>`
        : `<span>${escapeHtml(name(item.city))}${item.models.length > 1 ? ` <small>${item.models.length}</small>` : ''}</span>`;
      node.setAttribute('aria-label', `${name(item.city)}, ${count(item.models.length)}`);
    }
  }
  function place() {
    if (packed) for (const [id, item] of packed) {
      const node = labels.get(id), point = project(item.city.vector);
      if (!node) continue;
      node.style.transform = `translate(${(point.x + item.dx).toFixed(1)}px, ${(point.y + item.dy).toFixed(1)}px)`;
      node.classList.toggle('is-behind', point.z < .08);
      if (item.card) {
        // El hilo que une la foto con su ciudad.
        const w = small() ? 92 : 148, h = small() ? 74 : 109, x = Math.max(0, Math.min(w, -item.dx)), y = Math.max(0, Math.min(h, -item.dy));
        node.style.setProperty('--x', `${x}px`); node.style.setProperty('--y', `${y}px`); node.style.setProperty('--long', `${Math.hypot(-item.dx - x, -item.dy - y)}px`); node.style.setProperty('--turn', `${Math.atan2(-item.dy - y, -item.dx - x)}rad`);
      }
    }
    for (const pop of pops) { const point = project(pop.city.vector); if (!pop.below && point.y < 186) { pop.below = true; pop.node.classList.add('is-below'); } const edge = 104; pop.node.style.setProperty('--shift', `${Math.max(edge - point.x, Math.min(0, size.width - edge - point.x))}px`); pop.node.style.transform = `translate(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px)`; pop.node.classList.toggle('is-behind', point.z < .05); }
  }

  // ---- Qué se ve ----
  function computeRoutes() {
    const phase = id => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997; return h / 997; };
    const known = readRoutes(edges, cities, visible, id => library.indexId(id));
    routes = known;
    let list = focus ? known.filter(route => route.from === focus || route.to === focus) : known.slice(0, small() ? 14 : 26);
    if (focus && highlighted) {
      const own = list.map(route => ({ ...route, pairs: route.pairs.filter(pair => pair.some(model => String(model.id) === highlighted)) })).filter(route => route.pairs.length);
      if (own.length) list = own;
    }
    shownRoutes = list.map(route => ({ ...route, arc: arc(route.from.vector, route.to.vector), color: color(cover(route.pairs.map(pair => pair[1]))), phase: phase(route.id) }));
  }
  function drawBar() {
    const here = focus ? name(focus) : '';
    $('.globe-path').innerHTML = here ? `<button type="button" data-place="">${text('El mundo', 'The world')}</button><span aria-current="page">${escapeHtml(here)}</span>` : `<span aria-current="page">${text('Cómo viajan las ideas', 'How ideas travel')}</span>`;
    const totals = new Map(); for (const city of cities) { const n = living(city).length; if (n) totals.set(city.region, (totals.get(city.region) || 0) + n); }
    $('.globe-regions').innerHTML = regionNames().filter(id => totals.has(id)).map(id => `<button type="button" data-region="${id}">${REGION[id]} <small>${totals.get(id)}</small></button>`).join('');
    const n = cities.reduce((sum, city) => sum + living(city).length, 0);
    caption.innerHTML = focus
      ? text('Las líneas llevan sus ideas a otras ciudades o las traen de ellas.', 'The lines carry its ideas to other cities or bring them in.')
      : text(`<b>Cada luz es un modelo en la ciudad donde nació.</b> Una línea une dos ciudades cuando un modelo de la primera influyó en otro de la segunda. ${year < last ? `Hasta ${year}: ${count(n)}.` : ''}`, `<b>Each light is a model in the city where it was born.</b> A line joins two cities when a model from the first influenced one from the second. ${year < last ? `Through ${year}: ${count(n)}.` : ''}`);
  }
  function drawPanel() {
    const show = !!focus; main.classList.toggle('has-panel', show); panel.hidden = !show;
    if (!show) { panel.replaceChildren(); return; }
    const models = living(focus), years = models.map(modelYear).filter(Boolean), before = routes.filter(route => route.to === focus), after = routes.filter(route => route.from === focus);
    const pair = ([a, b]) => `${escapeHtml(brief(a))} → ${escapeHtml(brief(b))}`;
    const list = (items, side) => `<ul class="globe-trips">${items.slice(0, 7).map(route => `<li><button type="button" data-place="city:${escapeHtml(route[side].id)}"><strong>${escapeHtml(name(route[side]))}</strong><small>${route.pairs.length}</small></button><p>${route.pairs.slice(0, 2).map(pair).join('<br>')}</p></li>`).join('')}</ul>`;
    panel.innerHTML = `<p class="globe-facts">${escapeHtml([REGION[focus.region], count(models.length), years.length ? years.length > 1 && Math.min(...years) !== Math.max(...years) ? `${Math.min(...years)}–${Math.max(...years)}` : years[0] : ''].filter(Boolean).join(' · '))}</p>
      <h2>${escapeHtml(name(focus))}</h2>
      <ol class="globe-models">${models.map(model => `<li${String(model.id) === highlighted ? ' class="is-here"' : ''} style="--schoolColor:${color(model)}"><a href="${escapeHtml(library.libraryPath() + encodeURIComponent(library.publicId(model.id)))}" data-model="${escapeHtml(model.id)}">${still(model) ? `<img src="${escapeHtml(stillSize(still(model), 's'))}" alt="" loading="lazy" decoding="async">` : ''}<span><small>${modelYear(model) || ''}</small><strong>${escapeHtml(model.label)}</strong><em>${escapeHtml(authorsOf(model))}</em></span></a></li>`).join('')}</ol>
      ${after.length ? `<h3>${text('Sus ideas llegaron a', 'Its ideas reached')}</h3>${list(after, 'to')}` : ''}${before.length ? `<h3>${text('Recibió ideas de', 'It received ideas from')}</h3>${list(before, 'from')}` : ''}
      ${!before.length && !after.length ? `<p class="globe-facts">${text('Sin influencias registradas con otras ciudades.', 'No recorded influences with other cities.')}</p>` : ''}`;
  }
  function drawTime() {
    const span = last - first || 1, bin = 2, bars = new Map();
    for (const city of cities) for (const model of city.models) { const y = modelYear(model); if (!y || y < first || !inSchools(model)) continue; const k = Math.floor((y - first) / bin); if (!bars.has(k)) bars.set(k, []); bars.get(k).push(model); }
    const top = Math.max(1, ...[...bars.values()].map(list => list.length));
    $('.globe-bars').innerHTML = [...bars].sort((a, b) => a[0] - b[0]).map(([k, list]) => {
      const tones = new Map(); for (const model of list) tones.set(color(model), (tones.get(color(model)) || 0) + 1);
      return `<i style="left:${k * bin / span * 100}%;width:${bin / span * 100}%;height:${list.length / top * 100}%">${[...tones].sort((a, b) => b[1] - a[1]).map(([tone, n]) => `<b style="flex:${n};background:${tone}"></b>`).join('')}</i>`;
    }).join('');
    $('.globe-ticks').innerHTML = [first, ...Array.from({ length: 13 }, (_, i) => 1900 + i * 10).filter(y => y % (small() ? 40 : 20) === 0 && y > first + 12 && y < last - 6), last].map(y => `<span style="left:${(y - first) / span * 100}%">${y}</span>`).join('');
  }
  function syncTime() {
    slider.value = year; host.style.setProperty('--now', (year - first) / (last - first || 1));
    yearHost.textContent = year; yearHost.classList.toggle('is-on', year < last || !!playing);
    play.classList.toggle('is-playing', !!playing); play.querySelector('span').textContent = playing ? text('Parar', 'Stop') : text('Recorrer', 'Play');
    play.setAttribute('aria-label', playing ? text('Parar el recorrido', 'Stop the journey') : text('Recorrer la historia desde el Psicoanálisis clásico', 'Travel through history from classical psychoanalysis'));
  }
  function refresh({ panelToo = true } = {}) {
    computeRoutes(); drawBar(); syncTime();
    if (panelToo) drawPanel();
    if (!flight) settle();
    stale = true; wake();
  }

  // ---- El recorrido: cada año se encienden sus modelos y la cámara va donde pasan cosas ----
  function stop({ redraw = true } = {}) {
    if (!playing) return;
    const over = year >= last;
    clearTimeout(playing.timer); playing = null; host.classList.remove('is-playing');
    for (const pop of pops) { clearTimeout(pop.timer); pop.node.remove(); } pops = [];
    if (redraw) refresh();
    if (over && redraw) fly(HOME, 2200);
  }
  function popup(city, model) {
    const node = document.createElement('div'); node.className = 'globe-pop'; node.style.setProperty('--schoolColor', color(model));
    node.innerHTML = `<div>${still(model) ? `<img src="${escapeHtml(still(model))}" alt="">` : ''}<strong>${escapeHtml(brief(model))}</strong><small>${escapeHtml(name(city))} · ${modelYear(model)}</small></div>`;
    labelsHost.append(node);
    const pop = { city, node, timer: setTimeout(() => { node.classList.add('is-gone'); setTimeout(() => { node.remove(); pops = pops.filter(item => item !== pop); }, 400); }, small() ? 1500 : 2100) };
    while (pops.length > (small() ? 0 : 2)) { const old = pops.shift(); clearTimeout(old.timer); old.node.remove(); }
    // Dos fotos no se pisan: la nueva ocupa el lado que esté libre.
    const point = project(city.vector), crowded = pops.some(item => { const other = project(item.city.vector); return Math.abs(other.x - point.x) < 190 && !item.below; });
    pop.below = crowded || point.y < 190; node.classList.toggle('is-below', pop.below);
    if (pops.some(item => { const other = project(item.city.vector); return Math.abs(other.x - point.x) < 190 && item.below === pop.below; })) { clearTimeout(pop.timer); node.remove(); return; }
    pops.push(pop);
  }
  // La cámara mira la región donde han nacido más modelos en los últimos años. Si son las
  // dos orillas del Atlántico, se queda en medio: es cuando más ideas lo cruzan.
  const SHOTS = { europe: { lat: 49, lon: 6, zoom: 1.45 }, northAmerica: { lat: 44, lon: -70, zoom: 1.02 }, both: HOME, asia: { lat: 34, lon: 88, zoom: 1.05 } };
  const recent = (from, to) => cities.map(city => ({ city, n: city.models.filter(model => inSchools(model) && modelYear(model) >= from && modelYear(model) <= to).length })).filter(item => item.n).sort((a, b) => b.n - a.n);
  function watch() {
    const totals = {}; let sum = 0;
    for (const { city, n } of recent(year - 4, year + 7)) { totals[city.region] = (totals[city.region] || 0) + n; sum += n; }
    if (!sum) return;
    const [top] = Object.entries(totals).sort((a, b) => b[1] - a[1])[0], both = (totals.europe || 0) / sum > .24 && (totals.northAmerica || 0) / sum > .24;
    const shot = both ? 'both' : SHOTS[top] ? top : 'both';
    if (shot === playing.shot) return;
    playing.shot = shot; fly(SHOTS[shot], 2600);
  }
  // Dónde están naciendo los modelos, dicho con sus ciudades.
  function tell() {
    const since = Math.max(first, year - 9), found = recent(since, year).slice(0, 3).map(({ city }) => name(city));
    if (!found.length) return;
    const list = found.length < 2 ? found[0] : `${found.slice(0, -1).join(', ')} ${text(/^h?i/i.test(found.at(-1)) ? 'e' : 'y', 'and')} ${found.at(-1)}`;
    caption.innerHTML = `<small>${text('Donde nacen los modelos', 'Where models are born')}${since < year ? `, ${since}–${year}` : ''}</small><strong>${escapeHtml(list)}</strong>`;
  }
  function advance() {
    if (!playing) return;
    if (year >= last) return stop();
    year++;
    const fresh = [];
    for (const city of cities) for (const model of city.models) if (modelYear(model) === year && inSchools(model)) fresh.push({ city, model });
    fresh.sort((a, b) => (Number(b.model.importance) || 0) - (Number(a.model.importance) || 0));
    for (const { city, model } of fresh) births.set(city, { start: performance.now(), color: color(model) });
    computeRoutes();
    // Se ven los viajes que acaban de llegar, no la madeja entera.
    const news = new Set(fresh.map(({ model }) => String(model.id)));
    playing.trail = [...(playing.trail || []).filter(item => year - item.year < 5), ...readRoutes(edges, cities, visible, id => library.indexId(id)).map(route => ({ ...route, pairs: route.pairs.filter(pair => news.has(String(pair[1].id))) })).filter(route => route.pairs.length).map(route => ({ ...route, year, arc: arc(route.from.vector, route.to.vector), color: color(route.pairs[0][1]), phase: Math.random() }))].slice(-26);
    shownRoutes = playing.trail;
    if (fresh.length) popup(fresh[0].city, fresh[0].model);
    if (year % 3 === 0) watch();
    syncTime(); drawBar(); tell(); settle(); stale = true; wake();
    playing.timer = setTimeout(advance, fresh.length ? 420 + Math.min(4, fresh.length) * 130 : 150);
  }
  function start() {
    if (focus) travelMap('');
    if (year >= last) year = first - 1;
    host.classList.add('is-playing'); playing = { trail: [], shot: '' }; watch(); advance();
  }

  // ---- Gestos ----
  const pointers = new Map(); let drag = null;
  canvas.addEventListener('pointerdown', event => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY }); canvas.setPointerCapture(event.pointerId); flight = null;
    if (pointers.size === 1) drag = { x: event.clientX, y: event.clientY, moved: 0 };
  });
  canvas.addEventListener('pointermove', event => {
    const old = pointers.get(event.pointerId);
    if (!old) { const city = cityAt(event); canvas.style.cursor = city ? 'pointer' : 'grab'; return; }
    const dx = event.clientX - old.x, dy = event.clientY - old.y;
    if (pointers.size === 2) {
      const other = [...pointers].find(([id]) => id !== event.pointerId)[1], was = Math.hypot(old.x - other.x, old.y - other.y), now = Math.hypot(event.clientX - other.x, event.clientY - other.y);
      if (was) setCamera({ ...camera, zoom: camera.zoom * now / was }); drag = null;
    } else if (drag) {
      drag.moved += Math.hypot(dx, dy);
      const turnBy = 57.3 / radius();
      setCamera({ lat: camera.lat + dy * turnBy, lon: camera.lon - dx * turnBy / Math.max(.3, Math.cos(camera.lat * Math.PI / 180)), zoom: camera.zoom });
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, event => {
    pointers.delete(event.pointerId);
    if (pointers.size) return;
    if (type === 'pointerup' && drag && drag.moved < 6) { const city = cityAt(event); if (city) go(city); }
    drag = null; settle();
  });
  function cityAt(event) {
    const box = canvas.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, touch = event.pointerType === 'touch' ? 12 : 4;
    let best = null, near = Infinity;
    for (const city of cities) { const models = living(city); if (!models.length) continue; const p = project(city.vector), d = Math.hypot(p.x - x, p.y - y) - step() * Math.sqrt(models.length); if (p.z > 0 && d < touch + 4 && d < near) { near = d; best = city; } }
    return best;
  }
  let wheel = 0;
  stage.addEventListener('wheel', event => {
    event.preventDefault(); flight = null;
    // Se acerca hacia donde está el ratón.
    const box = canvas.getBoundingClientRect(), { x: cx, y: cy } = centre(), before = radius(), zoom = clampZoom(camera.zoom * Math.exp(-event.deltaY * .0016)), k = 1 - camera.zoom / zoom;
    const px = (event.clientX - box.left - cx) / before, py = (cy - event.clientY + box.top) / before, far = Math.hypot(px, py);
    const turnBy = far < .95 ? 57.3 * k : 0;
    setCamera({ lat: camera.lat + py * turnBy, lon: camera.lon + px * turnBy / Math.max(.3, Math.cos(camera.lat * Math.PI / 180)), zoom });
    clearTimeout(wheel); wheel = setTimeout(settle, 140);
  }, { passive: false });

  const go = city => { stop({ redraw: false }); travelMap(`city:${city.id}`); };
  host.addEventListener('click', event => {
    const link = event.target.closest('a[data-model]');
    if (link) { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); select(link.dataset.model, null, link.querySelector('img')); return; }
    const target = event.target.closest('button');
    if (!target) return;
    const { city, place: to, region, zoom, school } = target.dataset;
    if (city) { const found = cities.find(item => item.id === city); if (found) go(found); }
    else if (to !== undefined) { stop({ redraw: false }); travelMap(to); }
    else if (region) { stop(); if (focus) travelMap(''); fly(frame(cities.filter(item => item.region === region && living(item).length), { min: 1, max: region === 'europe' ? 2.7 : 3 })); }
    else if (zoom) { const next = { ...camera, zoom: camera.zoom * zoom }; fly(next, 500); }
    else if (school !== undefined) { stop({ redraw: false }); const available = schools.available(all).map(item => item.id); setSchools(toggleSchool(selected, school, available).join()); }
    else if (target === play) { if (playing) stop(); else start(); }
  });
  slider.addEventListener('input', () => { stop({ redraw: false }); year = Number(slider.value); refresh(); });
  host.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (playing) { event.stopPropagation(); stop(); } else if (focus) { event.stopPropagation(); travelMap(''); }
  });
  new ResizeObserver(() => {
    if (!active || (stage.clientWidth === size.width && stage.clientHeight === size.height)) return;
    size = { width: stage.clientWidth, height: stage.clientHeight }; drawTime(); settle(); stale = true; wake();
  }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  function load() {
    all = data.models(); cities = readCities(all);
    for (const city of cities) city.vector = vector(city.lat, city.lon);
    first = firstYear(all); const was = last; last = Math.max(new Date().getFullYear(), ...all.map(model => modelYear(model) || 0));
    if (year === was) year = last;
    slider.min = first; slider.max = last;
  }
  function readPlace(value) {
    const [plane, ...rest] = String(value || '').split(':'), id = rest.join(':');
    if (plane === 'city') { const city = cities.find(item => item.id === id); if (city) return { plane, city }; }
    if (plane === 'model') { const city = cities.find(item => item.models.some(model => String(model.id) === id)); if (city) return { plane: 'city', city, model: id }; }
    return { plane: 'world' };
  }
  load();
  // Las ubicaciones que faltan llegan después, sin retrasar el primer globo.
  let state = null;
  data.locate().then(() => { load(); signature = ''; if (state) update(null, state); }).catch(() => {});

  function update(_, next) {
    state = next;
    const available = schools.available(all);
    const chosen = readSchools(next.schools).filter(id => available.some(school => school.id === id));
    const mark = `${next.place}|${chosen}|${cities.length}`;
    if (mark === signature) return;
    signature = mark; stop({ redraw: false });
    const before = focus?.id;
    selected = chosen; const target = readPlace(next.place); at = target; highlighted = target.model || ''; focus = target.city || null;
    if (focus && !living(focus).length) year = last;
    const options = { schools: available, selected, total: all.length };
    schools.fill(picker.querySelector('.school-chips'), schools.chips(options)); schools.label(picker, options);
    refresh(); drawTime(); panel.scrollTop = 0; main.scrollTop = 0;
    if (!active) return;
    measure(); travel(before);
  }
  const measure = () => { size = { width: stage.clientWidth, height: stage.clientHeight }; };
  // Al elegir una ciudad se ven también las ciudades a las que llega.
  function travel(before) {
    if (!focus) { if (before) fly(HOME); else settle(); return; }
    if (focus.id === before) return settle();
    // El encuadre lo deciden la ciudad y sus cuatro mayores destinos u orígenes.
    const pairs = city => shownRoutes.reduce((sum, route) => sum + (route.from === city || route.to === city ? route.pairs.length : 0), 0);
    const near = [...new Set(shownRoutes.flatMap(route => [route.from, route.to]))].filter(city => city !== focus && Math.abs(city.lon - focus.lon) < 130).sort((a, b) => pairs(b) - pairs(a)).slice(0, 4);
    const target = frame([focus, ...near], { min: .86, max: 3, weight: city => city === focus ? 3.4 : Math.sqrt(pairs(city)) }), wide = matchMedia('(max-width: 980px)').matches ? 0 : panel.offsetWidth;
    // El panel tapa la derecha: la ciudad se centra en lo que queda libre.
    fly({ ...target, lon: target.lon + wide / 2 / (base() * target.zoom) * 57.3 / Math.cos(target.lat * Math.PI / 180) });
  }
  return {
    update,
    activate() {
      if (active) return;
      active = true; measure();
      const css = getComputedStyle(host), hex = (key, fallback) => { const value = css.getPropertyValue(key).trim(); return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback; };
      ink = hex('--atlas-ink', ink); bg = hex('--atlas-bg', bg); accent = hex('--atlas-accent', accent);
      drawTime(); refresh();
      if (focus) travel(''); else if (!seen.has('in') && !calm.matches) { seen.add('in'); setCamera({ lat: 30, lon: 60, zoom: .7 }); fly(HOME, 2400); } else settle();
      wake();
    },
    deactivate() { active = false; stop({ redraw: false }); cancelAnimationFrame(raf); raf = 0; flight = null; picker.open = false; },
    reveal(id) { panel.querySelector(`a[data-model="${CSS.escape(String(id))}"]`)?.focus({ preventScroll: false }); },
    destroy() { active = false; stop({ redraw: false }); cancelAnimationFrame(raf); host.replaceChildren(); },
  };
}
