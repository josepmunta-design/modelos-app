# Atlas de la psicoterapia

La Lista (`/modelos/`, y `/en/models/` en inglés) es la página de inicio del
Atlas: `/` redirige a ella. Cronología, Red de afinidades, Mapamundi y Genealogía son otras
formas de ver la misma selección, dentro del mismo documento.

Las portadas y bibliotecas anteriores se conservan, sin publicar, en `backups/`.

## Organización del código

- `public/modelos/index.html`: estructura de página, cabecera y contenedores.
- `public/modelos/legacy/library.css`: estilos extraídos de la biblioteca,
  conservando su orden de cascada.
- `public/modelos/legacy/bootstrap.js`: acceso, configuración, SEO y helpers
  iniciales de la biblioteca.
- `public/modelos/legacy/library.js`: carga y cachés existentes, clasificación,
  red y renderizado de fichas. `atlasLibrary` delimita el adaptador público.
- `public/modelos/legacy/navigation.js`: tema y utilidades existentes.
- `public/atlas/portal.js` y `portal.css`: portal anterior. No se carga.
- `public/atlas/library-home.js` y `library-home.css`: la Lista a todo el ancho
  (cartelera, filas por escuela, buscador, tarjetas y aviso por correo).
- `public/atlas/reel.js` y `reel.css`: la ficha a pantalla completa en la Lista
  (`body.atlas-ficha`) y los otros modelos: tira de fotogramas al pie de la
  portada, anterior y siguiente en la barra de lectura, índice de escuelas con
  buscador y el paso de un fotograma a su ficha.
- `public/atlas/lineage.js`: linaje teórico de la ficha (antecedentes, modelo y
  desarrollos posteriores). Se carga al acercarse a él; muestra seis influencias
  por lado, en orden cronológico, y despliega el resto. Estilos: `.lin` en
  `legacy/library.css`.
- `public/atlas/architecture.css`: aspecto de los diagramas de «Arquitectura del
  modelo» (clasificación, comparación, mapa, ciclo, línea de tiempo, continuo,
  árbol, niveles y genograma) y de «Modelos relacionados». El HTML lo generan las
  funciones `renderSpecial*` de `legacy/library.js`; las medidas dependen del
  ancho del módulo, no de la pantalla. Todo el texto queda siempre visible.
- `public/atlas/controls.css`: aspecto único de selectores, pestañas, buscador y
  filtros en todas las vistas. Va el último; los controles nuevos se añaden aquí.
- `scripts/build-showcase.mjs`: escribe la cartelera y las filas en el HTML.
- `scripts/critical-css.mjs`: incrusta en la portada y en las escuelas los estilos
  de su primera pantalla. Las hojas completas, los scripts y las miniaturas de la
  cabecera se piden cuando ha llegado la imagen grande (o a los 2,5 s). Lo nuevo se
  añade a los bloques `ATLAS STYLES` y `ATLAS SCRIPTS` de la plantilla, en su orden.
- `public/atlas/fonts.css` y `public/assets/fonts/`: tipografías propias (SIL OFL).
- `public/atlas/atlas.js`: coordinación de vistas, selección, historial y ficha.
- `public/atlas/state.js`: estado compartido y serialización de URLs.
- `public/atlas/data.js`: acceso al catálogo común, coordenadas e influencias.
- `public/atlas/views/`: visualizaciones con `createView`, `update`, `activate`,
  `deactivate` y `destroy`. Cada una conserva su zoom, desplazamiento y controles.
- `public/atlas/atlas.css`: cabecera, distribución adaptable y estilos de vistas.
- `public/atlas/profile.css`: ajustes de listas y ficha; las reglas editoriales
  responden al ancho del contenedor `atlas-profile`, también en paneles de escritorio.
- `public/atlas/views/chronology.js` y `.css`: la Cronología a pantalla completa.
  `chronology-layout.js` coloca las fotos y decide cuáles van a todo el ancho
  (`LANDMARKS`, elegidas a mano). Sin DOM, con pruebas.
- `public/atlas/views/network.js` y `.css`: la Red de afinidades por planos.
  `affinity-layout.js` tiene su matemática, sin DOM y con pruebas; `CLASSIC` guarda las
  constantes físicas de la red original. `schools.js` es el selector de escuelas que
  comparten la Red y la Cronología.
