import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

// El Atlas es gratuito y sin cuentas. Ninguna página publicada ni función de
// servidor debe volver a hablar de precios, suscripciones o versiones beta.
// El quiz queda fuera: está sin uso y pendiente de sustituirse por otros juegos.
const FORBIDDEN = /suscr[ií](?:b|p)|suscr&iacute;|subscri(?:be to|ption)|stripe|checkout|paywall|premium|precio de fundador|founder pric|beta (?:abierta|privada)|(?:open|private) beta|\d\s*(?:€|&euro;)|€\s*\d|\bbilling\b/i;

async function* walk(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) { if (!['generated-data', 'quiz'].includes(entry.name)) yield* walk(file); }
    else if (/\.(?:html|js|css)$/.test(entry.name) || file.includes('/i18n/')) yield file;
  }
}

test('la app no ofrece precios, suscripciones ni betas', async () => {
  const found = [];
  for (const root of ['api', 'public']) for await (const file of walk(root)) {
    // Los isomorfismos llevan incrustados textos clínicos, no de la interfaz.
    let text = (await fs.readFile(file, 'utf8')).replace(/<script type="application\/json"[\s\S]*?<\/script>/g, '');
    if (file.endsWith('.css')) text = text.replace(/\/\*[\s\S]*?\*\//g, '');
    const match = text.match(FORBIDDEN);
    if (match) found.push(`${file}: ${text.slice(Math.max(0, match.index - 40), match.index + 40).replace(/\s+/g, ' ')}`);
  }
  assert.deepEqual(found, []);
});
