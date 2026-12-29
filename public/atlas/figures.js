// Arquitectura en escenas. Sustituye las pestañas de «Arquitectura del modelo»
// por láminas a sangre donde la imagen explica la idea. Solo se descarga en los
// modelos con guion (FIGURES); el resto conserva los diagramas de library.js.
// Todo el texto sale de modulosEspeciales: aquí no se escribe contenido clínico.

import { REFS, citation, imageNote, leaves, saidRef, stamp, works } from './figures-refs.js';

export const FIGURES = {
  'act-hayes-strosahl-wilson-1999': [
    { kind:'red', module:'mapa-hexaflex-act', groups:'taxonomia-triflex', poles:'taxonomia-hexaflex-inflexibilidad', axis:'continuo-inflexibilidad-flexibilidad',
      // Cada proceso con su polo rígido y su grupo, por posición en la taxonomía.
      pairs:{ defusion:[0, 0], aceptacion:[1, 0], 'contacto-presente':[2, 1], 'self-contexto':[3, 1], valores:[4, 2], 'accion-comprometida':[5, 2] } },
    { kind:'abertura', module:'ciclo-evitacion-experiencial-act', image:'ciclo-vida-abierta', relief:3 },
    { kind:'horizonte', module:'matriz-act-interior-contexto-eleccion', image:'matriz-linea-agua', order:[1, 0, 2], above:1, below:0 },
    { kind:'bifurcacion', module:'arbol-workability', image:'eleccion-bifurcacion', sides:['right', 'left'] },
    { kind:'cuerda', module:'linea-raices-act' },
  ],
  // Las imágenes son del propio Freud: las dos habitaciones y el pueblo en marcha
  // (Conferencias XIX y XXII), los tres amos (El yo y el ello), la corriente con el
  // cauce obstruido (Tres ensayos) y la excavación (Construcciones en el análisis).
  'psicoanalisis-clasico-freud': [
    { kind:'umbral', module:'jerarquia-modelo-topografico-freud', forms:'taxonomia-formaciones-inconsciente-freud', image:'umbral-dos-habitaciones' },
    { kind:'amos', module:'mapa-arquitectura-conflicto-psiquico-freud' },
    { kind:'cauces', module:'taxonomia-defensas-destinos-pulsion-freud', image:'cauces-dique' },
    { kind:'marcha', module:'matriz-fases-libidinales-freud', image:'fases-marcha' },
    { kind:'surco', module:'ciclo-repeticion-retorno-reprimido-freud', image:'circulo-isla-alfa' },
    { kind:'estratos', module:'lineaTiempo-evolucion-conceptual-freud', image:'evolucion-estratos' },
  ],
  'terapia-familiar-estructural-1965': [
    { kind:'sillas', module:'genograma-estructural-minuchin', plans:'taxonomia-configuraciones-estructurales-minuchin', moves:'matriz-intervencion-estructural-minuchin', image:'alfombra-alfa' },
    { kind:'puerta', module:'continuo-limites-estructurales-minuchin', image:'puerta-vano' },
    { kind:'movil', module:'ciclo-sintoma-regulacion-estructural-minuchin', image:'movil-pared' },
    { kind:'horizonte', module:'estructural-formulaciones-evidencia', image:'evidencia-lamparas', order:[0, 1, 2], above:0, below:1 },
  ],
  // Rogers: las patatas del sótano (A Way of Being), los dos círculos del self y la
  // experiencia (Client-Centered Therapy) y el río (On Becoming a Person).
  'terapia-centrada-en-la-persona-rogers-1951': [
    { kind:'sotano', module:'mapa-condiciones-cambio-terapia-centrada-persona', image:'sotano-sombra-real', lit:'sotano-luz-real' },
    { kind:'circulos', module:'mapa-condiciones-cambio-terapia-centrada-persona', node:'incongruencia', from:'condiciones-valor', stops:['incongruencia', 'simbolizacion-experiencia', 'congruencia-self'] },
    { kind:'rio', module:'taxonomia-persona-plenamente-funcional-rogers', image:'rio-hielo-real', flow:'rio-corriente-real' },
    { kind:'ondas', module:'linea-tiempo-evolucion-enfoque-rogers', image:'lago-ondas' },
  ],
  // Ellis: su demostración de los once dólares y las comparaciones de los manuales de REBT.
  'rebt-terapia-racional-emotiva-ellis': [
    { kind:'dinero', module:'arquitectura-abcde-rebt', image:'tablero-monedas-alfa' },
    { kind:'ventana', module:'demandas-y-derivados-rebt', image:'ventana-real' },
    { kind:'cesta', module:'matriz-creencias-racionales-rebt', image:'cesta-fruta-real', rotten:'cesta-podrida-real' },
    { kind:'giro', module:'continuo-emociones-negativas-rebt' },
    { kind:'espejo', module:'ciclo-perturbacion-secundaria-rebt', image:'espejo-lampara' },
  ],
  // Kelly: patrones transparentes, calles de doble sentido, fichas, reformas con techo, vueltas y bocetos.
  'k1kelly55': [
    { kind:'patrones', module:'pcp-corolarios-teoria-constructos-personales' },
    { kind:'calle', module:'pcp-tipos-formales-constructos' },
    { kind:'fichas', module:'pcp-formas-rep-test' },
    { kind:'casa', module:'pcp-matriz-arquitectura-constructos', axes:'pcp-ejes-organizacion-constructos' },
    { kind:'vuelta', module:'pcp-ciclo-experiencia-desarrollo-posterior', hostility:'pcp-matriz-transiciones-constructivas', row:4 },
    { kind:'trama', module:'pcp-matriz-transiciones-constructivas' },
    { kind:'encrucijada', module:'pcp-ciclo-cpc', image:'encrucijada-croma-alfa' },
    { kind:'boceto', module:'pcp-ciclo-creatividad' },
  ],
  // Beck: el diván, el ruido en la noche, el papel pintado, el sello, la llamada… con casos suyos. Se alternan las
  // escenas a pantalla completa (diván, ruido, papel, dormitorio, despacho) con los objetos recortados.
  'terapia-cognitiva-beck-depresion-1967': [
    { kind:'divan', module:'descubrimiento-pensamientos-automaticos-beck', image:'consulta' },
    { kind:'espejo', module:'triada-cognitiva-beck' },
    { kind:'ruido', module:'situacion-pensamiento-emocion-beck' },
    { kind:'errores', module:'errores-sistematicos-pensamiento-beck' },
    { kind:'papel', module:'empapelar-cocina-beck' },
    { kind:'libro', module:'tareas-graduadas-beck' },
    { kind:'horario', module:'horario-actividades-beck', image:'dormitorio' },
    { kind:'sello', module:'regla-ser-buena-beck' },
    { kind:'telefono', module:'explicaciones-alternativas-beck', image:'despacho' },
    { kind:'contrato', module:'contrato-personal-beck' },
    { kind:'curva', module:'curso-tratamiento-beck' },
  ],
  // Skinner: su caja, la paloma moldeada paso a paso, el viajero que se marea y el registro acumulativo.
  'condicionamiento-operante-skinner-1938': [
    { kind:'caja', module:'mapa-arquitectura-condicionamiento-operante' },
    { kind:'paloma', module:'moldeamiento-aproximaciones-skinner' },
    { kind:'carta', module:'ciclo-evitacion-refuerzo-negativo' },
    { kind:'registro', module:'taxonomia-consecuencias-operantes' },
  ],
  // White y Epston: los hechos de Liam en un corcho, el dibujo de Nick en la nevera, el paisaje de Peter,
  // el fichero de preguntas y la mesa con los documentos.
  'terapia-narrativa-white-epston': [
    { kind:'hilo', module:'historia-dominante-y-alternativa-narrativa' },
    { kind:'nevera', module:'externalizar-el-problema-narrativa' },
    { kind:'mirador', module:'andamiaje-conversacion-narrativa', image:'mirador-croma-alfa' },
    { kind:'fichero', module:'mapas-de-preguntas-narrativa' },
    { kind:'documentos', module:'historia-con-publico-narrativa', image:'mesa-noche' },
  ],
  // Perls, Zinker y los Polster: el campo de trigo, el queso, el cantante del coro, las dos sillas y el límite.
  'terapia-gestalt-perls-1951': [
    { kind:'trigal', module:'figura-fondo-necesidad-gestalt', image:'trigal-croma-alfa', sky:'trigal' },
    { kind:'queso', module:'ciclo-contacto-interrupciones-gestalt', image:'mesa-entera-alfa', eaten:'mesa-entera-restos-alfa' },
    { kind:'cantante', module:'interrupciones-contacto-gestalt' },
    { kind:'dialogo', module:'dialogo-perro-arriba-abajo-gestalt', image:'sala-sillas' },
    { kind:'pompas', module:'frontera-contacto-pompas-gestalt' },
  ],
  // Wolpe: la jaula y los cuartos, los músculos opuestos, la lista, los peldaños del examen, la fachada y la sesión.
  'desensibilizacion-sistematica-wolpe-1958': [
    { kind:'gatos', module:'neurosis-experimental-wolpe', image:'jaula' },
    { kind:'antagonistas', module:'principio-inhibicion-reciproca-wolpe', image:'lamina-pierna' },
    { kind:'respuestas', module:'respuestas-inhibidoras-ansiedad-wolpe' },
    { kind:'relajacion', module:'entrenamiento-relajacion-wolpe', image:'vesalio' },
    { kind:'lista', module:'construccion-jerarquias-temas-wolpe' },
    { kind:'peldanos', module:'jerarquia-ansiedad-suds-wolpe', image:'escalera' },
    { kind:'fachada', module:'paradigma-desensibilizacion-wolpe', image:'fachada-once' },
    { kind:'sesion', module:'procedimiento-sesion-desensibilizacion-wolpe', image:'consulta' },
    { kind:'campo', module:'graduacion-espacial-imaginacion-wolpe', image:'hoja' },
    { kind:'aula', module:'desensibilizacion-en-vivo-wolpe', image:'aula' },
    { kind:'curvas', module:'cuantificacion-cambio-wolpe', image:'papel-grafico' },
  ],
  // Morita: el burro atado al poste, la ola que quita otra ola, la hierba que parecía un fantasma y la casa del tratamiento.
  'o1morita': [
    { kind:'poste', module:'interaccion-psiquica-burro-morita', image:'prado-isla-alfa' },
    { kind:'olas', module:'contradiccion-ideas-olas-morita', image:'estanque-piedras-alfa' },
    { kind:'fantasma', module:'mirar-el-miedo-pampa-morita', image:'pampas-negro-alfa' },
    { kind:'etapas', module:'cuatro-etapas-tratamiento-morita', image:'casa-entera-alfa' },
  ],
  'psicologia-individual-adler': [
    { kind:'leon', module:'sentimiento-inferioridad-adler', image:'leonera', group:['Teoría', 'Theory'] },
    { kind:'infancia', module:'situaciones-riesgo-infancia-adler' },
    { kind:'establo', module:'complejo-inferioridad-superioridad-adler', image:'establo-cerrado' },
    { kind:'pizarron', module:'meta-superioridad-sintoma-adler', image:'aula' },
    { kind:'pino', module:'estilo-vida-adler', image:'pino-valle' },
    { kind:'calendario', module:'logica-privada-sentido-comun-adler', image:'calendario-croma-alfa' },
    { kind:'tareas', module:'tres-tareas-vida-adler', image:'tres-tareas' },
    { kind:'marcas', module:'posicion-familia-adler', image:'marco-puerta' },
    { kind:'puente', module:'interes-social-adler', image:'valle-obra' },
    { kind:'recuerdos', module:'primeros-recuerdos-adler', group:['Evaluación', 'Assessment'] },
    { kind:'ventanal', module:'recuerdo-vocacion-adler', image:'rec-ventana' },
    { kind:'suenos', module:'interpretacion-suenos-adler', image:'abismo' },
    { kind:'huellas', module:'distancia-neurotica-adler', image:'nieve' },
    { kind:'pregunta', module:'pregunta-si-pero-adler', image:'barricada-3' },
    { kind:'princesa', module:'caso-princesa-adler', image:'corona-croma-alfa' },
    { kind:'consulta', module:'relacion-fases-terapia-adler', group:['Tratamiento', 'Treatment'] },
    { kind:'receta', module:'tratamiento-indirecto-melancolia-adler', image:'receta-croma-alfa' },
    { kind:'estante', module:'evolucion-teoria-adler', image:'libros-croma-alfa', group:['Evolución de la teoría', 'Development of the theory'] },
  ],
  'terapia-dialectica-conductual-linehan-1993': [
    { kind:'registrador', module:'teoria-biosocial-dbt', image:'registrador-alfa', group:['Teoría', 'Theory'] },
    { kind:'balancin', module:'equilibrio-dialectico-dbt', image:'canon' },
    { kind:'dilemas', module:'dilemas-dialecticos-dbt', image:'pizarra-alfa' },
    { kind:'supuestos', module:'supuestos-tratamiento-dbt', image:'sillas', group:['Estructura del tratamiento', 'Treatment structure'] },
    { kind:'puerta', module:'acuerdos-compromiso-dbt', image:'puerta-abierta' },
    { kind:'escalera', module:'jerarquia-objetivos-fases-dbt', image:'escalera-pozo' },
    { kind:'sala', module:'modos-programa-dbt', image:'sala-grupo' },
    { kind:'tarjeta', module:'tarjeta-diaria-dbt', image:'tarjeta-alfa', group:['Estrategias del terapeuta', 'Therapist strategies'] },
    { kind:'cadena', module:'analisis-cadena-dbt', image:'cadena-alfa' },
    { kind:'batea', module:'validacion-dbt', image:'batea-alfa', found:'batea-pepita-alfa' },
    { kind:'dialecticas', module:'estrategias-dialecticas-dbt' },
    { kind:'vias', module:'estilos-comunicacion-dbt', image:'vias' },
    { kind:'pozo', module:'mente-sabia-dbt', image:'pozo', group:['Habilidades', 'Skills'] },
    { kind:'cinta', module:'habilidades-que-como-dbt', image:'cinta-alfa' },
    { kind:'letras', module:'dear-man-give-fast-dbt' },
    { kind:'mando', module:'intensidad-peticion-dbt', image:'mando-alfa' },
    { kind:'ola', module:'modelo-emocion-dbt', image:'ola' },
    { kind:'cuidados', module:'please-master-dbt' },
    { kind:'opuesta', module:'accion-opuesta-dbt' },
    { kind:'crisis', module:'supervivencia-crisis-dbt', image:'caja-alfa' },
    { kind:'manta', module:'aceptacion-realidad-dbt', image:'manta' },
    { kind:'telefono', module:'protocolo-crisis-telefono-dbt', image:'telefono', group:['Protocolos y resultados', 'Protocols and results'] },
    { kind:'equipo', module:'equipo-consulta-dbt', image:'metronomos' },
    { kind:'resultados', module:'ensayos-controlados-dbt', image:'corcho-alfa' },
  ],
  // ERP: el fogón y la angustia en gráfico, la red del miedo, la pizarra de las sesiones, la jerarquía, el programa y los resultados.
  'exposure-response-prevention-erp-meyer-foa-kozak-1966': [
    { kind:'erp-fogon', module:'ciclo-obsesion-ritual-erp', image:'cocina', group:['El problema', 'The problem'] },
    { kind:'erp-ritos', module:'funcion-rituales-evitacion-erp' },
    { kind:'erp-grifos', module:'casos-meyer-1966-erp', image:'grifos', group:['Por qué funciona', 'Why it works'] },
    { kind:'erp-corcho', module:'estructura-miedo-foa-kozak-erp', image:'corcho' },
    { kind:'erp-pizarra', module:'habituacion-sesiones-erp', image:'pizarra' },
    { kind:'erp-partes', module:'componentes-exposicion-prevencion-erp' },
    { kind:'erp-barra', module:'aprendizaje-inhibitorio-erp', image:'mostrador' },
    { kind:'erp-escala', module:'jerarquia-exposicion-suds-erp', group:['El tratamiento', 'Treatment'] },
    { kind:'erp-agenda', module:'programa-sesiones-erp' },
    { kind:'erp-casa', module:'vivo-o-imaginacion-erp', image:'casa' },
    { kind:'erp-carro', module:'guion-exposicion-imaginacion-erp', image:'carro' },
    { kind:'erp-normas', module:'reglas-prevencion-ritual-erp' },
    { kind:'erp-bache', module:'obsesion-ritual-mental-erp', image:'bache' },
    { kind:'erp-prueba', module:'procesamiento-prueba-hipotesis-erp', image:'pomo' },
    { kind:'erp-plano', module:'visita-casa-familia-erp' },
    { kind:'erp-umbral', module:'dificultades-prevencion-respuesta-erp', image:'umbral', group:['Dificultades y resultados', 'Difficulties and results'] },
    { kind:'erp-huerto', module:'prevencion-recaidas-erp', image:'bancal' },
    { kind:'erp-cifras', module:'resultados-estudios-erp' },
    { kind:'erp-linea', module:'evolucion-erp' },
  ],
};
// Escenas propias de un modelo: figures-<nombre>.js y .css, que solo baja su ficha.
const PACKS = { 'psicoanalisis-clasico-freud':'freud', 'terapia-familiar-estructural-1965':'minuchin', 'terapia-centrada-en-la-persona-rogers-1951':'rogers', 'rebt-terapia-racional-emotiva-ellis':'ellis', 'k1kelly55':'kelly', 'terapia-cognitiva-beck-depresion-1967':'beck', 'condicionamiento-operante-skinner-1938':'skinner', 'terapia-narrativa-white-epston':'narrativa', 'terapia-gestalt-perls-1951':'gestalt', 'o1morita':'morita', 'desensibilizacion-sistematica-wolpe-1958':'wolpe', 'terapia-dialectica-conductual-linehan-1993':'linehan', 'psicologia-individual-adler':'adler', 'exposure-response-prevention-erp-meyer-foa-kozak-1966':'erp' };
// Las que además comparten la lista, el texto y la imagen a la vez (figures-tablero.css).
const BOARDS = new Set(['kelly', 'beck', 'skinner', 'narrativa', 'gestalt', 'morita', 'wolpe', 'linehan', 'adler', 'erp']);

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const esc = (value) => String(value ?? '').replace(/[&<>"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
export const title = (item) => String(item?.nombre || item?.titulo || item?.etiqueta || item?.pregunta || item?.resultado || '');
export const short = (item) => title(item).replace(/\s*\(.*\)$/, '');
export const text = (item) => String(item?.definicion || item?.descripcion || item?.texto || '');
export const random = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// Avisa cuando la lámina entra y sale de pantalla: nada se anima sin verse.
export function watch(element, change, threshold = .25){
  new IntersectionObserver((entries) => entries.forEach((entry) => change(entry.isIntersecting)), { threshold }).observe(element);
}

// Lienzo que se ajusta a la escena y solo se anima mientras se ve. draw(pen, ancho, alto, segundos).
export function live(stage, canvas, draw, resized){
  const pen = canvas.getContext('2d');
  let width = 0, height = 0, frame = 0, visible = false;
  const paint = (now = 0) => { if (width){ pen.clearRect(0, 0, width, height); draw(pen, width, height, now / 1000); } };
  const loop = (now) => { paint(now); frame = visible ? requestAnimationFrame(loop) : 0; };
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = stage.clientWidth; height = stage.clientHeight;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0); resized?.(width, height); paint();
  }).observe(stage);
  watch(stage, (on) => { visible = on; if (on && !calm.matches && !frame) frame = requestAnimationFrame(loop); }, .1);
  return (now) => { if (now || calm.matches) paint(); }; // sin movimiento: se repinta en cada cambio
}
export function accentOf(element){
  const pen = Object.assign(document.createElement('canvas'), { width:1, height:1 }).getContext('2d');
  pen.fillStyle = getComputedStyle(element).getPropertyValue('--ed-accent').trim() || '#d9645f'; pen.fillRect(0, 0, 1, 1);
  return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

export const picture = (ctx, name, position = 'center') => {
  const url = `/assets/escenas/${ctx.modelId}/${name}.webp`;
  return `<img src="${url}" srcset="${url.replace('.webp', '-m.webp')} 900w, ${url} 1672w" sizes="100vw" width="1672" height="941" alt="" loading="lazy" decoding="async" style="object-position:${position}">`;
};
export const heading = (module) => `<h3>${esc(module.titulo)}</h3>${module.descripcion ? `<p>${esc(module.descripcion)}</p>` : ''}`;
export const say = (ctx, key, fallback) => `<p class="fig-said">${esc(ctx.t(key, fallback))}${mark(saidRef(ctx.modelId, key))}</p>`;
export const press = (buttons, on) => buttons.forEach((button) => button.setAttribute('aria-pressed', button === on));
// Lleva un punto de la foto (0-1) a la escena, con la foto cubriéndola desde px, py; devuelve también su ancho.
export const cover = (w, h, px = .5, py = .5, ratio = 1672 / 941) => { const W = Math.max(w, h * ratio), H = W / ratio; return (x, y) => [x * W - (W - w) * px, y * H - (H - h) * py, W]; };
export const credit = (ctx) => `<span class="fig-credit">${esc(ctx.t('figures.imageCredit', 'Imagen creada con IA'))}</span>`;
// La cita breve bajo cada texto; la referencia completa va al pie de la escena.
const mark = (ref) => ref ? `<cite class="fig-ref">${esc(citation(ref))}</cite>` : '';
export const cite = (item) => mark(item?.cita);
export const quote = (ref, before) => before ? mark(ref).replace('>', `>${esc(before)} `) : mark(ref); // before: «Comparación del atlas sobre»
// Los ejemplos clínicos los escribe el atlas: se dice, para que nadie los tome por casos publicados.
export const ours = (ctx) => `<span class="fig-ref">${esc(ctx.t('figures.ourExample', 'Ejemplo didáctico del atlas'))}</span>`;
export const said = (ctx, key) => mark(saidRef(ctx.modelId, key));
const sources = (ctx, modules, kind) => {
  const refs = [...new Set([...Object.entries(REFS[ctx.modelId]?.said || {}).filter(([key]) => ctx.asked.has(`figures.${key}`)).map(([, ref]) => ref), ...modules.flatMap((module) => leaves(module).map((item) => item.cita)).filter(Boolean)])];
  const list = refs.length ? works(refs) : [...new Set(modules.map((module) => module?.fuente).filter(Boolean))], note = imageNote(ctx.modelId, kind);
  if (!list.length && !note) return '';
  return `<div class="fig-source">${list.length ? `<p><span>${esc(ctx.t('architecture.source', 'Fuente'))}</span> ${esc(list.join(' · '))}</p>` : ''}${note ? `<p><span>${esc(ctx.t('figures.image', 'Imagen'))}</span> ${esc(note)}</p>` : ''}</div>`;
};

/* ---- Red de hilos: el mismo haz se anuda (polo rígido) o se abre (flexible) ---- */
function red(ctx, cfg){
  const map = ctx.get(cfg.module), axis = ctx.get(cfg.axis).datos;
  const rigid = ctx.get(cfg.poles).datos, groups = ctx.get(cfg.groups).datos;
  const core = map.datos.find((node) => node.rolVisual === 'nucleo');
  const nodes = map.datos.filter((node) => node !== core).map((node) => {
    const [pole, group] = cfg.pairs[node.id];
    return { ...node, rigid:rigid[pole], group, angle:Math.atan2(node.y - 50, (node.x - 50) * .9) };
  });
  const at = new Map(nodes.map((node, index) => [node.id, index]));
  const edges = map.relaciones.map((edge) => ({ a:at.get(edge.origen), b:at.get(edge.destino), text:edge.descripcion }));
  const stops = axis.posiciones;

  const root = ctx.scene('red', `<div class="fig-copy"><h3>${esc(map.titulo)}</h3>
      <div class="fig-reader" aria-live="polite"></div></div>
    <div class="fig-stage"><canvas aria-hidden="true"></canvas>
      <p class="fig-core">${esc(title(core))}</p>
      ${groups.map((group, index) => `<p class="fig-group" data-group="${index}">${esc(short(group))}</p>`).join('')}
      ${nodes.map((node, index) => `<button type="button" class="fig-node" data-node="${index}" aria-pressed="false"><span class="is-flex">${esc(title(node))}</span><span class="is-rigid">${esc(title(node.rigid))}</span></button>`).join('')}
    </div>
    <div class="fig-console">
      <div class="fig-axis"><strong>${esc(axis.extremoIzquierdo)}</strong><strong>${esc(axis.extremoDerecho)}</strong>
        <div class="fig-track">${stops.map((stop) => `<i style="left:${stop.posicion}%"></i>`).join('')}<input type="range" min="0" max="100" step="1" value="${axis.marcador ?? 85}" aria-label="${esc(ctx.get(cfg.axis).titulo)}"></div></div>
      <p class="fig-stop" aria-live="polite"></p>
      <div class="fig-modes" role="group"><button type="button" data-mode="net" aria-pressed="true">${esc(ctx.t('figures.network', 'La red completa'))}</button><button type="button" data-mode="groups" aria-pressed="false">${esc(ctx.get(cfg.groups).titulo)}</button></div>
    </div>`, [map, ctx.get(cfg.poles), ctx.get(cfg.groups)]);

  const stage = root.querySelector('.fig-stage'), canvas = stage.querySelector('canvas'), pen = canvas.getContext('2d');
  const reader = root.querySelector('.fig-reader'), range = root.querySelector('input'), stopText = root.querySelector('.fig-stop');
  const buttons = [...stage.querySelectorAll('.fig-node')], coreLabel = stage.querySelector('.fig-core'), groupLabels = [...stage.querySelectorAll('.fig-group')];
  const goal = Number(range.value) / 100;
  let open = calm.matches ? goal : .06, target = open, active = -1, mode = 'net', width = 0, height = 0, frame = 0, seen = false, visible = false, auto = false, small = false, accent = [217, 100, 95], last = 0;

  // Cada hilo guarda su sitio en el haz y su maraña; así se desata siempre igual.
  const next = random(41), STEPS = 44, THREADS = 13;
  const threads = edges.flatMap((edge, index) => {
    const span = Math.abs(((nodes[edge.a].angle - nodes[edge.b].angle) * 180 / Math.PI + 540) % 360 - 180);
    const across = span > 150;
    return Array.from({ length:THREADS }, (_, k) => ({
      edge:index, lane:k / (THREADS - 1) - .5, across, delay:next(), phase:next() * 6.28, speed:.35 + next() * .5,
      loops:1.4 + next() * 2.2, turn:next() < .5 ? -1 : 1, size:.45 + next() * .75, squash:.55 + next() * .45, tilt:next() * 6.28, tone:next(),
    }));
  });
  const level = edges.map(() => 1);

  const place = (index, flex) => {
    const radius = small ? Math.min(width * .32, height * .33) : Math.min(height * .37, width * .28);
    const r = radius * mix(.8, 1, flex);
    return [width / 2 + Math.cos(nodes[index].angle) * r * (small ? 1 : 1.12), height / 2 + Math.sin(nodes[index].angle) * r];
  };
  const layout = () => {
    const box = stage.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
    width = box.width; height = box.height; small = width < 620;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.fillStyle = getComputedStyle(root).getPropertyValue('--ed-accent').trim() || '#d9645f';
    pen.fillRect(0, 0, 2, 2); accent = [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3);
    draw(last);
  };
  function draw(now){
    last = now;
    const time = now / 1000, flex = smooth(open), knot = Math.min(width, height) * .15;
    pen.clearRect(0, 0, width, height);
    pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round'; pen.lineJoin = 'round';
    const points = nodes.map((_, index) => place(index, flex));
    edges.forEach((edge, index) => {
      const pair = nodes[edge.a].group === nodes[edge.b].group;
      const wanted = active >= 0 ? (edge.a === active || edge.b === active ? 1.5 : .1) : mode === 'groups' ? (pair ? 1.7 : .09) : 1;
      level[index] += (wanted - level[index]) * (calm.matches ? 1 : .12);
    });
    for (const thread of threads){
      const edge = edges[thread.edge], [ax, ay] = points[edge.a], [bx, by] = points[edge.b];
      const free = smooth(clamp(open * 1.55 - thread.delay * .55));
      const length = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / length, ny = (bx - ax) / length;
      // Las diagonales largas rodean el centro: ahí queda sitio para el núcleo.
      const bow = thread.across ? Math.sign(thread.lane || 1) * height * (small ? .11 : .13) + thread.lane * height * .13 : thread.lane * length * .2;
      const sway = calm.matches ? 0 : Math.sin(time * thread.speed + thread.phase) * 5;
      pen.beginPath();
      for (let step = 0; step <= STEPS; step++){
        const s = step / STEPS, arch = Math.sin(Math.PI * s);
        const fx = mix(ax, bx, s) + nx * (bow + sway) * arch, fy = mix(ay, by, s) + ny * (bow + sway) * arch;
        let x = fx, y = fy;
        if (free < 1){
          const inside = smooth(clamp(Math.min(s, 1 - s) / .3)), turn = thread.phase + thread.turn * s * thread.loops * 6.28 + (calm.matches ? 0 : Math.sin(time * .25 + thread.phase) * .12);
          const kx = Math.cos(turn) * knot * thread.size, ky = Math.sin(turn) * knot * thread.size * thread.squash;
          const cx = width / 2 + kx * Math.cos(thread.tilt) - ky * Math.sin(thread.tilt), cy = height / 2 + kx * Math.sin(thread.tilt) + ky * Math.cos(thread.tilt);
          const [ex, ey] = s < .5 ? [ax, ay] : [bx, by];
          x = mix(mix(ex, cx, inside), fx, free); y = mix(mix(ey, cy, inside), fy, free);
        }
        step ? pen.lineTo(x, y) : pen.moveTo(x, y);
      }
      const ivory = [244, 232, 214], tight = [146, 112, 108];
      const color = [0, 1, 2].map((c) => Math.round(mix(tight[c], mix(accent[c], ivory[c], thread.tone * .85), free)));
      pen.strokeStyle = `rgba(${color},${clamp(level[thread.edge] * mix(.3, .4, free) * (small ? .62 : 1))})`;
      pen.lineWidth = thread.tone > .8 ? 1.5 : .85;
      pen.stroke();
    }
    pen.globalCompositeOperation = 'source-over';
    points.forEach(([x, y], index) => {
      const on = index === active;
      pen.beginPath(); pen.arc(x, y, on ? 8 : 5, 0, 6.3); pen.fillStyle = '#f7f1e8'; pen.fill();
      if (on){ pen.beginPath(); pen.arc(x, y, 16, 0, 6.3); pen.strokeStyle = `rgb(${accent})`; pen.lineWidth = 1.5; pen.stroke(); }
      const button = buttons[index], c = Math.cos(nodes[index].angle), s = Math.sin(nodes[index].angle);
      const middle = small || Math.abs(c) < .3;
      button.dataset.side = middle ? (s < 0 ? 'top' : 'bottom') : (c < 0 ? 'left' : 'right');
      const half = small ? 62 : 0;
      button.style.left = `${small ? clamp(x + c * 26, half, width - half) : x}px`; button.style.top = `${y}px`;
    });
    stage.style.setProperty('--flex', flex.toFixed(3));
    coreLabel.style.opacity = mode === 'groups' ? 0 : clamp((open - .62) * 5) * (active >= 0 ? .35 : 1);
    groupLabels.forEach((label, index) => {
      const own = points.filter((_, node) => nodes[node].group === index);
      label.style.left = `${own.reduce((sum, p) => sum + p[0], 0) / own.length}px`; label.style.top = `${own.reduce((sum, p) => sum + p[1], 0) / own.length}px`;
    });
  }
  const loop = (now) => {
    open += (target - open) * .045;
    if (Math.abs(target - open) < .0008) open = target;
    // Mientras se desata solo, el tirador acompaña al nudo.
    if (auto){ range.value = open * 100; tell(Number(range.value)); if (open === target) auto = false; }
    draw(now); frame = visible ? requestAnimationFrame(loop) : 0;
  };
  // Sin movimiento continuo, se dibuja una vez por cada cambio.
  const refresh = () => { if (calm.matches){ open = target; draw(0); } };

  function read(relation = -1){
    if (mode === 'groups' && active < 0){
      reader.innerHTML = `<ul class="fig-groups">${groups.map((group) => `<li><h4>${esc(title(group))}</h4>${group.items.map((item) => `<p><b>${esc(title(item))}.</b> ${esc(text(item))}${cite(item)}</p>`).join('')}</li>`).join('')}</ul>`;
      return;
    }
    if (active < 0){ reader.innerHTML = `<p>${esc(map.descripcion)}</p><h4>${esc(title(core))}</h4><p>${esc(text(core))}${cite(core)}</p><p class="fig-hint">${esc(ctx.t('figures.networkHint', 'Pulsa un proceso para seguir sus hilos. Mueve el tirador para ver su polo rígido.'))}</p>`; return; }
    const node = nodes[active], links = edges.filter((edge) => edge.a === active || edge.b === active);
    reader.innerHTML = `<h4>${esc(title(node))}</h4><p>${esc(text(node))}${cite(node)}</p>
      <h5>${esc(title(node.rigid))}</h5><p>${esc(text(node.rigid))}${cite(node.rigid)}</p>
      <div class="fig-links"><span>${esc(ctx.t('figures.linkedTo', 'Enlaza con'))}</span>${links.map((edge) => { const other = edge.a === active ? edge.b : edge.a; return `<button type="button" data-link="${other}" aria-expanded="${other === relation}">${esc(title(nodes[other]))}</button>`; }).join('')}</div>
      ${relation >= 0 ? `<p class="fig-relation">${esc(links.find((edge) => edge.a === relation || edge.b === relation)?.text)}</p>` : ''}`;
  }
  function select(index){
    active = active === index ? -1 : index;
    buttons.forEach((button, i) => { button.setAttribute('aria-pressed', i === active); button.classList.toggle('is-dim', active >= 0 && i !== active); });
    read(); refresh();
  }
  function tell(value){
    const near = stops.reduce((best, stop) => Math.abs(stop.posicion - value) < Math.abs(best.posicion - value) ? stop : best);
    range.setAttribute('aria-valuetext', title(near)); range.style.setProperty('--at', `${value}%`);
    if (stopText.dataset.stop !== near.id){ stopText.dataset.stop = near.id; stopText.innerHTML = `<b>${esc(title(near))}</b> ${esc(text(near))}`; }
  }
  function slide(value, byHand = true){
    target = value / 100; auto = !byHand; if (byHand) seen = true;
    tell(byHand || calm.matches ? value : open * 100); refresh();
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
  reader.addEventListener('click', (event) => {
    const link = event.target.closest('[data-link]'); if (!link) return;
    const other = Number(link.dataset.link), shut = link.getAttribute('aria-expanded') === 'true';
    read(shut ? -1 : other); reader.querySelector(`[data-link="${other}"]`)?.focus({ preventScroll:true });
  });
  stage.addEventListener('click', (event) => { if (event.target === canvas && active >= 0) select(active); });
  range.addEventListener('input', () => slide(Number(range.value)));
  root.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => {
    mode = button.dataset.mode; root.dataset.mode = mode;
    root.querySelectorAll('[data-mode]').forEach((other) => other.setAttribute('aria-pressed', other === button));
    if (active >= 0) select(active);
    if (mode === 'groups' && target < .8){ range.value = goal * 100; slide(goal * 100); }
    read(); refresh();
  }));
  if (!calm.matches) range.value = 6;
  read(); slide(calm.matches ? goal * 100 : 6, false);
  new ResizeObserver(layout).observe(stage);
  watch(stage, (on) => {
    visible = on;
    if (!on || calm.matches) return;
    if (!frame) frame = requestAnimationFrame(loop);
    // La primera vez que se ve, el nudo se desata solo.
    if (!seen){ seen = true; setTimeout(() => { if (target < .1) slide(goal * 100, false); }, 1100); }
  }, .6);
}

