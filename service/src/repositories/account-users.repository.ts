import { Prisma } from "../generated/prisma/client.js";
import type { UserRole } from "../generated/prisma/enums.js";
import { prisma } from "../lib/prisma.js";

/** Columns that may leave the backend. Never includes passwordHash or tokenVersion. */
const safeUserSelect = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  phone: true,
  avatarUrl: true,
  bio: true,
  createdAt: true,
} as const;

/** The fields authentication needs to accept a session; never sent to the browser. */
export function findSessionUser(id: number) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, fullName: true, role: true, tokenVersion: true },
  });
}

/** For password checks at login only. email must already be normalized. */
export function findLoginUser(email: string) {
  return prisma.user.findUnique({
    where: { email },
    select: { ...safeUserSelect, passwordHash: true, tokenVersion: true },
  });
}

export function findSafeUser(id: number) {
  return prisma.user.findUnique({ where: { id }, select: safeUserSelect });
}

export interface NewUser {
  role: UserRole;
  fullName: string;
  email: string;
  passwordHash: string;
  phone: string | null;
  bio: string | null;
}

export function createUser(data: NewUser) {
  return prisma.user.create({ data, select: safeUserSelect });
}

export interface UserChanges {
  fullName?: string;
  email?: string;
  phone?: string | null;
  bio?: string | null;
  passwordHash?: string;
}

/** A new password also bumps token_version in the same update, ending the user's sessions. */
export function updateUser(id: number, changes: UserChanges) {
  return prisma.user.update({
    where: { id },
    data: { ...changes, ...(changes.passwordHash && { tokenVersion: { increment: 1 } }) },
    select: safeUserSelect,
  });
}

export function countOwnedCourses(instructorId: number) {
  return prisma.course.count({ where: { instructorId } });
}

/**
 * Removes the user with their enrollments and completion records in one transaction.
 * A user who still owns courses violates a foreign key, so nothing is deleted.
 */
export async function deleteUserWithLearningData(id: number): Promise<void> {
  await prisma.$transaction([
    prisma.sectionProgress.deleteMany({ where: { studentId: id } }),
    prisma.enrollment.deleteMany({ where: { studentId: id } }),
    prisma.user.delete({ where: { id } }),
  ]);
}

const hasPrismaCode = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

export const isUniqueViolation = (error: unknown) => hasPrismaCode(error, "P2002");
export const isForeignKeyViolation = (error: unknown) => hasPrismaCode(error, "P2003");
export const isMissingRecord = (error: unknown) => hasPrismaCode(error, "P2025");
