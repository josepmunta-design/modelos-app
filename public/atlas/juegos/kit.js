import { text, escapeHtml } from '../ui.js';
import { EMPTY, dayKey, learn, light, need, random, rankOf, readProgress, streak } from './core.js';

export { text, escapeHtml };
export const $ = (selector, host = document) => host.querySelector(selector);
export const $$ = (selector, host = document) => [...host.querySelectorAll(selector)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const wait = ms => new Promise(resolve => setTimeout(resolve, calm.matches ? Math.min(ms, 60) : ms));

const KEY = 'tmps.juegos', FILES = '/atlas/generated-data/files/';
export const RANK_NAMES = () => text('Primer día|Prácticas|Residencia|Consulta propia|Supervisión|Maestría', 'First day|Placement|Residency|Own practice|Supervision|Mastery').split('|');
export const GAMES = [
  { id: 'sala', name: text('La sala', 'The room'), line: text('Un paciente dice algo y las terapias le responden. ¿Reconoces quién habla?', 'A client says something and the therapies reply. Can you tell who’s speaking?') },
  { id: 'secreto', name: text('El modelo secreto', 'The secret model'), line: text('Hay uno escondido entre veinticuatro. Cada intento te dice cuánto se le parece.', 'One is hiding among twenty-four. Each guess tells you how alike they are.') },
  { id: 'tablero', name: text('Mismo gesto, otro nombre', 'Same move, other name'), line: text('Dieciséis palabras, cuatro grupos. Encuentra lo que tienen en común.', 'Sixteen words, four groups. Find what they have in common.') },
  { id: 'antes', name: text('Antes y después', 'Before and after'), line: text('Coloca cada modelo en su momento de la historia. Tres errores y se acaba.', 'Place each model at its moment in history. Three mistakes and it’s over.') },
  { id: 'hilo', name: text('El hilo', 'The thread'), line: text('Llega de un modelo a otro, de influencia en influencia, por el camino más corto.', 'Get from one model to another, one influence at a time, by the shortest path.') },
];

// Sonidos breves, sin archivos: dos o tres notas de un oscilador.
let audio;
function play(notes, { type = 'sine', gain = .05, step = .09, length = .28 } = {}) {
  try {
    audio ||= new AudioContext(); if (audio.state === 'suspended') audio.resume();
    notes.forEach((frequency, i) => {
      const at = audio.currentTime + i * step, tone = audio.createOscillator(), level = audio.createGain();
      tone.type = type; tone.frequency.value = frequency; tone.connect(level).connect(audio.destination);
      level.gain.setValueAtTime(0, at); level.gain.linearRampToValueAtTime(gain, at + .012); level.gain.exponentialRampToValueAtTime(.0001, at + length);
      tone.start(at); tone.stop(at + length + .02);
    });
  } catch { /* sin sonido se juega igual */ }
}
const SOUNDS = { tap: () => play([330], { gain: .02, length: .12 }), ok: () => play([523, 784]), no: () => play([196, 165], { type: 'triangle', gain: .06, step: .12 }), lit: () => play([659, 880, 1175], { gain: .035, step: .07, length: .5 }), win: () => play([392, 523, 659, 784, 1047], { gain: .045, step: .1, length: .7 }) };

export function createKit(data) {
  let progress; try { progress = readProgress(localStorage.getItem(KEY)); } catch { progress = structuredClone(EMPTY); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* modo privado */ } };
  const { models, schools } = data, library = text('/modelos/', '/en/models/');
  const still = (model, size = 's') => FILES + (size ? model.i.replace(/\.\w+$/, `-${size}.webp`) : model.i);
  const kit = {
    data, models, progress, save, library,
    still, color: model => schools[model.g].c, school: model => schools[model.g].n, page: model => library + encodeURIComponent(model.id),
    img: (model, size = 's', eager = false) => `<img src="${still(model, size)}" alt="" width="640" height="360" decoding="async"${eager ? '' : ' loading="lazy"'}>`,
    light: model => light(progress.m[model.id]), need: model => need(progress.m[model.id]),
    lit: () => models.filter(model => light(progress.m[model.id])).length,
    rank: () => rankOf(kit.lit()), days: () => streak(progress.d, dayKey()),
    today: () => progress.d[dayKey()] || {},
    sound: name => progress.sound && SOUNDS[name]?.(),
    // Una partida: qué modelos han salido, cuáles se han encendido y con qué azar se juega.
    match(game, daily) {
      const seen = new Map();
      return {
        game, daily, rng: random(daily ? `${dayKey()}:${game}` : `${Date.now()}:${Math.random()}`),
        // En el reto del día pesa igual para todos; en partida libre, lo que a ti te cuesta.
        weight: model => daily ? 1 + model.w : kit.need(model) * (1 + model.w),
        learn(model, right) {
          const before = seen.get(model)?.before ?? kit.light(model);
          learn(progress, model.id, right); save();
          seen.set(model, { before, now: kit.light(model), right: right && seen.get(model)?.right !== false });
        },
        seen,
      };
    },
  };
  return kit;
}
export const percent = value => new Intl.NumberFormat(document.documentElement.lang, { style: 'percent', maximumFractionDigits: 0 }).format(value);
export const face = (kit, model, { tag = 'span', attrs = '', cls = '', size = 's', note = `${model.a}${model.a ? ', ' : ''}${model.y}`, extra = '' } = {}) =>
  `<${tag} class="face ${cls}" style="--school:${kit.color(model)}" ${attrs}><span class="face-pic">${kit.img(model, size, true)}</span><strong>${escapeHtml(model.b)}</strong><small>${escapeHtml(note)}</small>${extra}</${tag}>`;
export const readLink = (kit, model) => `<a class="read" href="${kit.page(model)}" target="_blank" rel="noopener">${text('Leer su ficha', 'Read the profile')}</a>`;
export function focusOn(node) { if (!node) return; node.tabIndex = -1; node.focus({ preventScroll: true }); }