/* ---- Abertura: cada vuelta del ciclo deja menos vida a la vista ---- */
function abertura(ctx, cfg){
  const module = ctx.get(cfg.module), steps = module.datos, count = steps.length;
  const LAPS = [1, .74, .5, .29, .11];
  const root = ctx.scene('abertura', `<div class="fig-copy">${heading(module)}
      <div class="fig-reader" aria-live="polite"></div>
      <div class="fig-actions"><button type="button" data-go="-1">${esc(ctx.t('figures.previousStep', 'Paso anterior'))}</button><button type="button" class="is-main" data-go="1">${esc(ctx.t('figures.nextStep', 'Paso siguiente'))}</button></div></div>
    <div class="fig-stage"><div class="fig-iris">${picture(ctx, cfg.image, '50% 50%')}</div>
      <svg aria-hidden="true"></svg>
      ${steps.map((step, index) => { const angle = (index / count) * 360 - 90; return `<button type="button" class="fig-step" data-step="${index}" data-side="${Math.abs(Math.cos(angle * Math.PI / 180)) < .3 ? (index ? 'bottom' : 'top') : Math.cos(angle * Math.PI / 180) > 0 ? 'right' : 'left'}" style="--x:${Math.cos(angle * Math.PI / 180).toFixed(4)};--y:${Math.sin(angle * Math.PI / 180).toFixed(4)}"><i>${index + 1}</i><span>${esc(title(step))}</span></button>`; }).join('')}
    </div><p class="fig-note">${esc(ctx.t('figures.apertureNote', 'La abertura es una imagen de la idea: su tamaño no mide nada.'))} ${credit(ctx)}</p>`, [module]);
  const reader = root.querySelector('.fig-reader'), stage = root.querySelector('.fig-stage'), svg = root.querySelector('svg');
  const buttons = [...root.querySelectorAll('.fig-step')], [back, forward] = root.querySelectorAll('[data-go]');
  const total = (LAPS.length - 1) * count;
  let position = 0;
  const size = (at) => {
    const lap = Math.floor(at / count), step = at % count, from = LAPS[lap], fall = from - LAPS[lap + 1];
    // El alivio reabre un poco; el coste cierra más de lo que se había ganado.
    return from - fall * (step === cfg.relief ? .1 : step < cfg.relief ? step * .24 : step / (count - 1));
  };
  function go(to){
    position = clamp(to, 0, total - 1);
    const lap = Math.floor(position / count), step = position % count;
    stage.style.setProperty('--open', size(position).toFixed(3));
    stage.style.setProperty('--fade', (lap / (LAPS.length - 2)).toFixed(2));
    svg.setAttribute('viewBox', '-100 -100 200 200');
    const point = (deg) => `${(Math.cos(deg * Math.PI / 180) * 100).toFixed(2)} ${(Math.sin(deg * Math.PI / 180) * 100).toFixed(2)}`;
    const arc = (step / count) * 360 - 90;
    svg.innerHTML = `<circle r="100"></circle>${LAPS.slice(1, lap + 1).map((r) => `<circle class="is-lap" r="${r * 88}"></circle>`).join('')}${step ? `<path d="M${point(-90)}A100 100 0 ${step / count > .5 ? 1 : 0} 1 ${point(arc)}"></path>` : ''}`;
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', index === step));
    reader.innerHTML = `<p class="fig-lap">${esc(ctx.t('figures.lap', 'Vuelta {number}', { number:lap + 1 }))}</p><h4><i>${step + 1}</i>${esc(title(steps[step]))}</h4><p>${esc(text(steps[step]))}${cite(steps[step])}</p>`;
    back.disabled = position === 0;
    forward.textContent = position === total - 1 ? ctx.t('figures.restart', 'Volver a empezar') : ctx.t('figures.nextStep', 'Paso siguiente');
  }
  back.addEventListener('click', () => go(position - 1));
  forward.addEventListener('click', () => go(position === total - 1 ? 0 : position + 1));
  buttons.forEach((button, index) => button.addEventListener('click', () => go(Math.floor(position / count) * count + index)));
  go(0);
}

