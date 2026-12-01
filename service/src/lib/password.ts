import bcrypt from "bcryptjs";

// Same algorithm and cost as registration (services/auth.ts), so /api/auth/login accepts
// accounts created by an admin or by scripts/create-admin.ts. Callers must keep passwords
// within bcrypt's 72-byte limit; lib/validation.ts does.
const COST = 12;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, COST);
}
