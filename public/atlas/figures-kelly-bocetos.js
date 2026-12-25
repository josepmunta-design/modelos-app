// Kelly: un boceto por corolario y una foto por propiedad. Cada uno parte de un ejemplo del propio
// Kelly (The Psychology of Personal Constructs, 1955, I); la página va en `ref` y sale citada en la ficha.
// Los bocetos se dibujan a línea en 800 × 600. Las fotos son de 4:3; la luna es de la NASA.
import { calm, cite, esc, heading, ours, press, quote, random, text, title, watch } from './figures.js';
import { L, prop } from './figures-tablero.js';

const EL = (id) => (svg) => svg.querySelector(`#${id}`);

/* ---- Lápiz: trazos con pulso, dos pasadas y clases por estado ----
   v0 v1 v2: solo se ve en ese paso.  h0 h1 h2: se ilumina en ese paso.  dot: línea de puntos. */
let rnd = random(5), order = 0;
const j = (n = 1.6) => (rnd() - .5) * 2 * n, f = (n) => n.toFixed(1);
const smooth = (pts, closed) => { const n = pts.length, at = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; let d = `M${f(pts[0][0])} ${f(pts[0][1])}`; for (let i = 0; i < (closed ? n : n - 1); i++){ const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d; };
const seg = ([x1, y1], [x2, y2]) => { const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 80)); return smooth(Array.from({ length:n + 1 }, (_, i) => { const free = i % n ? 1 : 0; return [x1 + (x2 - x1) * i / n + j() * free, y1 + (y2 - y1) * i / n + j() * free]; })); };
const ink = (make, c = '') => { const at = `style="--d:${(order++ * .028).toFixed(2)}s"`, one = (k) => `<path class="ink ${c} ${k}" pathLength="1" ${at} d="${make()}"/>`; return c.includes('dot') || c.includes('thin') ? one('') : one('') + one('again'); };
const P = (corners, c = '', closed) => ink(() => { const pts = corners.map(([x, y]) => [x + j(), y + j()]); return pts.slice(0, closed ? undefined : -1).map((p, i) => { const d = seg(p, pts[(i + 1) % pts.length]); return i ? d.slice(d.indexOf('C')) : d; }).join(''); }, closed ? `${c} shut` : c);
const N = (x1, y1, x2, y2, c) => P([[x1, y1], [x2, y2]], c);
const Q = (pts, c = '', closed, shake = 1.2) => ink(() => smooth(pts.map(([x, y]) => [x + j(shake), y + j(shake)]), closed), closed ? `${c} shut` : c);
const O = (x, y, rx, ry = rx, c) => Q(Array.from({ length:12 }, (_, i) => [x + Math.cos(i * Math.PI / 6 - 1.9) * rx, y + Math.sin(i * Math.PI / 6 - 1.9) * ry]), c, true, Math.min(1.2, rx * .07));
const R = (x, y, w, h, c) => P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, true);
const H = (x, y, w, h, c = '', gap = 11) => ink(() => { let d = ''; for (let k = gap; k < w + h; k += gap){ const a = [x + Math.min(k, w), y + Math.max(0, k - w)], b = [x + Math.max(0, k - h), y + Math.min(k, h)]; d += `M${f(a[0] + j())} ${f(a[1] + j())}L${f(b[0] + j())} ${f(b[1] + j())}`; } return d; }, `thin ${c}`);
const T = (x, y, pair, c = '', anchor = 'middle') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${anchor}">${L(pair).split('|').map((line, i) => `<tspan x="${x}" dy="${i ? '1.12em' : 0}">${esc(line)}</tspan>`).join('')}</text>`;
const G = (id, html, c = '') => `<g id="${id}" class="${c}">${html}</g>`;
const spot = (id, r = 7) => `<circle id="${id}" class="spark" r="${r}"/>`;
const sun = (x, y, r, c) => O(x, y, r, r, c) + Array.from({ length:9 }, (_, i) => { const a = i * Math.PI * 2 / 9; return N(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9), x + Math.cos(a) * (r + 20), y + Math.sin(a) * (r + 20), `thin ${c}`); }).join('');
const house = (x, y, w, h, c) => R(x, y, w, h, c) + P([[x - 14, y], [x + w / 2, y - w * .42], [x + w + 14, y]], c);
const curve = (x, y, r, from, to, n = 7) => Array.from({ length:n }, (_, i) => { const a = (from + (to - from) * i / (n - 1)) * Math.PI / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const cloud = (x, y, s, c) => ink(() => { const line = (pts) => smooth(pts.map(([a, b]) => [a + j(.8), b + j(.8)])), join = (d) => d.replace(/^M/, 'L'); return `${line(curve(x - 27 * s, y, 15 * s, 90, 285))}${join(line(curve(x - 2 * s, y - 13 * s, 21 * s, 195, 335)))}${join(line(curve(x + 27 * s, y - 1 * s, 16 * s, 255, 450)))}Z`; }, `shut ${c || ''}`);
const moon = (x, y, r, c) => Q([...curve(x, y, r, 65, 295, 9), ...curve(x + r * .62, y, r * .92, 262, 98, 7)], c, true, .5);
const waves = (x1, x2, y, c) => Q(Array.from({ length:Math.round((x2 - x1) / 24) + 1 }, (_, i) => [x1 + i * 24, y + (i % 2 ? -4 : 4)]), c);
const glide = (path, node, share) => { const p = path.getPointAtLength(path.getTotalLength() * share); node.setAttribute('cx', p.x); node.setAttribute('cy', p.y); };
const near = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t)), ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export const SKETCHES = [
  { // Postulado fundamental
    ref:'K1 49', say:['Para Kelly, lo que hacemos corre por una red de caminos, no revolotea en el vacío. Los abrimos nosotros y llevan hacia el futuro: lo que esperas decide por cuál vas.', 'For Kelly, what we do runs along a network of pathways; it does not flutter about in a void. We lay them down ourselves and they lead towards the future: what you expect decides which one you take.'],
    states:[['Si espera rechazo', 'Expecting rejection'], ['Si espera acogida', 'Expecting a welcome']],
    draw:() => R(52, 210, 150, 200) + N(127, 210, 127, 410) + N(52, 306, 202, 306) + R(38, 196, 178, 228) + T(127, 462, ['ahora', 'now'], 'soft')
      + [['a', [[205, 306], [300, 306], [370, 250], [450, 150], [600, 112]], 'h0'], ['b', [[205, 306], [300, 306], [400, 262], [480, 224], [600, 216]], 'h0'], ['c', [[205, 306], [300, 306], [400, 318], [490, 326], [600, 322]], 'h0'], ['e', [[205, 306], [300, 306], [372, 370], [450, 462], [600, 492]], 'h1']].map(([id, pts, c]) => Q(pts.map(([x, y]) => [x, y - 11]), c) + Q(pts.map(([x, y]) => [x, y + 11]), c) + `<path id="way-${id}" d="${smooth(pts)}" fill="none"/>` + spot(`go-${id}`, 6)).join('')
      + T(618, 120, ['se calla', 'goes quiet'], 'h0', 'start') + T(618, 224, ['complace', 'gives in'], 'h0', 'start') + T(618, 330, ['se retira', 'withdraws'], 'h0', 'start') + T(618, 500, ['lo pide', 'asks for it'], 'h1', 'start'),
    run:(svg, state) => { const ways = 'abce'.split('').map((id) => [EL(`way-${id}`)(svg), EL(`go-${id}`)(svg), id === 'e' ? 1 : 0]); return (t) => ways.forEach(([way, node, s], i) => { node.style.opacity = s === state ? 1 : 0; if (s === state) glide(way, node, calm.matches ? .8 : (t * .28 + i * .22) % 1); }); } },
  { // Construcción
    ref:'K1 52-53', say:['El ejemplo de Kelly es el día: hoy no es ayer, pero algo se repite. Al reconocer el tema que vuelve, podemos esperar que haya un mañana.', 'Kelly’s example is the day: today is not yesterday, yet something repeats. By recognising the theme that returns, we can expect a tomorrow.'],
    states:[['Algo se repite', 'Something repeats'], ['Se espera lo siguiente', 'The next is expected']],
    draw:() => { const at = (x) => [x, 330 - Math.sin((x - 50) * Math.PI / 90) * 122], run = (from, to) => Array.from({ length:Math.round((to - from) / 15) + 1 }, (_, i) => at(from + i * 15)), crest = [95, 275, 455, 635];
      return N(20, 330, 780, 330, 'thin') + Q(run(50, 590), 'h0') + Q(run(590, 770), 'dot v1 h1') + `<path id="days" d="${smooth(run(50, 770))}" fill="none"/>`
        + crest.map((x, i) => sun(x, 166, 21, i < 3 ? 'h0' : 'v1 h1')).join('') + N(70, 112, 480, 112, 'dot v0 h0') + N(70, 112, 660, 112, 'dot v1 h1') + T(70, 92, ['lo que se repite', 'what repeats'], 'v0 h0', 'start') + T(70, 92, ['lo que se repite: se puede esperar', 'what repeats can be expected'], 'v1 h1', 'start')
        + cloud(312, 184, .8) + cloud(464, 178, 1.05) + [442, 462, 482].map((x) => N(x, 206, x - 9, 228)).join('')
        + [[95, 'anteayer', 'day before'], [275, 'ayer', 'yesterday'], [455, 'hoy', 'today']].map(([x, ...name]) => T(x, 372, name)).join('') + T(635, 372, ['mañana', 'tomorrow'], 'v1 h1')
        + [185, 365, 545].map((x) => moon(x, 512, 21, 'thin')).join('') + T(95, 520, ['noche', 'night'], 'soft') + spot('now', 9); },
    run:(svg, state) => { const way = EL('days')(svg), node = EL('now')(svg), end = state ? 1 : .75; return (t) => { const p = calm.matches ? .9 : (t * .11) % 1; glide(way, node, p * end); node.style.opacity = calm.matches ? 1 : Math.min(1, Math.min(p, 1 - p) * 14); }; } },
  { // Individualidad
    ref:'K1 55-56', say:['Kelly hablaba de personas que viven puerta con puerta y, sin embargo, en mundos subjetivos distintos. El mismo silencio entra en tres casas.', 'Kelly wrote of people living next door to each other but in altogether different subjective worlds. The same silence enters three houses.'],
    states:[['Espacio para pensar', 'Room to think'], ['Desaprobación', 'Disapproval'], ['Abandono', 'Abandonment']],
    draw:() => T(400, 62, ['una pausa del terapeuta', 'a pause from the therapist']) + [370, 400, 430].map((x) => O(x, 100, 6, 6)).join('')
      + [140, 400, 660].map((x, i) => Q([[400, 124], [(400 + x) / 2 + (i - 1) * 24, 160], [x, 214]], `dot h${i}`) + house(x - 95, 320, 190, 200, `h${i}`) + R(x - 62, 352, 124, 106, `h${i}`) + R(x + 34, 474, 30, 46, 'thin') ).join('') + N(20, 520, 780, 520)
      + sun(114, 390, 13, 'h0') + Q([[80, 456], [120, 428], [160, 440], [200, 420]], 'h0') + P([[172, 440], [172, 408]], 'h0') + O(172, 394, 16, 18, 'h0')
      + Q([[350, 388], [366, 366], [398, 362], [428, 368], [450, 384], [420, 398], [376, 398], [350, 388]], 'h1') + P([[404, 398], [388, 424], [406, 422], [392, 450]], 'h1') + H(352, 366, 96, 30, 'h1', 9)
      + P([[640, 372], [640, 456]], 'h2') + P([[640, 420], [684, 420], [684, 456]], 'h2') + N(640, 372, 640, 420, 'h2') + H(602, 356, 30, 98, 'h2', 12) },
  { // Organización
    ref:'K1 56-57', say:['Unos constructos abarcan a otros: Kelly ponía el caso de «bueno–malo», que arrastra a «inteligente–tonto». Inclina la balanza de arriba y mira las de abajo.', 'Some constructs subsume others: Kelly’s case was “good–bad”, which carries “intelligent–stupid” along. Tip the scale at the top and watch the ones below.'],
    states:[['Digno', 'Worthy'], ['Indigno', 'Unworthy']],
    draw:() => { const beam = (id, x, y, w, a, b, big) => G(id, N(x - w, y, x + w, y) + [-1, 1].map((s) => N(x + s * w, y, x + s * w, y + (big ? 34 : 24), 'thin') + Q([[x + s * w - (big ? 44 : 30), y + (big ? 34 : 24)], [x + s * w, y + (big ? 54 : 40)], [x + s * w + (big ? 44 : 30), y + (big ? 34 : 24)]], s < 0 ? 'h0' : 'h1') + N(x + s * w - (big ? 44 : 30), y + (big ? 34 : 24), x + s * w + (big ? 44 : 30), y + (big ? 34 : 24), s < 0 ? 'h0' : 'h1')).join('') + T(x - w, y - 16, a, 'h0') + T(x + w, y - 16, b, 'h1'), 'beam');
      return O(400, 124, 9) + beam('b0', 400, 124, 215, ['digno', 'worthy'], ['indigno', 'unworthy'], true) + [130, 400, 670].map((x) => Q([[400, 136], [400 + (x - 400) * .5, 250], [x, 378]], 'dot') + P([[x - 26, 470], [x, 392], [x + 26, 470]], 'thin', true) + N(x - 50, 470, x + 50, 470)).join('')
        + beam('b1', 130, 392, 74, ['fuerte', 'strong'], ['débil', 'weak']) + beam('b2', 400, 392, 84, ['autónomo', 'autonomous'], ['dependiente', 'dependent']) + beam('b3', 670, 392, 74, ['exitoso', 'successful'], ['fracasado', 'failed']); },
    run:(svg, state) => { const beams = [[400, 124, 1], [130, 392, 1.7], [400, 392, 1.7], [670, 392, 1.7]].map((at, i) => [EL(`b${i}`)(svg), ...at]); let now = 0; return (t) => { now += ((state ? 7 : -7) - now) * (calm.matches ? 1 : .05); beams.forEach(([node, x, y, k], i) => node.setAttribute('transform', `rotate(${(now * k * .8 + (calm.matches ? 0 : Math.sin(t * 1.3 + i) * .5)).toFixed(2)} ${x} ${y})`)); }; } },
  { // Dicotomía
    ref:'K1 63', say:['El ejemplo es de Kelly. Tiene sentido señalar una silla y decir «esto no es una mesa». No lo tiene señalar un atardecer y decir lo mismo.', 'The example is Kelly’s. It makes sense to point to a chair and say “That is not a table”. It makes no sense to point to a sunset and say it.'],
    states:[['Señala la mesa', 'Point to the table'], ['Señala la silla', 'Point to the chair'], ['Señala el atardecer', 'Point to the sunset']],
    draw:() => P([[70, 350], [130, 306], [370, 306], [330, 350]], 'h0', true) + R(72, 352, 258, 16, 'h0') + N(84, 368, 84, 510, 'h0') + N(318, 368, 318, 510, 'h0') + N(358, 324, 358, 460, 'h0') + N(142, 368, 142, 456, 'thin h0')
      + P([[520, 410], [552, 382], [652, 382], [628, 410]], 'h1', true) + N(552, 382, 548, 246, 'h1') + N(652, 382, 656, 246, 'h1') + R(550, 250, 104, 26, 'h1') + R(550, 304, 104, 20, 'h1') + N(522, 412, 520, 512, 'h1') + N(628, 412, 630, 512, 'h1') + N(652, 384, 656, 468, 'h1') + N(552, 412, 552, 466, 'thin h1')
      + R(420, 42, 250, 160, 'h2') + N(420, 146, 670, 146, 'h2') + Q([[507, 146], [512, 118], [545, 102], [578, 118], [583, 146]], 'h2') + [[545, 88, 545, 66], [492, 108, 472, 92], [598, 108, 618, 92]].map((l) => N(...l, 'thin h2')).join('') + waves(430, 660, 170, 'thin h2')
      + T(40, 90, ['«Es una mesa»', '“That is a table”'], 'v0 big', 'start') + T(40, 128, ['un polo', 'one pole'], 'v0', 'start') + T(40, 90, ['«No es una mesa»', '“That is not a table”'], 'v1 big', 'start') + T(40, 128, ['tiene sentido:|es su contraste', 'it makes sense:|it is the contrast'], 'v1', 'start') + T(40, 90, ['«No es una mesa»', '“That is not a table”'], 'v2 big', 'start') + T(40, 128, ['no tiene sentido:|queda fuera del constructo', 'it makes no sense:|it lies outside the construct'], 'v2', 'start')
      + Q([[372, 420], [430, 446], [506, 426]], 'dot v1 h1') + O(545, 122, 176, 112, 'dot v2 h2') },
  { // Elección
    ref:'K1 64-67', say:['«¿Seguridad o aventura?», preguntaba Kelly. Podemos estar cada vez más seguros de menos cosas, o entrever cada vez más en un horizonte con niebla.', '“Security or adventure?”, Kelly asked. We may grow more certain about fewer things, or vaguely aware of more on a misty horizon.'],
    states:[['Seguridad: definir', 'Security: define'], ['Aventura: ampliar', 'Adventure: extend']],
    draw:() => Q([[292, 336], [262, 262], [190, 232], [110, 252], [62, 330], [80, 420], [150, 470], [236, 456], [286, 404], [262, 390], [226, 430], [158, 442], [104, 404], [90, 334], [126, 276], [190, 260], [242, 284], [266, 346]], 'h0', true) + house(66, 226, 38, 32, 'h0') + house(118, 208, 32, 30, 'h0')
      + P([[264, 320], [269, 262], [287, 262], [292, 320]], 'h0', true) + R(268, 244, 20, 18, 'h0') + P([[264, 244], [278, 230], [292, 244]], 'h0') + N(256, 250, 238, 246, 'thin h0') + N(300, 250, 318, 246, 'thin h0')
      + [300, 344, 392, 444, 500, 560].map((y, i) => waves(330 + i * 10, 780, y, i % 2 ? 'thin' : 'h1')).join('') + Q([[330, 176], [430, 170], [560, 176], [780, 170]], 'dot h1') + Q([[420, 170], [480, 120], [530, 140], [600, 84], [670, 138], [740, 118], [780, 150]], 'dot h1')
      + [208, 232, 256].map((y, i) => N(380 + i * 26, y, 740 - i * 40, y, 'dot')).join('')
      + G('boat', P([[-40, 0], [40, 0], [26, 20], [-26, 20]], 'warm', true) + N(0, 0, 0, -58, 'warm') + P([[5, -54], [5, -8], [36, -8]], 'warm', true)) + T(176, 524, ['pocas cosas, muy claras', 'few things, very clear'], 'h0') + T(590, 60, ['muchas, todavía borrosas', 'many, still blurred'], 'h1'),
    run:(svg, state) => { const boat = EL('boat')(svg); let x = 176, y = 350; return (t) => { const k = calm.matches ? 1 : .025; x += ((state ? 590 : 176) - x) * k; y += ((state ? 350 : 352) - y) * k; boat.setAttribute('transform', `translate(${x.toFixed(1)} ${(y + (calm.matches ? 0 : Math.sin(t * 1.4) * (state ? 8 : 2))).toFixed(1)}) rotate(${calm.matches ? 0 : (Math.sin(t * 1.1) * (state ? 5 : 1.2)).toFixed(1)})`); }; } },
  { // Rango
    ref:'K1 69', say:['Kelly lo mostraba con «alto–bajo». Hay casas altas y bajas, y árboles altos y bajos. Pero nadie habla de un tiempo alto, una luz alta o un miedo alto.', 'Kelly showed it with “tall–short”. There are tall and short houses, tall and short trees. But nobody speaks of tall weather, tall light or tall fear.'],
    states:[['Casas', 'Houses'], ['Árboles', 'Trees'], ['Tiempo, luz, miedo', 'Weather, light, fear']],
    draw:() => N(20, 500, 780, 500) + house(290, 250, 92, 250, 'h0') + [280, 340, 400].map((y) => R(320, y, 30, 34, 'thin h0')).join('') + R(322, 452, 28, 48, 'thin h0') + house(446, 434, 130, 66, 'h0') + R(496, 456, 26, 44, 'thin h0')
      + Q([[88, 470], [54, 400], [60, 270], [92, 176], [124, 270], [130, 400], [96, 470]], 'h1') + N(92, 500, 92, 300, 'h1') + H(66, 300, 52, 130, 'h1', 15) + O(208, 456, 34, 30, 'h1') + N(208, 500, 208, 470, 'h1')
      + [[262, 146, 500, 0], [604, 380, 500, 0], [28, 176, 500, 1], [262, 426, 500, 1]].map(([x, a, b, s]) => N(x, a, x, b, `v${s} h${s}`) + P([[x - 7, a + 12], [x, a], [x + 7, a + 12]], `v${s} h${s}`) + P([[x - 7, b - 12], [x, b], [x + 7, b - 12]], `v${s} h${s}`)).join('')
      + T(336, 194, ['alta', 'tall'], 'v0 h0') + T(512, 366, ['baja', 'short'], 'v0 h0') + T(92, 160, ['alto', 'tall'], 'v1 h1') + T(208, 410, ['bajo', 'short'], 'v1 h1')
      + cloud(514, 104, 1.75, 'h2') + [470, 505, 540].map((x) => N(x, 144, x - 10, 170, 'thin h2')).join('')
      + O(690, 238, 24, 26, 'h2') + R(680, 266, 20, 16, 'h2') + [[690, 200, 690, 184], [654, 216, 640, 206], [726, 216, 740, 206]].map((l) => N(...l, 'thin h2')).join('')
      + Q([[668, 420], [700, 392], [728, 424], [690, 450], [660, 416], [704, 386], [736, 430], [684, 456], [664, 402], [716, 404], [712, 446]], 'h2')
      + T(618, 108, ['¿alto?', 'tall?'], 'v2 h2', 'start') + T(738, 300, ['¿alta?', 'tall?'], 'v2 h2') + T(700, 366, ['¿alto?', 'tall?'], 'v2 h2') + T(200, 110, ['aquí la medida no sirve', 'the measure is no use here'], 'v2') },
  { // Experiencia
    act:true, ref:'K1 72-73', say:['No nos hace expertos lo que pasa a nuestro alrededor, decía Kelly, sino lo que vamos haciendo con ello. Añade acontecimientos y mira cómo cambia la forma.', 'It is not what happens around us that makes us experienced, Kelly said, but what we keep making of it. Add events and watch the shape change.'],
    states:[['Pasa lo que esperaba', 'What was expected happens'], ['Pasa otra cosa', 'Something else happens']],
    draw:() => G('rings', '') + T(400, 582, ['cada anillo, un acontecimiento', 'each ring, one event'], 'soft'),
    run:(svg, state, again) => {
      const box = EL('rings')(svg), mem = box.shape ||= { count:0, off:Array(16).fill(0), last:0 };
      const ring = (kind) => {
        if (mem.count > 9){ box.innerHTML = ''; Object.assign(mem, { count:0, off:Array(16).fill(0) }); for (let i = 0; i < 3; i++) ring(-1); }
        if (kind === 1){ const c = mem.last = (mem.last + 5) % 16; mem.off = mem.off.map((v, i) => { const d = Math.min((i - c + 16) % 16, (c - i + 16) % 16); return v + 34 * Math.exp(-d * d / 3) * (mem.count % 2 ? 1 : -.55); }); } else mem.off = mem.off.map((v) => v * .93);
        const r = 24 + mem.count++ * 21; box.querySelectorAll('.fresh').forEach((node) => node.classList.remove('fresh', 'odd')); order = 0;
        box.insertAdjacentHTML('beforeend', Q(mem.off.map((v, i) => { const a = i * Math.PI / 8, q = Math.max(12, r + v * Math.min(1, r / 90)); return [400 + Math.cos(a) * q * 1.18, 285 + Math.sin(a) * q]; }), kind < 0 ? '' : `fresh${kind ? ' odd' : ''}`, true));
      };
      if (!mem.count) [-1, -1, -1, 1, -1, -1].forEach(ring); if (again) ring(state); return null; } },
  { // Modulación
    ref:'K1 79-81', say:['Un constructo permeable, decía Kelly, deja entrar elementos nuevos: «encaja la vida como viene». El impermeable ya tiene la lista cerrada.', 'A permeable construct, Kelly said, admits new elements: it “takes life in its stride”. An impermeable one already has its list closed.'],
    states:[['Impermeable', 'Impermeable'], ['Permeable', 'Permeable']],
    draw:() => O(400, 300, 172, 172, 'v0 h0') + O(400, 300, 162, 162, 'v0 h0') + O(400, 300, 170, 170, 'dash v1 h1') + T(400, 294, ['«la gente|siempre falla»', '“people always|let you down”'], 'v0') + T(400, 294, ['«depende de quién|y de cuándo»', '“it depends on whom|and when”'], 'v1') + Array.from({ length:12 }, (_, i) => spot(`n${i}`, 8)).join('') + T(400, 592, ['experiencias nuevas', 'new experiences'], 'soft'),
    run:(svg, state) => { const nodes = Array.from({ length:12 }, (_, i) => ({ node:EL(`n${i}`)(svg), a:i * .5236 + .2, late:(i * 5 % 12) / 12, r:104 + (i * 37 % 40) })); return (t) => nodes.forEach(({ node, a, late, r }) => {
      const p = calm.matches ? .72 : (t * .16 + late) % 1, far = 330; let d = state ? p < .7 ? near(far, r, ease(p / .7)) : r : p < .45 ? near(far, 184, p / .45) : near(184, far, (p - .45) / .55), y = 300 + Math.sin(a) * d * .82;
      node.setAttribute('cx', 400 + Math.cos(a) * d * 1.12); node.setAttribute('cy', y); node.style.opacity = Math.min(1, Math.min(p, 1 - p) * 9); }); } },
  { // Fragmentación
    ref:'K1 83, 87', say:['Kelly veía que podemos usar, por turnos, subsistemas que no encajan entre sí. El cambio ocurre dentro de un sistema mayor. Baja la marea para verlo.', 'Kelly saw that we may employ, in turn, subsystems that do not fit together. The shift takes place within a larger system. Lower the tide to see it.'],
    states:[['En el trabajo', 'At work'], ['En la intimidad', 'In intimacy'], ['Baja la marea', 'Lower the tide']],
    draw:() => Q([[92, 322], [120, 262], [168, 214], [214, 196], [262, 232], [300, 280], [326, 322]], 'h0 h2') + Q([[482, 322], [520, 268], [572, 236], [618, 224], [664, 262], [712, 322]], 'h1 h2') + house(178, 168, 44, 38, 'h0') + N(618, 224, 618, 150, 'h1') + Q([[618, 154], [582, 164], [568, 190]], 'h1') + Q([[618, 154], [646, 158], [664, 184]], 'h1') + Q([[618, 152], [600, 132], [578, 134]], 'h1')
      + Q([[92, 322], [60, 420], [24, 540]], 'v2 h2') + Q([[326, 322], [352, 400], [404, 432], [450, 402], [482, 322]], 'v2 h2') + Q([[712, 322], [742, 420], [780, 540]], 'v2 h2') + `<path class="land v2" d="${smooth([[24, 540], [60, 420], [92, 322], [120, 262], [168, 214], [214, 196], [262, 232], [300, 280], [326, 322], [352, 400], [404, 432], [450, 402], [482, 322], [520, 268], [572, 236], [618, 224], [664, 262], [712, 322], [742, 420], [780, 540]])}Z"/>`
      + G('tide', waves(16, 784, 326) + waves(40, 760, 352, 'thin') + waves(16, 784, 380, 'thin')) + T(200, 104, ['muy competente', 'very capable'], 'h0') + T(610, 104, ['incapaz', 'incapable'], 'h1') + T(402, 486, ['la misma tierra', 'the same land'], 'v2 h2'),
    run:(svg, state) => { const tide = EL('tide')(svg); let y = 0; return (t) => { y += ((state === 2 ? 196 : 0) - y) * (calm.matches ? 1 : .03); tide.setAttribute('transform', `translate(${calm.matches ? 0 : (Math.sin(t * .8) * 6).toFixed(1)} ${y.toFixed(1)})`); }; } },
  { // Comunalidad
    ref:'K1 90-91', say:['No hace falta haber vivido lo mismo, aclaraba Kelly: basta con leerlo de manera parecida. Los puntos son distintos; el dibujo que cada cual traza, casi igual.', 'You need not have lived the same events, Kelly pointed out: it is enough to construe them alike. The dots differ; the figure each one traces is almost the same.'],
    states:[['Lo que vivió cada cual', 'What each one lived'], ['Cómo lo lee', 'How each one reads it'], ['Se parecen', 'They are alike']],
    draw:() => { const figure = [[0, 90], [44, 10], [104, 62], [150, -40], [214, 24], [262, -70]], some = (x, y, n) => Array.from({ length:n }, () => O(x + rnd() * 270, y + (rnd() - .5) * 280, 5, 5, 'thin far')).join('');
      const one = (id, x, n, c) => some(x, 300, n) + G(id, figure.map(([a, b]) => O(x + a, 310 + b, 9, 9, 'warm full')).join('') + G('', P(figure.map(([a, b]) => [x + a, 310 + b]), c), 'v1 v2'));
      return T(195, 90, ['una vida', 'one life']) + T(605, 90, ['otra vida', 'another life']) + N(400, 120, 400, 500, 'dot v0 v1') + one('left', 64, 15, 'h1 h2') + one('right', 474, 9, 'h1 h2') + T(400, 540, ['dos hermanos: «discutir es peligroso»', 'two siblings: “arguing is dangerous”'], 'v2'); },
    run:(svg, state) => { const a = EL('left')(svg), b = EL('right')(svg); let x = 0; return () => { x += ((state === 2 ? 205 : 0) - x) * (calm.matches ? 1 : .05); a.setAttribute('transform', `translate(${x.toFixed(1)} 0)`); b.setAttribute('transform', `translate(${(-x).toFixed(1)} ${(x / 205 * 9).toFixed(1)})`); svg.style.setProperty('--far', 1 - x / 240); }; } },
  { // Sociabilidad
    ref:'K1 95-96', say:['Al conducir, decía Kelly, nos jugamos la vida cientos de veces al día a que acertaremos lo que harán los otros. No hace falta pensar igual: hay que entender cómo lo ve el otro.', 'In driving, Kelly said, we stake our lives hundreds of times a day on predicting what the others will do. You need not think alike: you must grasp how the other sees it.'],
    states:[['Sin prever al otro', 'Not predicting the other'], ['Previendo al otro', 'Predicting the other']],
    draw:() => { const car = (id) => G(id, `<g transform="scale(1.32)"><rect class="body" x="-42" y="-19" width="84" height="38" rx="9"/>${Q([[-42, 0], [-41, -15], [-30, -19], [22, -19], [38, -14], [43, 0], [38, 14], [22, 19], [-30, 19], [-41, 15]], 'warm', true)}${P([[4, -14], [19, -11], [19, 11], [4, 14]], 'warm full', true)}${P([[-30, -11], [-19, -13], [-19, 13], [-30, 11]], 'warm full', true)}</g>`);
      return Q([[20, 236], [240, 236], [316, 262], [484, 262], [560, 236], [780, 236]]) + Q([[20, 364], [240, 364], [316, 338], [484, 338], [560, 364], [780, 364]]) + N(30, 300, 262, 300, 'dot') + N(538, 300, 770, 300, 'dot') + [330, 470].map((x) => Q([[x, 60], [x + 12, 140], [x - 4, 256]], 'thin')).join('') + [330, 470].map((x) => Q([[x, 344], [x + 14, 440], [x, 560]], 'thin')).join('') + [100, 150, 430, 490].map((y) => waves(346, 460, y, 'thin')).join('') + T(400, 40, ['un puente para uno', 'a bridge for one'], 'soft')
        + car('carA') + car('carB') + T(400, 226, ['¡!', '!!'], 'v0 h0 big') + T(180, 424, ['«querrá pasar:|le dejo sitio»', '“they will want to pass:|I leave room”'], 'v1 h1'); },
    run:(svg, state) => { const a = EL('carA')(svg), b = EL('carB')(svg), start = { at:null }; return (now) => { if (start.at === null) start.at = now; const t = calm.matches ? 3.1 : (now - start.at) % 7.5, bridge = (x) => ease(1 - (Math.abs(x - 400) - 90) / 90);
      const ax = state ? t < 1.8 ? near(40, 214, ease(t / 1.8)) : t < 4 ? 214 : near(214, 880, ease((t - 4) / 3)) : near(40, 334, ease(t / 2.4)), bx = state ? near(800, -80, ease(t / 5)) : near(780, 466, ease(t / 2.4)), jolt = !state && t > 2.3 && t < 2.9 && !calm.matches ? Math.sin(t * 60) * 3 : 0;
      a.setAttribute('transform', `translate(${(ax + jolt).toFixed(1)} ${near(334, 300, bridge(ax)).toFixed(1)})`); b.setAttribute('transform', `translate(${(bx - jolt).toFixed(1)} ${near(266, 300, bridge(bx)).toFixed(1)}) rotate(180)`); [a, b].forEach((node) => { node.style.opacity = calm.matches ? 1 : Math.min(1, t * 3, (7.5 - t) * 3); }); }; } },
];

