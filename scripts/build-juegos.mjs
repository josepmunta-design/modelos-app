import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { escapeHtml, schoolColor, schoolFor } from './seo-navigation.mjs';
import { SALA } from './juegos/sala.mjs';
import { TABLEROS } from './juegos/tableros.mjs';

/*
 * Juegos del Atlas (/juegos/ y /en/games/). El build escribe la página, un solo
 * archivo de datos por idioma y el mosaico con todos los retratos, para no pedir
 * cientos de fotos. El contenido escrito a mano está en scripts/juegos/.
 */

const BASE_URL = String(process.env.PUBLIC_APP_URL || 'https://apps.tumentorpsicologia.com').replace(/\/+$/, '');
export const TILE = { width: 192, height: 108, columns: 16 };
export const PROCESSES = ['RF', 'RE', 'AP', 'RI', 'N', 'I', 'AG', 'R'];
// Fronteras reúne prácticas desacreditadas o dañinas y Epistemologías no son terapias: no se juega con ellas.
const OUT = new Set(['fronteras', 'epistemologia', 'epistemologias']);

// Igual que normalizeScoreToFour en la app: los parecidos deben coincidir con los de la Red.
export function level(raw) {
  const value = typeof raw === 'string' && raw.trim() ? Number(raw) : raw;
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 0;
  if (value <= 3) return Math.max(1, Math.min(4, Math.round(value + 1)));
  if (value <= 4) return Math.max(1, Math.min(4, Math.round(value)));
  return value >= 75 ? 4 : value >= 50 ? 3 : value >= 25 ? 2 : 1;
}
const processMap = profile => ['graficaProcesos', 'grafica_procesos', 'procesosGrafica', 'procesos_grafica', 'procesosCambio', 'procesos_cambio', 'procesos'].map(key => profile?.[key]).find(map => map && Object.keys(map).length);

const authors = (model, en) => String(model.autores || '').split(/[;,]| y | and | & /).map(name => name.trim()).filter(Boolean).slice(0, 2).join(en ? ' and ' : ' y ');
// Un nombre que quepa en un retrato: el corto del catálogo, o el título sin lo que va entre paréntesis.
export function briefName(label, short, en) {
  const usable = short && (!en || label.includes(short) || /^[A-Z0-9][A-Z0-9 /–-]*$/.test(short));
  if (usable) return short;
  const acronym = label.match(/\(([A-Z][A-Za-z0-9-]{1,9})\)\s*$/)?.[1], plain = label.replace(/\s*\([^)]*\)\s*$/, '').split(' / ')[0].trim();
  return plain.length > 34 && acronym ? acronym : plain;
}

async function catalog(publicDir) {
  const source = await fs.readFile(path.join(publicDir, 'atlas', 'generated-data', 'manifest.js'), 'utf8');
  const manifest = JSON.parse(source.replace(/^[^=]*=/, '').replace(/;\s*$/, ''));
  const json = async url => JSON.parse(await fs.readFile(path.join(publicDir, url), 'utf8'));
  const profiles = await json(manifest.profiles), byId = new Map(), aliases = { ...(manifest.ids || {}) };
  const pages = Object.keys(manifest.files).filter(file => file.startsWith('Core/modelos-publicos/'));
  await Promise.all(pages.map(async file => {
    const { id } = await json(manifest.files[file]), full = file.replace('Core/modelos-publicos/', 'Core/modelos/');
    if (id) byId.set(id, { profile: profiles[full.slice('Core/'.length)], full: manifest.files[full], short: '' });
  }));
  await Promise.all(Object.keys(manifest.files).filter(file => /^Core\/escuelas\/[^/]+\.json$/.test(file) && !file.endsWith('index.json')).map(async file => {
    for (const entry of (await json(manifest.files[file])).modelos || []) {
      const own = byId.get(aliases[entry.id] || entry.id);
      if (own && entry.templabel) own.short = String(entry.templabel).trim();
    }
  }));
  const influences = manifest.files['Core/Influencias/modelos_influencias.json'] ? await json(manifest.files['Core/Influencias/modelos_influencias.json']) : [];
  return { byId, aliases, influences, json };
}

