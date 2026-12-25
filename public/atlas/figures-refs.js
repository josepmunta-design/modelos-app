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
  MN:['Morgan, 2000', 'Morgan, A. (2000). What Is Narrative Therapy? An Easy-to-Read Introduction. Dulwich Centre Publications.'],
  W9:['White y Epston, 1990', 'White, M., y Epston, D. (1990). Narrative Means to Therapeutic Ends. Norton.'],
  W7:['White, 2007', 'White, M. (2007). Maps of Narrative Practice. Norton.'],
  P7:['Perls, 1947', 'Perls, F. S. (1947). Ego, Hunger and Aggression. Allen & Unwin.'],
  PV:['Perls, 1969', 'Perls, F. S. (1969). Gestalt Therapy Verbatim. Real People Press.'],
  PA:['Perls, 1973', 'Perls, F. S. (1973). The Gestalt Approach & Eye Witness to Therapy. Science and Behavior Books.'],
  ZK:['Zinker, 1977', 'Zinker, J. (1977). Creative Process in Gestalt Therapy. Brunner/Mazel.'],
  PO:['Polster y Polster, 1973', 'Polster, E., y Polster, M. (1973). Gestalt Therapy Integrated. Brunner/Mazel.'],
  MR:['Morita, 1928/1998', 'Morita, S. (1928/1998). Morita Therapy and the True Nature of Anxiety-Based Disorders (Shinkeishitsu). State University of New York Press.'],
  B3:['Beck, 1963', 'Beck, A. T. (1963). Thinking and depression: I. Idiosyncratic content and cognitive distortions. Archives of General Psychiatry, 9, 324-333.'],
  B6:['Beck, 1976', 'Beck, A. T. (1976). Cognitive Therapy and the Emotional Disorders. International Universities Press.'],
  SH:['Sherrington, 1906', 'Sherrington, C. S. (1906). The Integrative Action of the Nervous System. Yale University Press.'],
  W58:['Wolpe, 1958', 'Wolpe, J. (1958). Psychotherapy by Reciprocal Inhibition. Stanford University Press.'],
  W61:['Wolpe, 1961', 'Wolpe, J. (1961). The systematic desensitization treatment of neuroses. Journal of Nervous and Mental Disease, 132, 189-203.'],
  W69:['Wolpe, 1969', 'Wolpe, J. (1969). The Practice of Behavior Therapy. Pergamon.'],
  LL:['Lang y Lazovik, 1963', 'Lang, P. J., y Lazovik, A. D. (1963). Experimental desensitization of a phobia. Journal of Abnormal and Social Psychology, 66, 519-525.'],
  B9:['Beck, Rush, Shaw y Emery, 1979', 'Beck, A. T., Rush, A. J., Shaw, B. F., y Emery, G. (1979). Cognitive Therapy of Depression. Guilford.'],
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
      'moldeamiento-aproximaciones-skinner':['S53 92', 'S53 92', 'S53 92', 'S53 92', 'S53 92'],
      'ciclo-evitacion-refuerzo-negativo':['S53 173, 176', 'S53 171-172, 176', 'S53 73, 171', 'S53 178'],
      'taxonomia-consecuencias-operantes':['S53 73', 'S53 73, 171', 'S53 69', 'S53 184-185', 'S53 185', 'S53 99; S38 67', 'S53 100-104'],
    },
    image:{
      caja:['La luz, la palanca, el comedero y el tubo de agua son los de la caja de Skinner (1938, p. 49). La fotografía es una recreación. La barra de probabilidad es una ilustración del atlas y no mide nada.', 'The light, the lever, the food tray and the water tube are those of Skinner’s box (1938, p. 49). The photograph is a recreation. The probability bar is an illustration by the atlas and measures nothing.'],
      paloma:['La mancha, el comedero y los cinco pasos son de Skinner (1953, p. 92). La paloma y la caja son una recreación; lo que hace y las barras los calcula el atlas para ilustrar la idea: no son datos.', 'The spot, the feeder and the five steps are Skinner’s (1953, p. 92). The pigeon and the box are a recreation; what it does, and the bars, are worked out by the atlas to illustrate the idea: they are not data.'],
      carta:['El viajero que se marea es un ejemplo de Skinner (1953, p. 178). La carta náutica, los tres viajes y la curva del malestar son una ilustración del atlas.', 'The seasick traveller is Skinner’s example (1953, p. 178). The nautical chart, the three trips and the distress curve are an illustration by the atlas.'],
      registro:['Los tiempos de las diez primeras respuestas del registro de 1938 son los que da Skinner (pp. 67-68). Las demás curvas las dibuja el atlas a partir de sus descripciones: no son datos.', 'The times of the first ten responses in the 1938 record are those Skinner gives (pp. 67-68). The other curves are drawn by the atlas from his descriptions: they are not data.'],
    },
  },
  'terapia-narrativa-white-epston':{
    items:{
      'historia-dominante-y-alternativa-narrativa':['MN 5-6', 'MN 6-7', 'W9 15-16', 'W7 81-83, 86-87', 'W7 88-92', 'W7 92-93; W9 127'],
      'externalizar-el-problema-narrativa':['W7 40-42', 'W7 43; W9 42-43', 'W9 45', 'W7 44-46', 'W7 48'],
      'andamiaje-conversacion-narrativa':['W7 275-276', 'W7 276', 'W7 276', 'W7 276', 'W7 276'],
      'mapas-de-preguntas-narrativa':['W7 38-48', 'W7 78-83', 'W7 129-133', 'W7 187-192'],
      'historia-con-publico-narrativa':['W9 109, 126', 'W9 192', 'W7 129, 136', 'W7 185-187', 'W7 187-192'],
    },
    image:{
      hilo:['Los hechos y los nombres son del caso de Liam y Penny (White, 2007, pp. 62-93); el hilo, una comparación de Morgan (2000, pp. 5-7). El corcho y las chinchetas sin nota son una ilustración del atlas.', 'The events and names come from the case of Liam and Penny (White, 2007, pp. 62-93); the thread is Morgan’s comparison (2000, pp. 5-7). The cork board and the pins without a note are an illustration by the atlas.'],
      nevera:['Lo que hace cada uno es del caso de Nick (White y Epston, 1990, pp. 43-48). El dibujo es una ilustración del atlas, no lo hizo un niño.', 'What each of them does comes from the case of Nick (White & Epston, 1990, pp. 43-48). The drawing is an illustration by the atlas, not the work of a child.'],
      mirador:['Los rótulos resumen lo que dice Peter (White, 2007, pp. 278-279). White habla de distancia; el paisaje es una ilustración del atlas.', 'The labels shorten what Peter says (White, 2007, pp. 278-279). White speaks of distance; the landscape is an illustration by the atlas.'],
      fichero:['Los archivadores son una comparación de White (2007, pp. 106-107) y las preguntas también son suyas, traducidas. Repartirlas en cuatro cajones es cosa del atlas.', 'The filing cabinets are White’s comparison (2007, pp. 106-107) and the questions are his too. Sorting them into four drawers is the atlas’s doing.'],
      documentos:['La carta y el certificado son de White y Epston (1990, pp. 110, 193), traducidos y algo abreviados. El carné, el programa y las tarjetas son una ilustración del atlas sobre los casos de Jessica y Fiona (White, 2007, pp. 130-133, 185-192).', 'The letter and the certificate are White and Epston’s (1990, pp. 110, 193), slightly shortened. The membership list, the programme and the cards are an illustration by the atlas of the cases of Jessica and Fiona (White, 2007, pp. 130-133, 185-192).'],
    },
  },
  'terapia-gestalt-perls-1951':{
    items:{
      'figura-fondo-necesidad-gestalt':['P7 39-40, 44', 'P7 40, 44', 'P7 39-40, 44', 'P7 39-40, 44', 'P7 39-40, 44', 'P7 39-40, 44'],
      'ciclo-contacto-interrupciones-gestalt':['ZK 90', 'ZK 90', 'ZK 90-91', 'ZK 91', 'ZK 91', 'ZK 91-92'],
      'interrupciones-contacto-gestalt':['PA 32-35', 'PA 35-37', 'PA 38-40', 'PA 40-41', 'PO 89'],
      'dialogo-perro-arriba-abajo-gestalt':['PV 19, 91', 'PV 19, 91', 'PV 82', 'PV 38-39, 93', 'PV 20, 41, 72'],
      'frontera-contacto-pompas-gestalt':['PO 99, 103', 'PA 21-22', 'PO 99, 102-103', 'PO 92; PA 38'],
    },
    image:{
      trigal:['El campo y las seis personas son de Perls (1947, pp. 39-44). La fotografía es una recreación y los trazos, una ilustración del atlas.', 'The field and the six people are Perls’s (1947, pp. 39-44). The photograph is a recreation and the lines drawn on it are an illustration by the atlas.'],
      queso:['El escritorio, el queso y las interrupciones son de Zinker (1977, pp. 90-109). La fotografía es una recreación; la curva, una ilustración del atlas.', 'The desk, the cheese and the interruptions are Zinker’s (1977, pp. 90-109). The photograph is a recreation; the curve is an illustration by the atlas.'],
      cantante:['Las frases son del cantante de Perls (1973, pp. 30-41) y, la última, de los Polster (1973, p. 90). La casa llena es de Perls (p. 34) y el escudo, de los Polster (p. 89); el proyector, las velas, el búmeran y los dibujos son una ilustración del atlas.', 'The sentences are those of Perls’s singer (1973, pp. 30-41) and, in the last case, the Polsters’ (1973, p. 90). The crowded house is Perls’s (p. 34) and the shield is the Polsters’ (p. 89); the projector, the candles, the boomerang and the drawings are an illustration by the atlas.'],
      dialogo:['Las frases son del trabajo de Liz con Perls (1969, pp. 91-93), traducidas y abreviadas. La fotografía es una recreación.', 'The lines are from Liz’s work with Perls (1969, pp. 91-93), shortened. The photograph is a recreation.'],
      pompas:['Las pompas son una ilustración del atlas sobre lo que Perls y los Polster dicen del límite.', 'The bubbles are an illustration by the atlas of what Perls and the Polsters say about the boundary.'],
    },
  },
  'terapia-cognitiva-beck-depresion-1967':{
    items:{
      'descubrimiento-pensamientos-automaticos-beck':['B6 c2', 'B6 c2', 'B6 c2', 'B6 c2', 'B6 c2; B9 166'],
      'situacion-pensamiento-emocion-beck':['B9 147', 'B9 147-148', 'B9 148', 'B9 148'],
      'triada-cognitiva-beck':['B9 11', 'B9 11', 'B9 11', 'B9 12', 'B9 14-15'],
      'errores-sistematicos-pensamiento-beck':['B9 14', 'B9 14', 'B9 14', 'B9 14', 'B9 14', 'B9 14'],
      'regla-ser-buena-beck':['B9 249-250', 'B9 249-251', 'B9 250-251', 'B9 251, 245', 'B9 12-13'],
      'horario-actividades-beck':['B9 117-118', 'B9 124-125', 'B9 124, 128-129', 'B9 125', 'B9 128-129'],
      'empapelar-cocina-beck':['B9 130', 'B9 130-131', 'B9 131', 'B9 131', 'B9 131'],
      'tareas-graduadas-beck':['B9 133', 'B9 133', 'B9 133', 'B9 133', 'B9 133'],
      'explicaciones-alternativas-beck':['B9 161', 'B9 162', 'B9 162', 'B9 162-163'],
      'contrato-personal-beck':['B9 257', 'B9 257', 'B9 257', 'B9 262-263', 'B9 255-256'],
      'curso-tratamiento-beck':['B9 106-108', 'B9 108-109', 'B9 110-111', 'B9 111-112', 'B9 112-113', 'B9 114-115', 'B9 115', 'B9 116'],
    },
    image:{
      divan:['Las frases son de los dos pacientes de Beck (1976, cap. 2), traducidas. La fotografía es una recreación, no su consulta.', 'The sentences are those of Beck’s two patients (1976, ch. 2). The photograph is a recreation, not his consulting room.'],
      ruido:['La escena del ruido es de Beck y sus colaboradores (1979, pp. 147-148). Las dos fotografías son una recreación.', 'The crash in the night comes from Beck and his co-authors (1979, pp. 147-148). The two photographs are a recreation.'],
      espejo:['Los tres espejos son una comparación del atlas. Las frases limpias se apoyan en la tabla del pensamiento primitivo y maduro (1979, p. 15). La fotografía es una recreación.', 'The three mirrors are a comparison by the atlas. The clear sentences draw on the table of primitive and mature thinking (1979, p. 15). The photograph is a recreation.'],
      errores:['Los casos son de Beck (1963) y, el de las notas, de Beck y sus colaboradores (1979, p. 153). Los objetos y los papeles son una recreación; Beck no dice qué elogios oyó la secretaria.', 'The cases are Beck’s (1963) and, in the case of the grades, from Beck and his co-authors (1979, p. 153). The objects and papers are a recreation; Beck does not say which words of praise the secretary heard.'],
      sello:['La regla, los pensamientos y las emociones son de la figura 3 del libro (1979, pp. 249-251). El sello es una comparación del atlas.', 'The rule, the thoughts and the feelings are from Figure 3 in the book (1979, pp. 249-251). The stamp is a comparison by the atlas.'],
      horario:['Las horas, las actividades y las notas son las del libro (1979, p. 124). El dormitorio y la hoja son una recreación.', 'The hours, activities and ratings are those in the book (1979, p. 124). The bedroom and the sheet are a recreation.'],
      papel:['El caso es del libro (1979, pp. 130-131). El dibujo del papel y la cocina son del atlas. El desajuste está a escala: tres milímetros en tiras de medio metro.', 'The case is from the book (1979, pp. 130-131). The wallpaper design and the kitchen are by the atlas. The misalignment is to scale: an eighth of an inch on strips twenty-one inches wide.'],
      libro:['El caso es del libro (1979, p. 133), que no dice qué cuento era. El atlas ha puesto el comienzo de «¡Adiós, Cordera!», de Leopoldo Alas «Clarín».', 'The case is from the book (1979, p. 133), which does not say which story it was. The atlas has used the opening of “The Gift of the Magi” by O. Henry.'],
      telefono:['Las cuatro explicaciones, sus porcentajes y la llamada son del libro (1979, pp. 161-163). El libro no da el reparto final. La fotografía es una recreación.', 'The four explanations, their percentages and the call are from the book (1979, pp. 161-163). The book does not give the final ratings. The photograph is a recreation.'],
      contrato:['Las cláusulas y las listas son de los pacientes del libro (1979, pp. 254-263), abreviadas. La hoja es una recreación.', 'The clauses and lists are those of the patients in the book (1979, pp. 254-263), shortened. The sheet is a recreation.'],
      curva:['Las puntuaciones son las que da el libro sesión a sesión (1979, pp. 104-116). El dibujo es del atlas.', 'The scores are those given in the book, session by session (1979, pp. 104-116). The drawing is by the atlas.'],
    },
  },
  'desensibilizacion-sistematica-wolpe-1958':{
    items:{
      'neurosis-experimental-wolpe':['W58 50-52', 'W58 50-53, 56', 'W58 63, 67', 'W58 56-57', 'W58 57, 71'],
      'principio-inhibicion-reciproca-wolpe':['SH 88-89', 'W58 71-72', 'W58 52, 57; W69 96', 'W58 71', 'W58 72; W69 96'],
      'respuestas-inhibidoras-ansiedad-wolpe':['W58 55-57; W69 5', 'W58 114-116', 'W58 130-131', 'W58 114, 135-137', 'W58 166'],
      'entrenamiento-relajacion-wolpe':['W61 191', 'W61 191-192', 'W61 192', 'W61 192', 'W61 192', 'W61 192'],
      'construccion-jerarquias-temas-wolpe':['W61 192', 'W69 109-110', 'W69 110', 'W69 111', 'W69 111; W61 192'],
      'jerarquia-ansiedad-suds-wolpe':['W69 116', 'W69 117-118', 'W69 116-117', 'W69 97, 118', 'W69 117'],
      'paradigma-desensibilizacion-wolpe':['W69 97', 'W69 96-97', 'W69 97-98', 'W69 97-98', 'W69 96'],
      'procedimiento-sesion-desensibilizacion-wolpe':['W61 194', 'W61 194', 'W61 194-195', 'W61 195-196', 'W61 195', 'W61 195'],
      'graduacion-espacial-imaginacion-wolpe':['W69 240', 'W69 240', 'W69 240-241', 'W69 242', 'W69 242-243'],
      'desensibilizacion-en-vivo-wolpe':['W69 162, 164', 'W69 164-165', 'W69 165', 'W69 162'],
      'cuantificacion-cambio-wolpe':['W69 132-135', 'W69 132-135', 'W69 138', 'W61 197-202', 'LL 519-522'],
    },
    image:{
      gatos:['El experimento es de Wolpe (1958, pp. 48-67). Las fotografías son una recreación, no su laboratorio; los cuartos no daban a un mismo pasillo. La línea de la ansiedad es un esquema del atlas.', 'The experiment is Wolpe’s (1958, pp. 48-67). The photographs are a recreation, not his laboratory; the rooms did not open onto one corridor. The anxiety line is a diagram by the atlas.'],
      antagonistas:['La lámina es una recreación de un grabado antiguo. Los trazos son un esquema del atlas; los dos primeros siguen la figura 30 de Sherrington (1906, p. 94).', 'The plate is a recreation of an old engraving. The traces are a diagram by the atlas; the first two follow Sherrington’s Figure 30 (1906, p. 94).'],
      respuestas:['Los objetos son una ilustración del atlas. Las frases entre comillas dan voz a las situaciones que enumera Wolpe (1958, p. 116).', 'The objects are an illustration by the atlas. The phrases in quotation marks give voice to the situations listed by Wolpe (1958, p. 116).'],
      relajacion:['Lámina auténtica: Andreas Vesalius, De humani corporis fabrica (1543), libro II, segunda tabla de los músculos, p. 174. Dominio público, a través de Wikimedia Commons. La lupa es una recreación.', 'Original plate: Andreas Vesalius, De humani corporis fabrica (1543), Book II, second plate of the muscles, p. 174. Public domain, via Wikimedia Commons. The magnifying glass is a recreation.'],
      lista:['Los veinte miedos y sus grupos son del libro (1969, pp. 109-111), traducidos y abreviados. Las tiras de papel y los cuartos dibujados son del atlas; Wolpe solo da la medida del cuarto más pequeño.', 'The twenty fears and their groups are from the book (1969, pp. 109-111), shortened. The strips of paper and the rooms drawn are by the atlas; Wolpe only gives the size of the smallest room.'],
      peldanos:['Los catorce escalones son los del libro (1969, pp. 117-118), traducidos y abreviados. Wolpe no publicó cuántos puntos tenía cada uno. La escalera es una comparación del atlas.', 'The fourteen steps are those in the book (1969, pp. 117-118), shortened. Wolpe did not publish how many points each one had. The staircase is a comparison by the atlas.'],
      fachada:['El ejemplo de las ventanas y las cantidades son de Wolpe (1969, pp. 97-98, fig. 1). El edificio es una recreación.', 'The example of the windows and the amounts are Wolpe’s (1969, pp. 97-98, Fig. 1). The building is a recreation.'],
      sesion:['Las frases y las pausas son de la transcripción de Wolpe (1961, pp. 194-195), traducidas; aquí el tiempo pasa al triple de velocidad. La consulta y las diapositivas son una recreación.', 'The sentences and pauses are from Wolpe’s transcript (1961, pp. 194-195); here time runs three times as fast. The consulting room and the slides are a recreation.'],
      campo:['El campo, los coches y las distancias son de Wolpe (1969, pp. 240-243, figs. 9 y 10). El dibujo es del atlas; los coches no están a escala.', 'The field, the cars and the distances are Wolpe’s (1969, pp. 240-243, Figs. 9 and 10). The drawing is by the atlas; the cars are not to scale.'],
      aula:['El caso es de Wolpe (1969, pp. 164-165). La sala es una recreación; cada franja de asientos que se ilumina representa a los que van entrando.', 'The case is Wolpe’s (1969, pp. 164-165). The hall is a recreation; each band of seats that lights up stands for the people coming in.'],
      curvas:['Las curvas son del atlas, con los exponentes que da Wolpe: cerca de 3 y 0,43 (1969, p. 137). Los recuentos son de Wolpe (1961, pp. 197-202) y de Lang y Lazovik (1963, p. 522).', 'The curves are by the atlas, using the exponents given by Wolpe: about 3 and 0.43 (1969, p. 137). The counts are from Wolpe (1961, pp. 197-202) and Lang and Lazovik (1963, p. 522).'],
    },
  },
  'o1morita':{
    items:{
      'interaccion-psiquica-burro-morita':['MR 5', 'MR 1-2, 28', 'MR 8', 'MR 8', 'MR 8'],
      'contradiccion-ideas-olas-morita':['MR 19', 'MR 3', 'MR 39', 'MR 39', 'MR 38-39'],
      'mirar-el-miedo-pampa-morita':['MR 5', 'MR 5', 'MR 89', 'MR 89', 'MR 89, 46'],
      'cuatro-etapas-tratamiento-morita':['MR 36-41', 'MR 42-47', 'MR 48-51', 'MR 51-52'],
    },
    image:{
      poste:['El burro atado es una frase zen que cita Morita (1928/1998, p. 8). La fotografía y el movimiento son una recreación del atlas.', 'The tied donkey is a Zen phrase quoted by Morita (1928/1998, p. 8). The photograph and the movement are a recreation by the atlas.'],
      olas:['La ola que quita otra ola es un dicho zen que cita Morita (1928/1998, p. 39). El estanque es una recreación; el agua la calcula el atlas.', 'The wave that removes another wave is a Zen saying quoted by Morita (1928/1998, p. 39). The pond is a recreation; the water is computed by the atlas.'],
      fantasma:['El dicho y el perro que ladra son de Morita (1928/1998, p. 89). Las dos fotografías son una recreación.', 'The saying and the barking dog are Morita’s (1928/1998, p. 89). The two photographs are a recreation.'],
      etapas:['Lo permitido y lo prohibido en cada etapa es de Morita (1928/1998, pp. 36-52). La casa es una recreación, no la suya.', 'What is allowed and forbidden at each stage is Morita’s (1928/1998, pp. 36-52). The house is a recreation, not his own.'],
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
