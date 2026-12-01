// Client-side checks that mirror API_CONTRACT.md (the backend still validates everything).
export type FieldErrors = Partial<Record<string, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const byteLength = (value: string) => new TextEncoder().encode(value).length;

export function validateEmail(email: string) {
  const value = email.trim();
  if (!value) return "Enter your email.";
  if (value.length > 254 || !EMAIL.test(value)) return "Enter a valid email address.";
  return undefined;
}

export function validateLogin(values: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {};
  const email = validateEmail(values.email);
  if (email) errors.email = email;
  if (!values.password) errors.password = "Enter your password.";
  else if (byteLength(values.password) > 72) errors.password = "Password is too long.";
  return errors;
}

export function validateRegister(values: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.fullName.trim();
  if (!name) errors.fullName = "Enter your full name.";
  else if (name.length > 100) errors.fullName = "Use 100 characters or fewer.";

  const email = validateEmail(values.email);
  if (email) errors.email = email;

  if (values.phone.trim().length > 30) errors.phone = "Use 30 characters or fewer.";

  if (values.password.length < 8) errors.password = "Use at least 8 characters.";
  else if (byteLength(values.password) > 72) errors.password = "Password is too long (72 bytes at most).";

  if (!values.passwordConfirmation) errors.passwordConfirmation = "Confirm your password.";
  else if (values.passwordConfirmation !== values.password) errors.passwordConfirmation = "Passwords do not match.";
  return errors;
}

/** Turns the API's `fields` ({ field: ["message"] }) into one message per field. */
export function fieldsFromApi(fields?: Record<string, string[]>): FieldErrors {
  const out: FieldErrors = {};
  for (const [key, messages] of Object.entries(fields ?? {})) {
    if (messages[0]) out[key] = messages[0];
  }
  return out;
}