// Todas las reglas que el contenido escrito a mano debe cumplir para poder jugarse.
export function checkContent(sala, tableros) {
  const errors = [];
  for (const item of sala) {
    if (item.respuestas.length !== 5) errors.push(`${item.id}: necesita cinco respuestas`);
    if (new Set(item.respuestas.map(answer => answer[0])).size !== item.respuestas.length) errors.push(`${item.id}: modelo repetido`);
    for (const answer of item.respuestas) if (answer.length !== 8 || answer.some(value => !String(value || '').trim())) errors.push(`${item.id}/${answer[0]}: faltan textos`);
  }
  for (const board of tableros) for (const lang of [0, 1]) {
    const words = board.grupos.flatMap(group => group[4].map(word => word[lang]));
    if (board.grupos.length !== 4 || words.length !== 16 || new Set(words).size !== 16) errors.push(`${board.id}: dieciséis palabras distintas en cuatro grupos`);
  }
  return errors;
}

export function gameData({ models, source, locale, image, sala = SALA, tableros = TABLEROS, labels }) {
  const en = locale === 'en', lang = en ? 1 : 0, index = new Map(), schools = [], list = [];
  for (const model of models.toSorted((a, b) => (a.year || 9999) - (b.year || 9999) || a.id.localeCompare(b.id))) {
    const school = schoolFor(model), picture = image(model.id), extra = source.byId.get(model.id) || {};
    if (!school || OUT.has(school.id) || !picture || !Number.isFinite(model.year)) continue;
    let g = schools.findIndex(item => item.id === school.id);
    if (g < 0) g = schools.push({ id: school.id, n: model.grupo, c: schoolColor(school.grupo) }) - 1;
    const map = processMap(extra.profile), values = map && PROCESSES.map(id => level(map[id]));
    index.set(model.id, list.length);
    list.push({ id: model.id, n: model.label, b: briefName(model.label, extra.short, en), a: authors(model, en), y: model.year, g, c: String(model.ciudad || '').split(/[,;/(]/)[0].trim(), p: String(model.pais || '').split(/[,;/(]/)[0].trim(), w: Number(model.importance) || 1, i: picture.replace('/atlas/generated-data/files/', ''), f: model.frase || '', ...(values?.some(Boolean) ? { v: values } : {}) });
  }
  const at = id => index.get(source.aliases[id] || id), edges = new Set();
  const idOf = value => typeof value === 'object' && value ? value.id : value;
  for (const record of source.influences) for (const [key, up] of [['influenciasAscendentes', true], ['influenciasDescendentes', false]]) for (const other of record[key] || []) {
    const a = at(up ? idOf(other) : record.id), b = at(up ? record.id : idOf(other));
    // Una influencia va hacia delante en el tiempo.
    if (a !== undefined && b !== undefined && a !== b && list[a].y <= list[b].y) edges.add(`${a},${b}`);
  }
  const missing = new Set();
  const need = id => { const n = at(id); if (n === undefined) missing.add(id); return n; };
  const cases = sala.map(item => ({ id: item.id, q: en ? item.en : item.es, r: item.respuestas.map(([id, , ...texts]) => ({ m: need(id), t: texts[lang], k: texts[2 + lang], y: texts[4 + lang] })).filter(answer => answer.m !== undefined) })).filter(item => item.r.length >= 4);
  const boards = tableros.map(board => ({ id: board.id, grupos: board.grupos.map(group => ({ t: group[lang], y: group[2 + lang], w: group[4].map(word => ({ n: word[lang], m: need(word[2]) ?? -1 })) })) }));
  if (missing.size) console.warn(`Juegos (${locale}): modelos sin foto o sin publicar: ${[...missing].join(', ')}.`);
  return { v: 1, models: list, schools, processes: labels, edges: [...edges].map(pair => pair.split(',').map(Number)), sala: cases, boards };
}

async function mosaic(data, publicDir, output) {
  let sharp;
  try { sharp = (await import('sharp')).default; } catch { return null; }
  const { width, height, columns } = TILE, rows = Math.ceil(data.models.length / columns);
  const tiles = await Promise.all(data.models.map(async (model, i) => {
    const small = path.join(publicDir, 'atlas', 'generated-data', 'files', model.i.replace(/\.\w+$/, '-s.webp'));
    try { return { input: await sharp(small).resize(width, height, { fit: 'cover', position: 'top' }).toBuffer(), left: i % columns * width, top: Math.floor(i / columns) * height }; }
    catch { return null; }
  }));
  const bytes = await sharp({ create: { width: width * columns, height: height * rows, channels: 3, background: '#0c0a0d' } }).composite(tiles.filter(Boolean)).webp({ quality: 58 }).toBuffer();
  return { url: await output(bytes, '.webp'), columns, rows };
}

const COPY = {
  es: {
    lang: 'es', path: '/juegos/', other: '/en/games/', library: '/modelos/', title: 'Juegos para aprender psicoterapia | Atlas de la psicoterapia', name: 'Juegos',
    description: 'Cinco juegos gratuitos para aprender psicoterapia: reconoce qué terapeuta habla, descubre el modelo secreto y sigue el hilo de las influencias.',
    brand: 'Atlas de la psicoterapia', nav: ['Lista', 'Cronología', 'Red de afinidades', 'Mapamundi', 'Genealogía'], h1: 'Enciende el Atlas',
    lead: 'Detrás de cada retrato hay una manera de ayudar. Juega, acierta y se irán iluminando.', loading: 'Preparando los juegos…', noscript: 'Los juegos necesitan JavaScript. Mientras tanto, puedes leer las fichas en la Lista.',
    games: [['La sala', 'Un paciente dice algo y cuatro terapias le responden. ¿Quién habla?'], ['El modelo secreto', 'Hay un modelo escondido entre veinticuatro. Cada intento te dice cuánto se le parece.'], ['Mismo gesto, otro nombre', 'Dieciséis palabras y cuatro grupos. Encuentra lo que tienen en común.'], ['Antes y después', 'Coloca cada modelo en su momento de la historia, sin equivocarte tres veces.'], ['El hilo', 'De Freud a la terapia dialéctica conductual, de influencia en influencia.']],
  },
  en: {
    lang: 'en', path: '/en/games/', other: '/juegos/', library: '/en/models/', title: 'Games for learning psychotherapy | Atlas of psychotherapy', name: 'Games',
    description: 'Five free games for learning psychotherapy: recognise which therapist is speaking, find the secret model and follow the thread of influences.',
    brand: 'Atlas of psychotherapy', nav: ['List', 'Timeline', 'Affinity network', 'World map', 'Genealogy'], h1: 'Light up the Atlas',
    lead: 'Behind every portrait is a way of helping. Play, get it right, and they’ll light up one by one.', loading: 'Getting the games ready…', noscript: 'The games need JavaScript. Meanwhile, you can read the profiles in the List.',
    games: [['The room', 'A client says something and four therapies reply. Who’s speaking?'], ['The secret model', 'One model is hiding among twenty-four. Each guess tells you how alike they are.'], ['Same move, other name', 'Sixteen words and four groups. Find what they have in common.'], ['Before and after', 'Place each model at its moment in history without three mistakes.'], ['The thread', 'From Freud to dialectical behaviour therapy, one influence at a time.']],
  },
};

export function renderGamesPage(locale, { data, wall }) {
  const copy = COPY[locale], url = BASE_URL + copy.path, es = locale === 'es';
  const views = ['list', 'chronology', 'network', 'map', 'genealogy'];
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: copy.title, description: copy.description, inLanguage: locale, isPartOf: { '@id': `${BASE_URL}/#website` }, isAccessibleForFree: true, learningResourceType: es ? 'Juego' : 'Game' },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: copy.brand, item: BASE_URL + copy.library }, { '@type': 'ListItem', position: 2, name: copy.name, item: url }] },
  ] };
  return `<!doctype html>
<html lang="${locale}" class="atlas-enabled">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title id="seoTitle">${escapeHtml(copy.title)}</title>
  <meta id="seoDescription" name="description" content="${escapeHtml(copy.description)}">
  <meta name="theme-color" content="#0c0a0d">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="es" href="${BASE_URL}/juegos/">
  <link rel="alternate" hreflang="en" href="${BASE_URL}/en/games/">
  <link rel="alternate" hreflang="x-default" href="${BASE_URL}/juegos/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${escapeHtml(copy.title)}">
  <meta property="og:description" content="${escapeHtml(copy.description)}">
  <meta property="og:image" content="${BASE_URL}/assets/juegos/${es ? 'compartir' : 'compartir-en'}.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/atlas-home/logo.png">
  <link rel="preload" href="/assets/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/atlas/fonts.css">
  <link rel="stylesheet" href="/modelos/i18n/locale-switch.css">
  <link rel="stylesheet" href="/atlas/atlas.css">
  <link rel="stylesheet" href="/atlas/controls.css">
  <link rel="stylesheet" href="/atlas/juegos/juegos.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
  <script defer src="/assets/track.js"></script>
  <script defer src="/_vercel/insights/script.js"></script>
  <script type="module" src="/atlas/juegos/app.js"></script>
</head>
<body data-atlas-view="games"${es ? '' : ' data-translation-status="reviewed"'}>
  <header id="atlasHeader" class="atlas-header">
    <a class="atlas-brand" href="${copy.library}"><span class="atlas-brand-kicker">TU MENTOR · ATLAS</span><span class="atlas-brand-title">${copy.brand}</span></a>
    <div class="atlas-views"><nav class="libraryViewToggle" aria-label="${es ? 'Secciones' : 'Sections'}">${views.map((view, i) => `<a href="${copy.library}${i ? `?view=${view}` : ''}">${copy.nav[i]}</a>`).join('')}<a class="is-active" href="${copy.path}" aria-current="page">${copy.name}</a></nav></div>
    <nav class="localeSwitch atlasLocaleSwitch" aria-label="${es ? 'Idioma' : 'Language'}"><a class="localeSwitch__link" href="/juegos/"${es ? ' aria-current="page"' : ''} aria-label="Español">ES</a><a class="localeSwitch__link" href="/en/games/"${es ? '' : ' aria-current="page"'} aria-label="English">EN</a></nav>
  </header>
  <main id="juegos" class="juegos" data-src="${data}" data-wall="${wall ? `${wall.url}|${wall.columns}|${wall.rows}` : ''}">
    <section class="hub-hero"><div class="hub-copy"><h1>${copy.h1}</h1><p>${copy.lead}</p><p class="hub-loading" role="status">${copy.loading}</p><noscript><p>${copy.noscript} <a href="${copy.library}">${copy.nav[0]}</a></p></noscript></div></section>
    <section class="hub-static">${copy.games.map(([title, line]) => `<h2>${title}</h2><p>${line}</p>`).join('')}</section>
  </main>
</body>
</html>
`;
}

