import test from 'node:test';
import assert from 'node:assert/strict';

test('API serves every fiche without an account and caches it; errors are never cached', async t => {
  const overrides = { GITHUB_OWNER: 'test-owner', GITHUB_REPO: 'test-repo', GITHUB_TOKEN: 'test-token', LOCAL_DEV_FULL_ACCESS: '0' };
  const previous = Object.fromEntries(Object.keys(overrides).map(key => [key, process.env[key]]));
  Object.assign(process.env, overrides);
  t.after(() => { for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } });
  const { default: handler } = await import('../api/data.js');
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).includes('missing')) return new Response('', { status: 404 });
    if (String(url).startsWith('https://api.github.com/')) return Response.json({ id: 'example', descripcion: 'Data' });
    throw new Error(`Unexpected request: ${url}`);
  });
  async function request(file) {
    const response = { headers: {}, setHeader(key, value) { this.headers[key] = value; }, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; }, send(body) { this.body = body; return this; } };
    await handler({ method: 'GET', headers: {}, query: { path: file } }, response);
    return response;
  }
  const catalog = await request('Core/escuelas/index.json');
  assert.equal(catalog.code, 200);
  assert.match(catalog.headers['Cache-Control'], /public, s-maxage=3600/);
  const fiche = await request('Core/modelos/school/example.json');
  assert.equal(fiche.code, 200);
  assert.match(fiche.headers['Cache-Control'], /public, s-maxage=300/);
  for (const [file, code] of [['Core/modelos/school/missing.json', 404], ['../secret.json', 400]]) {
    const failed = await request(file);
    assert.equal(failed.code, code);
    assert.equal(failed.headers['Cache-Control'], 'private, no-store');
  }
});