// Plano de la casa: se dibuja en azul de arquitecto. Cada pieza va en su grupo para poder quitarla o hundirla.
const PLAN = '#1c3a66', board4 = (x, y, w, h, c = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PLAN}"/>${R(x, y, w, h, c)}`;
export function plan(){
  rnd = random(9); order = 0; const g = (c, html, extra = '') => `<g class="${c}"${extra}>${html}</g>`;
  const rafter = (s) => `<path d="M${400 - s * 252} 296L400 116L400 140L${400 - s * 232} 306Z" fill="${PLAN}"/>` + P([[400 - s * 252, 296], [400, 116], [400, 140], [400 - s * 232, 306]], '', true) + Array.from({ length:11 }, (_, i) => { const u = (i + .5) / 11, x = 400 - s * 252 * (1 - u), y = 296 - 180 * u; return N(x, y, x - s * 5, y - 17) + N(x - s * 5, y - 17, x + s * 17, y - 32); }).join('');
  const beam = (s, y) => board4(s > 0 ? 218 : 412, y, 170, 16) + N(s > 0 ? 222 : 416, y + 8, s > 0 ? 384 : 578, y + 8, 'thin');
  const planks = [[150, 60], [178, 98], [206, 138], [234, 176], [262, 200]].map(([y, w], i) => [400 - w, y, w * 2, 28, i]).concat(Array.from({ length:9 }, (_, i) => [200, 290 + i * 27, 400, 27, i + 5]));
  const win = (x, y, w = 62, h = 66) => board4(x, y, w, h) + N(x + w / 2, y, x + w / 2, y + h, 'thin') + N(x, y + h / 2, x + w, y + h / 2, 'thin');
  const cota = (x1, y1, x2, y2) => N(x1, y1, x2, y2) + [[x1, y1], [x2, y2]].map(([x, y]) => N(x - 7, y + 7, x + 7, y - 7)).join('');
  return `<svg class="fig-ink fig-plan" viewBox="0 0 800 600" aria-hidden="true">${N(30, 533, 770, 533)}${H(30, 535, 740, 9, 'soil', 14)}`
    + g('p-ghost', P([[388, 142], [412, 142], [412, 532], [388, 532]], 'dash', true))
    + g('p-post p-left', board4(200, 290, 18, 242)) + g('p-post p-right', board4(582, 290, 18, 242))
    + g('p-low p-left', beam(1, 404)) + g('p-low p-right', beam(-1, 404)) + g('p-high p-left', beam(1, 290)) + g('p-high p-right', beam(-1, 290))
    + g('p-core', board4(388, 140, 24, 392) + N(396, 150, 396, 520, 'thin') + N(405, 170, 405, 500, 'thin'))
    + g('p-roof p-left', rafter(1)) + g('p-roof p-right', rafter(-1))
    + g('p-debris', [[262, 520, 60, -14], [320, 526, 74, 6], [410, 522, 66, -8], [470, 527, 52, 9], [360, 512, 50, 18], [440, 508, 40, -24]].map(([x, y, w, t]) => `<g transform="rotate(${t} ${x} ${y})">${board4(x, y - 9, w, 9)}</g>`).join(''))
    + g('p-front', planks.map(([x, y, w, h, i]) => g('p-plank', board4(x, y, w, h, 'thin'), ` style="--n:${i}"`)).join('') + g('p-holes', win(236, 318) + win(502, 318) + win(236, 428) + win(502, 428) + win(374, 222, 52, 50) + board4(364, 414, 72, 118) + O(424, 476, 3, 3)))
    + g('p-open', [[236, 318], [502, 318], [374, 222]].map(([x, y], i) => Q([[x + 26, y - 74 + i * 8], [x + (i - 1) * 18 + 30, y - 30], [x + 30, y + 30]], 'dot') + P([[x + 20, y + 20], [x + 30, y + 32], [x + 40, y + 20]])).join(''))
    + g('p-shut', [[236, 428], [502, 428]].map(([x, y]) => `<g>${N(x - 8, y + 8, x + 70, y + 58)}${N(x - 8, y + 58, x + 70, y + 8)}</g>`).join(''))
    + g('p-range', cota(200, 566, 600, 566) + O(700, 470, 34, 40) + N(700, 532, 700, 480) + Q([[60, 200], [84, 176], [118, 182], [130, 206]]) + Q([[96, 236], [112, 220], [134, 222]]))
    + g('p-scale', cota(120, 130, 120, 412))
    + [['roof', 628, 170, ['el techo:|abarca lo demás', 'the roof:|spans the rest'], 'start'], ['low', 628, 404, ['las vigas:|lo concreto', 'the beams:|the concrete'], 'start'], ['core', 628, 360, ['el pilar:|quién soy', 'the post:|who I am'], 'start'], ['front', 628, 440, ['las tablas:|se cambian', 'the boards:|can be changed'], 'start'], ['open', 172, 356, ['deja|entrar', 'lets|things in'], 'end'], ['shut', 172, 456, ['tapiada', 'boarded up'], 'end'], ['range', 400, 594, ['aquí sirve', 'useful here'], 'middle'], ['range', 700, 418, ['fuera', 'outside'], 'middle'], ['scale', 102, 142, ['abstracto', 'abstract'], 'end'], ['scale', 102, 414, ['concreto', 'concrete'], 'end']].map(([key, x, y, pair, anchor]) => T(x, y, pair, `n-${key}`, anchor)).join('') + '</svg>';
}

