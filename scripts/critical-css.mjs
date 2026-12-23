import fs from 'node:fs/promises';
import path from 'node:path';

/*
 * La portada se pinta sin esperar a nada. El build copia dentro del HTML las
 * reglas que esa página puede usar al abrirse; las hojas completas, los scripts y
 * las miniaturas de la cabecera se piden cuando ha llegado la imagen grande. Si
 * van a la vez se reparten la línea, y en un móvil la imagen tardaba el triple.
 *
 * Cada <style> va justo antes de su hoja: así el orden de la cascada es el de
 * siempre también mientras unas han llegado y otras no.
 */

const START = '<!-- ATLAS STYLES START -->', END = '<!-- ATLAS STYLES END -->';
const BLOCK = new RegExp(`${START}[\\s\\S]*?${END}`);
const SCRIPTS = /<!-- ATLAS SCRIPTS START -->\s*([\s\S]*?)\s*<!-- ATLAS SCRIPTS END -->/;
const scriptsBlock = content => `<!-- ATLAS SCRIPTS START -->\n${content}\n<!-- ATLAS SCRIPTS END -->`;

// Se ejecuta en la página. Con otra vista en la dirección la imagen no se ve.
const LOADER = `(function (doc) {
  var image = '.show-slide.is-active img, .library-still img', done;
  function go() {
    if (done) return; done = true;
    doc.querySelectorAll('link[data-href]').forEach(function (link) { link.href = link.dataset.href; });
    doc.querySelectorAll('.show-frame img[data-src]').forEach(function (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); });
    doc.getElementById('atlasScripts').content.querySelectorAll('script, link').forEach(function (tag) {
      var copy = doc.createElement(tag.localName);
      for (var i = 0; i < tag.attributes.length; i++) copy.setAttribute(tag.attributes[i].name, tag.attributes[i].value);
      copy.async = false;
      doc.head.append(copy);
    });
  }
  function onImage(event) { if (event.target.matches && event.target.matches(image)) go(); }
  doc.addEventListener('load', onImage, true);
  doc.addEventListener('error', onImage, true);
  doc.addEventListener('DOMContentLoaded', function () {
    var img = doc.querySelector(image);
    if (!img || img.complete || doc.documentElement.classList.contains('atlas-entering')) go();
  });
  setTimeout(go, 2500);
})(document);`;
// Clases que ponen los scripts antes de pintar: el de arranque, en <html>; el de la cabecera, en la ficha elegida.
const EARLY = ['atlas-enabled', 'atlas-entering', 'is-active'];

export function stylesheetsOf(html) {
  const block = html.match(BLOCK)?.[0] || '';
  return [...new Set([...block.matchAll(/<(?:link|style)\b[^>]*\bhref="([^"]+\.css[^"]*)"/g)].map(match => match[1]))];
}

// El bloque sin nada incrustado: el de la plantilla, las fichas y las demás vistas.
export function plainStyles(html) {
  html = html.replace(SCRIPTS, (_match, content) => scriptsBlock(content.match(/^<template[^>]*>\s*([\s\S]*?)\s*<\/template>/)?.[1] ?? content));
  return html.replace(BLOCK, () => `${START}\n${stylesheetsOf(html).map(href => `<link rel="stylesheet" href="${href}">`).join('\n')}\n${END}`);
}

function* rulesOf(css) {
  let start = 0, open = -1, depth = 0, quote = '';
  for (let i = 0; i < css.length; i++) {
    const char = css[i];
    if (quote) { if (char === '\\') i++; else if (char === quote) quote = ''; continue; }
    if (char === '"' || char === "'") quote = char;
    else if (char === '{') { if (!depth++) open = i; }
    else if (char === '}') {
      if (--depth) continue;
      yield { head: css.slice(start, open).trim(), body: css.slice(open + 1, i) };
      start = i + 1;
    } else if (char === ';' && !depth) start = i + 1; // @charset, @import…
  }
}