- `public/atlas/views/map.js`: elige entre las dos formas del Mapamundi. `map-globe.js`
  y `.css` son el globo; `map-globe-layout.js`, su matemática (ciudades, viajes, esfera y
  encuadre), sin DOM y con pruebas; `land.json`, los continentes (Natural Earth, dominio
  público), que genera `scripts/build-globe-land.mjs`. `map-flat.js` es el mapa original.
- `public/atlas/views/genealogy.js`: elige entre las dos formas de ver la
  Genealogía, por planos o en el lienzo con zoom, y lleva de una a otra lo que
  se estaba mirando.
- `public/atlas/views/genealogy-scenes.js`: geometría de los tres planos de la
  Genealogía (todos los árboles, una escuela, un modelo), carriles, linaje y
  clasificación de influencias. Sin DOM, con pruebas.
- `public/atlas/views/genealogy-trees.js` y `.css`: los planos. Los nodos son siempre los
  mismos elementos y viajan de un plano a otro; las líneas van en un `canvas`
  que sigue su posición. Escape sube un plano.
- `public/atlas/views/genealogy-canvas.js` y `.css`, `genealogy-layout.js`,
  `genealogy-interactions.js` y `genealogy-minimap.js`: el lienzo con zoom, con las
  tarjetas y la expansión de influencias de la Genealogía original.

El código heredado sigue siendo amplio, pero ya está fuera del HTML. Los nuevos
módulos no añaden variables a su ámbito ni contienen otra copia de la biblioteca.
Para futuras extracciones, mantener el adaptador y migrar responsabilidades
concretas (ficha, autenticación, clasificación) sin cambiar el contrato de vistas.

## Datos y ficha únicos

Las vistas reutilizan el catálogo de la biblioteca. La escuela elegida en la
Lista llega marcada a Red y Mapamundi, donde los puntos de color permiten sumar
otras. Genealogía muestra siempre todas y se abre en el árbol de la elegida.
Reutilizan sus peticiones autenticadas, cachés de escuelas y fichas públicas.
Genealogía solicita únicamente el índice adicional de influencias. Mapamundi
completa las coordenadas que faltan mediante la misma caché de fichas públicas,
con un máximo de cuatro peticiones simultáneas.

Seleccionar un marcador o nodo llama al mismo `openModel`; solo existe un
`#modelInfo`. No se crean iframes, clientes Supabase ni pantallas de acceso en los
módulos. Los controles de acceso existentes de biblioteca y API se mantienen.
Las dependencias de Leaflet se cargan al entrar en el mapa plano; la animación
temporal se detiene al salir de la vista.

El mapa plano conserva los anillos proporcionales por escuela, tamaños de nodos por
importancia y expansión animada del original. Agrupa las ciudades normalizando
sus nombres y usando la mediana de coordenadas del catálogo completo; los filtros
no desplazan sus centros. Al abrir una ficha desde un nodo se mantienen el zoom
y el grupo desplegado. El fondo original permite activar los nombres del mapa.

## La Lista como inicio

El build escribe en el HTML el título, el texto, los enlaces a las escuelas y
todas las tarjetas, así que se ve antes de que cargue la aplicación. Los scripts
van diferidos. `atlas.js` pone `atlas-list-home` en `body` cuando la vista es
Lista y no hay ficha abierta: el panel izquierdo ocupa todo el ancho. Al abrir
una ficha deja paso a ella, y al cerrarla se recupera el
punto de lectura.

Con una ficha abierta no hay columna: `body` lleva `atlas-ficha`, la foto llega a
los cuatro bordes y la cabecera se retira al leer (`atlas-reading`). La tira
enseña la escuela del modelo, o la búsqueda o el tag de los que viene el lector.
«Otros modelos» abre el índice de todas las escuelas sin salir de la ficha. Al
elegir un fotograma, `reel.fly` lo hace crecer hasta ser la portada: es la misma
foto, y tapa la espera hasta `atlas:profile-ready`. Con movimiento reducido el
cambio es directo.

- Cada escuela tiene su página, `/modelos/escuelas/<id>/`: la misma lista ya
  filtrada, con su texto (`scripts/escuelas-contenido.json`), título y canonical.
- Con todos los modelos y sin búsqueda ni tags, `body` lleva `atlas-showcase` y
  se ve la cartelera: seis modelos destacados, una fila por décadas, las filas de
  temas y una por escuela. Al buscar o elegir escuela pasa a la cuadrícula.