/* ---- Propiedades: una foto por cada una. spots: [x, y, rx, ry] iluminado; tags: [x, y, texto, clase], en % ---- */
export const PROPS = [
  { ref:'K1 137', own:true, photo:['pr-iman'], say:['Un imán no lo coge todo. Un constructo tampoco: sirve para unas cosas y otras le quedan fuera, ni a un lado ni al otro.', 'A magnet does not pick up everything. Neither does a construct: it works for some things and others lie outside it, on neither side.'],
    states:[{ name:['Lo que alcanza', 'What it reaches'], spots:[[24, 47, 27, 40]], tags:[[25, 89, ['clavos, clips, una llave', 'nails, clips, a key']]] }, { name:['Lo que queda fuera', 'What lies outside'], spots:[[77, 48, 24, 42]], tags:[[77, 93, ['corcho, pluma, madera, hoja', 'cork, feather, wood, leaf']]] }] },
  { ref:'K1 137', own:true, photo:['pr-lupa'], say:['Toda lupa tiene un punto donde se ve mejor. El foco es eso: los asuntos para los que el constructo resulta más útil.', 'Every lens has a point where it sees best. That is the focus: the matters for which the construct is most useful.'],
    states:[{ name:['El foco', 'The focus'], spots:[[50, 46, 14, 18]], tags:[[50, 71, ['aquí es más útil', 'most useful here']]] }, { name:['El rango', 'The range'], spots:[[50.5, 43, 28, 38]], tags:[[50, 88, ['aún sirve, con menos detalle', 'still works, less sharply']]] }, { name:['Fuera', 'Outside'], spots:[[8, 50, 15, 46]], tags:[[13, 50, ['ya no llega', 'out of reach']]] }] },
  { ref:'K1 138', own:true, photo:['pr-luna'], moon:true, nasa:true, say:['De la luna solo nombramos la parte iluminada, pero la otra está ahí y le da la forma. A menudo se nombra un solo polo; el otro va implícito.', 'We only name the lit part of the moon, yet the other is there and gives it its shape. Often only one pole is named; the other stays implicit.'],
    states:[{ name:['Polo emergente', 'Emergent pole'], spots:[], tags:[[72, 90, ['«soy responsable»', '“I am responsible”']]] }, { name:['Polo implícito', 'Implicit pole'], spots:[], tags:[[72, 90, ['«soy responsable»', '“I am responsible”']], [30, 90, ['…y no «despreocupado»', '…and not “carefree”']]] }] },
  { ref:'K1 153-154', photo:['pr-casillero'], say:['«Si es una pelota, no puede ser más que una pelota». Kelly lo comparaba con un casillero: lo que entra en una casilla no puede estar en otra.', '“Anything which is a ball can be nothing but a ball.” Kelly compared it to a pigeonhole: what goes into one cannot be put into any other.'],
    states:[{ name:['Nada más que', 'Nothing but'], spots:[[39, 52, 13, 18]], tags:[[39, 71, ['pelota', 'ball']]] }, { name:['¿Y algo más?', 'Anything else?'], spots:[[39, 52, 13, 18]], tags:[[39, 71, ['pelota', 'ball']], [14, 20, ['esfera', 'sphere'], 'cut'], [38, 20, ['juguete', 'toy'], 'cut'], [63, 20, ['regalo', 'gift'], 'cut'], [63, 52, ['recuerdo', 'keepsake'], 'cut'], [86, 52, ['adorno', 'ornament'], 'cut']] }] },
  { ref:'K1 155-157', photo:['pr-pelota-atada'], say:['«Si es una pelota, tiene que ser redonda, elástica y caber en la mano». Una etiqueta arrastra a las demás: así funciona, para Kelly, un estereotipo.', '“Since this is a ball, it must be round, resilient, and small enough to hold in the hand.” One label drags the rest along: that, for Kelly, is how a stereotype works.'],
    states:[{ name:['La pelota de Kelly', 'Kelly’s ball'], spots:[], tags:[[13, 19, ['redonda', 'round'], 'paper'], [87, 19, ['elástica', 'resilient'], 'paper'], [13, 81.5, ['cabe en|la mano', 'fits in|the hand'], 'paper'], [87, 81.5, ['bota', 'bounces'], 'paper'], [49.5, 68, ['pelota', 'ball']]] }, { name:['Una persona', 'A person'], spots:[], tags:[[13, 19, ['inmaduro', 'immature'], 'paper'], [87, 19, ['incapaz', 'incapable'], 'paper'], [13, 81.5, ['manipulable', 'easily led'], 'paper'], [87, 81.5, ['…', '…'], 'paper'], [49.5, 68, ['«es dependiente»', '“is dependent”']]] }] },
  { ref:'K1 155, 157', photo:['pr-pelota-suelta'], say:['«Aunque sea una pelota», bromeaba Kelly, nada impide que esté torcida, sea valiosa o tenga acento francés. Una etiqueta no obliga a las demás.', '“Although this is a ball,” Kelly joked, there is no reason it could not be lopsided, valuable, or have a French accent. One label does not dictate the rest.'],
    states:[{ name:['La pelota de Kelly', 'Kelly’s ball'], spots:[], tags:[[16, 21, ['torcida', 'lopsided'], 'paper'], [86, 21, ['valiosa', 'valuable'], 'paper alt'], [16, 81, ['con acento|francés', 'with a|French accent'], 'paper'], [86, 80, ['¿qué más?', 'what else?'], 'paper alt'], [49, 68, ['pelota, entre otras cosas', 'a ball, among other things']]] }, { name:['Una persona', 'A person'], spots:[], tags:[[16, 21, ['charlatana|en casa', 'chatty|at home'], 'paper'], [86, 21, ['divertida', 'funny'], 'paper alt'], [16, 81, ['valiente', 'brave'], 'paper'], [86, 80, ['¿qué más?', 'what else?'], 'paper alt'], [49, 68, ['«hoy está reservada»', '“is reserved today”']]] }] },
  { ref:'K1 482-483', own:true, photo:['pr-arbol-verano', 'pr-arbol-invierno'], say:['Las hojas cambian cada año y el árbol sigue siendo el mismo. Lo periférico puede cambiar así; tocar lo nuclear afecta a quién es uno.', 'The leaves change every year and the tree is still the same tree. The peripheral can change like that; touching the core affects who one is.'],
    states:[{ name:['Verano', 'Summer'], spots:[], tags:[[74, 14, ['las hojas: periférico', 'leaves: peripheral']], [50, 91, ['tronco y ramas: nuclear', 'trunk and limbs: core']]] }, { name:['Invierno', 'Winter'], spots:[], tags:[[76, 10, ['lo periférico cambió', 'the peripheral changed']], [50, 91, ['lo nuclear sigue', 'the core remains']]] }] },
  { ref:'K1 480, 532', own:true, photo:['pr-cajas'], say:['Una caja puede contener otras. El constructo supraordenado incluye a los demás entre las cosas de las que se ocupa; los de dentro quedan subordinados.', 'One box can hold others. The superordinate construct counts the rest among the things it deals with; those inside are subordinate.'],
    states:[{ name:['Supraordenado', 'Superordinate'], spots:[], tags:[[50, 14, ['digno – indigno', 'worthy – unworthy'], 'big']] }, { name:['Subordinados', 'Subordinate'], spots:[[38, 52, 13, 21], [65, 52, 13, 21]], tags:[[50, 14, ['digno – indigno', 'worthy – unworthy']], [36, 53, ['fuerte|débil', 'strong|weak']], [65, 53, ['autónomo|dependiente', 'autonomous|dependent']]] }] },
  { ref:'K1 483-484', photo:['pr-diana-junta', 'pr-diana-suelta'], say:['Apretado: la predicción cae siempre en el mismo sitio. Laxo: cae en sitios distintos, pero el blanco es el mismo. Kelly lo comparaba con un boceto antes del plano.', 'Tight: the prediction always lands on the same spot. Loose: it lands in different places, yet the target is the same. Kelly compared it to a rough sketch before the design.'],
    states:[{ name:['Apretado', 'Tight'], spots:[], tags:[[50, 70, ['siempre la misma predicción', 'always the same prediction']]] }, { name:['Laxo', 'Loose'], spots:[], tags:[[50, 93, ['predicciones distintas, el mismo blanco', 'varying predictions, the same target']]] }] },
  { ref:'K1 459, 467, 472, 532', own:true, photo:['pr-tres-objetos'], say:['Tres maneras de tener algo y no poder decirlo: lo que nunca tuvo palabra, el polo que cuesta ver y lo que se aparta porque hoy no encaja.', 'Three ways of having something and being unable to say it: what never had a word, the pole that is hard to see, and what is set aside because it does not fit today.'],
    states:[{ name:['Preverbal', 'Preverbal'], spots:[[19, 62, 13, 18]], tags:[[21, 82, ['se usa,|pero no tiene palabra', 'in use,|but has no word']]] }, { name:['Sumergido', 'Submerged'], spots:[[51, 56, 19, 26]], tags:[[51, 85, ['un polo está menos disponible', 'one pole is less available']]] }, { name:['Suspendido', 'Suspended'], spots:[[81, 34, 10, 36]], tags:[[80, 63, ['queda fuera|al revisar el sistema', 'left out when|the system is revised']]] }] },
];

