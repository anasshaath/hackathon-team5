import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const base = 'http://localhost:4107/api';
let child;
before(async () => {
  child = spawn(process.execPath, ['--import', 'tsx', 'service/src/index.ts'], {
    cwd: new URL('../../', import.meta.url),
    env: { ...process.env, PORT: '4107', JWT_SECRET: 'test-only-secret-at-least-32-bytes-long', FRONTEND_ORIGIN: 'http://localhost:5173' },
    stdio: 'pipe', windowsHide: true,
  });
  let output = '';
  child.stderr.on('data', data => { output += data; });
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('API did not start: ' + output)), 15000);
    child.stdout.on('data', data => { if (String(data).includes('listening')) { clearTimeout(timeout); resolve(); } });
    child.on('exit', code => { clearTimeout(timeout); reject(new Error(`API exited ${code}: ${output}`)); });
  });
});
after(() => child?.kill());

test('protected endpoints reject missing credentials before accessing resources', async () => {
  for (const path of ['/auth/me', '/student/courses', '/instructor/courses', '/admin/stats', '/courses/1/sections/2']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 401, path);
    assert.equal((await response.json()).error.code, 'UNAUTHENTICATED');
  }
});
test('registration rejects privileged fields before database access', async () => {
  const response = await fetch(base + '/auth/register', { method: 'POST', headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' }, body: JSON.stringify({ fullName: 'Student', email: 'test@example.com', password: 'password123', passwordConfirmation: 'password123', role: 'admin' }) });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, 'VALIDATION_ERROR');
});
test('mutations reject missing or hostile Origin', async () => {
  for (const origin of [undefined, 'null', 'https://attacker.example']) {
    const response = await fetch(base + '/auth/logout', { method: 'POST', headers: origin ? { Origin: origin } : {} });
    assert.equal(response.status, 403);
  }
});
test('logout clears the cookie with the agreed scope and no JSON body', async () => {
  const response = await fetch(base + '/auth/logout', { method: 'POST', headers: { Origin: 'http://localhost:5173' } });
  assert.equal(response.status, 204);
  assert.match(response.headers.get('set-cookie'), /lms_token=;.*Path=\/api.*HttpOnly.*SameSite=Lax/i);
  assert.equal(await response.text(), '');
});
test('JSON endpoints reject invalid JSON and unsupported media', async () => {
  const malformed = await fetch(base + '/auth/login', { method: 'POST', headers: { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(malformed.status, 400);
  assert.equal((await malformed.json()).error.code, 'INVALID_JSON');
  const unsupported = await fetch(base + '/auth/login', { method: 'POST', headers: { Origin: 'http://localhost:5173' }, body: 'hello' });
  assert.equal(unsupported.status, 415);
});
test('invalid cookie is unauthenticated and unknown API routes remain JSON', async () => {
  const response = await fetch(base + '/auth/me', { headers: { Cookie: 'lms_token=invalid' } });
  assert.equal(response.status, 401);
  const missing = await fetch(base + '/missing');
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error.code, 'NOT_FOUND');
});
