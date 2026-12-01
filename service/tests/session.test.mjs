import { test, before, after, mock } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';

process.env.JWT_SECRET = 'test-only-secret-at-least-32-bytes-long';
process.env.FRONTEND_ORIGIN = 'http://localhost:5173';
const { app } = await import('../dist/app.js');
const { users } = await import('../dist/repositories/users.repository.js');
const { courses } = await import('../dist/repositories/courses.repository.js');
let server, base, stored;
before(async () => {
  // Repository doubles isolate HTTP/session behavior from a real team's database.
  mock.method(users, 'create', async data => {
    if (stored?.email === data.email) { const error = new Error(); error.code = 'P2002'; error.meta = { target: ['email'] }; throw error; }
    stored = { id: 1, tokenVersion: 0, role: 'student', phone: null, bio: null, avatarUrl: null, createdAt: new Date(), ...data };
    return { ...stored };
  });
  mock.method(users, 'byEmail', async email => stored?.email === email ? { ...stored } : null);
  mock.method(users, 'byId', async id => stored?.id === id ? { ...stored } : null);
  mock.method(users, 'update', async (_id, data) => { stored = { ...stored, ...data }; return { ...stored }; });
  mock.method(users, 'changePassword', async (_id, version, passwordHash) => {
    assert.equal(stored.tokenVersion, version);
    stored = { ...stored, passwordHash, tokenVersion: version + 1 };
    return { ...stored };
  });
  server = app.listen(0, 'localhost');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}/api`;
});
after(async () => { mock.restoreAll(); await new Promise(resolve => server.close(resolve)); });
const headers = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
function request(path, method = 'GET', body, cookie) {
  return fetch(base + path, { method, headers: { ...headers, ...(cookie ? { Cookie: cookie } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
}
function cookie(response) { return response.headers.get('set-cookie')?.split(';')[0]; }
let original, current;

test('signup, normalized login, restore, profile and password renewal follow the contract', async () => {
  const body = { fullName: ' Student ', email: ' STUDENT@EXAMPLE.COM ', password: ' password123 ', passwordConfirmation: ' password123 ' };
  const registration = await request('/auth/register', 'POST', body);
  assert.equal(registration.status, 201);
  original = cookie(registration);
  current = original;
  assert.match(registration.headers.get('set-cookie'), /Max-Age=3600; Path=\/api;.*HttpOnly; SameSite=Lax/);
  const safe = (await registration.json()).data.user;
  assert.equal(safe.role, 'student');
  assert.equal(safe.email, 'student@example.com');
  assert.equal(safe.fullName, 'Student');
  assert.equal('passwordHash' in safe, false);
  assert.equal('tokenVersion' in safe, false);
  assert.equal((await request('/auth/me', 'GET', undefined, current)).status, 200);
  assert.equal((await request('/auth/register', 'POST', body)).status, 409);
  assert.equal((await request('/auth/login', 'POST', { email: safe.email, password: 'wrongpassword' })).status, 401);
  const login = await request('/auth/login', 'POST', { email: 'STUDENT@EXAMPLE.COM', password: body.password });
  assert.equal(login.status, 200);
  assert.ok(cookie(login));
  assert.equal((await request('/users/me', 'PATCH', { email: 'other@example.com' }, current)).status, 400);
  assert.equal((await request('/users/me', 'PATCH', { role: 'admin' }, current)).status, 400);
  assert.equal((await request('/users/me', 'PATCH', {}, current)).status, 400);
  const profile = await request('/users/me', 'PATCH', { fullName: 'Updated name', phone: '+1234567', bio: 'Learning' }, current);
  assert.equal(profile.status, 200);
  assert.equal((await profile.json()).data.user.fullName, 'Updated name');
  assert.equal((await request('/users/me/password', 'POST', { currentPassword: 'wrongpassword', newPassword: 'newpassword123', newPasswordConfirmation: 'newpassword123' }, current)).status, 400);
  const changed = await request('/users/me/password', 'POST', { currentPassword: body.password, newPassword: 'newpassword123', newPasswordConfirmation: 'newpassword123' }, current);
  assert.equal(changed.status, 200);
  current = cookie(changed);
  assert.equal((await request('/auth/me', 'GET', undefined, original)).status, 401);
  assert.equal((await request('/auth/me', 'GET', undefined, current)).status, 200);
  assert.equal((await request('/auth/login', 'POST', { email: safe.email, password: body.password })).status, 401);
  assert.equal((await request('/auth/login', 'POST', { email: safe.email, password: 'newpassword123' })).status, 200);
  assert.equal((await request('/instructor/courses', 'GET', undefined, current)).status, 403);
  assert.equal((await request('/admin/stats', 'GET', undefined, current)).status, 403);
  const logout = await request('/auth/logout', 'POST', undefined, current);
  assert.equal(logout.status, 204);
  assert.equal(await logout.text(), '');
});
test('public catalog ignores stale cookies and only requests published data', async () => {
  mock.method(courses, 'list', async filter => { assert.equal(filter.isPublished, true); return []; });
  const response = await request('/courses', 'GET', undefined, original);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { data: { courses: [] } });
});
test('upload role and multipart checks happen before provider access', async () => {
  const body = new FormData(); body.set('kind', 'courseImage'); body.set('file', new Blob(['not an image'], { type: 'image/png' }), 'test.png');
  const response = await fetch(base + '/uploads', { method: 'POST', headers: { Origin: headers.Origin, Cookie: current }, body });
  assert.equal(response.status, 403);
  stored.role = 'instructor';
  const invalid = new FormData(); invalid.set('kind', 'avatar'); invalid.set('file', new Blob(['not an image'], { type: 'image/png' }), 'test.png');
  assert.equal((await fetch(base + '/uploads', { method: 'POST', headers: { Origin: headers.Origin, Cookie: current }, body: invalid })).status, 415);
});
test('oversized chunked multipart receives JSON 413 without a dropped connection', async () => {
  const chunk = Buffer.alloc(1024 * 1024, 65);
  const body = Readable.from((async function* () { for (let i = 0; i < 22; i++) yield chunk; })());
  const response = await fetch(base + '/uploads', { method: 'POST', headers: { Origin: headers.Origin, Cookie: current, 'Content-Type': 'multipart/form-data; boundary=test' }, body, duplex: 'half' });
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error.code, 'PAYLOAD_TOO_LARGE');
});
test('admin gains no course mutations, enrollment, or PDF privilege', async () => {
  stored.role = 'admin';
  assert.equal((await request('/instructor/courses', 'POST', { title: 'Blocked' }, current)).status, 403);
  assert.equal((await request('/courses/1/enroll', 'POST', undefined, current)).status, 403);
  assert.equal((await request('/student/courses/1/sections/1/completion', 'PUT', undefined, current)).status, 403);
  assert.equal((await request('/users/me', 'PATCH', { fullName: 'Blocked' }, current)).status, 403);
  mock.method(courses, 'byId', async () => ({ id: 1, instructorId: 2, sections: [{ id: 1, position: 1 }] }));
  assert.equal((await request('/courses/1/sections/1', 'GET', undefined, current)).status, 403);
});
