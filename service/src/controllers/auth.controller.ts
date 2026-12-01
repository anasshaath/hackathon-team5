import type { RequestHandler, Response } from 'express';
import * as v from '../lib/validation.js';
import * as auth from '../services/auth.service.js';
import { signSession } from '../lib/token.js';
import { sessionCookieName, sessionCookieOptions } from '../lib/session-cookie.js';
import type { User } from '../generated/prisma/client.js';
import { validateMedia } from '../lib/storage.js';
import { invalid } from '../lib/errors.js';

function respond(res: Response, user: User, status = 200, issue = true) {
  if (issue) res.cookie(sessionCookieName, signSession(user), sessionCookieOptions());
  res.status(status).json({ data: { user: auth.safeUser(user) } });
}
export const register: RequestHandler = async (req, res) => {
  const body = v.object(req.body, ['fullName', 'email', 'password', 'passwordConfirmation', 'phone'], ['fullName', 'email', 'password', 'passwordConfirmation']);
  const password = v.password(body.password, 'password', true);
  v.confirmation(password, body.passwordConfirmation, 'passwordConfirmation');
  const data = { fullName: v.text(body.fullName, 'fullName', 100), email: v.email(body.email), password, phone: body.phone === undefined ? null : v.nullable(body.phone, 'phone', 30) };
  respond(res, await auth.register(data), 201);
};
export const login: RequestHandler = async (req, res) => {
  const body = v.object(req.body, ['email', 'password'], ['email', 'password']);
  respond(res, await auth.login(v.email(body.email), v.password(body.password, 'password')));
};
export const me: RequestHandler = (_req, res) => respond(res, res.locals.user, 200, false);
export const logout: RequestHandler = (_req, res) => {
  const { maxAge: _maxAge, ...options } = sessionCookieOptions();
  res.clearCookie(sessionCookieName, options).status(204).end();
};
export const profile: RequestHandler = async (req, res) => {
  const body = v.object(req.body, ['fullName', 'phone', 'bio', 'avatarUrl']);
  if (!Object.keys(body).length) invalid('body', 'Provide at least one field.');
  const data: { fullName?: string; phone?: string | null; bio?: string | null; avatarUrl?: string | null } = {};
  if ('fullName' in body) data.fullName = v.text(body.fullName, 'fullName', 100);
  if ('phone' in body) data.phone = v.nullable(body.phone, 'phone', 30);
  if ('bio' in body) data.bio = v.nullable(body.bio, 'bio', 1000);
  if ('avatarUrl' in body) data.avatarUrl = body.avatarUrl === null ? null : await validateMedia(body.avatarUrl, 'avatar', res.locals.user.id);
  respond(res, await auth.updateProfile(res.locals.user, data), 200, false);
};
export const password: RequestHandler = async (req, res) => {
  const body = v.object(req.body, ['currentPassword', 'newPassword', 'newPasswordConfirmation'], ['currentPassword', 'newPassword', 'newPasswordConfirmation']);
  const replacement = v.password(body.newPassword, 'newPassword', true);
  v.confirmation(replacement, body.newPasswordConfirmation, 'newPasswordConfirmation');
  respond(res, await auth.changePassword(res.locals.user, v.password(body.currentPassword, 'currentPassword'), replacement));
};
