import fs from 'node:fs/promises';
import { SCHOOLS } from '../public/assets/escuelas/catalog.js';
import { loadEscuelasContenido, modelosDeEscuela } from './build-escuela-pages.mjs';

export const escuelas = await loadEscuelasContenido();
// Los colores de escuela se definen una sola vez, en la app.
const colors = new Map([...(await fs.readFile(new URL('../public/modelos/legacy/library.js', import.meta.url), 'utf8'))
  .matchAll(/\{ key:'([^']+)',\s*color:'(#\w+)' \}/g)].map(([, key, value]) => [normalizeGroup(key), value]));
export function schoolColor(group) { return colors.get(normalizeGroup(group)) || '#D9AA3F'; }
export const escapeHtml = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
export function normalizeGroup(value) { return String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase().replace(/\s+/g, ' '); }
export function schoolFor(model) {
  return escuelas.find(school => [school.grupo, ...(school.alias || [])].some(group => normalizeGroup(group) === normalizeGroup(model.__canonicalGroup || model.grupo)));
}

const byYear = locale => (a, b) => (Number(a.year) || 0) - (Number(b.year) || 0) || String(a.label || '').localeCompare(String(b.label || ''), locale);
// La lista general no mezcla estos dos grupos con los modelos de terapia: se
// llega a ellos por su propia página. Mismo criterio que baseListByGroupingMode
// en library.js; si cambia uno, cambia el otro.
const SEPARATE_SCHOOLS = new Set(['fronteras', 'epistemologia']);
export const isMainListModel = model => !model.__hidden && !SEPARATE_SCHOOLS.has(schoolFor(model)?.id);

export function schoolCounts(models) {
  // Las que no entran en «Todos» van al final.
  return escuelas.toSorted((a, b) => SEPARATE_SCHOOLS.has(a.id) - SEPARATE_SCHOOLS.has(b.id))
    .map(school => ({ school, count: modelosDeEscuela(school, models).length })).filter(item => item.count);
}

// Selector de escuela: enlaces reales en el HTML y filtros al cargar la app.
export function renderSchoolPicker(models, { locale = 'es', current = '', labels = {} } = {}) {
  const en = locale === 'en', all = en ? 'All schools' : 'Todas las escuelas';
  const link = (href, id, label, count, tint) => `<a class="library-school" href="${href}" data-library-school="${id}"${id === current ? ' aria-current="page"' : ''}${tint ? ` style="--schoolColor:${tint}"` : ''}><span class="library-school-name">${escapeHtml(label)}</span> <span class="library-school-count">${count}</span></a>`;
  const schools = schoolCounts(models).map(item => ({ ...item, label: labels[item.school.grupo] || item.school.grupo }));
  return `<summary><span id="librarySchoolCurrent">${escapeHtml(schools.find(item => item.school.id === current)?.label || all)}</span></summary><nav id="librarySchools" aria-label="${en ? 'Schools' : 'Escuelas'}">${[
    link(en ? '/en/models/' : '/modelos/', '', all, models.filter(isMainListModel).length),
    ...schools.map(({ school, count, label }) => link(`/${en ? 'en/models/schools' : 'modelos/escuelas'}/${school.id}/`, school.id, label, count, schoolColor(school.grupo))),
  ].join('')}</nav>`;
}

export function replaceBlock(html, name, content) {
  const pattern = new RegExp(`<!-- ${name} START -->[\\s\\S]*?<!-- ${name} END -->`);
  if (!pattern.test(html)) throw new Error(`Falta el bloque ${name} en la plantilla`);
  return html.replace(pattern, () => `<!-- ${name} START -->${content}<!-- ${name} END -->`);
}

// Mismo orden que pinta la app (por año, en una sola lista) para que la página
// no cambie de sitio al cargar. Los grupos aparte van después, enlazados.
export function renderDirectory(models, locale = 'es') {
  const en = locale === 'en';
  const card = m => `<a href="/${en ? 'en/models' : 'modelos'}/${encodeURIComponent(m.id)}" class="mi-item" data-id="${encodeURIComponent(m.id)}"><div class="mi-shell"><div class="mi-avatar"><div class="mi-avatarFallback" aria-hidden="true">${escapeHtml(String(m.autores || '').split(/\s+/).slice(0, 2).map(part => part[0]).join(''))}</div></div><div class="mi-body"><div class="mi-top"><div class="mi-titleWrap"><span class="mi-accentDot" aria-hidden="true"></span><div class="mi-title">${escapeHtml(m.label)}</div></div><div class="mi-meta"><div class="mi-year">${escapeHtml(m.year ?? '-')}</div></div></div><div class="mi-sub">${escapeHtml(m.autores || '-')}</div><div class="mi-school">${escapeHtml(m.grupo || '')}</div></div></div></a>`;
  const section = (label, list) => list.length ? `<section class="mi-section"><div class="mi-sectionHeader"><span class="mi-sectionLine"></span><span class="mi-sectionLabel">${escapeHtml(label)}</span><span class="mi-sectionLine"></span></div>${list.toSorted(byYear(locale)).map(card).join('\n')}</section>` : '';
  const separate = escuelas.filter(school => SEPARATE_SCHOOLS.has(school.id)).map(school => section(en ? modelosDeEscuela(school, models)[0]?.grupo || school.grupo : school.grupo, models.filter(m => schoolFor(m)?.id === school.id)));
  const main = models.filter(isMainListModel);
  // Una página que solo contiene un grupo aparte lo muestra como lista normal.
  // Fuera de la lista de la app, pero publicadas: se enlazan aparte (en español,
  // solo desde su escuela) para que ninguna quede suelta.
  const hidden = models.filter(m => m.__hidden);
  return section(en ? 'Models' : 'Modelos', main) + separate.join('') + section(en ? 'More profiles' : 'Otras fichas', hidden);
}

export function replaceDirectory(html, directory = '') {
  return html.replace(/<!-- ATLAS DIRECTORY START -->[\s\S]*?<!-- ATLAS DIRECTORY END -->/, `<!-- ATLAS DIRECTORY START -->\n${directory}\n<!-- ATLAS DIRECTORY END -->`);
}

export function replaceModelContent(html, content) {
  if (html.includes('<!-- MODEL CONTENT START -->')) return html.replace(/<!-- MODEL CONTENT START -->[\s\S]*?<!-- MODEL CONTENT END -->/, `<!-- MODEL CONTENT START -->\n${content}\n<!-- MODEL CONTENT END -->`);
  return html.replace('<div id="modelInfo" class="modelPanel">', `<div id="modelInfo" class="modelPanel">${content}`);
}

export async function buildSchoolsIndex(models, template) {
  const groups = SCHOOLS.map(card => ({card, school: escuelas.find(school => school.id === card.id)})).map(({card, school}) => ({card, school, models: modelosDeEscuela(school, models)})).filter(group => group.models.length);
  const cards = groups.map(({card, school, models: group}, index) => `<a class="school" data-school-id="${school.id}" href="/modelos/escuelas/${school.id}/">
    <div class="school-stage" aria-hidden="true"></div><div class="school-shade" aria-hidden="true"></div><div class="school-light" aria-hidden="true"></div>
    <div class="school-top"><span class="school-index">${String(index + 1).padStart(2, '0')}</span><span class="school-count">${group.length} modelos</span></div>
    <p class="school-caption" aria-hidden="true"></p><div class="school-content"><h3 class="school-name">${escapeHtml(school.grupo)}</h3><p class="school-desc">${escapeHtml(card.desc)}</p><span class="school-action">Ver la escuela <span class="arrow-circle" aria-hidden="true">↗</span></span></div><span class="school-edge" aria-hidden="true"></span></a>`).join('\n');
  return template.replace(/<div class="schools" id="schoolsGrid"[^>]*>[\s\S]*?<\/div>\s*<!-- SCHOOLS GRID END -->/, `<div class="schools" id="schoolsGrid" aria-labelledby="schools-hint">${cards}</div>\n<!-- SCHOOLS GRID END -->`)
    .replace(/(<span class="section-hint" id="schoolsTotals">)[\s\S]*?(<\/span>)/, `$1${groups.length} escuelas · ${groups.reduce((total, group) => total + group.models.length, 0)} modelos$2`);
}
