import { modelYear } from '../data.js';

// Geometría y selección de la Cronología. Sin DOM, con pruebas.

export function schoolIdOf(library, grupo) {
  const route = library.routeForSchool(grupo), path = route && library.schoolPathFor(route.group, route.target);
  return path ? decodeURIComponent(path.split('/').filter(Boolean).pop()) : '';
}
export const readSchools = value => [...new Set(String(value || '').split(',').map(id => id.trim()).filter(Boolean))];

// Con todas a la vista, elegir una la aísla; después cada una se suma o se quita.
// Sin ninguna, o con todas, vuelve a verse la historia entera.
export function toggleSchool(selected, id, available) {
  if (!id) return [];
  const next = selected.includes(id) ? selected.filter(item => item !== id) : [...selected, id];
  return available.every(item => next.includes(item)) ? [] : available.filter(item => next.includes(item));
}

export function inOrder(models) {
  return [...models].sort((a, b) => (modelYear(a) ?? 9999) - (modelYear(b) ?? 9999) || String(a.label || '').localeCompare(String(b.label || '')));
}
export function pick(models, schools, idOf) {
  const wanted = new Set(schools);
  return inOrder(wanted.size ? models.filter(model => wanted.has(idOf(model.grupo))) : models);
}

// Obras de referencia: van a todo el ancho. Se eligen a mano; la década que no
// tenga ninguna a la vista enseña así la más importante de las suyas.
export const LANDMARKS = new Set(`psicoanalisis-clasico-freud conductismo-clasico-watson-1913 condicionamiento-clasico-pavlov-1927
  relaciones-objeto-klein condicionamiento-operante-skinner-1938 terapia-centrada-en-la-persona-rogers-1951 terapia-gestalt-perls-1951
  rebt-terapia-racional-emotiva-ellis k1kelly55 escuela-palo-alto-mri-1959 terapia-familiar-estructural-1965
  terapia-cognitiva-beck-depresion-1967 psicoterapia-existencial-yalom-1980 emdr-shapiro-1989 terapia-narrativa-white-epston
  terapia-dialectico-conductual-linehan-1993 act-hayes-strosahl-wilson-1999 mbct-segal-williams-teasdale-2002
  process-based-therapy-hayes-hofmann-2020`.split(/\s+/));

const importance = model => Number(model.importance) || 0;

// Las fotos alternan a los dos lados del eje. Cada una ocupa dos filas y la
// siguiente empieza una más abajo: así quedan escalonadas sin medir nada. Las
// obras de referencia ocupan las dos columnas, en su sitio.
export function arrange(models, landmark = model => LANDMARKS.has(String(model.id))) {
  const decades = [], undated = [];
  let last = null;
  for (const model of inOrder(models)) {
    const year = modelYear(model);
    if (year === null) { undated.push(model); continue; }
    const decade = Math.floor(year / 10) * 10;
    if (decades.at(-1)?.decade !== decade) decades.push({ decade, gap: last !== null && decade - last > 19 ? year - last : 0, models: [] });
    decades.at(-1).models.push(model);
    last = year;
  }
  if (undated.length) decades.push({ decade: null, gap: 0, models: undated });
  for (const section of decades) {
    const top = Math.max(...section.models.map(importance));
    const lead = top >= 3 && !section.models.some(landmark) ? section.models.find(model => importance(model) === top) : null;
    let row = 1, side = 0, open = false;
    section.items = section.models.map(model => {
      const wide = section.decade !== null && (landmark(model) || model === lead);
      if (wide) {
        if (open) row++;
        open = false; side = 0;
        return { model, wide, side: 0, row: row++ };
      }
      const item = { model, wide, side, row: row++ };
      side = 1 - side; open = true;
      return item;
    });
    const counts = new Map();
    for (const model of section.models) counts.set(model.grupo, (counts.get(model.grupo) || 0) + 1);
    section.schools = [...counts].map(([grupo, count]) => ({ grupo, count })).sort((a, b) => b.count - a.count);
  }
  const years = models.map(modelYear).filter(year => year !== null);
  return { decades, range: years.length ? [Math.min(...years), Math.max(...years)] : null };
}
