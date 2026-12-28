import { comparisonLink, searchable } from './compare.js';
import { normalizeInfluences } from './data.js';
import { escapeHtml } from './ui.js';

const PROCESS_ORDER = ['RF', 'RE', 'AP', 'RI', 'N', 'I', 'AG', 'R', 'ALI', 'VB', 'ED'];
const LONG_LIST = 6;

const COPY = {
  es: {
    title: 'Comparar modelos', kicker: 'Atlas de la psicoterapia', close: 'Cerrar comparación', swap: 'Intercambiar', share: 'Copiar enlace', copied: 'Enlace copiado',
    link: 'Enlace de la comparación', change: 'Cambiar', profile: 'Abrir ficha', choose: 'Elegir modelo', first: 'Primer modelo', second: 'Segundo modelo', with: 'Elige con qué compararlo',
    startTitle: 'Para empezar', search: 'Modelo, autor o escuela', all: 'Todas', cancel: 'Cancelar', none: 'No hay coincidencias. Prueba con otro nombre.', close_: 'Perfil más cercano', far: 'Perfil más distinto', every: 'Todos los modelos',
    loading: 'Cargando las dos fichas…', failed: 'No se han podido cargar los modelos.', retry: 'Reintentar', missing: 'Uno de los modelos del enlace ya no está disponible. Elige otro.',
    empty: 'No consta en la ficha.', sections: 'Secciones de la comparación', more: 'Leer la explicación completa', moreCase: 'Leer el caso completo', rest: n => `Ver ${n} más`,
    glance: 'De un vistazo', anatomy: 'Anatomía del cambio', change_: 'El problema y el cambio', theory: 'Fundamentos', alliance: 'La relación terapéutica', practice: 'En la consulta', origin: 'De dónde vienen', case_: 'Un caso', debate: 'Límites y debate', situation: 'La situación',
    nav: { glance: 'De un vistazo', anatomy: 'Anatomía', change: 'Problema y cambio', theory: 'Fundamentos', alliance: 'Relación', practice: 'Consulta', case: 'Un caso', origin: 'Origen', debate: 'Debate' },
    overlap: 'de coincidencia entre los perfiles de dimensiones', overlapHelp: 'Parte del peso que ambos modelos reparten en las mismas dimensiones de cambio.',
    verdict: ['Dos perfiles muy distintos', 'Coinciden a medias', 'Se solapan en buena parte', 'Dos perfiles muy cercanos'],
    both: 'Centrales en ambos', heavier: name => `Pesa más en ${name}`, noShared: 'Ningún proceso es central en los dos.', noHeavier: 'Ningún proceso destaca claramente frente al otro.',
    school: 'Escuela', authors: 'Autoría', year: 'Año', place: 'Lugar', techniques: 'Técnicas descritas', techniqueCount: (p, m) => `${p} procedimientos · ${m} microintervenciones`,
    dimensions: 'Dónde actúa cada uno', dimensionsKicker: 'Dimensiones de cambio', processes: 'Qué procesos moviliza cada uno', processesKicker: 'Procesos de cambio', pick: 'Elige una dimensión o un proceso para leer los dos enfoques.', noProfile: 'Sin definir en este modelo.', contextual: 'Contextual',
    brief: 'En pocas palabras', maintains: 'Qué mantiene el problema', works: 'Qué se trabaja', how: 'Cómo se produce el cambio', sign: 'Señal de cambio', example: 'Por ejemplo',
    epistemology: 'Cómo se conoce la realidad', formal: 'Cómo se explica a la persona', clinical: 'Cómo se entiende el caso', ideas: 'Ideas principales', concepts: 'Conceptos clave', truth: 'La verdad', subject: 'El sujeto', conceptChange: 'El cambio', therapist: 'El terapeuta',
    allianceParts: { ALI_vinculo: 'Vínculo', ALI_objetivos: 'Objetivos', ALI_tareas: 'Tareas', ALI_colaboracion: 'Colaboración', ALI_sintonia: 'Sintonía', ALI_rupturaReparacion: 'Rupturas y reparación', ALI_monitorizacion: 'Seguimiento de la alianza', ALI_contexto: 'Contexto' },
    byProcess: 'Qué hace cada uno para…', extra: { ALI: 'Cuidar la alianza', VB: 'Asegurar condiciones de vida', ED: 'Elaborar el duelo', '': 'Otras técnicas' }, common: 'En común', noTechniques: 'No describe técnicas para este proceso.', micro: 'Microintervención', sequence: 'Cómo avanza el trabajo',
    clinicalProblem: 'El problema clínico de partida', epoch: 'La época', life: 'La vida del autor', influences: 'Influencias', only: name => `Solo ${name}`, sharedInfluences: 'Compartidas', noInfluences: 'Ninguna.', lineage: (from, to) => `${from} figura entre las influencias directas de ${to}.`, sameYear: 'El mismo año', apart: n => n === 1 ? '1 año después' : `${n} años después`,
    controversy: 'Grado de controversia', critique: 'Críticas', note: 'Nota epistemológica', risks: 'Riesgos clínicos', use: 'Cómo usarlo', evidence: 'Estado de la evidencia', end: 'Sigue leyendo',
    pairs: [
      ['terapia-centrada-en-la-persona-rogers-1951', 'rebt-terapia-racional-emotiva-ellis', 'Acompañar sin dirigir o debatir la creencia'],
      ['terapia-cognitiva-beck-depresion-1967', 'act-hayes-strosahl-wilson-1999', 'Cambiar el pensamiento o la relación con él'],
      ['psicoanalisis-clasico-freud', 'condicionamiento-operante-skinner-1938', 'El inconsciente o la conducta observable'],
      ['terapia-familiar-estructural-1965', 'terapia-narrativa-white-epston', 'Reordenar la familia o volver a contar su historia'],
    ],
  },
  en: {
    title: 'Compare models', kicker: 'Atlas of psychotherapy', close: 'Close comparison', swap: 'Swap', share: 'Copy link', copied: 'Link copied',
    link: 'Comparison link', change: 'Change', profile: 'Open profile', choose: 'Choose a model', first: 'First model', second: 'Second model', with: 'Choose what to compare it with',
    startTitle: 'Where to start', search: 'Model, author or school', all: 'All', cancel: 'Cancel', none: 'No matches. Try another name.', close_: 'Closest profile', far: 'Most different profile', every: 'All models',
    loading: 'Loading both profiles…', failed: 'The models could not be loaded.', retry: 'Try again', missing: 'One model in this link is no longer available. Choose another.',
    empty: 'Not covered in the profile.', sections: 'Comparison sections', more: 'Read the full explanation', moreCase: 'Read the full case', rest: n => `Show ${n} more`,
    glance: 'At a glance', anatomy: 'Anatomy of change', change_: 'The problem and the change', theory: 'Foundations', alliance: 'The therapeutic relationship', practice: 'In the consulting room', origin: 'Where they come from', case_: 'A case', debate: 'Limits and debate', situation: 'The situation',
    nav: { glance: 'At a glance', anatomy: 'Anatomy', change: 'Problem and change', theory: 'Foundations', alliance: 'Relationship', practice: 'In session', case: 'A case', origin: 'Origins', debate: 'Debate' },
    overlap: 'overlap between their dimension profiles', overlapHelp: 'Share of the weight both models place on the same dimensions of change.',
    verdict: ['Two very different profiles', 'They agree by half', 'They largely overlap', 'Two very close profiles'],
    both: 'Central to both', heavier: name => `Weighs more in ${name}`, noShared: 'No process is central to both.', noHeavier: 'No process clearly stands out from the other model.',
    school: 'School', authors: 'Authors', year: 'Year', place: 'Place', techniques: 'Techniques described', techniqueCount: (p, m) => `${p} procedures · ${m} micro-interventions`,
    dimensions: 'Where each one acts', dimensionsKicker: 'Dimensions of change', processes: 'Which processes each one mobilises', processesKicker: 'Processes of change', pick: 'Choose a dimension or process to read both approaches.', noProfile: 'Not defined for this model.', contextual: 'Contextual',
    brief: 'In a few words', maintains: 'What maintains the problem', works: 'What is worked on', how: 'How change happens', sign: 'A sign of change', example: 'For example',
    epistemology: 'How reality is known', formal: 'How the person is explained', clinical: 'How the case is understood', ideas: 'Main ideas', concepts: 'Key concepts', truth: 'Truth', subject: 'The subject', conceptChange: 'Change', therapist: 'The therapist',
    allianceParts: { ALI_vinculo: 'Bond', ALI_objetivos: 'Goals', ALI_tareas: 'Tasks', ALI_colaboracion: 'Collaboration', ALI_sintonia: 'Attunement', ALI_rupturaReparacion: 'Ruptures and repair', ALI_monitorizacion: 'Monitoring the alliance', ALI_contexto: 'Context' },
    byProcess: 'What each one does to…', extra: { ALI: 'Care for the alliance', VB: 'Secure living conditions', ED: 'Work through grief', '': 'Other techniques' }, common: 'In common', noTechniques: 'It describes no techniques for this process.', micro: 'Micro-intervention', sequence: 'How the work unfolds',
    clinicalProblem: 'The clinical problem it started from', epoch: 'The period', life: 'The author’s life', influences: 'Influences', only: name => `Only ${name}`, sharedInfluences: 'Shared', noInfluences: 'None.', lineage: (from, to) => `${from} is listed among the direct influences of ${to}.`, sameYear: 'The same year', apart: n => n === 1 ? '1 year later' : `${n} years later`,
    controversy: 'Degree of controversy', critique: 'Criticism', note: 'Epistemological note', risks: 'Clinical risks', use: 'How to use it', evidence: 'State of the evidence', end: 'Keep reading',
    pairs: [
      ['terapia-centrada-en-la-persona-rogers-1951', 'rebt-terapia-racional-emotiva-ellis', 'Accompany without directing, or dispute the belief'],
      ['terapia-cognitiva-beck-depresion-1967', 'act-hayes-strosahl-wilson-1999', 'Change the thought, or the relationship with it'],
      ['psicoanalisis-clasico-freud', 'condicionamiento-operante-skinner-1938', 'The unconscious, or observable behaviour'],
      ['terapia-familiar-estructural-1965', 'terapia-narrativa-white-epston', 'Rearrange the family, or retell its story'],
    ],
  },
};

