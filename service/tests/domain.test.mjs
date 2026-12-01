import { test, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test-only-secret-at-least-32-bytes-long';
const { signSession, verifySession } = await import('../dist/lib/token.js');
const { hashPassword, verifyPassword } = await import('../dist/lib/password.js');
const v = await import('../dist/lib/validation.js');
const auth = await import('../dist/services/auth.service.js');
const service = await import('../dist/services/courses.service.js');
const { users } = await import('../dist/repositories/users.repository.js');
const { courses } = await import('../dist/repositories/courses.repository.js');
afterEach(() => mock.restoreAll());

const student = { id: 1, role: 'student', tokenVersion: 0, fullName: 'Student', email: 'student@example.com', phone: null, bio: null, avatarUrl: null, createdAt: new Date() };
const instructor = { ...student, id: 2, role: 'instructor' };
const course = { id: 10, instructorId: 2, instructor, category: { id: 1, name: 'Programming' }, categoryId: 1, title: 'Course', description: 'Description', imageUrl: 'https://storage.example/image.png', isPublished: true, sections: [{ id: 100, courseId: 10, title: 'One', pdfUrl: 'private-secret', position: 1 }, { id: 101, courseId: 10, title: 'Two', pdfUrl: 'private-secret-two', position: 2 }], _count: { enrollments: 1 }, createdAt: new Date() };

test('password hashes are salted and verify exact untrimmed passwords', async () => {
  const a = await hashPassword(' password123 ');
  const b = await hashPassword(' password123 ');
  assert.notEqual(a, b);
  assert.ok(await verifyPassword(' password123 ', a));
  assert.equal(await verifyPassword('password123', a), false);
  assert.equal(await verifyPassword(' password123 ', 'invalid'), false);
});
test('JWT accepts only signed HS256 tokens with strict claims', () => {
  assert.deepEqual(verifySession(signSession(student)), { id: 1, version: 0 });
  const options = { issuer: 'mini-lms-api', audience: 'mini-lms-web', expiresIn: 3600 };
  for (const [claims, overrides] of [
    [{ sub: '1', ver: 0 }, { algorithm: 'HS384' }],
    [{ sub: '1', ver: 0 }, { issuer: 'attacker' }],
    [{ sub: '1', ver: 0 }, { audience: 'other' }],
    [{ sub: '1', ver: 0 }, { expiresIn: -1 }],
    [{ sub: '01', ver: 0 }, {}],
    [{ sub: '2147483648', ver: 0 }, {}],
    [{ sub: '1', ver: '0' }, {}],
  ]) assert.throws(() => verifySession(jwt.sign(claims, process.env.JWT_SECRET, { ...options, ...overrides })), e => e.status === 401);
});
test('session checks the current database token version and role', async () => {
  const token = signSession(student);
  mock.method(users, 'byId', async () => ({ ...student, role: 'instructor' }));
  assert.equal((await auth.authenticate(token)).role, 'instructor');
  users.byId.mock.mockImplementation(async () => ({ ...student, tokenVersion: 1 }));
  await assert.rejects(auth.authenticate(token), e => e.status === 401);
  users.byId.mock.mockImplementation(async () => null);
  await assert.rejects(auth.authenticate(token), e => e.status === 401);
});
test('safe user never contains hashes or token versions', () => {
  const safe = auth.safeUser({ ...student, passwordHash: 'secret' });
  assert.equal('passwordHash' in safe, false);
  assert.equal('tokenVersion' in safe, false);
});
test('unknown email and wrong password share invalid credentials', async () => {
  mock.method(users, 'byEmail', async () => null);
  await assert.rejects(auth.login('missing@example.com', 'password123'), e => e.status === 401 && e.code === 'INVALID_CREDENTIALS');
  users.byEmail.mock.mockImplementation(async () => ({ ...student, passwordHash: await hashPassword('correctpassword') }));
  await assert.rejects(auth.login(student.email, 'wrongpassword'), e => e.status === 401 && e.code === 'INVALID_CREDENTIALS');
});
test('registration forces student and hashes before repository write', async () => {
  mock.method(users, 'create', async data => ({ ...student, ...data }));
  const result = await auth.register({ fullName: 'New student', email: 'new@example.com', password: 'password123', phone: null });
  assert.equal(result.role, 'student');
  assert.ok(await verifyPassword('password123', result.passwordHash));
});
test('password change requires current password and uses version compare-and-swap', async () => {
  const user = { ...student, passwordHash: await hashPassword('oldpassword') };
  mock.method(users, 'changePassword', async (id, version, passwordHash) => ({ ...user, passwordHash, tokenVersion: version + 1 }));
  await assert.rejects(auth.changePassword(user, 'wrongpassword', 'newpassword'), e => e.code === 'CURRENT_PASSWORD_INVALID');
  assert.equal(users.changePassword.mock.callCount(), 0);
  const updated = await auth.changePassword(user, 'oldpassword', 'newpassword');
  assert.equal(updated.tokenVersion, 1);
  assert.ok(await verifyPassword('newpassword', updated.passwordHash));
  assert.deepEqual(users.changePassword.mock.calls[0].arguments.slice(0, 2), [1, 0]);
});
test('IDs and password byte lengths are validated at the boundary', () => {
  for (const value of ['-1', '1.5', '', '2147483648', '1e3', [], null]) assert.throws(() => v.id(value));
  assert.equal(v.id('1'), 1);
  assert.throws(() => v.jsonId('1', 'categoryId'));
  assert.throws(() => v.password('😀'.repeat(19), 'password', true));
  assert.throws(() => v.object({ email: 'x', role: 'admin' }, ['email']));
});
test('drafts are hidden even when public detail is requested by their owner', async () => {
  mock.method(courses, 'byId', async () => ({ ...course, isPublished: false }));
  await assert.rejects(service.publicDetail(10), e => e.status === 404);
});
test('public course DTOs never expose PDF or instructor contact credentials', async () => {
  mock.method(courses, 'byId', async () => course);
  const result = await service.publicDetail(10);
  assert.equal(JSON.stringify(result).includes('private-secret'), false);
  assert.equal('email' in result.instructor, false);
  assert.equal('phone' in result.instructor, false);
  assert.deepEqual(result.sections[0], { id: 100, title: 'One', position: 1 });
});
test('ownership denies other instructors and admins', async () => {
  mock.method(courses, 'byId', async () => course);
  for (const user of [{ ...instructor, id: 3 }, { ...student, role: 'admin' }, student]) await assert.rejects(service.owned(10, user), e => e.status === 403);
  assert.equal((await service.owned(10, instructor)).id, 10);
});
test('cross-course sections fail before storage signing or completion', async () => {
  mock.method(courses, 'byId', async () => course);
  mock.method(courses, 'complete', async () => { throw new Error('must not write'); });
  await assert.rejects(service.content(10, 999, student), e => e.status === 404);
  await assert.rejects(service.complete(10, 999, student), e => e.status === 404);
  assert.equal(courses.complete.mock.callCount(), 0);
});
test('unenrolled students and admin cannot read protected PDFs', async () => {
  mock.method(courses, 'byId', async () => course);
  mock.method(courses, 'enrollment', async () => null);
  await assert.rejects(service.content(10, 100, student), e => e.status === 403);
  await assert.rejects(service.content(10, 100, { ...student, role: 'admin' }), e => e.status === 403);
  await assert.rejects(service.content(10, 100, { ...instructor, id: 3 }), e => e.status === 403);
});
test('publish requires complete metadata and actual sections before storage access', async () => {
  mock.method(courses, 'byId', async () => ({ ...course, isPublished: false, sections: [] }));
  await assert.rejects(service.publish(10, instructor), e => !!e.fields.sections);
  courses.byId.mock.mockImplementation(async () => ({ ...course, imageUrl: null }));
  await assert.rejects(service.publish(10, instructor), e => !!e.fields.imageUrl);
});
test('progress deduplicates completions and follows current section order', () => {
  const completed = [{ sectionId: 101, completedAt: new Date() }, { sectionId: 101, completedAt: new Date() }, { sectionId: 999, completedAt: new Date() }];
  assert.deepEqual(service.progress(10, course.sections, completed), { courseId: 10, completedSections: 1, totalSections: 2, progressPercent: 50, nextSectionId: 100 });
  assert.equal(service.progress(10, [], completed).progressPercent, 0);
  assert.equal(service.progress(10, [{ id: 1 }, { id: 2 }, { id: 3 }], [{ sectionId: 1, completedAt: new Date() }]).progressPercent, 33.33);
});
