import { hashPassword, verifyPassword } from '../lib/password.js';
import { HttpError } from "../lib/http-error.js";
import { createStudent, findByEmail } from "../repositories/auth-users.js";

function input(body: unknown, register: boolean) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "VALIDATION_ERROR", "Please check your input.");
  const value = body as Record<string, unknown>;
  const allowed = register ? ["fullName", "email", "password", "passwordConfirmation", "phone"] : ["email", "password"];
  const fields: Record<string, string[]> = {};
  for (const key of Object.keys(value)) if (!allowed.includes(key)) fields[key] = ["Unknown field."];
  const email = typeof value.email === "string" ? value.email.trim().toLowerCase() : "";
  const password = typeof value.password === "string" ? value.password : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = ["Enter a valid email."];
  if (!password || Buffer.byteLength(password, "utf8") > 72 || (register && Array.from(password).length < 8)) fields.password = ["Enter a valid password."];
  const fullName = typeof value.fullName === "string" ? value.fullName.trim() : "";
  let phone: string | null = null;
  if (register) {
    if (!fullName || fullName.length > 100) fields.fullName = ["Enter a name of 1–100 characters."];
    if (value.passwordConfirmation !== password || typeof value.passwordConfirmation !== "string") fields.passwordConfirmation = ["Passwords must match."];
    if (value.phone !== undefined && value.phone !== null) {
      if (typeof value.phone !== "string" || !value.phone.trim() || value.phone.trim().length > 30) fields.phone = ["Enter a valid phone number."];
      else phone = value.phone.trim();
    }
  }
  if (Object.keys(fields).length) throw new HttpError(400, "VALIDATION_ERROR", "Please check your input.", fields);
  return { email, password, fullName, phone };
}

function safe<T extends { passwordHash: string; tokenVersion: number }>(user: T) {
  const { passwordHash: _passwordHash, tokenVersion: _tokenVersion, ...profile } = user;
  return profile;
}

export async function registerUser(body: unknown) {
  const { email, password, fullName, phone } = input(body, true);
  const passwordHash = await hashPassword(password);
  try {
    const user = await createStudent({ email, fullName, phone, passwordHash });
    return { user: safe(user), tokenVersion: user.tokenVersion };
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") throw new HttpError(409, "EMAIL_TAKEN", "Email is already in use.");
    throw error;
  }
}

export async function loginUser(body: unknown) {
  const { email, password } = input(body, false);
  const user = await findByEmail(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
  return { user: safe(user), tokenVersion: user.tokenVersion };
}
