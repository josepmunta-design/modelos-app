// Lo que comparten las fichas de Kelly y Skinner: la lista, el texto que cambia y la imagen, a la vez
// en la pantalla; y las imágenes sin borde de foto (objetos recortados o fundidas con el fondo).
import { calm, cite, esc, ours, press, text, title } from './figures.js';

export const L = (pair) => pair[document.documentElement.lang.startsWith('en') ? 1 : 0];
export const READER = '<div class="fig-reader" aria-live="polite"></div>';
export const stepList = (steps) => `<ol class="fig-steps">${steps.map((step, i) => `<li><button type="button" data-step="${i}" aria-pressed="false"><i>${i + 1}</i>${esc(title(step))}</button></li>`).join('')}</ol>`;
// groups: [título, botones]
export const listOf = (key, groups) => { let i = 0; return `<nav class="fig-list">${groups.map(([name, items]) => `<div>${name ? `<h4>${esc(name)}</h4>` : ''}${items.map((item) => `<button type="button" data-${key}="${i++}" aria-pressed="false">${esc(title(item))}</button>`).join('')}</div>`).join('')}</nav>`; };
export const layout3 = (top, list, reader, stage) => `<div class="fig-top">${top}</div><div class="fig-board">${list}${reader}<div class="fig-show">${stage}</div></div>`;
// En el móvil la lista se desliza de lado: la opción elegida queda siempre a la vista.
export const mark = (buttons, on) => { press(buttons, on); const bar = on?.closest('.fig-list') || on?.closest('.fig-steps'); if (bar && bar.scrollWidth > bar.clientWidth + 4) bar.scrollTo({ left:bar.scrollLeft + on.getBoundingClientRect().left - bar.getBoundingClientRect().left - 40, behavior:calm.matches ? 'auto' : 'smooth' }); };
export const example = (ctx, item) => `<div><h5>${esc(ctx.t('architecture.clinicalExample', 'Ejemplo clínico'))}</h5><p>${esc(item.ejemploClinico)}${ours(ctx)}</p></div>`;
export const reading = (ctx, item) => `<div><h4>${esc(title(item))}</h4><p>${esc(text(item))}${cite(item)}</p></div>${example(ctx, item)}`;
export const asset = (ctx, name, done) => { const image = new Image(); image.onload = done; image.src = `/assets/escenas/${ctx.modelId}/${name}${innerWidth < 900 ? '-m' : ''}.webp`; return image; };
// Un objeto recortado con herramientas-escenas/recortar-negro.py: pizarra, plano, mesa, caja…
export const prop = (ctx, name, [width, height], more = '') => { const url = `/assets/escenas/${ctx.modelId}/${name}`; return `<img class="fig-prop" src="${url}.webp" srcset="${url}-m.webp 900w, ${url}.webp ${width}w" sizes="(max-width:900px) 100vw, 60vw" width="${width}" height="${height}" alt="" loading="lazy" decoding="async" draggable="false" ${more}>`; };
