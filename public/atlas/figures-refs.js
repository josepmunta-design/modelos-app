// Citas de las escenas. Cada texto lleva la obra y la página (o el capítulo, si la edición
// digital no conserva la paginación), comprobadas en Libros/Fuentes/<escuela>/<modelo>/text/.
// La página es siempre la impresa en el libro, no la del PDF.
// Sintaxis: 'OBRA 12-13; OTRA c9' (c = capítulo; pt = punto; sin número = la obra entera).
const WORKS = {
  A:['Hayes, Strosahl y Wilson, 2012', 'Hayes, S. C., Strosahl, K. D., y Wilson, K. G. (2012). Acceptance and Commitment Therapy: The Process and Practice of Mindful Change (2.ª ed.). Guilford.'],
  A1:['Hayes, Strosahl y Wilson, 1999', 'Hayes, S. C., Strosahl, K. D., y Wilson, K. G. (1999). Acceptance and Commitment Therapy: An Experiential Approach to Behavior Change. Guilford.'],
  AM:['Polk et al., 2016', 'Polk, K. L., Schoendorff, B., Webster, M., y Olaz, F. O. (2016). The Essential Guide to the ACT Matrix. Context Press.'],
  RFT:['Hayes, Barnes-Holmes y Roche, 2001', 'Hayes, S. C., Barnes-Holmes, D., y Roche, B. (2001). Relational Frame Theory: A Post-Skinnerian Account of Human Language and Cognition. Kluwer/Plenum.'],
  PBT:['Hayes et al., 2020', 'Hayes, S. C., et al. (2020). A process-based approach to psychological diagnosis and treatment. Clinical Psychology Review, 82.'],
  S2:['Breuer y Freud, 1893-1895, SE 2', 'Breuer, J., y Freud, S. (1893-1895). Studies on Hysteria. Standard Edition, 2.'],
  S3:['Freud, 1896, SE 3', 'Freud, S. (1896). Further Remarks on the Neuro-Psychoses of Defence. Standard Edition, 3.'],
  S4:['Freud, 1900, SE 4', 'Freud, S. (1900). The Interpretation of Dreams. Standard Edition, 4-5.'],
  S5:['Freud, 1900, SE 5', 'Freud, S. (1900). The Interpretation of Dreams. Standard Edition, 4-5.'],
  S6:['Freud, 1901, SE 6', 'Freud, S. (1901). The Psychopathology of Everyday Life. Standard Edition, 6.'],
  S7:['Freud, 1905, SE 7', 'Freud, S. (1905). Three Essays on the Theory of Sexuality. Standard Edition, 7.'],
  S8:['Freud, 1905, SE 8', 'Freud, S. (1905). Jokes and Their Relation to the Unconscious. Standard Edition, 8.'],
  O9:['Freud, 1908, Obras completas 9 (Amorrortu)', 'Freud, S. (1908). Carácter y erotismo anal. Obras completas, 9. Amorrortu.'],
  D12:['Freud, 1912, SE 12', 'Freud, S. (1912). The Dynamics of Transference. Standard Edition, 12.'],
  R12:['Freud, 1914, SE 12', 'Freud, S. (1914). Remembering, Repeating and Working-Through. Standard Edition, 12.'],
  N14:['Freud, 1914, SE 14', 'Freud, S. (1914). On Narcissism: An Introduction. Standard Edition, 14.'],
  I14:['Freud, 1915, «Instincts and Their Vicissitudes», SE 14', 'Freud, S. (1915). Instincts and Their Vicissitudes. Standard Edition, 14.'],
  P14:['Freud, 1915, «Repression», SE 14', 'Freud, S. (1915). Repression. Standard Edition, 14.'],
  U14:['Freud, 1915, «The Unconscious», SE 14', 'Freud, S. (1915). The Unconscious. Standard Edition, 14.'],
  M14:['Freud, 1917, «Mourning and Melancholia», SE 14', 'Freud, S. (1917). Mourning and Melancholia. Standard Edition, 14.'],
  S16:['Freud, 1916-1917, SE 16', 'Freud, S. (1916-1917). Introductory Lectures on Psycho-Analysis (Part III). Standard Edition, 16.'],
  S18:['Freud, 1920, SE 18', 'Freud, S. (1920). Beyond the Pleasure Principle. Standard Edition, 18.'],
  S19:['Freud, 1923, SE 19', 'Freud, S. (1923). The Ego and the Id. Standard Edition, 19.'],
  G19:['Freud, 1923, «The Infantile Genital Organization», SE 19', 'Freud, S. (1923). The Infantile Genital Organization. Standard Edition, 19.'],
  E19:['Freud, 1924, SE 19', 'Freud, S. (1924). The Dissolution of the Oedipus Complex. Standard Edition, 19.'],
  V19:['Freud, 1925, SE 19', 'Freud, S. (1925). Negation. Standard Edition, 19.'],
  S20:['Freud, 1926, SE 20', 'Freud, S. (1926). Inhibitions, Symptoms and Anxiety. Standard Edition, 20.'],
  S21:['Freud, 1930, SE 21', 'Freud, S. (1930). Civilization and Its Discontents. Standard Edition, 21.'],
  T23:['Freud, 1937, «Analysis Terminable and Interminable», SE 23', 'Freud, S. (1937). Analysis Terminable and Interminable. Standard Edition, 23.'],
  C23:['Freud, 1937, «Constructions in Analysis», SE 23', 'Freud, S. (1937). Constructions in Analysis. Standard Edition, 23.'],
  M4:['Minuchin, 1974', 'Minuchin, S. (1974). Families and Family Therapy. Harvard University Press.'],
  M5:['Minuchin et al., 1975', 'Minuchin, S., et al. (1975). A conceptual model of psychosomatic illness in children. Archives of General Psychiatry, 32, 1031-1038.'],
  M8:['Minuchin, Rosman y Baker, 1978', 'Minuchin, S., Rosman, B. L., y Baker, L. (1978). Psychosomatic Families: Anorexia Nervosa in Context. Harvard University Press.'],
  SK:['Szapocznik y Kurtines, 1989', 'Szapocznik, J., y Kurtines, W. M. (1989). Breakthroughs in Family Therapy with Drug Abusing and Problem Youth. Springer.'],
  SZ:['Szmukler, Dare y Treasure, 1995', 'Szmukler, G., Dare, C., y Treasure, J. (Eds.) (1995). Handbook of Eating Disorders: Theory, Treatment and Research. Wiley.'],
  R42:['Rogers, 1942', 'Rogers, C. R. (1942). Counseling and Psychotherapy: Newer Concepts in Practice. Houghton Mifflin.'],
  R51:['Rogers, 1951', 'Rogers, C. R. (1951). Client-Centered Therapy. Houghton Mifflin.'],
  R57:['Rogers, 1957', 'Rogers, C. R. (1957). The necessary and sufficient conditions of therapeutic personality change. Journal of Consulting Psychology, 21(2), 95-103.'],
  R59:['Rogers, 1959', 'Rogers, C. R. (1959). A theory of therapy, personality, and interpersonal relationships. En S. Koch (Ed.), Psychology: A Study of a Science (vol. 3). McGraw-Hill.'],
  R61:['Rogers, 1961', 'Rogers, C. R. (1961). On Becoming a Person. Houghton Mifflin.'],
  R69:['Rogers, 1969', 'Rogers, C. R. (1969). Freedom to Learn. Merrill.'],
  R70:['Rogers, 1970', 'Rogers, C. R. (1970). Carl Rogers on Encounter Groups. Harper & Row.'],
  R77:['Rogers, 1977', 'Rogers, C. R. (1977). Carl Rogers on Personal Power. Delacorte.'],
  R80:['Rogers, 1980', 'Rogers, C. R. (1980). A Way of Being. Houghton Mifflin.'],
  ED:['Ellis y Dryden, 2007', 'Ellis, A., y Dryden, W. (2007). The Practice of Rational Emotive Behavior Therapy (2.ª ed.). Springer.'],
  EJ:['Ellis y Joffe Ellis, 2011', 'Ellis, A., y Joffe Ellis, D. (2011). Rational Emotive Behavior Therapy. American Psychological Association.'],
  DG:['DiGiuseppe et al., 2014', 'DiGiuseppe, R. A., Doyle, K. A., Dryden, W., y Backx, W. (2014). A Practitioner’s Guide to Rational Emotive Behavior Therapy (3.ª ed.). Oxford University Press.'],
  DN:['Dryden y Neenan, 2021', 'Dryden, W., y Neenan, M. (2021). Rational Emotive Behaviour Therapy: 100 Key Points and Techniques (3.ª ed.). Routledge.'],
  K1:['Kelly, 1955, vol. I', 'Kelly, G. A. (1955). The Psychology of Personal Constructs. Vol. I: A Theory of Personality. Norton.'],
  K2:['Kelly, 1955/1991, vol. II', 'Kelly, G. A. (1955/1991). The Psychology of Personal Constructs. Vol. II: Clinical Diagnosis and Psychotherapy. Routledge.'],
  KE:['Epting, 1984', 'Epting, F. R. (1984). Personal Construct Counseling and Psychotherapy. Wiley.'],
  S38:['Skinner, 1938', 'Skinner, B. F. (1938). The Behavior of Organisms: An Experimental Analysis. Appleton-Century.'],
  S53:['Skinner, 1953', 'Skinner, B. F. (1953). Science and Human Behavior. Macmillan.'],
  CO:['Cooper, Heron y Heward, 2019', 'Cooper, J. O., Heron, T. E., y Heward, W. L. (2019). Applied Behavior Analysis (3.ª ed.). Pearson.'],
  KF:['Fransella, Bell y Bannister, 2004', 'Fransella, F., Bell, R., y Bannister, D. (2004). A Manual for Repertory Grid Technique (2.ª ed.). Wiley.'],
};

