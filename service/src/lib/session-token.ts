import jwt from "jsonwebtoken";
import { parseIdText } from "./ids.js";

// Claim set from API_CONTRACT.md, "JWT and password sessions".
const ISSUER = "mini-lms-api";
const AUDIENCE = "mini-lms-web";
const LIFETIME_SECONDS = 60 * 60;

export interface SessionClaims {
  userId: number;
  tokenVersion: number;
}

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return secret;
}

/** HS256 token for the lms_token cookie: sub = decimal user ID, ver = users.token_version. */
export function signSessionToken(userId: number, tokenVersion: number): string {
  return jwt.sign({ ver: tokenVersion }, jwtSecret(), {
    algorithm: "HS256",
    subject: String(userId),
    issuer: ISSUER,
    audience: AUDIENCE,
    expiresIn: LIFETIME_SECONDS,
  });
}

/**
 * Verifies signature, HS256, issuer, audience, expiry and claim shapes. Returns null for
 * any invalid token; callers must still compare tokenVersion with the database user.
 */
export function verifySessionToken(token: string): SessionClaims | null {
  const secret = jwtSecret();
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"], issuer: ISSUER, audience: AUDIENCE });
    if (typeof payload !== "object" || typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) return null;
    const userId = parseIdText(payload.sub);
    const tokenVersion: unknown = payload.ver;
    if (userId === null || !Number.isInteger(tokenVersion) || (tokenVersion as number) < 0) return null;
    return { userId, tokenVersion: tokenVersion as number };
  } catch {
    return null;
  }
}
