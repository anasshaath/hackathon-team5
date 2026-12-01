import { prisma } from '../lib/prisma.js';

export const admin = {
  stats: () => prisma.$transaction([prisma.course.count(), prisma.user.count({ where: { role: 'instructor' } }), prisma.user.count({ where: { role: 'student' } })]),
  students: () => prisma.user.findMany({ where: { role: 'student' }, include: { enrollments: { include: { course: { select: { id: true, title: true } } } } }, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }] }),
  instructors: () => prisma.user.findMany({ where: { role: 'instructor' }, include: { courses: { include: { enrollments: { select: { studentId: true } } } } }, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }] }),
};