/* ---------- Cálculos: sin DOM, con sus pruebas ---------- */

// Peso que los dos modelos ponen en las mismas dimensiones (0 a 1).
export function dimensionOverlap(a, b) {
  if (!a.length || !b.length) return null;
  const other = new Map(b.map(item => [item.id, item.share]));
  return a.reduce((sum, item) => sum + Math.min(item.share, other.get(item.id) || 0), 0);
}

// Cuartiles aproximados de todos los pares del Atlas: la mediana es 0,58.
export const overlapLevel = value => value >= .75 ? 3 : value >= .6 ? 2 : value >= .45 ? 1 : 0;

export function processContrast(a, b) {
  if (!a.length || !b.length) return null;
  const other = new Map(b.map(item => [item.id, item.score]));
  const pairs = a.map(item => ({ id: item.id, name: item.name, a: item.score, b: other.get(item.id) || 0 }));
  const by = key => (x, y) => key(y) - key(x);
  return {
    both: pairs.filter(item => Math.min(item.a, item.b) >= 2.5).sort(by(item => item.a + item.b)),
    a: pairs.filter(item => item.a - item.b >= 1.5).sort(by(item => item.a - item.b)),
    b: pairs.filter(item => item.b - item.a >= 1.5).sort(by(item => item.b - item.a)),
  };
}

export function influenceOverlap(a, b) {
  const clean = list => [...new Map((Array.isArray(list) ? list : []).map(item => String(item?.nombre || item || '').trim()).filter(Boolean)
    .map(item => [searchable(item).replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(), item])).entries()];
  const left = clean(a), right = clean(b), ids = new Set(right.map(([key]) => key)), mine = new Set(left.map(([key]) => key));
  return {
    both: left.filter(([key]) => ids.has(key)).map(([, name]) => name),
    a: left.filter(([key]) => !ids.has(key)).map(([, name]) => name),
    b: right.filter(([key]) => !mine.has(key)).map(([, name]) => name),
  };
}

// Técnicas agrupadas por el macroproceso que trabajan; una puede estar en varios.
export function techniquesByProcess(model) {
  const groups = new Map();
  for (const [field, kind] of [['procedimientos', 'procedure'], ['micros', 'micro']]) {
    for (const item of Array.isArray(model?.[field]) ? model[field] : []) {
      const name = item?.nombre || item?.titulo;
      if (!name) continue;
      const codes = (Array.isArray(item.procesos) ? item.procesos : []).map(String);
      const technique = { name, text: item.texto || item.descripcion || '', kind, codes };
      const prefixes = new Set(codes.map(code => code.split('_')[0].toUpperCase()).filter(code => PROCESS_ORDER.includes(code)));
      for (const prefix of prefixes.size ? prefixes : ['']) groups.set(prefix, [...(groups.get(prefix) || []), technique]);
    }
  }
  return groups;
}

