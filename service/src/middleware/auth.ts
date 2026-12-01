import type { RequestHandler, Response } from 'express';
import { authenticate as authenticateSession } from '../services/auth.service.js';
import { AppError } from '../lib/errors.js';
import type { User, UserRole } from '../generated/prisma/client.js';

declare global { namespace Express { interface Locals { user: User } } }
export const requireAuth: RequestHandler = async (req, res, next) => {
  res.locals.user = await authenticateSession(req.cookies?.lms_token);
  next();
};
export const roles = (...allowed: UserRole[]): RequestHandler => (_req, res, next) => {
  if (!allowed.includes(res.locals.user.role)) throw new AppError(403, 'FORBIDDEN', 'You do not have access to this action.');
  next();
};

// Shared names used by the certificate and account-management modules.
export const authenticate = requireAuth;
export const requireRole = roles;
export function currentUser(res: Response) { return res.locals.user; }
