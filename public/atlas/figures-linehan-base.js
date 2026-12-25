// Lo común a las escenas de la terapia dialéctica conductual (figures-linehan.js y figures-linehan-habilidades.js).
import { calm, credit, esc } from './figures.js';
import { L, hand, photo, story, wide } from './figures-tablero.js';

export const t = (pair) => esc(L(pair)).replace(/\|/g, '<br>');
export const on = (nodes, test) => nodes.forEach((node, i) => { node.dataset.on = Boolean(test(node, i)); });
export const button = (key, pair, main) => `<button type="button" ${main ? 'class="is-main"' : ''} data-do="${key}">${t(pair)}</button>`;
// Texto a mano que solo se ve en ciertos pasos: where es '0 2 3'; left y top, en % de la hoja.
export const note = (pair, where, left, top, c = '', more = '') => hand(pair, `data-at="${where}" style="left:${left}%;top:${top}%;${more}"`, c);
export const put = (left, top, width, more = '') => `style="inset:auto;left:${left}%;top:${top}%;width:${width}%;height:auto;${more}"`;
export const free = (ctx, name, inside, more = '') => `<div class="fig-stage is-free"><div class="fig-sheet fig-${name}" ${more}>${inside}${credit(ctx)}</div></div>`;
// Foto a pantalla completa. whole: se ve entera, pegada a la derecha; si no, llena el ancho y se recorta por la altura py.
export const scenery = (ctx, name, image, inside, { py = .5, whole } = {}) => wide(ctx, `${name}${whole ? ' is-whole' : ''}`, photo(ctx, image, [1672, 941]) + inside, `style="--py:${py};--px:0"`);
// La escena por pasos de siempre, con lo que se repite: textos por paso y una línea de tiempo que se corta al cambiar.
export function tell(ctx, kind, cfg, spec){
  let timers = []; const line = { at(ms, run){ if (calm.matches) run(); else timers.push(setTimeout(run, ms)); }, stop(){ timers.forEach(clearTimeout); timers = []; } };
  const scene = story(ctx, kind, ctx.get(cfg.module), { ...spec,
    act(what, api, node){ line.stop(); spec.act?.(what, api, node); },
    show(to){ line.stop(); scene.see(to); spec.show?.(to); } });
  scene.root.classList.add('is-dbt'); scene.line = line;
  scene.see = (to) => { on(scene.all('[data-at]'), (node) => node.dataset.at.split(' ').includes(String(to))); };
  return scene;
}
