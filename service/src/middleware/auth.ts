import type { RequestHandler } from 'express';
import { authenticate } from '../services/auth.service.js';
import { AppError } from '../lib/errors.js';
import type { User, UserRole } from '../generated/prisma/client.js';

declare global { namespace Express { interface Locals { user: User } } }
export const requireAuth: RequestHandler = async (req, res, next) => {
  res.locals.user = await authenticate(req.cookies?.lms_token);
  next();
};
export const roles = (...allowed: UserRole[]): RequestHandler => (_req, res, next) => {
  if (!allowed.includes(res.locals.user.role)) throw new AppError(403, 'FORBIDDEN', 'You do not have access to this action.');
  next();
};
