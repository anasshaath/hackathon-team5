import { ApiRequestError } from "@/lib/api";

export type AccountValues = { fullName: string; email: string; phone: string; bio: string; password: string };
export type AccountErrors = Partial<Record<keyof AccountValues, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Mirrors the API limits for quick feedback; the backend validates everything again. */
export function validateAccount(values: AccountValues, { passwordRequired }: { passwordRequired: boolean }): AccountErrors {
  const errors: AccountErrors = {};
  const name = values.fullName.trim();
  if (!name) errors.fullName = "Enter the full name.";
  else if (name.length > 100) errors.fullName = "Use 100 characters or fewer.";

  const email = values.email.trim();
  if (!email) errors.email = "Enter the email.";
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = "Enter a valid email address.";

  if (values.phone.trim().length > 30) errors.phone = "Use 30 characters or fewer.";
  if (values.bio.trim().length > 1000) errors.bio = "Use 1000 characters or fewer.";

  if (!values.password) {
    if (passwordRequired) errors.password = "Enter a password.";
  } else if (values.password.length < 8) errors.password = "Use at least 8 characters.";
  else if (new TextEncoder().encode(values.password).length > 72) errors.password = "Password is too long (72 bytes at most).";
  return errors;
}

/** Turns the API's `fields` ({ field: ["message"] }) into one message per form field. */
export function errorsFromApi(error: unknown): AccountErrors {
  if (!(error instanceof ApiRequestError)) return {};
  return Object.fromEntries(Object.entries(error.fields ?? {}).map(([key, messages]) => [key, messages[0]]));
}

export function messageFor(error: unknown): string {
  if (error instanceof ApiRequestError) {
    return error.status >= 500 ? "Something went wrong on our side. Please try again." : error.message;
  }
  return "We can’t reach UPORA right now. Check your connection and try again.";
}
