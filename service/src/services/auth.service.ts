import { users } from '../repositories/users.repository.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { verifySession } from '../lib/token.js';
import { AppError } from '../lib/errors.js';
import type { User } from '../generated/prisma/client.js';

export function safeUser(user: User) {
  return { id: user.id, fullName: user.fullName, email: user.email, role: user.role, phone: user.phone, avatarUrl: user.avatarUrl, bio: user.bio, createdAt: user.createdAt.toISOString() };
}
export async function register(data: { fullName: string; email: string; password: string; phone: string | null }) {
  try {
    return await users.create({ fullName: data.fullName, email: data.email, phone: data.phone, passwordHash: await hashPassword(data.password), role: 'student' });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') throw new AppError(409, 'EMAIL_TAKEN', 'This email is already registered.', { email: ['This email is already registered.'] });
    throw error;
  }
}
// A valid dummy hash keeps unknown-email failures on the same password verification path.
const dummyHash = 'scrypt$00000000000000000000000000000000$' + '00'.repeat(64);
export async function login(email: string, password: string) {
  const user = await users.byEmail(email);
  const valid = await verifyPassword(password, user?.passwordHash ?? dummyHash);
  if (!user || !valid) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  return user;
}
export async function authenticate(token?: string) {
  if (!token) throw new AppError(401, 'UNAUTHENTICATED', 'Please log in.');
  const claims = verifySession(token);
  const user = await users.byId(claims.id);
  if (!user || user.tokenVersion !== claims.version) throw new AppError(401, 'UNAUTHENTICATED', 'Please log in again.');
  return user;
}
export async function changePassword(user: User, current: string, replacement: string) {
  if (!await verifyPassword(current, user.passwordHash)) throw new AppError(400, 'CURRENT_PASSWORD_INVALID', 'Current password is incorrect.');
  return users.changePassword(user.id, user.tokenVersion, await hashPassword(replacement));
}
export async function updateProfile(user: User, data: { fullName?: string; phone?: string | null; bio?: string | null; avatarUrl?: string | null }) {
  return users.update(user.id, data);
}
