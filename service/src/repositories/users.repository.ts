import { prisma } from '../lib/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';

export const users = {
  byId: (id: number) => prisma.user.findUnique({ where: { id } }),
  byEmail: (email: string) => prisma.user.findUnique({ where: { email } }),
  create: (data: Prisma.UserCreateInput) => prisma.user.create({ data }),
  update: (id: number, data: Prisma.UserUpdateInput) => prisma.user.update({ where: { id }, data }),
  changePassword: (id: number, version: number, passwordHash: string) => prisma.user.update({ where: { id, tokenVersion: version }, data: { passwordHash, tokenVersion: { increment: 1 } } }),
};

export const findSessionUser = users.byId;
