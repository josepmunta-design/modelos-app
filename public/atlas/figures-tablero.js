// Lo que comparten las fichas de tablero (BOARDS en figures.js): la lista, el texto que cambia y la imagen, a la vez
// en la pantalla; y las imágenes sin borde de foto (objetos recortados o fundidas con el fondo).
import { calm, cite, credit, esc, heading, ours, press, quote, text, title } from './figures.js';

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
// Escena a pantalla completa (story con wide:true): la foto llena la lámina y el texto va en su zona de sombra.
// Lo que va encima se coloca en % de la foto; --py es la altura por la que se recorta (0 arriba, 1 abajo).
export const wide = (ctx, name, inside, more = '') => `<div class="fig-stage"><div class="fig-sheet fig-${name}" ${more}>${inside}</div>${credit(ctx)}</div>`;
export const told = (pair, ref, before) => `<p class="fig-said">${esc(L(pair))}${ref ? quote(ref, before) : ''}</p>`;
export const SIDE = `<div class="fig-side">${READER}<div class="fig-actions"></div></div>`;
export const hand = (pair, more = '', c = '') => `<p class="fig-hand ${c}" ${more}>${esc(L(pair)).replace(/\|/g, '<br>')}</p>`;
export const photo = (ctx, name, [width, height], more = '') => prop(ctx, name, [width, height], more).replace('class="fig-prop"', 'class="fig-prop is-photo"');
// Un recorte en penumbra con una zona iluminada: --sx, --sy (centro) y --sw, --sh (radios), en % de la hoja.
export const lit = (ctx, name, size) => photo(ctx, name, size, 'data-far') + photo(ctx, name, size, 'data-near');
// Escena por pasos: a la izquierda la lista, en medio el texto del módulo con lo que cuenta el autor, a la derecha la imagen.
// tales: por paso, [[es, en], cita, aviso]. show(paso) mueve la imagen; actions(paso) devuelve botones propios (data-do).
export function story(ctx, kind, module, { intro, items, tales = [], stage, show, actions, act, after, wide }){
  const list = items || (Array.isArray(module.datos) ? module.datos.flatMap((item) => item.items || [item]) : module.datos.posiciones), last = list.length - 1;
  const root = ctx.scene(kind, layout3(`<div>${heading(module)}</div>${intro || ''}`, `<div class="fig-list">${stepList(list)}</div>`, SIDE, stage), [module]); if (wide) root.classList.add('is-wide');
  const reader = root.querySelector('.fig-reader'), bar = root.querySelector('.fig-actions'), buttons = [...root.querySelectorAll('[data-step]')];
  const api = { root, reader, bar, list, now:0, $:(css) => root.querySelector(css), all:(css) => [...root.querySelectorAll(css)] };
  api.write = (html) => { reader.innerHTML = html; };
  api.buttons = () => { bar.innerHTML = `${actions?.(api.now) || ''}<button type="button" ${actions?.(api.now) ? '' : 'class="is-main"'} data-next>${esc(api.now < last ? ctx.t('figures.nextStep', 'Paso siguiente') : ctx.t('figures.restart', 'Volver a empezar'))}</button>`; };
  api.go = (to) => { api.now = to; root.dataset.step = to; mark(buttons, buttons[to]); const item = list[to], tale = tales[to]; api.write(`<h4>${esc(title(item))}</h4><p>${esc(text(item))}${cite(item)}</p>${tale ? told(...tale) : ''}${after?.(to) || ''}`); show?.(to); api.buttons(); };
  buttons.forEach((button, i) => button.addEventListener('click', () => api.go(i)));
  root.addEventListener('click', (event) => { const button = event.target.closest('[data-next],[data-do]'); if (!button) return; if ('next' in button.dataset){ api.go(api.now < last ? api.now + 1 : 0); bar.querySelector('[data-next]').focus({ preventScroll:true }); } else act?.(button.dataset.do, api, button); });
  return api;
}
// Lienzo WebGL a pantalla de la escena: fragment recibe uv (0-1, el cero abajo), size (px) y time, más los valores de feed(gl, set).
// Devuelve { paint }, o null si el navegador no tiene WebGL (cada escena pone entonces su dibujo fijo).
export function shader(stage, canvas, fragment, feed){
  const gl = canvas.getContext('webgl', { premultipliedAlpha:true, alpha:true, antialias:false }); if (!gl) return null;
  const make = (type, source) => { const item = gl.createShader(type); gl.shaderSource(item, source); gl.compileShader(item); if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(item)); return item; };
  const program = gl.createProgram(); gl.attachShader(program, make(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }')); gl.attachShader(program, make(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 uv; uniform vec2 size; uniform float time;\n${fragment}`)); gl.linkProgram(program); gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'p'); const spot = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(spot); gl.vertexAttribPointer(spot, 2, gl.FLOAT, false, 0, 0);
  const places = {}, set = (name, ...values) => { const at = places[name] ??= gl.getUniformLocation(program, name); if (Array.isArray(values[0]) || values[0] instanceof Float32Array) gl[`uniform${values[1]}fv`](at, values[0]); else gl[`uniform${values.length}f`](at, ...values); };
  let frame = 0, visible = false, last = 0;
  const paint = (now = last) => { last = now; if (!canvas.width) return; gl.viewport(0, 0, canvas.width, canvas.height); set('size', canvas.width, canvas.height); set('time', now / 1000); if (feed(gl, set, now / 1000) === false) return; gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const loop = (now) => { paint(now); frame = visible ? requestAnimationFrame(loop) : 0; };
  new ResizeObserver(() => { const ratio = Math.min(devicePixelRatio || 1, 1.5); canvas.width = Math.round(stage.clientWidth * ratio); canvas.height = Math.round(stage.clientHeight * ratio); paint(); }).observe(stage);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !calm.matches && !frame) frame = requestAnimationFrame(loop); }, { threshold:.1 }).observe(stage);
  return { gl, paint:() => { if (calm.matches) paint(4000); } };
}
