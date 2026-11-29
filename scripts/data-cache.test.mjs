import test from 'node:test';
import assert from 'node:assert/strict';

test('API caches public JSON but never caches authenticated fiches or authorization failures', async t => {
  const overrides = {
    GITHUB_OWNER: 'test-owner', GITHUB_REPO: 'test-repo', GITHUB_TOKEN: 'test-token',
    PUBLIC_LIBRARY_ACCESS: '0', LOCAL_DEV_FULL_ACCESS: '0',
    SUPABASE_URL: 'https://example.supabase.co', SUPABASE_ANON_KEY: 'test-anon',
  };
  const previous = Object.fromEntries(Object.keys(overrides).map(key => [key, process.env[key]]));
  Object.assign(process.env, overrides);
  t.after(() => { for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } });
  const { default: handler } = await import('../api/data.js');
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).endsWith('/auth/v1/user')) return Response.json({ id: 'trial-user', created_at: new Date(Date.now() - 1000).toISOString() });
    if (String(url).startsWith('https://api.github.com/')) return Response.json({ id: 'example', descripcion: 'Data' });
    throw new Error(`Unexpected request: ${url}`);
  });
  async function request(file, authorization = '') {
    const response = { headers: {}, setHeader(key, value) { this.headers[key] = value; }, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; }, send(body) { this.body = body; return this; } };
    await handler({ method: 'GET', headers: { authorization }, query: { path: file } }, response);
    return response;
  }
  const publicData = await request('Core/escuelas/index.json');
  assert.equal(publicData.code, 200);
  assert.match(publicData.headers['Cache-Control'], /public, s-maxage=3600/);
  const publicDataWithToken = await request('Core/escuelas/index.json', 'Bearer test-user-token');
  assert.equal(publicDataWithToken.code, 200);
  assert.equal(publicDataWithToken.headers['Cache-Control'], 'private, no-store');
  const denied = await request('Core/modelos/school/example.json');
  assert.equal(denied.code, 401);
  assert.equal(denied.headers['Cache-Control'], 'private, no-store');
  const privateData = await request('Core/modelos/school/example.json', 'Bearer test-user-token');
  assert.equal(privateData.code, 200);
  assert.equal(privateData.headers['Cache-Control'], 'private, no-store');
});
