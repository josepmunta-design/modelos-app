import fs from 'node:fs/promises';
import path from 'node:path';
import { escapeHtml, isMainListModel, schoolCounts, schoolColor, schoolFor } from './seo-navigation.mjs';
import { modelosDeEscuela, rangoDeAnios } from './build-escuela-pages.mjs';

/*
 * Portada de la Lista: cabecera con fichas destacadas y filas que se deslizan.
 * Se escribe en el HTML durante el build, con las mismas imágenes 16:9 que abren
 * cada ficha. Qué se destaca y qué temas salen se decide en portada-contenido.json.
 */

export const portada = JSON.parse(await fs.readFile(new URL('./portada-contenido.json', import.meta.url), 'utf8'));

const COPY = {
  es: { featured: 'Modelos destacados', open: 'Abrir la ficha', author: 'Autoría', place: 'Lugar', year: 'Año', decades: 'Una década, un modelo', seeAll: count => `Ver los ${count}`, show: 'Mostrar', credit: 'Imagen recreada con IA', notice: 'Las fotos son recreaciones con IA a partir de imágenes públicas de los autores, con fines educativos.' },
  en: { featured: 'Featured models', open: 'Open the profile', author: 'Authors', place: 'Place', year: 'Year', decades: 'One decade, one model', seeAll: count => `See all ${count}`, show: 'Show', credit: 'AI-recreated image', notice: 'Photos are AI recreations based on public images of the authors, for educational purposes.' },
};

// Lo que publica build-atlas-data: imágenes de vida y etiquetas por modelo.
export async function loadShowcaseData(publicDir) {
  const empty = { image: () => '', tags: () => ({}) };
  try {
    const source = await fs.readFile(path.join(publicDir, 'atlas', 'generated-data', 'manifest.js'), 'utf8');
    const manifest = JSON.parse(source.replace(/^[^=]*=/, '').replace(/;\s*$/, ''));
    const json = async file => manifest.files[file] ? JSON.parse(await fs.readFile(path.join(publicDir, manifest.files[file]), 'utf8')) : {};
    const [vida, tags] = await Promise.all([json('Core/imagenes/vida/index.json'), json('Core/Tags/tags.json')]);
    if (!manifest.thumbs) return empty;
    // El índice de imágenes usa el id del catálogo; la ficha, a veces, otro.
    const aliases = Object.fromEntries(Object.entries(manifest.ids || {}).map(([index, id]) => [id, index]));
    const byId = (map, id) => map?.[id] ?? map?.[aliases[id]];
    return {
      image: id => {
        const file = String([byId(vida.models, id)].flat()[0] || '').split('|')[0].trim();
        return manifest.files[`Core/imagenes/vida/${file}`] || '';
      },
      tags: id => byId(tags.tags, id) || {},
    };
  } catch (error) {
    console.warn(`Portada sin cartelera: no se han podido leer las imágenes (${error.message}).`);
    return empty;
  }
}

export const stillUrl = (url, size = 's') => url.replace(/\.\w+$/, `-${size}.webp`);
const srcset = url => `${stillUrl(url)} 640w, ${stillUrl(url, 'm')} 1000w, ${url} 1600w`;
const color = model => escapeHtml(schoolColor(schoolFor(model)?.grupo));
const firstAuthors = (model, locale = 'es') => String(model.autores || '').split(';').map(name => name.trim()).filter(Boolean).slice(0, 2).join(locale === 'en' ? ' and ' : ' y ');
const byYear = (a, b) => (a.year || 9999) - (b.year || 9999) || a.label.localeCompare(b.label);
const byWeight = (a, b) => (b.importance || 0) - (a.importance || 0) || byYear(a, b);

