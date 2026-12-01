import { randomBytes } from "node:crypto";
import { HttpError } from "../lib/http-error.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import { toSafeUser, type SafeUser } from "../lib/safe-user.js";
import { findLoginUser, findSafeUser } from "../repositories/users.repository.js";

// Compared against when the email is unknown, so both failures take about as long.
let placeholderHash: Promise<string> | undefined;

export async function login(email: string, password: string): Promise<{ user: SafeUser; tokenVersion: number }> {
  const found = await findLoginUser(email);
  placeholderHash ??= hashPassword(randomBytes(32).toString("base64"));
  const matches = await verifyPassword(password, found?.passwordHash ?? (await placeholderHash));
  if (!found || !matches) throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
  return { user: toSafeUser(found), tokenVersion: found.tokenVersion };
}

export async function getProfile(userId: number): Promise<SafeUser> {
  const user = await findSafeUser(userId);
  if (!user) throw new HttpError(401, "UNAUTHENTICATED", "Please sign in to continue.");
  return toSafeUser(user);
}