/* ---- Horizonte: la línea del agua es la piel; a un lado me alejo, al otro me acerco ---- */
function horizonte(ctx, cfg){
  const module = ctx.get(cfg.module), { columnas, filas } = module.datos;
  const rows = cfg.order.map((index) => filas[index]);
  const cell = (row, column, name) => { const item = row.celdas[column]; return `<div class="fig-cell is-${name}"><p class="fig-where">${esc(title(columnas[column]))}</p><h5>${esc(title(item))}</h5><p>${esc(text(item))}${cite(item)}</p>${item.relacion ? `<p class="fig-aside">${esc(item.relacion)}</p>` : ''}</div>`; };
  ctx.scene('horizonte', `<div class="fig-copy">${heading(module)}</div>
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image)}</div>
      <p class="fig-skin is-above" aria-hidden="true">${esc(title(columnas[cfg.above]))}</p><p class="fig-skin is-below" aria-hidden="true">${esc(title(columnas[cfg.below]))}</p>
      <div class="fig-columns">${rows.map((row) => `<article><h4>${esc(title(row))}${cite(row)}</h4>${cell(row, cfg.above, 'above')}${cell(row, cfg.below, 'below')}</article>`).join('')}</div>${credit(ctx)}</div>`, [module]);
}

/* ---- Bifurcación: la pregunta se contesta andando ---- */
function bifurcacion(ctx, cfg){
  const module = ctx.get(cfg.module);
  const root = ctx.scene('bifurcacion', `<div class="fig-copy">${heading(module)}</div>
    <div class="fig-stage"><div class="fig-photo">${picture(ctx, cfg.image, '50% 62%')}</div><div class="fig-walk" aria-live="polite"></div>${credit(ctx)}</div>`, [module]);
  const stage = root.querySelector('.fig-stage'), walk = root.querySelector('.fig-walk');
  const trail = [];
  function show(node, focus = true){
    const options = node.opciones || [];
    stage.dataset.path = trail.map((step) => step.side).join('-') || 'start';
    walk.innerHTML = `${trail.length ? `<p class="fig-chosen">${esc(title({ etiqueta:node.etiqueta }))}</p>` : ''}
      <h4 tabindex="-1">${esc(node.pregunta || node.resultado)}</h4>${cite(module.datos)}
      ${options.length ? `<div class="fig-options">${options.map((option, index) => `<button type="button" data-option="${index}" data-side="${cfg.sides[index]}">${esc(option.etiqueta)}</button>`).join('')}</div>` : ''}
      ${trail.length ? `<button type="button" class="fig-back">${esc(ctx.t('figures.backToFork', 'Volver al cruce anterior'))}</button>` : ''}`;
    if (focus) walk.querySelector('h4').focus({ preventScroll:true });
    walk.querySelectorAll('[data-option]').forEach((button) => button.addEventListener('click', () => { trail.push({ from:node, side:button.dataset.side }); show(options[Number(button.dataset.option)]); }));
    walk.querySelector('.fig-back')?.addEventListener('click', () => show(trail.pop().from));
  }
  show(module.datos, false);
}

