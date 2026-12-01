import type { UserRole } from "../generated/prisma/enums.js";

/** Mirrors SafeUser in api.types.ts (not imported: see certificates.service.ts). */
export interface SafeUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  phone: string | null;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: string;
}

/** Copies the listed fields only, so extra columns can never reach a response. */
export function toSafeUser(user: Omit<SafeUser, "createdAt"> & { createdAt: Date }): SafeUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    createdAt: user.createdAt.toISOString(),
  };
}
