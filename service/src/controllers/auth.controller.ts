import type { Request, Response } from "express";
import { sessionCookieName, sessionCookieOptions } from "../lib/session-cookie.js";
import { signSessionToken } from "../lib/session-token.js";
import * as rules from "../lib/validation.js";
import { currentUser } from "../middleware/auth.js";
import * as auth from "../services/auth.service.js";

/** POST /auth/login → AuthResponse and the lms_token cookie. */
export async function login(req: Request, res: Response): Promise<void> {
  const body = rules.parseBody(req.body, { email: rules.email, password: rules.loginPassword }, ["email", "password"]);
  const { user, tokenVersion } = await auth.login(body.email, body.password);
  res.cookie(sessionCookieName, signSessionToken(user.id, tokenVersion), sessionCookieOptions());
  res.json({ data: { user } });
}

/** GET /auth/me → AuthResponse */
export async function me(_req: Request, res: Response): Promise<void> {
  res.json({ data: { user: await auth.getProfile(currentUser(res).id) } });
}

/** POST /auth/logout → 204, whether or not the cookie is still valid. */
export function logout(_req: Request, res: Response): void {
  res.clearCookie(sessionCookieName, sessionCookieOptions());
  res.status(204).end();
}
