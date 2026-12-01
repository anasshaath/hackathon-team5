import { prisma } from "../lib/prisma.js";

export function findSessionUser(id: number) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, fullName: true, email: true, role: true, phone: true, avatarUrl: true, bio: true, createdAt: true, tokenVersion: true },
  });
}

export function findByEmail(email: string) { return prisma.user.findUnique({ where: { email } }); }
export function createStudent(data: { fullName: string; email: string; passwordHash: string; phone: string | null }) {
  return prisma.user.create({ data: { ...data, role: "student" } });
}