// Se ejecuta en la página, pegado a la cabecera: elige al azar la ficha con la que
// se abre, distinta de la última vez. Ninguna foto lleva `src` en el HTML porque
// el navegador se adelantaría a descargar una que quizá no toca.
export const PICKER = `(function (doc) {
  var slides = doc.querySelectorAll('.show-slide'), frames = doc.querySelectorAll('.show-frame'), key = 'tmps.portada', last = -1;
  try { last = parseInt(localStorage.getItem(key), 10); } catch (error) {}
  var repeats = slides.length > 1 && last >= 0 && last < slides.length;
  var pick = Math.floor(Math.random() * (slides.length - (repeats ? 1 : 0)));
  if (repeats && pick >= last) pick++;
  try { localStorage.setItem(key, pick); } catch (error) {}
  for (var i = 0; i < slides.length; i++) {
    slides[i].classList.toggle('is-active', i === pick);
    slides[i].inert = i !== pick;
    frames[i].setAttribute('aria-pressed', String(i === pick));
  }
  var img = slides[pick].querySelector('img');
  img.fetchPriority = 'high';
  img.srcset = img.dataset.srcset; img.src = img.dataset.src;
  img.removeAttribute('data-srcset'); img.removeAttribute('data-src');
})(document);`;

export function renderBillboard(models, data, locale = 'es') {
  const copy = COPY[locale], base = locale === 'en' ? '/en/models/' : '/modelos/';
  const missing = portada.destacados.filter(id => !models.some(model => model.id === id));
  if (missing.length) console.warn(`Portada (${locale}): destacados que no existen en el catálogo: ${missing.join(', ')}.`);
  const slides = portada.destacados.map(id => models.find(model => model.id === id)).filter(model => model && data.image(model.id));
  if (!slides.length) return '';
  const fact = (label, value) => value ? `<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>` : '';
  const slide = (model, index) => {
    const url = data.image(model.id), href = base + encodeURIComponent(model.id);
    // Sin JavaScript se ve la primera.
    const fallback = index ? '' : `<noscript><style>#showSlide0{opacity:1;visibility:visible}</style><img src="${url}" width="1600" height="900" alt=""></noscript>`;
    return `<article class="show-slide" id="showSlide${index}" style="--schoolColor:${color(model)}"${index ? ' inert' : ''}>
      <div class="show-slide-image">${fallback}<img data-src="${url}" data-srcset="${srcset(url)}" sizes="100vw" width="1600" height="900" alt=""></div>
      <div class="show-slide-copy"><p class="show-eyebrow">${escapeHtml(model.grupo)}</p>
        <h2 class="show-title"><a href="${href}" data-model-id="${escapeHtml(model.id)}">${escapeHtml(model.label)}</a></h2>
        ${model.frase ? `<p class="show-quote">${escapeHtml(model.frase)}</p>` : ''}
        <dl class="show-facts">${fact(copy.author, firstAuthors(model, locale))}${fact(copy.place, model.ciudad)}${fact(copy.year, model.year)}</dl>
        <a class="show-open" href="${href}" data-model-id="${escapeHtml(model.id)}" tabindex="-1" aria-hidden="true">${copy.open}</a></div></article>`;
  };
  const frame = (model, index) => `<button type="button" class="show-frame" data-slide="${index}" aria-pressed="false" aria-label="${copy.show} ${escapeHtml(model.label)}" style="--schoolColor:${color(model)}"><img data-src="${stillUrl(data.image(model.id))}" width="640" height="360" alt="" decoding="async"><span>${escapeHtml(model.year)}</span></button>`;
  return `<div class="show-billboard" role="group" aria-label="${copy.featured}">${slides.map(slide).join('')}<div class="show-frames">${slides.map(frame).join('')}</div><p class="show-credit">${copy.credit}</p><script data-picker>${PICKER}</script></div>`;
}