function splitSelectors(text) {
  const parts = []; let depth = 0, start = 0;
  for (let i = 0; i < text.length; i++) {
    if ('(['.includes(text[i])) depth++;
    else if (')]'.includes(text[i])) depth--;
    else if (text[i] === ',' && !depth) { parts.push(text.slice(start, i)); start = i + 1; }
  }
  return [...parts, text.slice(start)].map(part => part.trim()).filter(Boolean);
}

// Ante la duda se conserva: lo que hay entre paréntesis no se examina.
function isUsed(selector, names) {
  let plain = selector.replace(/\[[^\]]*\]/g, ''), previous;
  do { previous = plain; plain = plain.replace(/\([^()]*\)/g, ''); } while (plain !== previous);
  if (/:(?:hover|focus|active|visited)|::(?:selection|-webkit-scrollbar)/.test(plain)) return false;
  return [...plain.matchAll(/([.#])((?:\\.|[\w-])+)/g)].every(([, kind, name]) => names.has(kind + name.replace(/\\/g, '')));
}

const squeeze = css => css.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/)
  .map((part, i) => i % 2 ? part : part.replace(/\s+/g, ' ').replace(/ ?([{};,]) ?/g, '$1')).join('').replace(/;}/g, '}').trim();

function filter(css, names) {
  let out = '';
  for (const { head, body } of rulesOf(css)) {
    if (/^@(media|supports|container|layer)\b/i.test(head)) {
      if (/^@media\s+print\b/i.test(head)) continue;
      const inner = filter(body, names);
      if (inner) out += `${head}{${inner}}`;
    } else if (head.startsWith('@')) out += `${head}{${body}}`;
    else {
      const selectors = splitSelectors(head).filter(selector => isUsed(selector, names));
      if (selectors.length) out += `${selectors.join(',')}{${body}}`;
    }
  }
  return out;
}

const withoutComments = css => css.replace(/\/\*[\s\S]*?\*\//g, '');

export function criticalCss(css, html) {
  const names = new Set(EARLY.map(name => `.${name}`));
  for (const [, list] of html.matchAll(/\sclass="([^"]*)"/g)) for (const name of list.split(/\s+/)) names.add(`.${name}`);
  for (const [, id] of html.matchAll(/\sid="([^"]+)"/g)) names.add(`#${id}`);
  return squeeze(filter(withoutComments(css), names));
}

// Una animación solo hace falta si alguna regla incrustada la nombra.
function dropUnusedKeyframes(sheets) {
  const rules = sheets.map(css => [...rulesOf(css)]);
  const used = rules.flat().filter(rule => !/^@(-webkit-)?keyframes/i.test(rule.head)).map(rule => rule.body).join('\n');
  return rules.map(list => list.filter(({ head }) => {
    const name = head.match(/^@(?:-webkit-)?keyframes\s+([\w-]+)/i)?.[1];
    return !name || new RegExp(`(^|[^\\w-])${name}($|[^\\w-])`).test(used);
  }).map(({ head, body }) => `${head}{${body}}`).join(''));
}

export async function inlineCriticalStyles(html, publicDir) {
  const sheets = stylesheetsOf(html);
  const body = html.slice(html.indexOf('<body'));
  const sources = await Promise.all(sheets.map(href => fs.readFile(path.join(publicDir, href.split('?')[0]), 'utf8')));
  const styles = dropUnusedKeyframes(sources.map(css => criticalCss(css, body)));
  // Una hoja que cabe entera (las tipografías) no se vuelve a pedir.
  const lines = sheets.map((href, i) => styles[i] && styles[i] === squeeze(withoutComments(sources[i]))
    ? `<style data-href="${href}">${styles[i]}</style>`
    : `${styles[i] ? `<style>${styles[i]}</style>\n` : ''}<link rel="stylesheet" data-href="${href}">`);
  html = html.replace(SCRIPTS, (_match, content) => scriptsBlock(`<template id="atlasScripts">\n${content}\n</template>\n<script data-inline>${LOADER}</script>`));
  return html.replace(BLOCK, () => `${START}\n${lines.join('\n')}\n<noscript>${sheets.map(href => `<link rel="stylesheet" href="${href}">`).join('')}</noscript>\n${END}`);
}
