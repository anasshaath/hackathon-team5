import type { Role } from "@shared/api.types";

/** Thrown when someone logs in with an account whose role differs from the kind they picked on the login page. */
export class RoleMismatchError extends Error {
  constructor(readonly actual: Role) {
    super(`This account is a ${actual} account.`);
  }
}
