import type { RequestHandler } from "express";
import { sessionCookieName, sessionCookieOptions } from "../lib/session-cookie.js";
import { getSessionUser } from "../services/session.js";
import { loginUser, registerUser } from "../services/auth.js";
import { signSessionToken } from "../lib/session-token.js";

export const register: RequestHandler = async (req, res) => {
  const { user, tokenVersion } = await registerUser(req.body);
  res.cookie(sessionCookieName, signSessionToken(user.id, tokenVersion), sessionCookieOptions()).status(201).json({ data: { user } });
};

export const login: RequestHandler = async (req, res) => {
  const { user, tokenVersion } = await loginUser(req.body);
  res.cookie(sessionCookieName, signSessionToken(user.id, tokenVersion), sessionCookieOptions()).json({ data: { user } });
};

export const me: RequestHandler = async (req, res) => {
  const user = await getSessionUser(req.cookies?.[sessionCookieName]);
  if (!user) {
    res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required." } });
    return;
  }
  res.json({ data: { user } });
};

export const logout: RequestHandler = (_req, res) => {
  const { maxAge: _maxAge, ...options } = sessionCookieOptions();
  res.clearCookie(sessionCookieName, options).status(204).end();
};