export function renderRows(models, data, locale = 'es', labels = {}) {
  const copy = COPY[locale], base = locale === 'en' ? '/en/models/' : '/modelos/';
  const main = models.filter(isMainListModel);
  if (!main.some(model => data.image(model.id))) return '';
  const card = (model, kind) => {
    const url = data.image(model.id);
    const line = kind === 'year' ? firstAuthors(model, locale) : [firstAuthors(model, locale), model.year].filter(Boolean).join(' · ');
    return `<a class="show-card" href="${base}${encodeURIComponent(model.id)}" data-model-id="${escapeHtml(model.id)}" style="--schoolColor:${color(model)}">${url ? `<img src="${stillUrl(url)}" width="640" height="360" alt="" loading="lazy" decoding="async">` : ''}<span class="show-card-copy">${kind === 'year' ? `<b>${model.year}</b>` : ''}<strong>${escapeHtml(model.label)}</strong>${kind === 'still' && model.frase ? `<q>${escapeHtml(model.frase)}</q>` : ''}<small>${escapeHtml(line)}</small></span></a>`;
  };
  // `context`: el filtro con el que se ve la fila, para seguir en él al abrir una ficha.
  const row = ({ title, note = '', link = '', kind, list, tint = '', context = '' }) => list.length ? `<section class="show-row" data-kind="${kind}"${context}${tint ? ` style="--schoolColor:${escapeHtml(tint)}"` : ''}><div class="show-row-head"><h2>${title}</h2>${note ? `<p>${note}</p>` : ''}${link}</div><div class="show-track">${list.map(model => card(model, kind)).join('')}</div></section>` : '';

  const decades = new Map();
  for (const model of main.filter(item => item.year >= 1890 && data.image(item.id)).sort(byWeight)) {
    const decade = Math.floor(model.year / 10);
    if (!decades.has(decade)) decades.set(decade, model);
  }
  const rows = [row({ title: copy.decades, kind: 'year', list: [...decades.values()].sort(byYear) })];
  for (const { school } of schoolCounts(models)) {
    const list = modelosDeEscuela(school, main);
    for (const topic of portada.temas.filter(item => item.antes_de === school.id)) {
      rows.push(row({ title: escapeHtml(topic[locale]), kind: 'poster', context: ` data-list-tags="${escapeHtml(`${topic.faceta}:${topic.valores.join(',')}`)}"`, list: main.filter(model => (data.tags(model.id)[topic.faceta] || []).some(value => topic.valores.includes(value))).sort(byYear) }));
    }
    if (!list.length) continue;
    const href = `/${locale === 'en' ? 'en/models/schools' : 'modelos/escuelas'}/${school.id}/`, range = rangoDeAnios(list);
    const label = escapeHtml(labels[school.grupo] || school.grupo);
    rows.push(row({
      title: `<a href="${href}" data-library-school="${school.id}">${label}</a>`, note: range ? `${range.desde}–${range.hasta}` : '', kind: 'still', list, context: ` data-list-school="${school.id}"`, tint: schoolColor(school.grupo),
      link: `<a class="show-row-all" href="${href}" data-library-school="${school.id}" tabindex="-1" aria-hidden="true">${copy.seeAll(list.length)}</a>`,
    }));
  }
  return `<div class="show-rows">${rows.join('')}<p class="show-notice">${copy.notice}</p></div>`;
}

// Imagen de cabecera de cada escuela: la de su modelo de más peso.
export function schoolStill(school, models, data) {
  const model = modelosDeEscuela(school, models).filter(item => data.image(item.id)).sort(byWeight)[0];
  return model ? { image: data.image(model.id), color: schoolColor(school.grupo), caption: [firstAuthors(model), model.label, COPY.es.credit].filter(Boolean).join(' · ') } : null;
}
export function renderStill(still) {
  return `<figure class="library-still" id="libraryStill"${still ? '' : ' hidden'}><img ${still ? `src="${still.image}" srcset="${srcset(still.image)}" fetchpriority="high"` : ''} sizes="100vw" width="1600" height="900" alt=""><figcaption>${escapeHtml(still?.caption || '')}</figcaption></figure>`;
}