export function profileDistance(a, b) {
  const overlap = dimensionOverlap(a.dimensions, b.dimensions);
  if (overlap === null || !a.processes.length || !b.processes.length) return null;
  const scores = new Map(b.processes.map(item => [item.id, item.score]));
  const gap = a.processes.reduce((sum, item) => sum + Math.abs(item.score - (scores.get(item.id) || 0)), 0) / (a.processes.length * 4);
  return (1 - overlap + gap) / 2;
}

function oklab(hex) {
  const [r, g, b] = (hex.match(/[a-f\d]{2}/gi) || ['d9', 'aa', '3f']).map(part => { const v = parseInt(part, 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}

// El segundo modelo conserva el color de su escuela si se distingue del primero.
export function pairColors(a, b) {
  const apart = (x, y) => Math.hypot(...oklab(x).map((value, index) => value - oklab(y)[index]));
  return [a, [b, '#efe6d6', '#d9aa3f'].find(color => apart(a, color) >= .15) || '#d9aa3f'];
}

/* ---------- Piezas de HTML ---------- */

const has = value => Array.isArray(value) ? value.some(has) : value && typeof value === 'object' ? Object.values(value).some(has) : String(value ?? '').trim() !== '';
const texts = value => (Array.isArray(value) ? value : [value]).map(item => typeof item === 'object' && item ? item.texto || item.descripcion || item.desarrollo || '' : String(item ?? '')).filter(item => item.trim());
const paragraphs = value => texts(value).map(item => `<p>${escapeHtml(item)}</p>`).join('');
const plain = title => String(title || '').replace(/\s*\([^)]*\)\s*$/, '');

export function createComparison({ doc, win, english, base }) {
  const t = COPY[english ? 'en' : 'es'];
  const locale = english ? 'en' : 'es';
  const library = win.TMPS_ATLAS_LIBRARY;
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const calm = win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const dialog = doc.createElement('dialog');
  dialog.className = 'cmp';
  dialog.setAttribute('aria-labelledby', 'cmpTitle');
  dialog.innerHTML = `
    <div class="cmp-bar"><h2 id="cmpTitle">${t.title}</h2><nav class="cmp-nav" aria-label="${t.sections}"></nav>
      <div class="cmp-tools"><button type="button" data-do="swap" hidden>${t.swap}</button><button type="button" data-do="share" hidden>${t.share}</button><button type="button" class="cmp-close" data-do="close" aria-label="${t.close}"><span aria-hidden="true">×</span></button></div></div>
    <div class="cmp-scroll" tabindex="-1">
      <div class="cmp-hero"><article class="cmp-side is-a"></article><article class="cmp-side is-b"></article></div>
      <p class="cmp-status" role="status"></p>
      <div class="cmp-body"></div>
    </div>
    <section class="cmp-picker" aria-labelledby="cmpPickerTitle" hidden>
      <div class="cmp-picker-head"><h3 id="cmpPickerTitle"></h3><button type="button" data-do="cancel">${t.cancel}</button></div>
      <input type="search" autocomplete="off" spellcheck="false" placeholder="${t.search}" aria-label="${t.search}">
      <div class="cmp-schools" role="group" aria-label="${t.school}"></div>
      <div class="cmp-options"></div>
      <p class="cmp-picker-status" role="status"></p>
    </section>
    <div class="cmp-toast" role="status"></div><input class="cmp-link" readonly hidden aria-label="${t.link}">`;
  doc.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);
  const scroller = $('.cmp-scroll'), body = $('.cmp-body'), status = $('.cmp-status'), nav = $('.cmp-nav'), picker = $('.cmp-picker'), filter = $('.cmp-picker input'), options = $('.cmp-options'), schools = $('.cmp-schools'), toast = $('.cmp-toast'), linkField = $('.cmp-link');
  const sides = [...dialog.querySelectorAll('.cmp-side')];

  let catalog, catalogRequest, profilesRequest, edgesRequest, selected = ['', ''], slot = null, school = '', run = 0, trigger, spy, toastTimer;
  const chosen = index => catalog?.get(selected[index]);
  // El catálogo inglés trae la escuela traducida; color y nombre se piden por el original.
  const schoolOf = item => library.findModel(item.id)?.grupo || item.school;
  const colorOf = item => library.color(schoolOf(item)) || '#d9aa3f';
  const schoolName = item => library.schoolLabel(schoolOf(item)) || item.school || '';
  const meta = item => [schoolName(item), item.year].filter(Boolean).join(' · ');

  // Solo se ofrecen los modelos cuya ficha puede abrir la biblioteca.
  const load = () => catalogRequest ??= Promise.all([win.fetch(`${base}compare-catalog.json`, { credentials: 'same-origin' }), library.loadCatalog()])
    .then(async ([response]) => {
      if (!response.ok) throw new Error('Catalog unavailable');
      const raw = await response.json();
      return new Map(raw.filter(item => typeof item?.id === 'string' && typeof item.title === 'string' && library.findModel(item.id))
        .sort((a, b) => a.title.localeCompare(b.title, locale)).map(item => [item.id, item]));
    }).catch(error => { catalogRequest = undefined; throw error; });

  /* ---------- Portada: los dos modelos ---------- */

  async function cover(image, item) {
    const model = { id: library.indexId(item.id), autores: item.authors };
    await win.ensureVidaImageIndexPromise?.();
    let url = win.getValidatedModelHeaderLifeImageUrl?.(model);
    if (!url && image.isConnected) {
      await win.ensureAuthorPhotoIndexPromise?.();
      url = await win.ensureModelHeaderLifeImage?.(model);
    }
    if (url && image.isConnected) win.setImgSrcWithPrivateProxy?.(image, url);
  }

  function renderSide(index) {
    const item = chosen(index), side = sides[index], slotName = index ? t.second : t.first;
    side.classList.toggle('is-empty', !item);
    if (!item) {
      const prompt = chosen(1 - index) ? t.with : t.choose;
      side.innerHTML = `<button type="button" class="cmp-choose" data-pick-slot="${index}"${catalog ? '' : ' disabled'}><span>${slotName}</span><strong>${prompt}</strong></button>`;
      return;
    }
    side.innerHTML = `<div class="cmp-cover"><img alt="" decoding="async"></div>
      <div class="cmp-side-text"><p class="cmp-kicker">${escapeHtml(meta(item))}</p><h3>${escapeHtml(item.title)}</h3>${item.authors ? `<p class="cmp-authors">${escapeHtml(item.authors)}</p>` : ''}
      <div class="cmp-side-actions"><button type="button" data-pick-slot="${index}" aria-label="${t.change} · ${escapeHtml(item.title)}">${t.change}</button><a href="${base}${encodeURIComponent(item.id)}" aria-label="${t.profile} · ${escapeHtml(item.title)}">${t.profile}</a></div></div>`;
    const image = side.querySelector('img');
    image.addEventListener('load', () => image.classList.add('is-loaded'), { once: true });
    void cover(image, item).catch(() => {});
  }

  function renderStart() {
    const pairs = t.pairs.filter(([a, b]) => catalog.has(a) && catalog.has(b));
    nav.replaceChildren();
    body.innerHTML = pairs.length ? `<section class="cmp-start"><h3>${t.startTitle}</h3><ul>${pairs.map(([a, b, line]) =>
      `<li><button type="button" data-pair="${a},${b}"><span>${escapeHtml(line)}</span><b><i style="--c:${colorOf(catalog.get(a))}"></i>${escapeHtml(plain(catalog.get(a).title))}</b><b><i style="--c:${colorOf(catalog.get(b))}"></i>${escapeHtml(plain(catalog.get(b).title))}</b></button></li>`).join('')}</ul></section>` : '';
  }

  /* ---------- Comparación ---------- */

  const cell = (html, index, names) => `<div class="cmp-cell is-${index ? 'b' : 'a'}"><p class="cmp-cell-name">${escapeHtml(names[index])}</p>${html || `<p class="cmp-empty">${t.empty}</p>`}</div>`;

  function buildSections(models, names, titles, edge) {
    const profiles = models.map(model => library.changeProfile(model));
    const row = (label, a, b) => a || b ? `<div class="cmp-row"><h4>${escapeHtml(label)}</h4>${cell(a, 0, names)}${cell(b, 1, names)}</div>` : '';
    const each = (label, read) => row(label, ...models.map(read));
    const text = (label, read) => each(label, model => paragraphs(read(model)));
    const list = (items, limit = LONG_LIST) => {
      const entries = (Array.isArray(items) ? items : []).map(item => [item?.titulo || item?.title || item?.termino || item?.idea || item?.nombre || (typeof item === 'string' ? item : item?.texto || ''), item?.desarrollo || item?.descripcion || item?.definicion || item?.explicacion || (item?.titulo || item?.idea ? item.texto : '') || ''])
        .filter(([title]) => title).map(([title, detail]) => detail
          ? `<li><details><summary>${escapeHtml(title)}</summary>${paragraphs(detail)}</details></li>` : `<li><span>${escapeHtml(title)}</span></li>`);
      if (!entries.length) return '';
      const rest = entries.slice(limit);
      return `<ul class="cmp-list">${entries.slice(0, limit).join('')}</ul>${rest.length ? `<details class="cmp-rest"><summary>${t.rest(rest.length)}</summary><ul class="cmp-list">${rest.join('')}</ul></details>` : ''}`;
    };
    const sections = [];
    const add = (id, title, html) => { if (html.replace(/\s/g, '')) sections.push({ id, title, html }); };

    /* De un vistazo */
    const [left, right] = profiles, overlap = dimensionOverlap(left.dimensions, right.dimensions), contrast = processContrast(left.processes, right.processes);
    const tags = (items, fallback) => items.length ? `<p class="cmp-names-list">${items.map(item => `<span>${escapeHtml(item.name)}</span>`).join('')}</p>` : `<p class="cmp-empty">${fallback}</p>`;
    const place = model => [model.universidad, model.ciudad, model.pais].filter(has).join(', ');
    const facts = each(t.school, model => has(model.grupo) ? `<p>${escapeHtml(library.schoolLabel?.(model.grupo) || model.grupo)}</p>` : '')
      + text(t.authors, model => model.autores) + text(t.year, model => Number(model.year) > 0 ? model.year : '') + text(t.place, place)
      + each(t.techniques, model => model.procedimientos?.length || model.micros?.length ? `<p>${t.techniqueCount(model.procedimientos?.length || 0, model.micros?.length || 0)}</p>` : '');
    add('glance', t.glance, `${overlap === null && !contrast ? '' : `<div class="cmp-glance">
      ${overlap === null ? '' : `<div class="cmp-overlap"><h4>${t.verdict[overlapLevel(overlap)]}</h4><p class="cmp-figure">${percent.format(overlap)}</p><p>${t.overlap}</p>
        <div class="cmp-meter" aria-hidden="true"><i style="--v:${overlap.toFixed(3)}"></i></div><small>${t.overlapHelp}</small></div>`}
      ${contrast ? `<dl><div><dt>${t.both}</dt><dd>${tags(contrast.both, t.noShared)}</dd></div>
        <div class="is-a"><dt>${escapeHtml(t.heavier(names[0]))}</dt><dd>${tags(contrast.a, t.noHeavier)}</dd></div>
        <div class="is-b"><dt>${escapeHtml(t.heavier(names[1]))}</dt><dd>${tags(contrast.b, t.noHeavier)}</dd></div></dl>` : ''}</div>`}
      <div class="cmp-facts">${facts}</div>`);

    /* Anatomía del cambio */
    add('anatomy', t.anatomy, `${rose(profiles.map(item => item.dimensions), names)}${columns(profiles.map(item => item.processes), names)}`);

    /* El problema y el cambio */
    add('change', t.change_, text(t.brief, model => model.resumenClaro || model.definicionBreve || model.descripcion)
      + text(t.maintains, model => model.funcionamiento?.queMantieneElProblema) + text(t.works, model => model.funcionamiento?.queSeTrabaja)
      + each(t.how, model => {
        const summary = paragraphs(model.teoriaCambio?.resumen), full = paragraphs(model.teoriaCambio?.explicacion);
        return summary && full ? `<div class="cmp-lead">${summary}</div><details class="cmp-rest"><summary>${t.more}</summary>${full}</details>` : summary || full;
      })
      + text(t.sign, model => model.funcionamiento?.senalDeCambio) + text(t.example, model => model.funcionamiento?.ejemplo));

    /* Fundamentos */
    add('theory', t.theory, text(t.epistemology, model => model.neimeyer?.epistemologico) + text(t.formal, model => model.neimeyer?.teoriaFormal) + text(t.clinical, model => model.neimeyer?.teoriaClinica)
      + text(t.truth, model => model.concepcionVerdad) + text(t.subject, model => model.concepcionSujeto) + text(t.conceptChange, model => model.concepcionCambio) + text(t.therapist, model => model.concepcionTerapeuta)
      + each(t.ideas, model => list(model.ideasPrincipales)) + each(t.concepts, model => list(model.conceptosClave)));

    /* La relación terapéutica */
    const parts = Object.entries(t.allianceParts).filter(([key]) => models.some(model => has(model.alianzaModelo?.[key])));
    add('alliance', t.alliance, parts.map(([key, label], index) => `<details class="cmp-fold"${index ? '' : ' open'}><summary>${label}</summary><div class="cmp-row">${models.map((model, side) => cell(paragraphs(model.alianzaModelo?.[key]), side, names)).join('')}</div></details>`).join(''));

    /* En la consulta */
    const groups = models.map(techniquesByProcess), codes = [...PROCESS_ORDER, ''].filter(code => groups.some(group => group.get(code)?.length));
    const processName = new Map(profiles.flatMap(item => item.processes).map(item => [item.id, item.name]));
    const nameOf = code => t.extra[code] || processName.get(code) || library.processLabel?.(code) || code;
    const technique = item => `<li><details><summary>${escapeHtml(item.name)}${item.kind === 'micro' ? `<small>${t.micro}</small>` : ''}</summary>${paragraphs(item.text)}</details></li>`;
    const techniques = (items = []) => items.length ? `<ul class="cmp-list">${items.slice(0, LONG_LIST).map(technique).join('')}</ul>${items.length > LONG_LIST ? `<details class="cmp-rest"><summary>${t.rest(items.length - LONG_LIST)}</summary><ul class="cmp-list">${items.slice(LONG_LIST).map(technique).join('')}</ul></details>` : ''}` : `<p class="cmp-empty">${t.noTechniques}</p>`;
    const total = code => groups.reduce((sum, group) => sum + (group.get(code)?.length || 0), 0);
    const first = codes.filter(code => code && groups.every(group => group.get(code)?.length)).sort((a, b) => total(b) - total(a))[0] ?? codes[0];
    const shared = code => {
      const sets = groups.map(group => new Set((group.get(code) || []).flatMap(item => item.codes).filter(item => item.startsWith(`${code}_`))));
      return [...sets[0]].filter(item => sets[1].has(item)).map(item => library.subprocessLabel?.(item)).filter(Boolean);
    };
    const sequence = model => {
      const flow = (Array.isArray(model.secuencias) ? model.secuencias : []).find(item => item?.pasos?.length);
      return flow ? `<p class="cmp-seq-title">${escapeHtml(flow.nombre || '')}</p><ol class="cmp-steps">${flow.pasos.map(step => `<li>${has(step.fase) ? `<small>${escapeHtml(step.fase)}</small>` : ''}${escapeHtml(step.accion || step.titulo || '')}</li>`).join('')}</ol>` : '';
    };
    add('practice', t.practice, `${codes.length ? `<div class="cmp-toolbox"><h4>${t.byProcess}</h4><div class="cmp-tabs" role="group" aria-label="${t.byProcess}">${codes.map(code =>
      `<button type="button" data-process="${code}" aria-pressed="${code === first}">${escapeHtml(nameOf(code))}<small aria-label="${escapeHtml(names.map((name, side) => `${name}: ${groups[side].get(code)?.length || 0}`).join(', '))}"><i class="is-a">${groups[0].get(code)?.length || 0}</i><i class="is-b">${groups[1].get(code)?.length || 0}</i></small></button>`).join('')}</div>
      ${codes.map(code => { const common = code ? shared(code) : []; return `<div class="cmp-tools-panel" data-process-panel="${code}"${code === first ? '' : ' hidden'}>${common.length ? `<p class="cmp-common"><b>${t.common}</b> ${common.map(escapeHtml).join(' · ')}</p>` : ''}<div class="cmp-row">${groups.map((group, side) => cell(techniques(group.get(code)), side, names)).join('')}</div></div>`; }).join('')}</div>` : ''}
      ${each(t.sequence, sequence)}`);

    /* Un caso */
    add('case', t.case_, each(t.situation, model => {
      const story = model.casoIlustrativo;
      return has(story?.resumen) || has(story?.situacion) ? `<p class="cmp-seq-title">${escapeHtml(story.titulo || '')}</p>${paragraphs(story.situacion || story.resumen)}${has(story.cierre) ? `<details class="cmp-rest"><summary>${t.moreCase}</summary>${(story.escenas || []).map(scene => `<h5>${escapeHtml(scene.titulo || '')}</h5>${paragraphs(scene.parrafos)}`).join('')}${paragraphs(story.cierre)}</details>` : ''}` : '';
    }));

    /* De dónde vienen */
    const years = models.map(model => Number(model.year)), dated = years.every(year => year > 0);
    const order = years[0] <= years[1] ? [0, 1] : [1, 0], gap = Math.abs(years[0] - years[1]);
    const roots = influenceOverlap(models[0].influencias, models[1].influencias);
    const names_ = items => items.length ? `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : `<p class="cmp-empty">${t.noInfluences}</p>`;
    add('origin', t.origin, `${dated ? `<ol class="cmp-years">${order.map((side, position) => `<li class="is-${side ? 'b' : 'a'}">${position ? `<small>${gap ? t.apart(gap) : t.sameYear}</small>` : ''}<b>${years[side]}</b><span>${escapeHtml(names[side])}</span></li>`).join('')}</ol>` : ''}
      ${text(t.clinicalProblem, model => model.contextoOrigen?.problemaClinico)}${text(t.epoch, model => model.contextoOrigen?.epoca)}${text(t.life, model => model.contextoOrigen?.vida)}
      ${roots.a.length || roots.b.length || roots.both.length ? `<div class="cmp-roots"><h4>${t.influences}</h4><div class="is-a"><h5>${escapeHtml(t.only(names[0]))}</h5>${names_(roots.a)}</div><div class="is-shared"><h5>${t.sharedInfluences}</h5>${names_(roots.both)}</div><div class="is-b"><h5>${escapeHtml(t.only(names[1]))}</h5>${names_(roots.b)}</div>${edge ? `<p>${escapeHtml(t.lineage(titles[edge[0]], titles[edge[1]]))}</p>` : ''}</div>` : ''}`);

    /* Límites y debate */
    const controversy = model => {
      const item = model.controversia;
      return item && has(item.resumen) ? `<p class="cmp-seq-title">${escapeHtml([item.etiqueta, item.nivel && item.max ? `${item.nivel}/${item.max}` : ''].filter(Boolean).join(' · '))}</p>${paragraphs(item.resumen)}` : '';
    };
    const critique = model => model.criticas?.length ? list(model.criticas) : paragraphs([model.controversia?.dimensionEpistemologica, model.controversia?.dimensionClinica, model.controversia?.lecturaClinica, ...[model.controversia?.matices, model.critica?.limitesTeoricos, model.critica?.limitesConceptuales].flat()]);
    const risks = model => {
      const items = [model.riesgosClinicos, model.controversia?.riesgosClinicos, model.critica?.riesgosClinicosEticos].find(Array.isArray);
      return items ? list(items) : paragraphs(model.critica?.riesgoODano);
    };
    add('debate', t.debate, each(t.controversy, model => controversy(model) || paragraphs([model.critica?.clasificacion, model.critica?.naturaleza || model.critica?.planteamiento]))
      + each(t.critique, critique) + text(t.evidence, model => model.critica?.estadoEvidencia || model.critica?.eficacia)
      + each(t.risks, risks) + text(t.use, model => model.controversia?.recomendacionUso || model.critica?.criterioUso || model.critica?.recomendacion) + text(t.note, model => model.notaEpistemologica));
    return sections;
  }

  /* ---------- Gráficos emparejados ---------- */

  const readings = (items, names, value) => `<div class="cmp-reader" aria-live="polite">${items.map(({ pair, name }, index) => `<div data-reading="${index}">
    <h5>${escapeHtml(name)}</h5><div>${pair.map((item, side) => `<div class="is-${side ? 'b' : 'a'}"><small>${escapeHtml(names[side])}</small><b>${escapeHtml(value(item))}</b>${item?.justification ? `<p>${escapeHtml(item.justification)}</p>` : ''}</div>`).join('')}</div></div>`).join('')}</div>`;
  // Cada gráfico se abre por donde más se separan los dos modelos.
  const widest = (items, key) => items.reduce((best, { pair }, index) => { const gap = Math.abs((pair[0]?.[key] || 0) - (pair[1]?.[key] || 0)); return gap > best[1] ? [index, gap] : best; }, [0, 0])[0];
  const figure = (kind, kicker, title, chart, reader, start) => `<figure class="cmp-figure-block is-${kind}" data-start="${start}"><div class="cmp-figure-in"><figcaption><p class="cmp-kicker">${kicker}</p><h4>${title}</h4></figcaption>${chart}${reader}</div></figure>`;
  const legend = names => `<p class="cmp-legend" aria-hidden="true">${names.map((name, side) => `<span class="is-${side ? 'b' : 'a'}">${escapeHtml(name)}</span>`).join('')}</p>`;
  const paired = lists => {
    const source = lists.find(items => items.length) || [];
    return source.map(({ id, name, contextual }) => ({ id, name, contextual, pair: lists.map(items => items.find(item => item.id === id)) }));
  };

  // La rosa de la ficha con cada sector partido en dos: el área sigue siendo el peso.
  function rose(lists, names) {
    const items = paired(lists);
    if (!items.length) return '';
    const R = 100, HOLE = 9, step = 360 / items.length, max = Math.max(...lists.flat().map(item => item.share));
    const radius = share => Math.sqrt(HOLE ** 2 + (share / max) * (R ** 2 - HOLE ** 2));
    const point = (deg, r) => { const rad = deg * Math.PI / 180; return `${(r * Math.cos(rad)).toFixed(2)} ${(r * Math.sin(rad)).toFixed(2)}`; };
    const petal = (share, from, to, side) => {
      if (!(share > 0)) return '';
      // Medio hueco fino entre los dos modelos; el de fuera separa los sectores.
      const r = radius(share), inset = (at, width) => Math.asin(width / at) * 180 / Math.PI, [start, end] = side ? [.35, 1.1] : [1.1, .35];
      const arc = `${point(from + inset(r, start), r)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${point(to - inset(r, end), r)}`;
      return `<g class="cmp-petal is-${side ? 'b' : 'a'}"><path d="M${point(from + inset(HOLE, start), HOLE)} L${arc} L${point(to - inset(HOLE, end), HOLE)} Z" fill="url(#cmpGradient${side})"/><path class="cmp-petal-edge" d="M${arc}"/></g>`;
    };
    const rings = [.05, .1, .2, .4, .8].filter(share => share < max * .92).slice(-2);
    const value = item => item ? percent.format(item.share) : t.noProfile;
    const chart = `<div class="cmp-rose" role="group" aria-label="${t.dimensions}"><svg viewBox="-104 -104 208 208" aria-hidden="true"><defs>${['a', 'b'].map((side, index) => `<radialGradient id="cmpGradient${index}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R}"><stop offset="0" stop-color="var(--${side})" stop-opacity=".14"/><stop offset="1" stop-color="var(--${side})" stop-opacity=".8"/></radialGradient>`).join('')}</defs>
      <circle class="cmp-ring is-outer" r="${R}"/>${items.map((item, index) => { const from = -90 + step * index; return `<path class="cmp-ring" d="M${point(from, HOLE)} L${point(from, R)}"/><g class="cmp-sector" data-pick="${index}"><path class="cmp-hit" d="M0 0 L${point(from, R)} A${R} ${R} 0 0 1 ${point(from + step, R)} Z"/>${petal(item.pair[0]?.share, from, from + step / 2, 0)}${petal(item.pair[1]?.share, from + step / 2, from + step, 1)}</g>`; }).join('')}
      ${rings.map(share => `<circle class="cmp-ring is-scale" r="${radius(share).toFixed(2)}"/><text class="cmp-scale" x="0" y="${(-radius(share) - 1.6).toFixed(2)}">${percent.format(share)}</text>`).join('')}</svg>
      ${items.map((item, index) => { const rad = (-90 + step * (index + .5)) * Math.PI / 180; return `<button type="button" class="cmp-rose-label${Math.cos(rad) < 0 ? ' is-left' : ''}" data-pick="${index}" style="--x:${Math.cos(rad).toFixed(4)};--y:${Math.sin(rad).toFixed(4)}"><span>${escapeHtml(item.name)}</span><b>${item.pair.map((entry, side) => `<i class="is-${side ? 'b' : 'a'}">${entry ? percent.format(entry.share) : '–'}</i>`).join('')}</b></button>`; }).join('')}</div>`;
    return figure('rose', t.dimensionsKicker, t.dimensions, legend(names) + chart, readings(items, names, value), widest(items, 'share'));
  }

  function columns(lists, names) {
    const items = paired(lists);
    if (!items.length) return '';
    const levels = library.processLevels();
    const chart = `<div class="cmp-columns" role="group" aria-label="${t.processes}"><div class="cmp-axis" aria-hidden="true">${[4, 3, 2, 1].map(level => `<span style="--l:${level / 4}">${escapeHtml(levels[level])}</span>`).join('')}</div>
      <div class="cmp-plot">${items.map((item, index) => `<button type="button" class="cmp-column" data-pick="${index}" aria-label="${escapeHtml(`${item.name}. ${names.map((name, side) => `${name}: ${item.pair[side]?.value || t.noProfile}`).join('. ')}`)}"><span class="cmp-column-name">${escapeHtml(item.name)}</span><span class="cmp-tracks">${item.pair.map((entry, side) => `<i class="is-${side ? 'b' : 'a'}" style="--v:${(entry?.score || 0) / 4}"></i>`).join('')}</span></button>`).join('')}</div></div>`;
    return figure('columns', t.processesKicker, t.processes, legend(names) + chart, readings(items, names, item => item ? item.value : t.noProfile), widest(items, 'score'));
  }

  function wireCharts() {
    body.querySelectorAll('.cmp-figure-block').forEach(block => {
      const select = index => {
        block.querySelectorAll('[data-pick]').forEach(mark => {
          mark.classList.toggle('is-on', mark.dataset.pick === index);
          if (mark.matches('button')) mark.setAttribute('aria-pressed', String(mark.dataset.pick === index));
        });
        block.querySelectorAll('[data-reading]').forEach(item => item.classList.toggle('is-on', item.dataset.reading === index));
      };
      const pick = event => {
        const mark = event.target.closest('[data-pick]');
        if (mark && (event.type !== 'pointerover' || event.pointerType === 'mouse')) select(mark.dataset.pick);
      };
      ['click', 'focusin', 'pointerover'].forEach(type => block.addEventListener(type, pick));
      select(block.dataset.start);
    });
  }

  /* ---------- Navegación por capítulos ---------- */

  function renderSections(sections, names) {
    nav.innerHTML = sections.map(item => `<button type="button" data-go="${item.id}">${t.nav[item.id]}</button>`).join('');
    body.innerHTML = `<div class="cmp-names" aria-hidden="true"><span></span><b class="is-a">${escapeHtml(names[0])}</b><b class="is-b">${escapeHtml(names[1])}</b></div>
      ${sections.map((item, index) => `<section class="cmp-section" id="cmp-${item.id}" tabindex="-1" aria-labelledby="cmp-${item.id}-title"><div class="cmp-section-head"><span aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><h3 id="cmp-${item.id}-title">${item.title}</h3></div>${item.html}</section>`).join('')}
      <div class="cmp-end"><p>${t.end}</p>${[0, 1].map(side => `<a class="is-${side ? 'b' : 'a'}" href="${base}${encodeURIComponent(selected[side])}">${escapeHtml(chosen(side).title)}</a>`).join('')}</div>`;
    wireCharts();
    spy?.disconnect();
    spy = new win.IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      nav.querySelectorAll('button').forEach(button => {
        const on = `cmp-${button.dataset.go}` === entry.target.id;
        on ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current');
        if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: button.offsetLeft - nav.clientWidth / 2 + button.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
      });
    }), { root: scroller, rootMargin: '-28% 0px -66% 0px' });
    body.querySelectorAll('.cmp-section').forEach(section => spy.observe(section));
  }

  async function render() {
    const current = ++run, ready = [0, 1].every(chosen);
    [0, 1].forEach(renderSide);
    const colors = pairColors(...[0, 1].map(index => chosen(index) ? colorOf(chosen(index)) : '#d9aa3f'));
    dialog.style.setProperty('--a', colors[0]);
    dialog.style.setProperty('--b', colors[1]);
    dialog.classList.toggle('is-ready', ready);
    dialog.querySelectorAll('[data-do="swap"], [data-do="share"]').forEach(button => { button.hidden = !ready; });
    linkField.hidden = true;
    if (!ready) { if (selected.some(Boolean)) { body.replaceChildren(); nav.replaceChildren(); } else renderStart(); return; }
    status.textContent = t.loading;
    body.replaceChildren(); nav.replaceChildren();
    try {
      edgesRequest ??= library.readJson('Core/Influencias/modelos_influencias.json').then(normalizeInfluences).catch(() => []);
      const [models, edges] = await Promise.all([Promise.all(selected.map(id => library.fullModel(id))), edgesRequest]);
      if (current !== run || !dialog.open) return;
      if (!models.every(Boolean)) throw new Error('Model unavailable');
      const titles = selected.map(id => catalog.get(id).title), names = titles.map(plain);
      const keys = models.map((model, index) => new Set([model.id, selected[index]]));
      const linked = (from, to) => edges.some(edge => keys[from].has(edge.from) && keys[to].has(edge.to));
      const edge = linked(0, 1) ? [0, 1] : linked(1, 0) ? [1, 0] : null;
      status.textContent = '';
      renderSections(buildSections(models, names, titles, edge), names);
    } catch (error) {
      if (current !== run || !dialog.open) return;
      console.error('[Atlas] comparison failed', error);
      fail();
    }
  }

  function fail() {
    status.textContent = `${t.failed} `;
    const retry = doc.createElement('button');
    retry.type = 'button'; retry.textContent = t.retry; retry.dataset.do = 'retry';
    status.append(retry);
  }

  /* ---------- Selector ---------- */

  const profiles = () => profilesRequest ??= (async () => {
    const url = win.TMPS_ATLAS_STATIC_DATA?.profiles;
    if (!url) return new Map();
    const raw = await (await win.fetch(url)).json();
    await library.loadCatalog();
    return new Map(library.models().filter(model => raw[model.file]).map(model => [library.publicId(model.id) || model.id, library.changeProfile(raw[model.file])]));
  })().catch(() => { profilesRequest = undefined; return new Map(); });

  const option = item => `<li><button type="button" data-model="${escapeHtml(item.id)}" style="--c:${colorOf(item)}"${selected[slot] === item.id ? ' aria-current="true"' : ''}><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml([item.authors, meta(item)].filter(Boolean).join(' · '))}</span></button></li>`;
  const group = (title, items) => items.length ? `<section><h4>${title}</h4><ul>${items.map(option).join('')}</ul></section>` : '';

  async function renderOptions() {
    const query = searchable(filter.value).trim().split(/\s+/).filter(Boolean), other = selected[1 - slot], opened = slot;
    const matches = [...catalog.values()].filter(item => item.id !== other && (!school || item.school === school)
      && query.every(word => searchable([item.title, item.authors, schoolName(item), item.year, item.id].join(' ')).includes(word)));
    const free = !query.length && !school;
    const all = () => group(free ? t.every : '', matches);
    options.innerHTML = all();
    $('.cmp-picker-status').textContent = matches.length ? '' : t.none;
    schools.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.school === school)));
    if (!free || !other) return;
    // Con un modelo ya elegido se proponen vecinos y contrastes de su perfil.
    const known = await profiles(), mine = known.get(other);
    if (!mine || slot !== opened || filter.value || school) return;
    const near = matches.map(item => [item, known.has(item.id) ? profileDistance(mine, known.get(item.id)) : null]).filter(([, value]) => value !== null).sort((a, b) => a[1] - b[1]).map(([item]) => item);
    options.innerHTML = `<div class="cmp-suggested">${group(t.close_, near.slice(0, 4))}${group(t.far, near.slice(-4).reverse())}</div>${all()}`;
  }

  function openPicker(index) {
    slot = index; school = ''; filter.value = '';
    $('#cmpPickerTitle').textContent = chosen(1 - index) ? t.with : t.choose;
    const names = [...new Map([...catalog.values()].map(item => [item.school, item])).values()].sort((a, b) => schoolName(a).localeCompare(schoolName(b), locale));
    schools.innerHTML = `<button type="button" data-school="">${t.all}</button>${names.map(item => `<button type="button" data-school="${escapeHtml(item.school)}" style="--c:${colorOf(item)}">${escapeHtml(schoolName(item))}</button>`).join('')}`;
    picker.hidden = false; scroller.inert = true;
    picker.scrollTop = 0;
    void renderOptions();
    filter.focus();
  }

  function closePicker(focus = true) {
    if (slot === null) return;
    const side = sides[slot];
    slot = null; picker.hidden = true; scroller.inert = false;
    if (focus) side.querySelector('[data-pick-slot]')?.focus();
  }

  function choose(id) {
    const index = slot;
    selected[index] = id;
    closePicker(false);
    scroller.scrollTop = 0;
    void render();
    sides[index].querySelector('[data-pick-slot]')?.focus({ preventScroll: true });
  }

  function notify(message) {
    toast.textContent = message;
    win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => { toast.textContent = ''; }, 2600);
  }

  async function shareLink() {
    const url = comparisonLink(win.location.origin, base, selected);
    try {
      await win.navigator.clipboard.writeText(url);
      notify(t.copied);
    } catch {
      linkField.value = url; linkField.hidden = false;
      linkField.focus(); linkField.select();
    }
  }

  async function start(pair) {
    closePicker(false);
    const current = ++run;
    [0, 1].forEach(renderSide);
    body.replaceChildren(); nav.replaceChildren();
    status.textContent = catalog ? '' : t.loading;
    try {
      catalog ??= await load();
      if (current !== run || !dialog.open) return;
      selected = [0, 1].map(index => catalog.has(pair[index]) ? pair[index] : '');
      await render();
      if (pair.length === 2 && selected.some(id => !id)) status.textContent = t.missing;
      else if (!selected.every(Boolean)) status.textContent = '';
      // Desde una ficha ya hay un modelo: se pasa directamente a elegir el otro.
      if (pair.length === 1 && selected[0]) openPicker(1);
    } catch (error) {
      if (current !== run || !dialog.open) return;
      start.pending = pair;
      fail();
    }
  }

  const actions = {
    close: () => dialog.close(),
    cancel: () => closePicker(),
    swap: () => { selected.reverse(); void render(); },
    share: shareLink,
    retry: () => catalog ? render() : start(start.pending || []),
  };
  dialog.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    const data = target.dataset;
    if (data.do) actions[data.do]();
    else if (data.pickSlot) openPicker(Number(data.pickSlot));
    else if (data.model) choose(data.model);
    else if (data.school !== undefined) { school = data.school; void renderOptions(); }
    else if (data.pair) { selected = data.pair.split(','); scroller.scrollTop = 0; void render(); }
    else if (data.go) {
      const section = $(`#cmp-${data.go}`);
      section.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      section.focus({ preventScroll: true });
    } else if (data.process !== undefined) {
      body.querySelectorAll('[data-process]').forEach(button => button.setAttribute('aria-pressed', String(button === target)));
      body.querySelectorAll('[data-process-panel]').forEach(panel => { panel.hidden = panel.dataset.processPanel !== data.process; });
    }
  });
  filter.addEventListener('input', renderOptions);
  picker.addEventListener('keydown', event => {
    const buttons = [...options.querySelectorAll('button')], index = buttons.indexOf(event.target);
    if (event.key === 'Enter' && event.target === filter && filter.value.trim() && buttons.length) { event.preventDefault(); buttons[0].click(); }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || (index < 0 && event.target !== filter)) return;
    event.preventDefault();
    (buttons[index + (event.key === 'ArrowDown' ? 1 : -1)] || filter).focus();
  });
  dialog.addEventListener('cancel', event => {
    if (slot === null) return;
    event.preventDefault();
    closePicker();
  });
  dialog.addEventListener('keydown', event => { if (event.key === 'Escape') event.stopPropagation(); });
  dialog.addEventListener('close', () => {
    run++;
    closePicker(false);
    if (trigger?.isConnected && !trigger.hidden) trigger.focus({ preventScroll: true });
  });

  return {
    open(pair, opener) {
      trigger = opener;
      if (!dialog.open) dialog.showModal();
      scroller.scrollTop = 0;
      return start(pair);
    },
  };
}