const photo = (ctx, name, n) => { const url = `/assets/escenas/${ctx.modelId}/${name}`; return `<img class="shot" data-shot="${n}" src="${url}.webp" srcset="${url}-m.webp 900w, ${url}.webp 1448w" sizes="(max-width:900px) 100vw, 55vw" width="1448" height="1086" alt="" decoding="async">`; };
// Luna: la sombra ocupa el lado izquierdo; en el segundo paso se aclara y deja ver la otra mitad.
const MOON = '<path class="night" d="M50 4.35A33.15 33.15 0 0 0 50 70.65A20 33.15 0 0 0 50 4.35Z"/>';
const plates = {
  boceto:(ctx, spec) => { rnd = random(5); order = 0; return `${prop(ctx, 'pizarra-real-alfa', [1358, 979])}<svg class="fig-ink" viewBox="0 0 800 600" aria-hidden="true">${spec.draw()}</svg><span class="fig-credit">${esc(ctx.t('figures.imageCredit', 'Imagen creada con IA'))}</span>`; },
  foto:(ctx, spec) => `<div class="fig-land is-print"${spec.moon ? ' data-bare' : ''}>${spec.photo.map((name, n) => photo(ctx, name, n)).join('')}<svg class="fig-veil" viewBox="0 0 100 75" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="kelly-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>${spec.moon ? `<g filter="url(#kelly-moon)">${MOON}</g><defs><filter id="kelly-moon"><feGaussianBlur stdDeviation="1.1"/></filter></defs>` : ''}${spec.states.map(({ spots }, s) => spots.length ? `<g class="v${s}"><mask id="kelly-hole-${s}"><rect width="100" height="75" fill="#fff"/>${spots.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y * .75}" rx="${rx}" ry="${ry * .75}" fill="#000" filter="url(#kelly-soft)"/>`).join('')}</mask><rect width="100" height="75" fill="#0c0a0d" opacity=".6" mask="url(#kelly-hole-${s})"/></g>` : '').join('')}</svg></div>`
    + spec.states.map(({ tags }, s) => tags.map(([x, y, pair, c = '']) => `<b class="tag ${c} v${s}" style="left:${x}%;top:${y}%">${esc(L(pair)).replace('|', '<br>')}</b>`).join('')).join('')
    + `<span class="fig-credit">${spec.nasa ? 'NASA / GSFC / Arizona State University' : esc(ctx.t('figures.imageCredit', 'Imagen creada con IA'))}</span>`,
};

