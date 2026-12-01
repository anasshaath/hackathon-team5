import type { Role } from "@shared/api.types";

/** Where a signed-in user lands after login/signup or when opening a guest-only route. */
export function homeForRole(role: Role) {
  switch (role) {
    case "student":
      return "/my-courses";
    case "instructor":
      return "/instructor";
    case "admin":
      return "/admin";
  }
}