- Al abrir una ficha desde la portada, la tira muestra la fila de la que sale:
  su escuela (`data-list-school`) o su tag (`data-list-tags="foco:trauma"`). Desde
  la cabecera o la fila de décadas, la escuela del modelo. Al cerrarla se vuelve a
  la portada, salvo que el lector haya cambiado el filtro (`origin` en el estado).
- En la portada no se construyen ni la lista clásica ni la cronología, que están
  tapadas. `skipHiddenList` espera a que haga falta; los resúmenes del panel
  (`skipHiddenOverview`) solo existen ya en la ficha incrustada.
- La ficha destacada con la que se abre la portada se elige al azar en cada visita,
  sin repetir la anterior: lo hace `PICKER` (`scripts/build-showcase.mjs`) dentro
  del HTML, antes de pedir la foto, para que solo se descargue la que se ve.
- Los destacados y los temas se eligen en `scripts/portada-contenido.json`; el
  build avisa de los destacados cuyo id no existe y los omite. Las filas de escuela salen solas del catálogo.
- El selector de escuelas es el mismo `<details id="librarySchoolPicker">` en
  todas las vistas. En Red, Mapamundi y Genealogía filtra sin salir de la vista.
- El aviso «Imagen recreada con IA» acompaña siempre a la imagen grande.
- Las fichas no llevan la cabecera de la Lista en su HTML, para no repetir texto
  en cientos de páginas. Se pide a `generated-assets/library-home-<idioma>.html`
  al cerrar la primera.
- Al cambiar de escuela sin recargar, los textos salen de
  `generated-assets/escuelas.json`.
- Las fotos se publican en WebP de 1600 px como máximo, con una miniatura de
  160 px (`<hash>-t.webp`) para las tarjetas. Lo hace `sharp` en el build; si
  falta, se publican los originales y no se piden miniaturas. Las de
  `Core/imagenes/vida/` tienen además `-s.webp` (640 px) y `-m.webp` (1000 px).
- El mapa pequeño de la ficha se carga al acercarse a él.

## Cronología

Se recorre hacia abajo: un eje, las fotos escalonadas a los dos lados y las obras de
referencia a todo el ancho. La luz del fondo es la foto que se tiene delante. No
incluye las epistemologías, que tampoco están en la Lista.

- Las escuelas se suman y se quitan en la portada o en la barra. Con todas a la
  vista, la primera que se elige queda sola. Se conserva el año que se estaba leyendo.
- Una búsqueda o un tag traídos de la Lista también acotan la historia; se quitan
  desde su mismo botón.
- Una ficha se abre entera, con `origin: 'chronology'` en `history.state`: su tira va
  por años y al cerrarla se vuelve a la foto del modelo que se estaba leyendo.
- Las entradas usan `animation-timeline`. Donde no existe, o con movimiento
  reducido, las fotos están ya en su sitio.
- La frase de las fotos anchas se pide a la ficha pública al acercarse; en inglés
  solo aparece si está traducida.

## Red de afinidades

La distancia es lo que se lee: cerca quiere decir parecido. El color es siempre la escuela.

- El cielo: todos los modelos entre los ocho procesos (o dimensiones), colocados con la
  física de la red original. Más cerca de uno, más lo trabaja.
- Escuelas frente a frente, con dos a seis elegidas: los polos son ellas. Cada escuela es el
  reparto medio de sus modelos (`versus`). Con dos, la posición horizontal es la medida
  exacta: el centro es la misma distancia a ambas medias; la física solo ordena en vertical.
  Con foto, los que más se acercan a otra escuela y el proceso que los acerca. «Entre
  procesos» devuelve esas mismas escuelas al cielo.
- Un proceso: los modelos que más parte de su trabajo le dedican, en órbitas medidas.
- Un modelo: sus afines. La escala es fija (de 100 % a 70 % en procesos, a 60 % en
  dimensiones), así que un modelo aislado se ve aislado. El ángulo es orientativo.
- Las prácticas de «Fronteras» no se ofrecen como afines de una terapia: perfil parecido
  no es equivalencia. Aparecen al elegir esa escuela o uno de sus modelos.
