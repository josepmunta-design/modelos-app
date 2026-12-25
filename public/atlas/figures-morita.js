// Escenas de la terapia Morita. Las imágenes son suyas (Morita, 1928/1998): el burro atado al poste (p. 8), la ola
// que quita otra ola (p. 39), el fantasma que de día era hierba de la pampa (p. 89) y las cuatro etapas (pp. 36-52).
import { calm, clamp, credit, esc, live, mix, quote, smooth } from './figures.js';
import { L, asset, hand, lit, photo, prop, shader, story, told } from './figures-tablero.js';

const button = (pair, act, main) => `<button type="button" ${main ? 'class="is-main"' : ''} data-do="${act}">${esc(L(pair))}</button>`;

/* ---- El burro y el poste ---- */
const DONKEY = [
  [['Deja de oírse el tictac de un reloj cuando nadie le hace caso.', 'We gradually stop hearing the ticking of a clock when nobody minds it.'], 'MR 29'],
  [['Un rey preguntó a un hombre de barba muy hermosa qué hacía con ella al acostarse. Desde aquel día no pudo quitársela de la cabeza.', 'A king asked a man with a beautiful beard what he did with it when he went to sleep. From then on he was preoccupied with it.'], 'MR 72'],
  [['«¡Quítatelo de la cabeza!», «¡Supéralo!». Consejos así, dice Morita, son echar leña al fuego.', '“Eliminate pain from your mind!” “Overcome it!” Advice like that, Morita says, is like adding fuel to a fire.'], 'MR 73'],
  [['El zen tiene un nombre para esto: keroketsu, el estado del burro atado a un poste.', 'Zen has a name for this: keroketsu, the state of a donkey tied to a post.'], 'MR 8'],
  [['A quien le zumbaban los oídos, Morita le pedía que no apartara la atención del zumbido, hiciera lo que hiciera. A las pocas semanas solía olvidarse.', 'Morita told clients with ringing in the ears not to divert their attention from it, whatever they were doing. It was usually forgotten in a few weeks.'], 'MR 28-29'],
];
const FULL = 4 * Math.PI; // la cuerda da para dos vueltas
function poste(ctx, cfg){
  let goal = 0, wound = 0, blend = 1, still = 0, near = 0;
  const scene = story(ctx, 'poste', ctx.get(cfg.module), {
    tales:DONKEY,
    stage:`<div class="fig-stage is-free"><div class="fig-sheet fig-meadow">${prop(ctx, cfg.image, [1233, 1225])}<canvas aria-hidden="true"></canvas>${credit(ctx)}</div></div>`,
    actions:(to) => to === 2 ? button(['Tirar para soltarse', 'Pull to get free'], 'pull', true) : to === 3 ? button(['Tirar más fuerte', 'Pull harder'], 'pull', true) + button(['Dejar de tirar', 'Stop pulling'], 'stop') : '',
    act(what, api){ if (what === 'stop'){ api.go(4); return; } if (api.now === 3){ still = 1; refresh(calm.matches); return; } goal = Math.min(FULL, goal + 1.7); refresh(calm.matches); if (goal >= FULL) setTimeout(() => { if (scene.now === 2) scene.go(3); }, calm.matches ? 0 : 1500); },
    show(to){ goal = [0, 0, 1.5, FULL, 0][to]; refresh(calm.matches); },
  });
  const sheet = scene.$('.fig-meadow'), donkey = asset(ctx, 'pieza-burro', () => refresh(calm.matches));
  const refresh = live(sheet, scene.$('canvas'), (pen, w, h, time) => {
    const step = scene.now, t = calm.matches ? 2 : time, loose = step === 0 || step === 4 ? 1 : 0, u = w, cx = w * .5, cy = h * .5, post = u * .034;
    wound = calm.matches ? goal : Math.abs(goal - wound) < .003 ? goal : wound + clamp(goal - wound, -.075, .035); blend = calm.matches ? loose : blend + (loose - blend) * .04; still = Math.max(0, still - .02); near = calm.matches ? +(step === 1) : near + ((step === 1) - near) * .04;
    const free = mix(mix(.3, .085, wound / FULL), .15, near) * u, shake = still * Math.sin(t * 34) * u * .003, a0 = -.55, a = a0 + wound;
    // atado: la cabeza al final de la cuerda, tirando hacia fuera y dando la vuelta
    const tx = cx + Math.cos(a) * free, ty = cy + Math.sin(a) * free * .98, pull = a + mix(.62, 1.25, wound / FULL) + near * 2.45;
    // suelto: pasta y se pasea sin prisa, con la cuerda floja
    const gx = cx + u * (.15 + .03 * Math.sin(t * .19)), gy = cy - u * (.1 + .04 * Math.cos(t * .14)), graze = -2 + Math.sin(t * .16) * .35 + Math.sin(t * 1.300) * .02;
    const x = mix(tx, gx, blend) + shake, y = mix(ty, gy, blend), look = mix(pull, graze, blend) + shake * .01, size = u * .36;
    const knot = [x - Math.cos(look) * size * .055, y - Math.sin(look) * size * .055];
    // sombra y burro: x, y es el hocico
    if (donkey.width){ pen.save(); pen.translate(x, y); pen.rotate(look); pen.save(); pen.translate(u * .008, u * .012); pen.filter = `blur(${Math.max(2, u * .008)}px)`; pen.fillStyle = 'rgba(8,14,4,.5)'; pen.beginPath(); pen.ellipse(-size * .68, 0, size * .3, size * .145, 0, 0, 6.3); pen.fill(); pen.beginPath(); pen.ellipse(-size * .2, 0, size * .22, size * .06, 0, 0, 6.3); pen.fill(); pen.restore(); pen.drawImage(donkey, -size, -size / 2, size, size); pen.restore(); }
    // cuerda: vueltas al poste y tramo libre
    const path = new Path2D(), turns = wound, start = a0 - 1.2, n = Math.ceil(turns * 10) + 6; let px = 0, py = 0;
    for (let i = 0; i <= n; i++){ const k = i / n, v = start + k * (turns + 1.2 + blend * .2), r = post * (1.02 + k * .1 * (turns / 6.3 + 1)); px = cx + Math.cos(v) * r; py = cy + Math.sin(v) * r; i ? path.lineTo(px, py) : path.moveTo(px, py); }
    const slack = Math.max(blend, near * .3) * u * .13, mx = (px + knot[0]) / 2, my = (py + knot[1]) / 2; path.bezierCurveTo(mix(px, mx, .5) + slack * .2, my + slack, mix(mx, knot[0], .5) - slack * .2, my + slack * .9, knot[0], knot[1]);
    const wide = Math.max(2, u * .0072); pen.lineCap = pen.lineJoin = 'round'; pen.save(); pen.translate(wide * .5, wide * .9); pen.filter = 'blur(1.6px)'; pen.strokeStyle = 'rgba(10,12,4,.55)'; pen.lineWidth = wide * 1.2; pen.stroke(path); pen.restore();
    pen.strokeStyle = '#a98a5a'; pen.lineWidth = wide; pen.stroke(path); pen.strokeStyle = 'rgba(66,46,20,.55)'; pen.lineWidth = wide; pen.setLineDash([wide * .22, wide * .62]); pen.stroke(path); pen.strokeStyle = 'rgba(255,240,208,.42)'; pen.lineWidth = wide * .34; pen.setLineDash([wide * .5, wide * .34]); pen.stroke(path); pen.setLineDash([]);
  });
  scene.go(0);
}

