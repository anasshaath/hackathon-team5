import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'production';
process.env.JWT_SECRET = 'test-only-secret-at-least-32-bytes-long';
process.env.FRONTEND_ORIGIN = 'https://lms.example.com';
const { app } = await import('../dist/app.js');
let server, base;
before(async () => {
  server = app.listen(0, 'localhost');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});
after(async () => { await new Promise(resolve => server.close(resolve)); });
test('production deep links serve the built SPA', async () => {
  for (const path of ['/', '/signup', '/courses/42', '/learn/42/sections/1', '/settings', '/instructor/courses/42/edit', '/admin/accounts']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(await response.text(), /id="root"/);
  }
});
test('unknown API routes never fall through to the SPA', async () => {
  const response = await fetch(base + '/api/missing');
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error.code, 'NOT_FOUND');
});
test('production logout clears a Secure cookie and mutation bodies are rejected', async () => {
  const response = await fetch(base + '/api/auth/logout', { method: 'POST', headers: { Origin: process.env.FRONTEND_ORIGIN } });
  assert.equal(response.status, 204);
  assert.match(response.headers.get('set-cookie'), /Secure;/);
  const body = await fetch(base + '/api/auth/logout', { method: 'POST', headers: { Origin: process.env.FRONTEND_ORIGIN, 'Content-Type': 'application/json' }, body: '{"role":"admin"}' });
  assert.equal(body.status, 400);
});
