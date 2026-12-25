// Buscador del Atlas: además del nombre, el autor, la escuela y el año, entiende
// los problemas y temas de Core/Tags/tags.json («obsesión» lleva a los de TOC).
// Cada tema lista sus palabras en español e inglés, sin acentos y en minúsculas.
(() => {
  const TOPICS = {
    'foco:toc': 'toc, ocd, obsesion, obsesiones, obsesivo, obsesiva, obsesivo compulsivo, trastorno obsesivo compulsivo, compulsion, compulsiones, compulsivo, compulsiva, obsession, obsessions, obsessive, obsessive compulsive, obsessive compulsive disorder, compulsions, compulsive',
    'foco:trauma': 'trauma, traumas, traumatico, traumatica, traumatizado, tept, ptsd, cptsd, tept complejo, postraumatico, postraumatica, estres postraumatico, trastorno por estres postraumatico, abuso sexual, disociacion, disociativo, traumatic, post traumatic, post traumatic stress, posttraumatic, posttraumatic stress, dissociation, sexual abuse',
    'foco:ansiedad': 'ansiedad, ansioso, ansiosa, angustia, panico, ataque de panico, ataques de panico, agorafobia, fobia, fobias, fobia social, fobico, miedo, miedos, ansiedad social, ansiedad generalizada, preocupacion, preocupaciones, tag, hipocondria, anxiety, anxious, panic, panic attacks, agoraphobia, phobia, phobias, social anxiety, generalised anxiety, generalized anxiety, gad, worry, fear, fears',
    'foco:depresion': 'depresion, depresivo, depresiva, deprimido, deprimida, melancolia, tristeza, distimia, depression, depressive, depressed, sadness, dysthymia',
    'foco:duelo': 'duelo, luto, perdida, perdidas, viudedad, grief, mourning, bereavement, loss',
    'foco:adicciones': 'adiccion, adicciones, adicto, adicta, alcohol, alcoholismo, drogas, drogodependencia, drogodependencias, sustancias, consumo de sustancias, abuso de sustancias, tabaquismo, ludopatia, addiction, addictions, alcoholism, drugs, substance, substance abuse, substance use, gambling',
    'foco:trastorno-alimentario': 'trastorno alimentario, trastornos alimentarios, trastorno de la conducta alimentaria, trastornos de la conducta alimentaria, tca, anorexia, bulimia, atracon, atracones, trastorno por atracon, eating disorder, eating disorders, binge, binge eating',
    'foco:personalidad': 'personalidad, trastorno de personalidad, trastorno de la personalidad, trastornos de personalidad, trastornos de la personalidad, tlp, limite, trastorno limite, borderline, narcisismo, narcisista, personality, personality disorder, personality disorders, bpd, narcissism, narcissistic',
    'foco:psicosis': 'psicosis, psicotico, psicotica, esquizofrenia, esquizofrenico, delirio, delirios, alucinacion, alucinaciones, voces, psychosis, psychotic, schizophrenia, delusions, hallucinations, hearing voices',
    'foco:insomnio': 'insomnio, sueno, dormir, insomnia, sleep',
    'foco:dolor-cronico': 'dolor, dolor cronico, fibromialgia, pain, chronic pain, fibromyalgia',
    'foco:estres': 'estres, estresado, estresada, burnout, desgaste profesional, relajacion, stress, relaxation',
    'foco:apego-vinculo': 'apego, vinculo, vinculos, vinculacion, attachment, bonding',
    'foco:regulacion-emocional': 'regulacion emocional, desregulacion, desregulacion emocional, emociones, emotion regulation, emotional regulation, dysregulation, emotions',
    'foco:identidad-self': 'identidad, autoestima, autoconcepto, identity, self esteem, self concept',
    'foco:sentido-existencial': 'sentido, sentido de la vida, sentido existencial, vacio existencial, existencial, meaning, meaning in life, existential',
    'foco:sexualidad': 'sexualidad, sexual, sexologia, disfuncion sexual, disfunciones sexuales, sexuality, sexology, sexual dysfunction',
    'foco:bienestar-crecimiento': 'bienestar, crecimiento, crecimiento personal, desarrollo personal, wellbeing, growth, personal growth',
    'foco:neurodesarrollo': 'neurodesarrollo, autismo, autista, tea, tdah, neurodevelopment, neurodevelopmental, autism, autistic, adhd',
    'foco:conducta-antisocial': 'conducta antisocial, antisocial, delincuencia, violencia, agresividad, antisocial behaviour, antisocial behavior, delinquency, violence, aggression',
    'foco:psicodelicos': 'psicodelico, psicodelicos, psicodelica, psilocibina, mdma, lsd, ayahuasca, ketamina, psychedelic, psychedelics, psilocybin, ketamine',
    'poblacion:infancia': 'infancia, infantil, nino, ninos, nina, ninas, menores, childhood, child, children, kids',
    'poblacion:adolescencia': 'adolescencia, adolescente, adolescentes, jovenes, adolescence, adolescent, adolescents, teenagers',
    'poblacion:familias': 'familia, familias, familiar, terapia familiar, family, families, family therapy',
    'formato:familiar': 'familia, familias, familiar, terapia familiar, family, families, family therapy',
    'poblacion:parejas': 'pareja, parejas, matrimonio, terapia de pareja, couple, couples, marriage, marital, couples therapy',
    'formato:pareja': 'pareja, parejas, matrimonio, terapia de pareja, couple, couples, marriage, marital, couples therapy',
    'formato:grupal': 'grupo, grupos, grupal, grupales, terapia de grupo, group, groups, group therapy',
    'ola:primera': 'primera ola, primera generacion, first wave, first generation',
    'ola:segunda': 'segunda ola, segunda generacion, second wave, second generation',
    'ola:tercera': 'tercera ola, tercera generacion, third wave, third generation',
    'mecanismo:atencional-mindfulness': 'mindfulness, atencion plena, meditacion, meditation',
    'mecanismo:somatico-fisiologico': 'somatico, somatica, cuerpo, corporal, corporales, psicosomatico, somatic, body, psychosomatic',
    'epistemologia:constructivismo': 'constructivismo, constructivism',
    'epistemologia:construccionismo-social': 'construccionismo, construccionismo social, constructionism, social constructionism',
    'epistemologia:hermeneutica': 'hermeneutica, hermeneutics',
    'epistemologia:fenomenologia-existencialismo': 'fenomenologia, existencialismo, phenomenology, existentialism',
    'epistemologia:positivismo-postpositivismo': 'positivismo, postpositivismo, positivism, postpositivism',
    'epistemologia:pragmatismo-contextualismo-funcional': 'pragmatismo, contextualismo, contextualismo funcional, pragmatism, contextualism, functional contextualism',
    'epistemologia:sistemica-cibernetica': 'cibernetica, cybernetics',
  };
  // Palabras que no distinguen a un modelo cuando la búsqueda ya nombra un tema.
  const FILLERS = new Set(('a al con contra de del e el en la las lo los o para por que sin un una y '
    + 'an and for in of or the to with terapia terapias psicoterapia psicoterapias tratamiento tratamientos '
    + 'trastorno trastornos modelo modelos problema problemas tecnicas therapy therapies psychotherapy '
    + 'treatment treatments disorder disorders model models problems techniques').split(' '));

  const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  const terms = new Map();
  Object.entries(TOPICS).forEach(([topic, words]) => words.split(', ').forEach(word => {
    if (!terms.has(word)) terms.set(word, []);
    terms.get(word).push(topic);
  }));

  // La última palabra puede estar a medio escribir: «obses» ya lleva a TOC.
  function topicsOf(phrase, unfinished) {
    const exact = terms.get(phrase) || terms.get(phrase.replace(/s$/, ''));
    if (exact) return exact;
    if (!unfinished || phrase.length < 4) return [];
    const words = phrase.split(' ').length, found = new Set();
    terms.forEach((topics, term) => {
      if (term.startsWith(phrase) && term.split(' ').length === words) topics.forEach(topic => found.add(topic));
    });
    return [...found];
  }

  let lastQuery = null, lastParsed = null;
  function parse(query) {
    if (query === lastQuery) return lastParsed;
    const text = normalize(query), words = text ? text.split(' ') : [];
    let parts = [];
    for (let i = 0; i < words.length;) {
      let size = Math.min(6, words.length - i), topics = [];
      for (; size > 0; size -= 1) {
        topics = topicsOf(words.slice(i, i + size).join(' '), i + size === words.length);
        if (topics.length) break;
      }
      size = Math.max(size, 1);
      parts.push({ text: words.slice(i, i + size).join(' '), topics });
      i += size;
    }
    const topics = [...new Set(parts.flatMap(part => part.topics))];
    if (topics.length) parts = parts.filter(part => part.topics.length || !FILLERS.has(part.text));
    lastQuery = query;
    return (lastParsed = { text, parts, topics });
  }

  // Al principio de palabra siempre; dentro de una palabra solo si es larga, para
  // que «análisis» encuentre «psicoanálisis» y «toc» no encuentre «protocolo».
  const inName = (name, text) => ` ${name}`.includes(` ${text}`) || (text.length >= 5 && name.includes(text));

  const hasTopic = (record, topic) => {
    const [facet, value] = topic.split(':'), own = record?.[facet];
    return Array.isArray(own) ? own.includes(value) : own === value;
  };

  window.TMPS_SEARCH = {
    topics: query => parse(query).topics,
    // `name` son los textos propios del modelo; `record`, sus etiquetas (si ya están cargadas).
    matches: (name, record, query) => {
      const { text, parts } = parse(query), own = normalize(name);
      return !text || inName(own, text)
        || parts.every(part => inName(own, part.text) || part.topics.some(topic => hasTopic(record, topic)));
    },
  };
})();
