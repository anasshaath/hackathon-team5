import { prisma } from "../lib/prisma.js";

/** The fields authentication needs to accept a session; never sent to the browser. */
export function findSessionUser(id: number) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, fullName: true, role: true, tokenVersion: true },
  });
}
