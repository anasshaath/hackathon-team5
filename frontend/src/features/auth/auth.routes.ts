import type { Role } from "@shared/api.types";

export function homeForRole(role: Role) {
  return role === 'admin' ? '/admin' : role === 'instructor' ? '/instructor' : '/my-courses';
}
export function afterAuth(role: Role, next: string | null) {
  if (next && /^\/(courses(?:\/|$)|my-courses(?:\/|$)|learn\/|instructor(?:\/|$)|settings(?:\/|$)|admin(?:\/|$))/.test(next) && !next.includes('\\')) return next;
  return homeForRole(role);
}