- La ficha se abre entera con `origin: 'network'`; su tira son los afines.
- «Red completa» (`net=full`) es la red original (`renderNetworkGraph`), sin tocar. Se
  conserva a propósito; «Por planos» vuelve a la nueva.

## Mapamundi

Cuenta cómo viajan las ideas. Cada modelo es una luz en la ciudad donde nació; una línea
une dos ciudades cuando un modelo de la primera influyó en otro de la segunda, según
`Core/Influencias/modelos_influencias.json`, y la luz que la recorre va en ese sentido.

- Sin elegir nada se ven los trayectos con más influencias. Una ciudad enseña sus modelos
  por años, a dónde llegaron sus ideas y de dónde las recibió. `model:<id>` abre su ciudad
  solo con los viajes de ese modelo: es lo que hace «Ver en mapa».
- El tiempo empieza en el Psicoanálisis clásico (`FIRST_MODEL`). Lo anterior está encendido
  desde el principio: así la línea no gasta la mitad en unos pocos antecedentes.
- «Recorrer» avanza año a año. La cámara va a la región donde están naciendo más modelos
  y se queda en medio del Atlántico cuando son las dos orillas.
- Una ciudad escrita de dos maneras es una; dos con el mismo nombre, dos (`readCities`).
- La ficha se abre entera con `origin: 'map'`; su tira son los modelos de la ciudad.
- «Mapa plano» (`place=flat`) es el mapa original con zoom de calles, que se conserva.

## Juegos

`/juegos/` y `/en/games/` son una página aparte, ligera, con su propio código en
`public/atlas/juegos/`. La escribe `scripts/build-juegos.mjs` durante el build,
junto con un JSON por idioma y un mosaico con todos los retratos; las dos
páginas generadas no se guardan en Git.

- `app.js`: portada, partida, resultado e historial. La dirección lleva el juego
  (`?j=sala`) y si es el reto del día (`&hoy=1`).
- `core.js`: reglas sin DOM y con pruebas (azar con semilla, rachas, progreso,
  parecidos, caminos). `kit.js`: lo que comparten los juegos.
- `wall.js`: el muro de la portada, en un lienzo.
- Cinco juegos, un archivo cada uno: `sala.js` (quién contesta así), `secreto.js`
  (acercarse por el parecido), `tablero.js` (dieciséis palabras, cuatro grupos),
  `antes.js` (la línea del tiempo) e `hilo.js` (de influencia en influencia).

El reto del día sale de la fecha, así que es el mismo para todo el mundo y no
necesita servidor. Cambiar `FIRST_DAY`, el orden de los tableros o el reparto de
azar cambia los retos. El progreso está solo en el navegador (`tmps.juegos` en
`localStorage`): un modelo se enciende con un acierto y brilla del todo con tres;
fallar no apaga, hace que vuelva a salir antes.

El parecido es el mismo de la Red de afinidades, y las influencias, las de sus
aristas. El contenido escrito a mano está en `scripts/juegos/`:

- `sala.mjs`: situaciones y cinco respuestas cada una. Cada respuesta apunta a una
  técnica de una ficha por su código; el build avisa si deja de existir. No son
  citas y la página lo dice.
- `tableros.mjs`: cuatro grupos de cuatro palabras; ninguna puede repetirse en el
  tablero. Para añadir uno, ponerlo al final.

`public/quiz/` es anterior y sigue como estaba.

## Estado y compatibilidad

Ejemplo: `/modelos/?view=map&group=school&target=Humanista&open=<id>`.

- `view`: `chronology`, `network`, `map`, `genealogy`. Sin ella, la vista es la Lista.
- `group`, `target`, `q`: clasificación, grupo y búsqueda.
- `open`: modelo seleccionado en Red, Mapamundi o Genealogía. En la Lista cada
  ficha usa su propia dirección, `/modelos/<id>`, y los filtros con los que se
  llegó a ella van en `history.state`. Los enlaces antiguos con `?open=` siguen
  funcionando.
- Algunas fichas tienen un id en el índice de escuelas y otro en su página
  (`logoterapia-1940` / `logoterapia-frankl-1926`). `manifest.ids` los relaciona;
  en las direcciones se usa siempre el de la página.
- `schools`: escuelas a la vista en la Cronología, la Red y el globo, separadas por comas. Vacío, todas.
- `net`: plano de la Red. Vacío, el cielo o las escuelas elegidas frente a frente; `axes`, las
  escuelas elegidas entre los procesos; `zone:<proceso>`, `model:<id>` o `full`, la original.