/* ---- Cuerda: cada fecha añade hebras ---- */
function cuerda(ctx, cfg){
  const module = ctx.get(cfg.module), items = module.datos, count = items.length;
  const when = items.map((item) => Number(String(item.fecha || item.year || item.periodo).match(/\d{4}/)?.[0]));
  const from = Math.min(...when), span = Math.max(...when) - from || 1, H = 270, LINE = 84, EACH = 7;
  // Las hebras salen de cada texto, suben hasta su fecha (a escala) y se suman a la cuerda.
  const strands = (W) => {
    const next = random(9), column = (index) => (index + .5) * W / count, first = column(0), reach = column(count - 1) - first;
    return items.flatMap((_, index) => Array.from({ length:EACH }, (_, k) => {
      const order = index * EACH + k, x = column(index) + (k - (EACH - 1) / 2) * 2, join = first + (when[index] - from) / span * reach + (EACH - k) * 2;
      const lane = LINE + (order - count * EACH / 2) * 1.7, bend = 70 + k * 2, start = join + bend, wave = (2 + next() * 7) * clamp((W - start) / 500), middle = (start + W) / 2, turn = mix(start, middle, .5), tail = mix(middle, W, .5);
      return `<path pathLength="1" style="--i:${index}" class="${k % 3 ? '' : 'is-light'}" d="M${x} ${H}C${x} ${H - 70} ${join} ${lane + bend + 60} ${join} ${lane + bend}Q${join} ${lane} ${start} ${lane}C${turn} ${lane} ${turn} ${lane - wave} ${middle} ${lane - wave}S${tail} ${lane + wave / 2} ${W + 4} ${lane + wave / 2}"></path>`;
    })).join('');
  };
  const root = ctx.scene('cuerda', `<div class="fig-copy">${heading(module)}</div>
    <div class="fig-stage" style="--count:${count}"><svg aria-hidden="true"></svg>
      <ol>${items.map((item, index) => `<li style="--i:${index}"><p class="fig-date">${esc(item.fecha || item.year || item.periodo)}</p><h4>${esc(title(item))}</h4><p>${esc(text(item))}${cite(item)}</p></li>`).join('')}</ol></div>`, [module]);
  const stage = root.querySelector('.fig-stage'), svg = stage.querySelector('svg');
  new ResizeObserver(() => { const W = Math.round(stage.clientWidth); if (W && svg.dataset.width !== String(W)){ svg.dataset.width = W; svg.innerHTML = strands(W); } }).observe(stage);
  watch(stage, (on) => { if (on) stage.classList.add('is-in'); }, .3);
}