/* ---- Olas ---- */
const POOL = [[13, 44], [19, 34], [21, 27], [26, 25], [32, 28], [38, 24], [40, 20], [58, 20], [65, 23], [73, 21], [78, 28], [77, 36], [82, 49], [87, 53], [84, 59], [82, 66], [76, 72], [70, 77], [58, 77], [48, 77], [40, 80], [36, 85], [31, 78], [23, 74], [22, 66], [14, 64], [12, 56]];
const WAVES = [
  [['Un monje preguntó cómo librarse del frío y del calor. «Cuando haga frío, piérdete en el frío. Cuando haga calor, piérdete en el calor».', 'A monk asked how to avoid heat and cold. “When it’s cold, lose yourself in the cold. When it’s hot, lose yourself in the hot.”'], 'MR 19'],
  [['Querer dominarse a fuerza de voluntad, dice Morita, es como empujar río arriba el agua del Kamo, en Kioto.', 'Trying to control the self by willpower, Morita says, is like trying to push the water of the Kamo River in Kyoto upstream.'], 'MR 19'],
  [['«Si intentas quitar una ola con otra ola, llamarás a muchas más».', '“If one tries to eliminate a wave with another wave, one will invite numerous waves.”'], 'MR 39'],
  [['Un bebé llora mientras lo operan y deja de llorar al acabar. A un adulto se le complica, porque ya lo temía de antes.', 'An infant cries while being operated on and stops when it is over. For an adult it is not so simple, because of anticipatory fear.'], 'MR 39'],
  [['Se aguanta como un dolor de muelas. Cuando la angustia llega a lo más alto se va por sí sola, casi siempre en unas horas.', 'It is endured like a toothache. When agony reaches its climax it disappears by itself, usually within a few hours.'], 'MR 38-39'],
];
const WORDS = [
  [[50, 52, 11, ['tengo miedo', 'I am afraid']]], [[50, 46, 11, ['no debería', 'I should not']], [50, 62, 11, ['tener miedo', 'be afraid']]], [[50, 53, 11, ['¡cálmate!', 'calm down!']]],
  [[29, 44, 9, ['el dolor', 'the pain']], [61, 36, 8, ['+ esperarlo', '+ expecting it']], [51, 65, 8, ['+ luchar contra él', '+ fighting it']]], [[50, 52, 11, ['tengo miedo', 'I am afraid']]],
];
const MAX = 14, WATER = `
uniform sampler2D view; uniform sampler2D mask; uniform sampler2D words; uniform vec4 drops[${MAX}]; uniform float ink; uniform float aspect;
void main(){
  vec2 p=vec2(uv.x,1.-uv.y); float wet=texture2D(mask,p).r; vec2 slope=vec2(0.); vec2 q=vec2(p.x*aspect,p.y);
  for(int i=0;i<${MAX};i++){ vec4 d=drops[i]; if(d.w<=0.||d.z<0.) continue; vec2 v=q-vec2(d.x*aspect,d.y); float r=length(v)+.0001, front=d.z*.17, s=r-front; float env=exp(-s*s*mix(260.,70.,clamp(d.z*.25,0.,1.)))*exp(-d.z*.62)*smoothstep(0.,.2,d.z); slope+=v/r*cos(s*88.)*env*d.w; }
  slope+=.05*vec2(sin(q.x*21.+time*.9)+sin(q.y*15.-time*.7),cos(q.y*24.+time*.8)+sin(q.x*13.+time*.5))*.5;
  vec2 bend=slope*.021*wet; float a=texture2D(view,p).a; vec3 c=texture2D(view,p+bend).rgb; float ground=texture2D(mask,p+bend).r; if(ground<.4) c=texture2D(view,p).rgb;
  vec4 t=texture2D(words,p+slope*.034); c=mix(c,vec3(.93,.95,.96),t.a*ink*wet*.92);
  float light=dot(slope,normalize(vec2(-.6,-.8))); c+=wet*vec3(.62,.72,.8)*pow(clamp(light*.95,0.,1.),1.6)*.75; c*=1.-wet*clamp(-light,0.,1.)*.42; gl_FragColor=vec4(clamp(c,0.,1.)*a,a);
}`;
function olas(ctx, cfg){
  let water = null, clock = 0, drops = [], ink = 1, inkGoal = 1, beat = 0, wordsNew = true;
  const paper = Object.assign(document.createElement('canvas'), { width:1024, height:683 }), pool = Object.assign(document.createElement('canvas'), { width:384, height:256 });
  const scene = story(ctx, 'olas', ctx.get(cfg.module), {
    tales:WAVES,
    stage:`<div class="fig-stage is-free"><div class="fig-sheet fig-pond">${prop(ctx, cfg.image, [1488, 984])}<canvas aria-hidden="true"></canvas><p class="fig-out">${WORDS.map((list, i) => `<span data-on="${i}">${esc(list.map(([, , , pair]) => L(pair)).join(' '))}</span>`).join('')}</p><p class="fig-tip">${esc(L(['Toca el agua', 'Touch the water']))}</p>${credit(ctx)}</div></div>`,
    actions:(to) => to === 2 ? button(['Alisar el agua', 'Smooth the water'], 'smooth', true) : to === 4 ? button(['Dejar pasar otra', 'Let another one pass'], 'one', true) : '',
    act(what){ if (what === 'smooth') for (let i = 0; i < 4; i++) drop(.2 + ((clock * 7.3 + i * .31) % 1) * .6, .28 + ((clock * 3.7 + i * .57) % 1) * .46, 1.1, -i * .16); else { inkGoal = 1; ink = 1; drop(.5, .5, 1.9); } water?.paint(); },
    show(to){ if (to !== 3) drops = drops.slice(-4); inkGoal = 1; wordsNew = true; beat = 0; if (to === 2) for (let i = 0; i < 3; i++) drop(.28 + i * .2, .4 + (i % 2) * .22, 1, -i * .2); if (to === 1) drop(.5, .5, .5); if (to === 4) drop(.5, .5, 1.9); scene.all('.fig-out span').forEach((word, i) => { word.hidden = i !== to; }); water?.paint(); },
  });
  const sheet = scene.$('.fig-pond'), canvas = sheet.querySelector('canvas');
  const drop = (x, y, power, delay = 0) => { drops.push([x, y, clock + (calm.matches ? -.9 : 0) - delay, power]); drops = drops.slice(-MAX); };
  const write = () => { const pen = paper.getContext('2d'); pen.clearRect(0, 0, 1024, 683); pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillStyle = '#fff'; pen.shadowColor = 'rgba(255,255,255,.35)'; pen.shadowBlur = 10; for (const [x, y, size, pair] of WORDS[scene.now]){ pen.font = `600 ${size * 9.4}px Caveat, cursive`; pen.fillText(L(pair), x * 10.24, y * 6.83); } };
  const image = asset(ctx, cfg.image, () => {
    { const pen = pool.getContext('2d'); pen.fillStyle = '#000'; pen.fillRect(0, 0, 384, 256); pen.filter = 'blur(4px)'; pen.fillStyle = '#fff'; pen.beginPath(); POOL.forEach(([x, y], i) => pen[i ? 'lineTo' : 'moveTo'](x * 3.84, y * 2.56)); pen.fill(); }
    const load = (gl, unit, source) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); };
    const list = new Float32Array(MAX * 4); let ready = false;
    try {
      water = shader(sheet, canvas, WATER, (gl, set, time) => {
        clock = calm.matches ? 4 : time; if (!ready){ ready = true; load(gl, 0, image); load(gl, 1, pool); load(gl, 2, paper); const program = gl.getParameter(gl.CURRENT_PROGRAM); ['view', 'mask', 'words'].forEach((name, i) => gl.uniform1i(gl.getUniformLocation(program, name), i)); }
        if (wordsNew){ wordsNew = false; write(); gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper); }
        if (!calm.matches && clock > beat){ if (scene.now === 0){ drop(.3 + (clock * .37 % 1) * .4, .35 + (clock * .23 % 1) * .3, .35); beat = clock + 4.5; } else if (scene.now === 3){ drop(.27, .48, .8); drop(.68, .42, .95, -.35); drop(.55, .76, 1.1, -.7); beat = clock + 1.7; } else if (scene.now === 2){ drop(.2 + (clock * .41 % 1) * .6, .3 + (clock * .29 % 1) * .42, .8); beat = clock + 1.1; } else beat = clock + 1; }
        if (scene.now === 4){ const last = drops[drops.length - 1]; inkGoal = last && clock - last[2] > 2.6 ? 0 : 1; } ink = calm.matches ? inkGoal : ink + (inkGoal - ink) * .02;
        list.fill(0); drops.forEach(([x, y, from, power], i) => list.set([x, y, clock - from, power], i * 4)); set('drops', list, 4); set('ink', ink); set('aspect', 1.5);
      });
    } catch (error){ water = null; console.warn(error); }
    if (!water) canvas.remove(); sheet.dataset.plain = !water; document.fonts?.load('600 40px Caveat').then(() => { wordsNew = true; water?.paint(); });
  });
  sheet.addEventListener('pointerdown', (event) => { const box = sheet.getBoundingClientRect(); drop((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, 1); water?.paint(); });
  scene.go(0);
}

