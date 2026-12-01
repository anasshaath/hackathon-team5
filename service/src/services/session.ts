import { verifySessionToken } from "../lib/session-token.js";
import { findSessionUser } from "../repositories/auth-users.js";

export async function getSessionUser(token: unknown) {
  const claims = typeof token === "string" ? verifySessionToken(token) : null;
  if (!claims) return null;
  const user = await findSessionUser(claims.userId);
  if (!user || user.tokenVersion !== claims.tokenVersion) return null;
  const { tokenVersion: _tokenVersion, ...safeUser } = user;
  return safeUser;
}