const KINDS = { red, abertura, horizonte, bifurcacion, cuerda };
const GLYPHS = {
  red:'<path d="M20 5 33 12.500V27.500L20 35 7 27.500V12.500ZM20 5V35M7 12.500 33 27.500M33 12.500 7 27.500M20 5 33 27.500H7ZM20 35 7 12.500H33Z"/>',
  abertura:'<circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="10"/><circle cx="20" cy="20" r="5.500"/><circle cx="20" cy="20" r="2"/>',
  horizonte:'<path d="M4 20q4-3 8 0t8 0 8 0 8 0M14 7v26M26 7v26"/>',
  bifurcacion:'<path d="M20 35V24Q20 17 8 8M20 24Q20 17 32 8"/>',
  cuerda:'<path d="M5 14H35M10 34Q10 17 20 17H35M22 34Q22 20 30 20H35"/>',
};

// Los estilos de la ficha anterior siguen en la página al pasar a otra: se apagan los que esta no usa.
function onlyStyles(used){ document.querySelectorAll('link[href^="/atlas/figures-"]').forEach((link) => { link.media = used.includes(link.getAttribute('href')) ? 'all' : 'not all'; }); }
function loadStyles(href){
  if (document.querySelector(`link[href="${href}"]`)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const link = Object.assign(document.createElement('link'), { rel:'stylesheet', href, onload:resolve, onerror:reject });
    document.head.append(link);
  });
}