/* ---- El fantasma ---- */
const GHOST = [
  [['Temer la muerte es un hecho de la emoción. Morita no lo discute: parte de ahí.', 'Fear of death is a fact of emotion. Morita does not argue with it: he starts from there.'], 'MR 5'],
  [['«Domínate», «olvídate del dolor»: según Morita, frases así no sirven, porque la persona está como en un sueño y lo toma por real.', '“Get hold of yourself,” “Forget about the pain”: Morita says such phrases do not work, because the person is in a dreamlike state and takes it for real.'], 'MR 5'],
  [['Hay un proverbio: «Los perros del deseo vuelven cada vez que los echas».', 'There is a proverb: “The hounds of desire return each time they are driven away.”'], 'MR 89'],
  [['Si le sostienes la mirada al perro y te acercas, el perro se contiene. Mueve la linterna por la figura.', 'If you hold the dog’s gaze and move closer, the dog will hold back. Move the lantern over the figure.'], 'MR 89'],
  [['«El fantasma temido de noche es, a la luz del día, una hierba de la pampa seca».', '“The ghost feared at night is actually a withered pampas grass in the daylight.”'], 'MR 89'],
];
function fantasma(ctx, cfg){
  let held = 0, x = 50, y = 80, gx = 50, gy = 80, frame = 0, seen = false;
  const scene = story(ctx, 'fantasma', ctx.get(cfg.module), {
    tales:GHOST, wide:true,
    stage:`<div class="fig-stage"><div class="fig-sheet fig-night"><div class="fig-loom">${photo(ctx, cfg.image, [1536, 1024], 'data-dark')}${photo(ctx, cfg.image, [1536, 1024], 'data-lamp')}${photo(ctx, cfg.image, [1536, 1024], 'data-day')}</div><i class="fig-glow"></i>${hand(['los fantasmas|no existen', 'ghosts do not|exist'], 'aria-hidden="true"')}</div>${credit(ctx)}</div>`,
    actions:(to) => to < 3 ? button(['Encender la linterna', 'Light the lantern'], 'lamp', to === 2) : to === 3 ? button(['Que se haga de día', 'Let day come'], 'day', true) : '',
    act(what, api){ api.go(what === 'lamp' ? 3 : 4); },
    show(to){ sheet.dataset.scene = to; if (to === 3 && !held){ gx = 47; gy = 62; } if (calm.matches) settle(); },
  });
  const sheet = scene.$('.fig-night');
  const settle = () => { x = gx; y = gy; place(); }, place = () => { sheet.style.setProperty('--lx', `${x.toFixed(2)}%`); sheet.style.setProperty('--ly', `${y.toFixed(2)}%`); };
  const loop = (now) => { if (!held){ gx = 47 + Math.sin(now / 1700) * 15; gy = 50 + Math.cos(now / 2300) * 26; } x += (gx - x) * .09; y += (gy - y) * .09; if (scene.now === 3) place(); frame = seen ? requestAnimationFrame(loop) : 0; };
  const move = (event) => { const box = sheet.getBoundingClientRect(); held = 1; gx = clamp((event.clientX - box.left) / box.width) * 100; gy = clamp((event.clientY - box.top) / box.height) * 100; if (calm.matches) settle(); };
  sheet.addEventListener('pointermove', move); sheet.addEventListener('pointerdown', move); sheet.addEventListener('pointerleave', () => { held = 0; });
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen && !calm.matches && !frame) frame = requestAnimationFrame(loop); }, { threshold:.1 }).observe(sheet);
  scene.go(0);
}

