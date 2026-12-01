import type { Role } from "@shared/api.types";

/**
 * Where a signed-in user lands after login/signup, or when opening /login while signed in.
 * Admins go to /admin. /my-courses and /instructor still send people home for now.
 * Update this one function when those pages are ready.
 */
export function homeForRole(role: Role) {
  return role === "admin" ? "/admin" : "/";
}
