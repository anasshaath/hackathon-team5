import { invalid } from './errors.js';

export function object(value: unknown, allowed: string[], required: string[] = []) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid('body', 'Expected an object.');
  const body = value as Record<string, unknown>;
  for (const key of Object.keys(body)) if (!allowed.includes(key)) invalid(key, 'Unexpected field.');
  for (const key of required) if (!(key in body)) invalid(key, 'This field is required.');
  return body;
}
export function text(value: unknown, field: string, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) invalid(field, `Use 1–${max} characters.`);
  return value.trim();
}
export function nullable(value: unknown, field: string, max: number): string | null {
  return value === null ? null : text(value, field, max);
}
export function id(value: unknown, field = 'id'): number {
  if ((typeof value !== 'string' || !/^\d+$/.test(value)) && typeof value !== 'number') invalid(field, 'Expected a positive integer ID.');
  const result = Number(value);
  if (!Number.isInteger(result) || result < 1 || result > 2147483647) invalid(field, 'Expected a positive integer ID.');
  return result;
}
export function jsonId(value: unknown, field: string) {
  if (typeof value !== 'number') invalid(field, 'Expected a numeric ID.');
  return id(value, field);
}
export function email(value: unknown) {
  const result = text(value, 'email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) invalid('email', 'Enter a valid email address.');
  return result;
}
export function password(value: unknown, field: string, isNew = false): string {
  if (typeof value !== 'string' || value.length < (isNew ? 8 : 1) || Buffer.byteLength(value, 'utf8') > 72) invalid(field, isNew ? 'Use at least 8 characters and at most 72 UTF-8 bytes.' : 'Enter a valid password.');
  return value;
}
export function confirmation(value: string, other: unknown, field: string) {
  if (value !== other) invalid(field, 'Passwords do not match.');
}
