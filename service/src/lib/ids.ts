import { HttpError } from "./http-error.js";

/** IDs are positive PostgreSQL int32 values (API_CONTRACT.md, Conventions). */
export const MAX_ID = 2147483647;

/** Parses a decimal-digit ID string; signs, decimals, empty and out-of-range values give null. */
export function parseIdText(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d{1,10}$/.test(value)) return null;
  const id = Number(value);
  return id >= 1 && id <= MAX_ID ? id : null;
}

/** Parses a path/query ID or fails with 400 VALIDATION_ERROR naming the field. */
export function parseId(value: unknown, field: string): number {
  const id = parseIdText(value);
  if (id === null) {
    throw new HttpError(400, "VALIDATION_ERROR", "Please check your input.", { [field]: ["Must be a positive integer ID."] });
  }
  return id;
}
