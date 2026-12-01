import type { Role } from "@shared/api.types";

/**
 * Where a signed-in user lands after login/signup, or when opening /login while signed in.
 * /my-courses, /instructor and /admin are not built yet, so every role goes home for now.
 * Update this one function when those pages exist.
 */
export function homeForRole(_role: Role) {
  return "/";
}
