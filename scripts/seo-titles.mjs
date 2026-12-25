import fs from 'node:fs/promises';
import { normalizeGroup } from './seo-navigation.mjs';

/*
 * Título y descripción con los que cada ficha sale en los buscadores y al
 * compartirla. Los nombres de búsqueda se editan en seo-titulos.json.
 */

const NAMES = JSON.parse(await fs.readFile(new URL('./seo-titulos.json', import.meta.url), 'utf8'));

// Google recorta alrededor de 60 caracteres: se usa la coletilla más larga que cabe.
export const TITLE_MAX = 62;

// Una teoría o una corriente no tiene «técnicas»; una práctica cuestionada no se
// presenta como un tratamiento más.
const THEORY = /^(teor[ií]a|modelo|marco|psicolog[ií]a (?!anal|individual)|sesgos|locus|inteligencia|indefensi[oó]n|ley |principio|autopoiesis|constru|condicionamiento|conductismo|aprendizaje|neurobiolog[ií]a|movimiento|integraci[oó]n|apego|autoinvalidaci|respuesta sexual|confucianismo|tao[ií]smo|ky[oō]kan|mapas|objeto|falla|psiquiatr[ií]a|programas de refuerzo)/i;
const TAILS = {
  es: {
    therapy: [': qué es, técnicas y autores', ': qué es y técnicas', ': qué es'],
    theory: [': qué es, ideas clave y autores', ': qué es e ideas clave', ': qué es'],
    disputed: [': qué es, origen y críticas', ': qué es y críticas', ': qué es'],
  },
  en: {
    therapy: [': Techniques, Theory and Authors', ': Techniques and Theory', ': What It Is'],
    theory: [': Key Ideas, Theory and Authors', ': Key Ideas and Authors', ': Key Ideas'],
    disputed: [': Origins, Claims and Criticism', ': Origins and Criticism', ': Criticism'],
  },
};
const PLURAL = /^(equipos|grupos|programas|t[eé]cnicas|sesgos|relaciones|constelaciones|terapias|boot camps|entrenamientos|mapas|sistemas|las |rupturas|autopoiesis y|fenomenolog[ií]a y|positivismo y|pragmatismo y|sist[eé]mica y)/i;

const groupKey = model => normalizeGroup(model.__canonicalGroup || model.grupo);

export function titleKind(model, spanishName) {
  const group = groupKey(model);
  if (group === normalizeGroup('Fronteras')) return 'disputed';
  if (group.startsWith(normalizeGroup('Epistemolog'))) return 'theory';
  return THEORY.test(spanishName) ? 'theory' : 'therapy';
}

export function modelTitle(model, locale = 'es', spanishLabel = model.label) {
  const name = NAMES[locale]?.[model.id] || model.label;
  const tails = TAILS[locale][titleKind(model, NAMES.es[model.id] || spanishLabel)]
    .map(tail => locale === 'es' && PLURAL.test(name) ? tail.replace('qué es', 'qué son') : tail)
    // «Técnicas de relajación: qué son y técnicas» no dice nada.
    .filter(tail => !(/^técnicas/i.test(name) && tail.includes('técnicas')));
  return name + (tails.find(tail => (name + tail).length <= TITLE_MAX) || '');
}

// Frases enteras hasta donde quepan. Solo se corta con «…» si la primera ya no cabe.
export function modelDescription(text, max = 158, min = 70) {
  const clean = String(text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  let cut = 0;
  for (const match of clean.matchAll(/[.!?…](?=\s+[A-ZÁÉÍÓÚÑ¿¡«"])/g)) {
    // «Marsha M. Linehan» o «et al. (1999)» no terminan frase.
    if (/(?:^|[\s(.])(?:\p{Lu}|al|cols|Dr|Dra|vs|p|ej|e\.g|i\.e)$/u.test(clean.slice(0, match.index))) continue;
    if (match.index + 1 > max) break;
    cut = match.index + 1;
  }
  if (cut >= min) return clean.slice(0, cut);
  const clipped = clean.slice(0, max - 1);
  return `${clipped.slice(0, clipped.lastIndexOf(' ')).replace(/(?:[\s,;:.–—-]|\s\p{Lu}(?=[\s.]*$))+$/u, '')}…`;
}