export async function buildGames({ publicDir, models, image, processLabels }) {
  const errors = checkContent(SALA, TABLEROS);
  if (errors.length) throw new Error(`Contenido de los juegos: ${errors.join('; ')}`);
  let source;
  try { source = await catalog(publicDir); } catch (error) { console.warn(`Juegos omitidos: faltan los datos estáticos (${error.message}).`); return []; }
  // Cada frase de la sala sale de una técnica que está en su ficha.
  for (const item of SALA) for (const [id, code] of item.respuestas) {
    const full = source.byId.get(source.aliases[id] || id)?.full; if (!full) continue;
    const model = await source.json(full);
    if (![...(model.micros || []), ...(model.procedimientos || [])].some(entry => entry?.codigo === code)) console.warn(`Juegos: ${id} ya no tiene la técnica ${code}.`);
  }
  const files = path.join(publicDir, 'atlas', 'generated-data', 'files');
  const output = async (bytes, extension) => { const name = createHash('sha256').update(bytes).digest('hex').slice(0, 20) + extension; await fs.writeFile(path.join(files, name), bytes); return `/atlas/generated-data/files/${name}`; };
  const done = [];
  for (const locale of ['es', 'en']) {
    const data = gameData({ models: models[locale], source, locale, image, labels: processLabels[locale] });
    if (data.models.length < 60) { console.warn(`Juegos (${locale}) omitidos: solo ${data.models.length} modelos con foto.`); continue; }
    const wall = await mosaic(data, publicDir, output), url = await output(Buffer.from(JSON.stringify(data)), '.json');
    const dir = path.join(publicDir, ...(locale === 'es' ? ['juegos'] : ['en', 'games']));
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'index.html'), renderGamesPage(locale, { data: url, wall }), 'utf8');
    done.push(COPY[locale].path);
    console.log(`Juegos (${locale}): ${data.models.length} retratos, ${data.edges.length} influencias, ${data.sala.length} casos, ${data.boards.length} tableros.`);
  }
  return done;
}
