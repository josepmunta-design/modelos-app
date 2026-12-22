import fs from 'node:fs/promises';
import path from 'node:path';

/*
 * Escuelas del Atlas: textos, reparto de modelos y datos estructurados.
 * La pagina de cada una (/modelos/escuelas/<id>/) es la propia Lista ya filtrada
 * y la genera renderSchoolPage en build-model-pages.mjs.
 *
 * Son los hubs del Atlas. Existen por dos razones:
 *
 * 1. Posicionan por los terminos amplios que una ficha suelta no alcanza
 *    ("terapia sistemica", "psicoanalisis relacional", "terapias contextuales").
 * 2. Dan jerarquia a las 260 fichas. Un sitemap plano de 445 URLs sin
 *    estructura es lo peor para el rastreo: Google no sabe que es importante.
 *
 * El texto editorial vive en escuelas-contenido.json. El listado de modelos se
 * deriva del corpus que ya carga build-model-pages.mjs, asi que no hay dos
 * fuentes de verdad ni datos que se queden atras.
 */

const BASE_URL = String(process.env.PUBLIC_APP_URL || 'https://apps.tumentorpsicologia.com')
  .replace(/\/+$/, '');

const CONTENIDO_PATH = new URL('./escuelas-contenido.json', import.meta.url);

export async function loadEscuelasContenido() {
  const raw = await fs.readFile(CONTENIDO_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed?.escuelas)) {
    throw new Error('escuelas-contenido.json debe exponer un array en "escuelas"');
  }
  return parsed.escuelas;
}

/* El campo `grupo` del corpus no esta normalizado: conviven 'Sistemico' y
   'sistemico', 'Fronteras' y 'fronteras'. Se comparan sin acentos, sin
   mayusculas y sin espacios de mas para que una diferencia tipografica no deje
   un modelo fuera de su escuela. */
function normalizaGrupo(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

/* Los modelos de una escuela, mas recientes al final: la lista se lee como un
   recorrido historico, que es como se entiende una tradicion. */
export function modelosDeEscuela(escuela, todosLosModelos) {
  // `alias` recoge valores erroneos que hay en los datos y que conviene
  // arreglar en tmps-data; mientras tanto, evitan perder modelos.
  const nombres = new Set(
    [escuela.grupo, ...(escuela.alias || [])].map(normalizaGrupo)
  );

  return todosLosModelos
    // En las fichas traducidas `grupo` ya viene en inglés; el canónico va aparte.
    .filter((m) => !m?.__hidden && nombres.has(normalizaGrupo(m?.__canonicalGroup || m?.grupo)))
    .sort((a, b) => {
      const ya = Number.isFinite(a?.year) ? a.year : Number.POSITIVE_INFINITY;
      const yb = Number.isFinite(b?.year) ? b.year : Number.POSITIVE_INFINITY;
      if (ya !== yb) return ya - yb;
      return String(a?.label || '').localeCompare(String(b?.label || ''), 'es');
    });
}

export function rangoDeAnios(modelos) {
  const years = modelos.map((m) => m?.year).filter((y) => Number.isFinite(y)).sort((a, b) => a - b);
  if (!years.length) return null;
  return { desde: years[0], hasta: years[years.length - 1] };
}

export function schoolStructuredData(escuela, modelos, url) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: `${escuela.titulo} | Atlas de la psicoterapia`,
        description: escuela.descripcionMeta,
        inLanguage: 'es',
        isPartOf: { '@id': `${BASE_URL}/#website` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        mainEntity: { '@id': `${url}#lista` }
      },
      {
        '@type': 'ItemList',
        '@id': `${url}#lista`,
        name: `Modelos de la tradición ${escuela.titulo}`,
        numberOfItems: modelos.length,
        itemListElement: modelos.map((m, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: m.label,
          url: `${BASE_URL}/modelos/${encodeURIComponent(m.id)}`
        }))
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Atlas de la psicoterapia', item: `${BASE_URL}/modelos/` },
          { '@type': 'ListItem', position: 2, name: escuela.titulo, item: url }
        ]
      }
    ]
  };
}
