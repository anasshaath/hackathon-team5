import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';

function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (err, key) => err ? reject(err) : resolve(key)));
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  return `scrypt$${salt}$${(await derive(password, salt)).toString('hex')}`;
}
export async function verifyPassword(password: string, hash: string) {
  // Accept hashes made by the incoming auth and account-management branches.
  // New hashes still use the shared scrypt helper above.
  if (/^\$2[aby]\$\d{2}\$/.test(hash)) return bcrypt.compare(password, hash);
  const parts = hash.split('$');
  if (parts.length === 6 && parts[0] === 'scrypt') {
    const [, n, r, p, salt, key] = parts;
    if (n !== '32768' || r !== '8' || p !== '3') return false;
    const expected = Buffer.from(key, 'base64');
    const saltBytes = Buffer.from(salt, 'base64');
    if (expected.length !== 64 || saltBytes.length !== 16) return false;
    const actual = await new Promise<Buffer>((resolve, reject) => scrypt(password, saltBytes, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, result) => error ? reject(error) : resolve(result)));
    return timingSafeEqual(actual, expected);
  }
  const [algorithm, salt, key] = hash.split('$');
  if (algorithm !== 'scrypt' || !/^[a-f0-9]{32}$/.test(salt ?? '') || !/^[a-f0-9]{128}$/.test(key ?? '')) return false;
  return timingSafeEqual(await derive(password, salt), Buffer.from(key, 'hex'));
}
