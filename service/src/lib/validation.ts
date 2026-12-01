import { HttpError } from "./http-error.js";

// Runtime checks for JSON bodies, following the limits in API_CONTRACT.md.

/** Thrown by a field parser; the message is shown next to the field. */
class FieldError extends Error {}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, max: number): string {
  if (typeof value !== "string") throw new FieldError("Must be text.");
  const trimmed = value.trim();
  if (!trimmed) throw new FieldError("This field is required.");
  if (trimmed.length > max) throw new FieldError(`Use ${max} characters or fewer.`);
  return trimmed;
}

export const fullName = (value: unknown) => text(value, 100);

export function email(value: unknown): string {
  const normalized = text(value, 254).toLowerCase();
  if (!EMAIL.test(normalized)) throw new FieldError("Enter a valid email address.");
  return normalized;
}

/** Passwords are never trimmed. 72 UTF-8 bytes is the contract's upper limit. */
export function loginPassword(value: unknown): string {
  if (typeof value !== "string" || !value) throw new FieldError("This field is required.");
  if (Buffer.byteLength(value, "utf8") > 72) throw new FieldError("Password is too long (72 bytes at most).");
  return value;
}

export function newPassword(value: unknown): string {
  const password = loginPassword(value);
  if (password.length < 8) throw new FieldError("Use at least 8 characters.");
  return password;
}

export const phone = (value: unknown) => (value === null ? null : text(value, 30));

export const bio = (value: unknown) => (value === null ? null : text(value, 1000));

/** Admin accounts are never created through the API. */
export function accountRole(value: unknown): "student" | "instructor" {
  if (value !== "student" && value !== "instructor") throw new FieldError("Must be student or instructor.");
  return value;
}

type Schema = Record<string, (value: unknown) => unknown>;
type Parsed<S extends Schema> = { [K in keyof S]?: ReturnType<S[K]> };

function invalid(fields: Record<string, string[]>) {
  return new HttpError(400, "VALIDATION_ERROR", "Please check your input.", fields);
}

/** Strict parsing: the body must be an object with only the schema's keys; required keys must be present. */
export function parseBody<S extends Schema, R extends keyof S = never>(
  body: unknown,
  schema: S,
  required: readonly R[] = [],
): Parsed<S> & { [K in R]: ReturnType<S[K]> } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) throw invalid({ body: ["Send a JSON object."] });

  const errors: Record<string, string[]> = {};
  const parsed: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (!Object.hasOwn(schema, key)) {
      errors[key] = ["Unknown field."];
      continue;
    }
    try {
      parsed[key] = schema[key](value);
    } catch (error) {
      if (!(error instanceof FieldError)) throw error;
      errors[key] = [error.message];
    }
  }
  for (const key of required as readonly string[]) {
    if (!Object.hasOwn(body, key)) errors[key] = ["This field is required."];
  }
  if (Object.keys(errors).length) throw invalid(errors);
  return parsed as Parsed<S> & { [K in R]: ReturnType<S[K]> };
}