// said: textos propios de la escena. items: textos del módulo, en su orden (en las matrices, por
// filas). image: [es, en], qué parte de la imagen es de la fuente y cuál es ilustración del atlas.
export const REFS = {
  'act-hayes-strosahl-wilson-1999':{
    items:{
      'mapa-hexaflex-act':['A 96-97', 'A 78', 'A 94', 'A 95', 'A 66', 'A 66', 'A 77'],
      'taxonomia-triflex':['A 77', 'A 66', 'A 78', 'A 66', 'A 94', 'A 95'],
      'taxonomia-hexaflex-inflexibilidad':['A 69', 'A 72', 'A 62', 'A 81', 'A 62', 'A 62'],
      'continuo-inflexibilidad-flexibilidad':['A 72', 'A 69', 'A 77', 'A 95'],
      'ciclo-evitacion-experiencial-act':['A 72', 'A 69', 'A 72', 'A 272', 'A 319-320', 'A 72-73'],
      'matriz-act-interior-contexto-eleccion':['AM 2-3', 'AM c2', 'AM 2-3'],
      'arbol-workability':'A 33',
      'linea-raices-act':['A 30-31', 'A1', 'RFT; A 39', 'A', 'PBT'],
    },
    image:{
      red:['El esquema de los seis procesos es la figura 3.2 de Hayes et al. (2012, p. 63). Los hilos son una ilustración del atlas.', 'The six-process diagram is Figure 3.2 in Hayes et al. (2012, p. 63). The threads are an illustration by the atlas.'],
      abertura:['La abertura que se cierra es una ilustración del atlas.', 'The closing aperture is an illustration by the atlas.'],
      horizonte:['El cuadro es el de la matriz de Polk et al. (2016, p. 3). La línea del agua es una ilustración del atlas.', 'The grid is the matrix of Polk et al. (2016, p. 3). The waterline is an illustration by the atlas.'],
      bifurcacion:['El cruce de caminos es una ilustración del atlas.', 'The fork in the path is an illustration by the atlas.'],
      cuerda:['La cuerda es una ilustración del atlas; solo ordena las fechas.', 'The rope is an illustration by the atlas; it only orders the dates.'],
    },
  },
  'psicoanalisis-clasico-freud':{
    said:{ mastersHint:'S19 56', freudRooms:'S16 295-296', freudStream:'S7 170', freudMarch:'S16 341', freudDig:'C23 259' },
    items:{
      'jerarquia-modelo-topografico-freud':['U14 186-187', 'U14 173', 'U14 173'],
      'taxonomia-formaciones-inconsciente-freud':['S20 91', 'S20 89', 'R12 150', 'S4 121', 'S6 53', 'S6 1', 'S8 90', 'D12 100', 'D12 103', 'R12 150-151; S18 19'],
      'mapa-arquitectura-conflicto-psiquico-freud':['S19 25', 'S19 56', 'S19 34-35', 'S19 56', 'S19 56', 'S20 92', 'P14 147', 'S16 358-359', 'S20 91', 'S19 40', 'N14 76', 'S21 97, 141'],
      'taxonomia-defensas-destinos-pulsion-freud':['P14 147', 'S3 184', 'S20 102', 'S20 120', 'S20 119', 'S16 341', 'V19 235-236', 'I14 126-127', 'I14 126-127', 'I14 126; S7 178'],
      'matriz-fases-libidinales-freud':['S7 198; M14 249-250', 'S7 198; O9 153; S20 115', 'G19 142; E19 173', 'S7 177-178', 'S7 207, 222'],
      'ciclo-repeticion-retorno-reprimido-freud':['P14 147', 'P14 151', 'P14 154', 'R12 150', 'R12 151', 'R12 155'],
      'lineaTiempo-evolucion-conceptual-freud':['S2 7', 'S5 608', 'S6 53', 'S7 177-178, 198', 'D12 100; R12 155', 'N14 76', 'I14 126; P14 147; U14 173', 'M14 249-250', 'S18 19', 'S19 56', 'S20 92', 'S21 97', 'T23 252'],
    },
    image:{
      umbral:['Las dos habitaciones y el guardián son una comparación de Freud (SE 16, pp. 295-296). La fotografía es una recreación.', 'The two rooms and the watchman are Freud’s own comparison (SE 16, pp. 295-296). The photograph is a recreation.'],
      amos:['Los tres amos del yo son de Freud (SE 19, p. 56). El dibujo es una ilustración del atlas.', 'The ego’s three masters are Freud’s (SE 19, p. 56). The drawing is an illustration by the atlas.'],
      cauces:['La corriente con el cauce obstruido es una comparación de Freud (SE 7, p. 170). La fotografía es una recreación.', 'The stream with its blocked bed is Freud’s own comparison (SE 7, p. 170). The photograph is a recreation.'],
      marcha:['El pueblo en marcha es una comparación de Freud (SE 16, p. 341). La fotografía es una recreación.', 'The people on the march is Freud’s own comparison (SE 16, p. 341). The photograph is a recreation.'],
      surco:['El surco pisado en círculo es una ilustración del atlas.', 'The circular trodden track is an illustration by the atlas.'],
      estratos:['La excavación es una comparación de Freud (SE 23, p. 259). Repartir sus obras por capas es una ilustración del atlas.', 'The excavation is Freud’s own comparison (SE 23, p. 259). Arranging his works in layers is an illustration by the atlas.'],
    },
  },
  'terapia-familiar-estructural-1965':{
    said:{ chairs:'M4 142-143', doors:'M4 127, 145', balance:'M8 31-32' },
    items:{
      'taxonomia-configuraciones-estructurales-minuchin':['M4 54-55', 'M4 54-55', 'M4 55, 94', 'M4 57', 'M4 97-98', 'M4 61-64', 'M4 102', 'M4 60'],
      'matriz-intervencion-estructural-minuchin':['M4 54-55, 143', 'M4 54-56', 'M4 57', 'M4 61-64', 'M4 97-98', 'M4 94, 101'],
      'continuo-limites-estructurales-minuchin':['M4 54-55', 'M4 54', 'M4 54-55'],
      'ciclo-sintoma-regulacion-estructural-minuchin':['M8 31-32', 'M8 32-33', 'M8 32', 'M8 32', 'M8 32, 45'],
      'estructural-formulaciones-evidencia':['M5; M8 30-33', 'SK c5', 'SZ c9, c18'],
    },
    image:{
      sillas:['La familia y sus sillas son un ejemplo didáctico del atlas. Los signos de límites y vínculos son de Minuchin (1974, p. 53).', 'The family and its chairs are a teaching example by the atlas. The signs for boundaries and ties are Minuchin’s (1974, p. 53).'],
      puerta:['La familia de las puertas abiertas es un caso de Minuchin (1974, pp. 127, 145). Usar una puerta para mostrar los grados de un límite es una ilustración del atlas.', 'The family with open doors is one of Minuchin’s cases (1974, pp. 127, 145). Using a door to show degrees of a boundary is an illustration by the atlas.'],
      movil:['El móvil es una ilustración del atlas.', 'The mobile is an illustration by the atlas.'],
      horizonte:['Las lámparas son una ilustración del atlas.', 'The lamps are an illustration by the atlas.'],
    },
  },
  'terapia-centrada-en-la-persona-rogers-1951':{
    said:{ rogersCellar:'R80 c6', rogersCircles:'R51 525-527', rogersRiver:'R61 c6', rogersZone1:'R51 525', rogersZone2:'R51 525', rogersZone3:'R51 525, 527' },
    items:{
      'mapa-condiciones-cambio-terapia-centrada-persona':['R59 209', 'R59 203', 'R57 96', 'R57 97', 'R57 98', 'R57 99', 'R57 96, 99', 'R59 216', 'R59 216', 'R59 218', 'R61 c9', 'R59 196'],
      'taxonomia-persona-plenamente-funcional-rogers':['R61 c9', 'R61 c9', 'R61 c9', 'R61 c9', 'R61 c9'],
      'linea-tiempo-evolucion-enfoque-rogers':['R42', 'R51', 'R57', 'R59', 'R61', 'R69; R70', 'R77', 'R80'],
    },
    image:{
      sotano:['Las patatas del sótano son un recuerdo de Rogers (1980, cap. 6). La fotografía es una recreación.', 'The potatoes in the cellar are a memory of Rogers’s (1980, ch. 6). The photograph is a recreation.'],
      circulos:['Los dos círculos y el ejemplo de la mecánica son de Rogers (1951, pp. 525-527).', 'The two circles and the mechanical example are Rogers’s (1951, pp. 525-527).'],
      rio:['El río es una imagen de Rogers (1961, cap. 6). El hielo es una ilustración del atlas.', 'The river is Rogers’s image (1961, ch. 6). The ice is an illustration by the atlas.'],
      ondas:['Las ondas del lago son una ilustración del atlas; solo ordenan las fechas.', 'The ripples on the lake are an illustration by the atlas; they only order the dates.'],
    },
  },
  'rebt-terapia-racional-emotiva-ellis':{
    said:{ ellisMoney:'ED 40-41', ellisSnow:'DG 198', ellisBasket:'DG 206', ellisTwoAxes:'DG 26', ellisMirror:'EJ 20, 26' },
    items:{
      'arquitectura-abcde-rebt':['ED 5, 8', 'DG 43-50', 'ED 19-20', 'ED 44-45', 'ED 191', 'ED 17-20'],
      'demandas-y-derivados-rebt':['ED 7', 'ED 7', 'ED 135', 'ED 15', 'ED 7', 'DG 48', 'DG 46', 'DG 50', 'DG 40'],
      'matriz-creencias-racionales-rebt':['DG 43; ED 17-18', 'DG 46; ED 17-18', 'DG 48; ED 17-18', 'DG 50-52; ED 17-18'],
      'continuo-emociones-negativas-rebt':['DG 26, 113', 'DG 26, 113', 'DG 26, 113', 'DG 31, 113', 'DG 26, 113'],
      'ciclo-perturbacion-secundaria-rebt':['DG 107', 'DG 107', 'DG 107', 'EJ 26; DG 40', 'DG 107-108', 'DG 108; DN pt53'],
    },
    image:{
      dinero:['La demostración del dinero es de Ellis (Ellis y Dryden, 2007, pp. 40-41). La fotografía es una recreación.', 'The money demonstration is Ellis’s (Ellis & Dryden, 2007, pp. 40-41). The photograph is a recreation.'],
      ventana:['Exigir nieve en verano es un ejemplo de DiGiuseppe et al. (2014, p. 198). El vaho es una ilustración del atlas.', 'Demanding snow in summer is an example from DiGiuseppe et al. (2014, p. 198). The mist is an illustration by the atlas.'],
      cesta:['La cesta de fruta es un ejemplo de DiGiuseppe et al. (2014, p. 206). La fotografía es una recreación.', 'The basket of fruit is an example from DiGiuseppe et al. (2014, p. 206). The photograph is a recreation.'],
      giro:['Los dos ejes son de DiGiuseppe et al. (2014, p. 26). La aguja es una ilustración del atlas y no mide nada.', 'The two axes are from DiGiuseppe et al. (2014, p. 26). The needle is an illustration by the atlas and measures nothing.'],
      espejo:['El espejo es una ilustración del atlas.', 'The mirror is an illustration by the atlas.'],
    },
  },
  'k1kelly55':{
    said:{ kellyCards:'K1 222', kellyHouse:'K1 58', kellyYears:'K1 171', kellyNet:'K1 489-511', kellyProcrustes:'K1 511', kellyHorse:'K1 516', kellyMumble:'K1 529' },
    items:{
      'pcp-corolarios-teoria-constructos-personales':['K1 46-47', 'K1 50', 'K1 55', 'K1 56', 'K1 59', 'K1 64', 'K1 68', 'K1 72', 'K1 77', 'K1 83', 'K1 90', 'K1 95'],
      'pcp-tipos-formales-constructos':['K1 68', 'K1 137', 'K1 138', 'K1 153-156', 'K1 155-156', 'K1 155-157', 'K1 482-483', 'K1 480-481, 532', 'K1 483-484', 'K1 459, 467, 472-473'],
      'pcp-formas-rep-test':['K1 222', 'K1 224', 'K1 224', 'K1 225', 'K1 225', 'K1 225', 'K1 226', 'K1 226', 'K1 267-270'],
      'pcp-matriz-arquitectura-constructos':['K1 480-481, 532; KF 39-43', 'K1 480-481; KF 39-43', 'K1 482', 'K1 482-483', 'K1 79-81'],
      'pcp-ejes-organizacion-constructos':['K1 56, 480-481', 'K1 482-483', 'K1 79-81', 'K1 68'],
      'pcp-ciclo-experiencia-desarrollo-posterior':['KE 55', 'KE 56', 'KE 56', 'KE 56', 'KE 56', 'KE 37'],
      'pcp-matriz-transiciones-constructivas':['K1 495', 'K1 489', 'K1 494, 533', 'K1 502', 'K1 510-511', 'K1 508'],
      'pcp-ciclo-cpc':['K1 515-516', 'K1 516', 'K1 515-517', 'K1 517'],
      'pcp-ciclo-creatividad':['K1 528-529', 'K1 529', 'K1 529', 'K1 529', 'K1 529'],
    },
    image:{
      patrones:['Los ejemplos son de Kelly, en la página que se indica con cada uno. Los bocetos, y las palabras que no van entre comillas, son una ilustración del atlas.', 'The examples are Kelly’s, on the page given with each one. The sketches, and the words not in quotation marks, are an illustration by the atlas.'],
      calle:['La pelota, el casillero, el boceto y sus etiquetas son ejemplos de Kelly (1955, vol. I, pp. 153-157, 484). El imán, la lupa, la luna, el árbol, las cajas y la diana son comparaciones del atlas. Fotografía de la luna: sonda LRO, NASA / GSFC / Arizona State University.', 'The ball, the pigeonhole, the rough sketch and their labels are Kelly’s examples (1955, vol. I, pp. 153-157, 484). The magnet, the lens, the moon, the tree, the boxes and the target are comparisons by the atlas. Photograph of the moon: LRO, NASA / GSFC / Arizona State University.'],
      fichas:['Las fichas y la pregunta son las del test de Kelly (1955, vol. I, p. 222). Los rótulos resumen su lista de papeles; lo que escribas no se guarda.', 'The cards and the question are those of Kelly’s test (1955, vol. I, p. 222). The labels shorten his role list; nothing you write is stored.'],
      casa:['La pregunta por el techo es de Kelly (1955, vol. I, p. 58). El plano y el papel que hace cada pieza son una ilustración del atlas.', 'The question about the roof is Kelly’s (1955, vol. I, p. 58). The plan, and the part each piece plays in it, are an illustration by the atlas.'],
      vuelta:['El niño tratado como un muñeco y las tres salidas son de Kelly (1955, vol. I, p. 511); las cinco fases, como las expone Epting (1984, pp. 55-56). El anillo y la segunda vuelta son una ilustración del atlas.', 'The child treated as a doll and the three ways out are Kelly’s (1955, vol. I, p. 511); the five phases follow Epting (1984, pp. 55-56). The ring and the second lap are an illustration by the atlas.'],
      trama:['Las definiciones son de Kelly (1955, vol. I, pp. 489-511). La trama de luz es una ilustración del atlas.', 'The definitions are Kelly’s (1955, vol. I, pp. 489-511). The web of light is an illustration by the atlas.'],
      encrucijada:['La encrucijada, la guerra y Hamlet son ejemplos de Kelly (1955, vol. I, pp. 516-517), igual que la boda (pp. 522-524). Los rótulos los resumen. La fotografía es una recreación.', 'The crossroads, the war and Hamlet are Kelly’s examples (1955, vol. I, pp. 516-517), and so is the marriage (pp. 522-524). The labels shorten them. The photograph is a recreation.'],
      boceto:['Lo que hace cada paso es de Kelly (1955, vol. I, pp. 528-529). El caso, los dibujos y lo escrito en la hoja son un ejemplo didáctico del atlas.', 'What each step does is Kelly’s (1955, vol. I, pp. 528-529). The case, the drawings and the writing on the sheet are a teaching example by the atlas.'],
    },
  },
  'condicionamiento-operante-skinner-1938':{
    said:{ skinnerBox:'S53 108; S38 48-49', skinnerTrip:'S53 178', skinnerRecord:'S38 59-60' },
    items:{
      'mapa-arquitectura-condicionamiento-operante':['S53 141-143; CO 372-373', 'S53 107-108', 'S53 64-65', 'S53 73, 184-185', 'S53 70, 72', 'S53 62'],
      'ciclo-evitacion-refuerzo-negativo':['S53 173, 176', 'S53 171-172, 176', 'S53 73, 171', 'S53 178'],
      'taxonomia-consecuencias-operantes':['S53 73', 'S53 73, 171', 'S53 69', 'S53 184-185', 'S53 185', 'S53 99; S38 67', 'S53 100-104'],
    },
    image:{
      caja:['La luz, la palanca, el comedero y el tubo de agua son los de la caja de Skinner (1938, p. 49). La fotografía es una recreación. La barra de probabilidad es una ilustración del atlas y no mide nada.', 'The light, the lever, the food tray and the water tube are those of Skinner’s box (1938, p. 49). The photograph is a recreation. The probability bar is an illustration by the atlas and measures nothing.'],
      carta:['El viajero que se marea es un ejemplo de Skinner (1953, p. 178). La carta náutica, los tres viajes y la curva del malestar son una ilustración del atlas.', 'The seasick traveller is Skinner’s example (1953, p. 178). The nautical chart, the three trips and the distress curve are an illustration by the atlas.'],
      registro:['Los tiempos de las diez primeras respuestas del registro de 1938 son los que da Skinner (pp. 67-68). Las demás curvas las dibuja el atlas a partir de sus descripciones: no son datos.', 'The times of the first ten responses in the 1938 record are those Skinner gives (pp. 67-68). The other curves are drawn by the atlas from his descriptions: they are not data.'],
    },
  },
};

