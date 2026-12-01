import type { RequestHandler, Response } from "express";
import type { UserRole as Role } from "../generated/prisma/enums.js";
import { HttpError } from "../lib/http-error.js";
import { sessionCookieName } from "../lib/session-cookie.js";
import { verifySessionToken } from "../lib/session-token.js";
import { findSessionUser } from "../repositories/users.repository.js";

export interface SessionUser {
  id: number;
  fullName: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Locals {
      user?: SessionUser;
    }
  }
}

const unauthenticated = () => new HttpError(401, "UNAUTHENTICATED", "Please sign in to continue.");

/**
 * Accepts the lms_token cookie only if the JWT verifies and its version matches the
 * current database user; the role always comes from the database, never the token.
 */
export const authenticate: RequestHandler = async (req, res, next) => {
  const token: unknown = req.cookies?.[sessionCookieName];
  const claims = typeof token === "string" && token ? verifySessionToken(token) : null;
  if (!claims) throw unauthenticated();

  const user = await findSessionUser(claims.userId);
  if (!user || user.tokenVersion !== claims.tokenVersion) throw unauthenticated();

  res.locals.user = { id: user.id, fullName: user.fullName, role: user.role };
  next();
};

/** Use after authenticate. Other roles get 403 FORBIDDEN. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    const user = res.locals.user;
    if (!user) throw unauthenticated();
    if (!roles.includes(user.role)) throw new HttpError(403, "FORBIDDEN", "You do not have permission to do this.");
    next();
  };
}

/** The authenticated user for handlers mounted after authenticate. */
export function currentUser(res: Response): SessionUser {
  const user = res.locals.user;
  if (!user) throw unauthenticated();
  return user;
}