// Lista a la izquierda, texto en medio e imagen a la derecha: al elegir, todo cambia sin mover la página.
export function board(ctx, cfg, kind, specs, plate){
  const module = ctx.get(cfg.module), items = module.datos.flatMap((group) => group.items); let n = 0;
  const brief = (item) => { const name = title(item).replace(/^Corolario de(?:l)? /i, '').replace(/ corollary$/i, ''); return name[0].toUpperCase() + name.slice(1); };
  const root = ctx.scene(kind, `<div class="fig-top">${heading(module)}</div>
    <div class="fig-board"><nav class="fig-list">${module.datos.map((group) => `<div><h4>${esc(title(group))}</h4>${group.items.map((item) => `<button type="button" data-item="${n++}" aria-pressed="false">${esc(brief(item))}</button>`).join('')}</div>`).join('')}</nav>
      <div class="fig-reader" aria-live="polite"></div>
      <div class="fig-show"><div class="fig-plate"></div><div class="fig-states"></div></div></div>`, [module]);
  const buttons = [...root.querySelectorAll('[data-item]')], reader = root.querySelector('.fig-reader'), show = root.querySelector('.fig-plate'), bar = root.querySelector('.fig-states'), list = root.querySelector('.fig-list');
  let tick = null, frame = 0, visible = false;
  const loop = (now) => { tick?.(now / 1000); frame = visible && tick && !calm.matches ? requestAnimationFrame(loop) : 0; };
  watch(show, (on) => { visible = on; if (on && !frame) frame = requestAnimationFrame(loop); }, .05);
  function choose(i, focus){
    const spec = specs[i], item = items[i]; press(buttons, buttons[i]);
    reader.innerHTML = `<h4>${esc(title(item))}</h4><p>${esc(text(item))}${cite(item)}</p><p class="fig-said">${esc(L(spec.say))}${quote(spec.ref, spec.own && ctx.t('figures.ourImage', 'Comparación del atlas a partir de'))}</p><h5>${esc(ctx.t('architecture.clinicalExample', 'Ejemplo clínico'))}</h5><p>${esc(item.ejemploClinico)}${ours(ctx)}</p>`;
    show.innerHTML = plates[plate](ctx, spec); bar.innerHTML = spec.states.map((state, s) => `<button type="button" data-state="${s}"${spec.act ? '' : ' aria-pressed="false"'}>${esc(L(state.name || state))}</button>`).join('');
    const steps = [...bar.children], svg = show.querySelector('.fig-ink');
    const go = (s, again) => { show.dataset.state = s; if (!spec.act) press(steps, steps[s]); tick = svg && spec.run ? spec.run(svg, s, again) : null; if (tick && calm.matches) tick(3); else if (tick && !frame && visible) frame = requestAnimationFrame(loop); };
    steps.forEach((button, s) => button.addEventListener('click', () => go(s, true))); go(0);
    if (focus && list.scrollWidth > list.clientWidth + 4) list.scrollTo({ left:buttons[i].offsetLeft - 60, behavior:calm.matches ? 'auto' : 'smooth' });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => choose(i, true))); choose(0);
}
