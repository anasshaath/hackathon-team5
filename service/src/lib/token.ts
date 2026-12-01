import jwt from 'jsonwebtoken';
import { AppError } from './errors.js';

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || Buffer.byteLength(value) < 32 || value.startsWith('replace_')) throw new Error('JWT_SECRET must be configured with at least 32 random bytes.');
  return value;
}
export function checkSessionConfiguration() { secret(); }
export function signSession(user: { id: number; tokenVersion: number }) {
  return jwt.sign({ ver: user.tokenVersion }, secret(), { algorithm: 'HS256', subject: String(user.id), issuer: 'mini-lms-api', audience: 'mini-lms-web', expiresIn: 3600 });
}
export function verifySession(token: string) {
  try {
    const claims = jwt.verify(token, secret(), { algorithms: ['HS256'], issuer: 'mini-lms-api', audience: 'mini-lms-web' });
    if (typeof claims === 'string' || !/^[1-9]\d*$/.test(claims.sub ?? '') || Number(claims.sub) > 2147483647 || !Number.isInteger(claims.ver) || claims.ver < 0 || typeof claims.exp !== 'number' || typeof claims.iat !== 'number' || claims.exp - claims.iat !== 3600) throw new Error('Invalid claims');
    return { id: Number(claims.sub), version: claims.ver as number };
  } catch { throw new AppError(401, 'UNAUTHENTICATED', 'Please log in.'); }
}
