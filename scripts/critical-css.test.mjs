import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { criticalCss, inlineCriticalStyles, plainStyles, stylesheetsOf } from './critical-css.mjs';
import { renderRows } from './build-showcase.mjs';

const HTML = '<body class="lista"><p id="uno" class="nota larga">x</p></body>';

test('solo se incrustan las reglas que la página puede usar', () => {
  const css = `/* .nota { } */ .nota, .otra { color: red; } .otra { color: blue }
    #uno .larga::before { content: "} ; ,  .otra"; } .nota:hover { color: green }
    .nota:not(.otra) { margin: 0 } .atlas-enabled .lista { top: calc(1px + 2px) }
    @media (max-width: 600px) { .otra { top: 0 } .nota { top: 1px } } @media print { .nota { top: 2px } }`;
  assert.equal(criticalCss(css, HTML), '.nota{color: red}#uno .larga::before{content: "} ; ,  .otra"}.nota:not(.otra){margin: 0}.atlas-enabled .lista{top: calc(1px + 2px)}@media (max-width: 600px){.nota{top: 1px}}');
});

test('las hojas completas conservan el orden y el proceso es reversible', async () => {
  const template = plainStyles(await fs.readFile('public/modelos/index.html', 'utf8'));
  const sheets = stylesheetsOf(template);
  assert.ok(sheets.length >= 10 && sheets.includes('/modelos/legacy/library.css'));
  const page = await inlineCriticalStyles(template, 'public');
  assert.deepEqual(stylesheetsOf(page), sheets);
  assert.equal(plainStyles(page), template);
  // Nada bloquea el primer pintado, y sin JavaScript las hojas siguen llegando.
  const head = page.slice(0, page.indexOf('</head>'));
  assert.doesNotMatch(head.replace(/<noscript>[\s\S]*?<\/noscript>/g, ''), /<link rel="stylesheet" href=/);
  assert.doesNotMatch(head.replace(/<template[\s\S]*?<\/template>/g, ''), /<script\b[^>]*\bsrc=/);
  assert.equal(page.match(/<script\b[^>]*\bsrc=/g).length, template.match(/<script\b[^>]*\bsrc=/g).length);
  assert.match(head, /<noscript><link rel="stylesheet" href="\/atlas\/fonts\.css">/);
  assert.doesNotMatch(head, /fonts\.googleapis/);
});

test('cada fila de la portada sabe con qué filtro se abre su ficha', () => {
  const model = (id, grupo) => ({ id, label: id, grupo, year: 1960, autores: 'A', __hidden: false });
  const data = { image: id => `/f/${id}.webp`, tags: id => id === 'apego' ? { foco: ['trauma'] } : {} };
  const html = renderRows([model('rebt', 'Cognitivo'), model('apego', 'Psicoanálisis')], data);
  assert.match(html, /data-list-school="cognitivo"[^]*?data-model-id="rebt"/);
  assert.match(html, /data-list-tags="foco:trauma"[^]*?data-model-id="apego"/);
});
