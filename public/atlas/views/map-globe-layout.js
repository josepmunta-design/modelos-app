import { coordinates, modelYear } from '../data.js';

// Matemática del globo: ciudades, viajes entre ellas y cámara. Sin DOM, con pruebas.
const RAD = Math.PI / 180;
const plain = value => String(value ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '');
const ALIAS = { philadelphia: 'filadelfia', newyork: 'nuevayork', london: 'londres' };
const distance = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos((a[0] + b[0]) / 2 * RAD));

// La historia empieza con el Psicoanálisis clásico. Lo anterior está encendido desde el principio.
export const FIRST_MODEL = 'psicoanalisis-clasico-freud';
export const firstYear = models => modelYear(models.find(model => String(model.id) === FIRST_MODEL)) || 1896;

const REGIONS = ['northAmerica', 'europe', 'asia', 'latinAmerica', 'oceania', 'africa'];
const LATIN = /mexic|chile|argentin|bra[sz]il|colomb|peru|urugua|paragua|venezue|cuba|ecuador|bolivia/;
export function regionOf(lat, lon, country = '') {
  if (lon < -30) return LATIN.test(plain(country)) || lat < 14 ? 'latinAmerica' : 'northAmerica';
  if (lon > 110 && lat < -8) return 'oceania';
  if (lat < 37 && lon < 52 && !(lon > 34 && lat > 28)) return 'africa';
  return lon > 45 || (lon > 26 && lat < 42) || lat < 34 ? 'asia' : 'europe';
}
export const regionNames = () => REGIONS;

// Los modelos de cada ciudad, con un solo punto. Dos ciudades con el mismo nombre
// (Cambridge) son dos; un mismo lugar escrito de dos maneras (Philadelphia) es uno.
export function readCities(models) {
  const cities = [];
  for (const model of models) {
    const point = coordinates(model);
    if (!point) continue;
    // Si se citan varios lugares, el que ya está en ese punto del mapa.
    const named = String(model.ciudad || '').replace(/\(.*$/, '').split(/[/;]/).map(value => value.split(',')[0].trim()).filter(value => value && value.length < 25);
    // El país solo da nombre cuando no hay ninguna ciudad escrita.
    const options = named.length ? named : [String(model.pais || '').split(/[,/;(]/)[0].trim()].filter(Boolean);
    const keyOf = value => ALIAS[plain(value)] || plain(value), at = value => cities.find(item => item.key === keyOf(value) && distance(item.point, point) < 1.2);
    const name = options.find(at) || options.find(value => !cities.some(item => item.key === keyOf(value))) || options[0], key = keyOf(name);
    if (!key) continue;
    let city = at(name);
    if (!city) cities.push(city = { key, name, point, country: model.pais || '', models: [] });
    if (city.name.length > name.length && ALIAS[plain(city.name)]) city.name = name;
    city.models.push(model);
  }
  const used = new Map();
  for (const city of cities) {
    const n = used.get(city.key) || 0; used.set(city.key, n + 1);
    city.id = n ? `${city.key}-${n + 1}` : city.key;
    [city.lat, city.lon] = city.point;
    city.region = regionOf(city.lat, city.lon, city.country);
    city.models.sort((a, b) => (modelYear(a) ?? 9999) - (modelYear(b) ?? 9999) || (Number(b.importance) || 0) - (Number(a.importance) || 0));
  }
  return cities;
}

// El diccionario de la app traduce el lugar entero («Filadelfia, Pennsylvania»); aquí el nombre
// va suelto, así que se busca también por el lugar de sus modelos.
export function cityName(city, translate) {
  const own = translate(city.name) || city.name;
  if (own !== city.name) return own;
  for (const model of city.models) {
    const parts = String(model.ciudad || '').split(/[/;]/).map(value => value.split(',')[0].trim()), at = parts.indexOf(city.name);
    const said = at < 0 ? '' : String(translate(model.ciudad) || '').replace(/\(.*$/, '').split(/[/;]/)[at]?.split(',')[0].trim();
    if (said && said !== city.name) return said;
  }
  return own;
}

// Un viaje une dos ciudades cuando un modelo de la primera influyó en otro de la segunda.
export function readRoutes(edges, cities, visible = () => true, indexId = id => id) {
  const place = new Map(cities.flatMap(city => city.models.map(model => [String(model.id), { city, model }]))), routes = new Map();
  for (const { from, to } of edges) {
    const a = place.get(String(indexId(from))), b = place.get(String(indexId(to)));
    if (!a || !b || a.city === b.city || !visible(a.model) || !visible(b.model)) continue;
    const id = `${a.city.id}>${b.city.id}`;
    if (!routes.has(id)) routes.set(id, { id, from: a.city, to: b.city, pairs: [] });
    routes.get(id).pairs.push([a.model, b.model]);
  }
  for (const route of routes.values()) route.pairs.sort((x, y) => (modelYear(x[1]) ?? 9999) - (modelYear(y[1]) ?? 9999));
  return [...routes.values()].sort((a, b) => b.pairs.length - a.pairs.length || (a.id < b.id ? -1 : 1));
}

// ---- Esfera ----
export function vector(lat, lon) { const c = Math.cos(lat * RAD); return [c * Math.cos(lon * RAD), c * Math.sin(lon * RAD), Math.sin(lat * RAD)]; }
export function toLatLon([x, y, z]) { return { lat: Math.asin(Math.max(-1, Math.min(1, z / (Math.hypot(x, y, z) || 1)))) / RAD, lon: Math.atan2(y, x) / RAD }; }
// Filas de la matriz que lleva un vector a (derecha, arriba, hacia quien mira).
export function basis({ lat, lon }) {
  const a = Math.sin(lat * RAD), b = Math.cos(lat * RAD), c = Math.sin(lon * RAD), d = Math.cos(lon * RAD);
  return [[-c, d, 0], [-a * d, -a * c, b], [b * d, b * c, a]];
}
export const turn = (m, v) => [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2], m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]];
// El arco de un viaje: el camino más corto, levantado del suelo según lo largo que sea.
export function arc(a, b, steps = 40) {
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), angle = Math.acos(dot) || 1e-6, lift = Math.min(.24, angle * .22);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, p = Math.sin((1 - t) * angle) / Math.sin(angle), q = Math.sin(t * angle) / Math.sin(angle), high = 1 + lift * Math.sin(Math.PI * t);
    return [(a[0] * p + b[0] * q) * high, (a[1] * p + b[1] * q) * high, (a[2] * p + b[2] * q) * high];
  });
}
// Dónde poner la cámara para ver unas ciudades. `weights` tira hacia las más pobladas.
export function frame(cities, { min = .9, max = 9, weight = city => Math.sqrt(city.models.length) } = {}) {
  if (!cities.length) return null;
  const middle = [0, 0, 0];
  for (const city of cities) { const v = vector(city.lat, city.lon), w = weight(city); middle.forEach((_, i) => { middle[i] += v[i] * w; }); }
  if (Math.hypot(...middle) < 1e-6) return null;
  const centre = toLatLon(middle), eye = vector(centre.lat, centre.lon);
  const far = Math.max(...cities.map(city => { const v = vector(city.lat, city.lon); return Math.acos(Math.max(-1, Math.min(1, v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]))); }));
  return { lat: Math.max(-55, Math.min(62, centre.lat)), lon: centre.lon, zoom: Math.max(min, Math.min(max, .4 / Math.sin(Math.max(.03, Math.min(Math.PI / 2, far))))) };
}
// Las luces de una ciudad: una por modelo, en espiral, sin pisarse.
export const petal = (index, step) => { const r = step * Math.sqrt(index), a = index * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; };