/* ---- Las cuatro etapas ---- */
const HOUSE = [
  { see:[21, 56, 17, 34], marks:[], yes:[['descansar en el futón', 'resting on the futon'], ['ir al baño y lavarse', 'the toilet and the bath'], ['dormir a cualquier hora', 'sleeping at any time']], no:[['visitas y charla', 'visitors and talk'], ['leer', 'reading'], ['fumar', 'smoking']], ref:'MR 36, 42' },
  { see:[36, 84, 36, 24], marks:[[34, 94, ['hojas secas', 'dead leaves']], [59, 94, ['malas hierbas', 'weeds']], [12, 91, ['hormigas', 'ants']]], yes:[['recoger hojas', 'picking up leaves'], ['quitar malas hierbas', 'weeding'], ['mirar las hormigas', 'watching the ants'], ['de noche, afilar palillos', 'at night, sharpening toothpicks']], no:[['charlar', 'chatting'], ['silbar o cantar', 'whistling or singing'], ['pasear', 'going for a walk'], ['jugar con los perros', 'playing with the dogs']], ref:'MR 42, 44, 46' },
  { see:[54, 72, 28, 32], marks:[[66, 57, ['partir leña', 'chopping wood']], [36, 90, ['la huerta', 'the field']]], yes:[['serrar y partir leña', 'sawing and chopping wood'], ['cavar', 'digging'], ['arreglar correas de zuecos', 'mending clog straps'], ['limpiar los retretes', 'cleaning the toilets']], no:[['esperar a tener ganas', 'waiting to feel like it'], ['pensar que es poco para uno', 'thinking it beneath you']], ref:'MR 45, 48' },
  { see:[87, 58, 15, 40], marks:[[88, 26, ['a comprar', 'to the shop']]], yes:[['salir a comprar comida', 'going out to buy food'], ['leer por cualquier página', 'reading from any page'], ['leer en cualquier sitio', 'reading anywhere']], no:[['pasear sin rumbo', 'rambling walks'], ['salir «a ver cómo me siento»', 'going out “to see how I feel”'], ['novelas y filosofía', 'novels and philosophy']], ref:'MR 51-52' },
];
const DAYS = [
  [['tranquilo,|buen apetito', 'calm,|good appetite'], ['El primer día se está a gusto y se come con ganas.', 'On the first day one lies comfortably and eats with appetite.'], 'MR 38'],
  [['dudas,|angustia…', 'doubts,|anguish…'], ['Llegan el pasado, el futuro y las dudas. «No intentes distraerte ni escapar», les decía Morita.', 'Past, future and doubts arrive. “Do not attempt to divert your mind or try to escape,” Morita told them.'], 'MR 38'],
  [['se ha ido', 'it is gone'], ['La angustia de ayer no vuelve, ni aunque se la busque.', 'Yesterday’s agony does not come back, even if one tries to bring it back.'], 'MR 40'],
  [['¡qué|aburrimiento!', 'how|boring!'], ['Aparece el aburrimiento, y con él las ganas de hacer algo.', 'Boredom appears, and with it the wish to be active.'], 'MR 40'],
  [['¡arriba!', 'up!'], ['Fuera del futón: empieza la segunda etapa. En otras personas el reposo dura hasta siete días.', 'Out of the futon: the second stage begins. For others, rest lasts up to seven days.'], 'MR 40-41'],
];
const STAGES = [null,
  [['Quien limpia un trozo ve sucio el de al lado, y sigue. El interés no va delante: llega al hacer.', 'Whoever cleans one patch finds the next one dirty, and goes on. Interest does not come first: it comes with doing.'], 'MR 45'],
  [['Un paciente se hizo un violín con cajas de dulces, y sonaba bien. Muchos lo felicitaron; él decía que solo Morita entendió su alegría.', 'One client made a violin out of candy boxes, and it sounded beautiful. Many praised it; he said only Morita understood his joy.'], 'MR 50'],
  [['Alguien que temía sonrojarse fue a la tienda con ropa de trabajo. Al volver se dio cuenta de que había hecho el recado sin miedo.', 'Someone with a fear of blushing went to the grocery store in work clothes, and realized he had done the errand without fear.'], 'MR 52'],
];
function etapas(ctx, cfg){
  let day = 0; const list = (items, kind) => `<ul class="is-${kind}">${items.map((item) => `<li>${esc(L(item))}</li>`).join('')}</ul>`;
  const scene = story(ctx, 'etapas', ctx.get(cfg.module), {
    after:(to) => `${to ? told(...STAGES[to]) : `<div class="fig-day" aria-live="polite"></div>`}<div class="fig-rules">${list(HOUSE[to].yes, 'yes')}${list(HOUSE[to].no, 'no')}</div>${quote(HOUSE[to].ref)}`,
    stage:`<div class="fig-stage is-free"><div class="fig-sheet fig-house"><div class="fig-land">${lit(ctx, cfg.image, [1670, 850])}</div>${HOUSE.map(({ marks }, i) => marks.map(([x, y, pair]) => hand(pair, `data-mark="${i}" style="left:${x}%;top:${y}%"`)).join('')).join('')}${hand(['', ''], 'data-feel style="left:21%;top:26%"')}${credit(ctx)}</div>
      <div class="fig-states">${DAYS.map((_, i) => `<button type="button" data-do="${i}" aria-pressed="false">${esc(L([`Día ${i + 1}`, `Day ${i + 1}`]))}</button>`).join('')}</div></div>`,
    act(what){ if (scene.now) scene.go(0); day = Number(what); rest(); },
    show(to){ ['--sx', '--sy', '--sw', '--sh'].forEach((name, i) => house.style.setProperty(name, `${HOUSE[to].see[i]}%`)); scene.all('[data-mark]').forEach((mark) => { mark.dataset.on = Number(mark.dataset.mark) === to; }); scene.$('.fig-states').dataset.off = to > 0; day = 0; rest(); },
  });
  const house = scene.$('.fig-house'), feel = scene.$('[data-feel]'), days = scene.all('.fig-states button');
  const rest = () => { const on = scene.now === 0, [word, words, ref] = DAYS[day]; feel.dataset.on = on; feel.innerHTML = esc(L(word)).replace(/\|/g, '<br>'); house.dataset.day = on ? day + 1 : ''; days.forEach((each, i) => each.setAttribute('aria-pressed', on && i === day)); if (on) scene.$('.fig-day').innerHTML = `<h5>${esc(L([`Día ${day + 1}`, `Day ${day + 1}`]))}</h5>${told(words, ref)}`; };
  scene.go(0);
}

export const KINDS = { poste, olas, fantasma, etapas };
export const GLYPHS = {
  poste:'<circle cx="20" cy="20" r="3"/><path d="M20 15A5 5 0 1 1 15 20A8 8 0 0 1 23 12A11 11 0 0 1 34 22M31 19 34 22 36.500 18"/>',
  olas:'<path d="M4 14Q9 8 14 14T24 14T36 13M4 22Q9 16 14 22T24 22T36 21M4 30Q9 24 14 30T24 30T36 29"/>',
  fantasma:'<path d="M12 34Q9 20 17 12Q22 6 29 9M20 34Q18 20 21 12M27 34Q29 22 24 14Q31 13 33 21M8 34H33M17 12Q12 10 9 15"/>',
  etapas:'<path d="M4 17 20 7 36 17M7 16V33H33V16M7 27H16M20 33V22H27V33M12 21H15"/>',
};