- `place`: lugar del Mapamundi. Vacío, el globo; `city:<ciudad>`, `model:<id>` o `flat`, el plano.
- `by=dimension`: la Red compara dimensiones en vez de procesos.
- `tree`: qué se mira en la Genealogía. Vacío, todos los árboles; `school:<grupo>`,
  `model:<id>` o `lineage:<id>`, un plano; `canvas`, el lienzo con zoom. Cada paso
  entra en el historial, así que «atrás» vuelve al plano anterior.
- Los filtros por tags y los controles particulares de cada vista permanecen
  en memoria durante la sesión; no se serializan todos en la URL.
- Las rutas individuales `/modelos/<id>` y las versiones inglesas continúan
  funcionando con las páginas indexables del build.
- `/mapamundi/` y `/genealogia/` son entradas ligeras que conservan los parámetros
  y abren la vista correspondiente del Atlas. Ya no ejecutan las apps antiguas.
- `?embed=1&open=<id>` sigue mostrando la ficha sin la cabecera del Atlas, para
  mantener compatibilidad con otros consumidores.

Genealogía mantiene el inicio del recorrido en 1890. Los modelos anteriores
siguen en Lista y Mapamundi. Los años ausentes no se infieren: se contabilizan
como no disponibles. En los planos, cada década ocupa según los modelos que tiene.
Los planos no se encogen para caber a lo alto: conservan el tamaño de las fotos y su
separación, se recorren hacia abajo y se abren con el modelo elegido a la vista.
Las influencias sin ficha toman su nombre del índice de influencias y, en inglés, de la
sección `influencias` de `Core/i18n/en/taxonomias.json`; sin entrada, quedan en español.
En el lienzo, sus tarjetas comparten una escala temporal real y se
separan en bandas simétricas para evitar solapamientos. Se conserva el lenguaje
original de cajas redondeadas, líneas en cascada, conexiones secundarias discontinuas
y expansión de los nombres. Seleccionar un nodo fija sus influencias: las entrantes
a la izquierda y las salientes a la derecha, incluyendo referencias externas
con sus nombres. Las relaciones de la misma escuela se resaltan en el árbol.

Las tarjetas de otras escuelas permiten viajar hasta el modelo relacionado.
Todas las escuelas permanecen en el lienzo al seleccionar modelos o cambiar
los filtros de la lista. «Recorrer escuela» desplaza la vista hasta la elegida.
En escritorio se abre la ficha común al seleccionar; en móvil el primer toque
fija las influencias y «Abrir ficha» abre esa misma ficha. Zoom, desplazamiento,
tema y filtros siguen perteneciendo a la interfaz persistente del Atlas.

Los viajes a influencias de otras escuelas se desplazan suavemente hasta el nodo
de destino y respetan la preferencia de movimiento reducido. El minimapa plegable
muestra las escuelas, conexiones, selección y encuadre actual. Permite navegar
con clic, arrastre y flechas del teclado; Inicio vuelve al origen. En móvil
empieza plegado para dejar espacio al árbol y se mantiene sincronizado con el zoom.

## Desarrollo y validación

En Windows: `npm.cmd run dev:atlas` (o `npm run dev:atlas` en otras shells).
Abre `http://127.0.0.1:3000/modelos/`. El servidor escucha solo en loopback y lee
`../tmps-data/data`; se puede cambiar con `ATLAS_DATA_ROOT`. No escribe datos. Es una previsualización local, no el servidor de producción.

- `npm run test:atlas`: estado, rutas, coordenadas, influencias, disposición y caché.
- `npm run test:i18n` y `npm run test:build-fetch`: regresiones existentes.
- `npm run build`: fichas, validación del inglés y SEO.
- `MODEL_PAGES_DATA_ROOT` permite construir desde el checkout de datos.
- `MODEL_PAGES_OUTPUT_DIR` permite validar el build en una carpeta temporal sin
  sobrescribir páginas o sitemap locales.

La verificación visual debe cubrir la Lista en escritorio y móvil, las escuelas, la selección
Lista → Mapa → Genealogía,
filtros compartidos, Atrás/Adelante, recarga del enlace, cambio de idioma, tema
claro/oscuro, ficha en móvil y vuelta a la red existente.