export async function mountFigures(section, modelId, modules, t){
  const script = FIGURES[modelId];
  if (!script || !section?.isConnected || section.dataset.figures) return; // otra ficha, o ya montada
  section.dataset.figures = modelId;
  const name = PACKS[modelId];
  const own = [BOARDS.has(name) && 'tablero', name].filter(Boolean).map((each) => `/atlas/figures-${each}.css`);
  const [pack] = await Promise.all([name ? import(`/atlas/figures-${name}.js`) : null, loadStyles('/atlas/figures.css'), ...own.map(loadStyles)]);
  const kinds = { ...KINDS, ...pack?.KINDS }, glyphs = { ...GLYPHS, ...pack?.GLYPHS };
  if (!section.isConnected) return; // ya se ha abierto otra ficha
  onlyStyles(own);
  const byId = new Map(modules.map((module) => [module.id, module]));
  stamp(modelId, modules);
  const wrap = document.createElement('div');
  wrap.className = 'fig-scenes';
  // Se monta fuera de la página: si algo falla, los diagramas de siempre siguen ahí.
  wrap.style.display = 'none';
  section.append(wrap);
  try {
    script.forEach((cfg, index) => {
      const scene = (kind, html, used) => {
        const element = document.createElement('section');
        element.className = `fig fig-${kind}`; element.id = `figura-${index + 1}`;
        element.innerHTML = html + sources(ctx, used, kind);
        wrap.append(element);
        return element;
      };
      const asked = new Set(), ctx = { modelId, asked, scene, t:(key, ...rest) => { asked.add(key); return t(key, ...rest); }, get:(id) => { const module = byId.get(id); if (!module) throw new Error(`Falta el módulo ${id}`); return module; } };
      kinds[cfg.kind](ctx, cfg);
    });
  } catch (error){ wrap.remove(); throw error; }
  const index = document.createElement('div');
  index.className = 'fig-index';
  index.innerHTML = script.map((cfg, i) => `${cfg.group ? `<h4>${esc(cfg.group[document.documentElement.lang.startsWith('en') ? 1 : 0])}</h4>` : ''}<a href="#figura-${i + 1}"><svg viewBox="0 0 40 40" aria-hidden="true">${glyphs[cfg.kind]}</svg><span>${esc(cfg.node ? title(byId.get(cfg.module).datos.find((item) => item.id === cfg.node)) : byId.get(cfg.module).titulo)}</span></a>`).join('');
  index.addEventListener('click', (event) => {
    const link = event.target.closest('a'); if (!link) return;
    event.preventDefault(); section.querySelector(link.hash).scrollIntoView({ behavior:calm.matches ? 'auto' : 'smooth', block:'start' });
  });
  section.querySelectorAll(':scope > :is(.ed-arch-tabsNav,.ed-arch-panels)').forEach((old) => old.remove());
  wrap.before(index);
  wrap.style.display = '';
  section.classList.add('is-figures');
}