const english = () => document.documentElement.lang.startsWith('en');
const toEnglish = (value) => value.replace(/ y /g, ' & ').replace(/\bcaps\. /g, 'chs. ').replace(/\bcap\. /g, 'ch. ').replace('punto ', 'point ').replace('Obras completas 9 (Amorrortu)', 'Obras completas 9, Amorrortu').replace(/(\d)\.ª ed\./g, (_, n) => `${n}${n === '2' ? 'nd' : 'rd'} ed.`).replace('. En S. Koch', '. In S. Koch').replace(/[«»]/g, (mark) => mark === '«' ? '“' : '”');
const local = (value) => english() ? toEnglish(value) : value;
const split = (ref) => ref.split('; ').map((part) => { const [key, ...rest] = part.split(' '); if (!WORKS[key]) throw new Error(`Obra desconocida: ${part}`); return [key, rest.join(' ')]; });
const where = (place) => {
  if (!place) return '';
  if (place.startsWith('pt')) return `, punto ${place.slice(2)}`;
  if (place.startsWith('c')) return place.includes(',') ? `, caps. ${place.replace(/c/g, '')}` : `, cap. ${place.slice(1)}`;
  return /[-,]/.test(place) ? `, pp. ${place}` : `, p. ${place}`;
};
export const citation = (ref) => local(split(ref).map(([key, place]) => WORKS[key][0] + where(place)).join('; '));
export const works = (refs) => [...new Set(refs.flatMap((ref) => split(ref).map(([key]) => WORKS[key][1])))].map(local);
// Los textos de un módulo en el orden en que se citan.
export const leaves = ({ datos }) => Array.isArray(datos) ? datos.flatMap((item) => item.items || [item]) : datos.filas || datos.posiciones || [datos];
// Cada texto guarda su cita: las escenas la piden con cite(texto).
export function stamp(modelId, modules){
  for (const module of modules){
    const refs = REFS[modelId]?.items[module.id]; if (!refs) continue;
    leaves(module).forEach((item, i) => { item.cita = typeof refs === 'string' ? refs : refs[i]; });
  }
}
export const saidRef = (modelId, key) => REFS[modelId]?.said?.[key.replace('figures.', '')];
export const imageNote = (modelId, kind) => REFS[modelId]?.image[kind]?.[english() ? 1 : 0];
