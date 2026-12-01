import { prisma } from '../lib/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';

export const courseInclude = { instructor: true, category: true, sections: { orderBy: { position: 'asc' as const } }, _count: { select: { enrollments: true } } } satisfies Prisma.CourseInclude;
export type CourseRecord = Prisma.CourseGetPayload<{ include: typeof courseInclude }>;
export const courses = {
  categories: () => prisma.category.findMany({ orderBy: [{ name: 'asc' }, { id: 'asc' }] }),
  category: (id: number) => prisma.category.findUnique({ where: { id } }),
  list: (where: Prisma.CourseWhereInput) => prisma.course.findMany({ where, include: courseInclude, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }] }),
  byId: (id: number) => prisma.course.findUnique({ where: { id }, include: courseInclude }),
  create: (data: Prisma.CourseUncheckedCreateInput) => prisma.course.create({ data, include: courseInclude }),
  update: (id: number, data: Prisma.CourseUncheckedUpdateInput, expected: Prisma.CourseWhereInput = {}) => prisma.course.update({ where: { ...expected, id }, data, include: courseInclude }),
  append: (courseId: number, title: string, pdfUrl: string) => prisma.$transaction(async tx => {
    const last = await tx.section.aggregate({ where: { courseId }, _max: { position: true } });
    return tx.section.create({ data: { courseId, title, pdfUrl, position: (last._max.position ?? 0) + 1 } });
  }, { isolationLevel: 'Serializable' }),
  sectionUpdate: (id: number, data: { title?: string; pdfUrl?: string }) => prisma.section.update({ where: { id }, data }),
  reorder: (courseId: number, ids: number[]) => prisma.$transaction(async tx => {
    const current = await tx.section.findMany({ where: { courseId }, orderBy: { position: 'asc' } });
    if (current.length !== ids.length || new Set(ids).size !== ids.length || ids.some(id => !current.some(s => s.id === id))) return null;
    const offset = Math.max(0, ...current.map(s => s.position)) + 1;
    for (let i = 0; i < ids.length; i++) await tx.section.update({ where: { id: ids[i] }, data: { position: offset + i } });
    for (let i = 0; i < ids.length; i++) await tx.section.update({ where: { id: ids[i] }, data: { position: i + 1 } });
    return tx.section.findMany({ where: { courseId }, orderBy: { position: 'asc' } });
  }, { isolationLevel: 'Serializable' }),
  enroll: (studentId: number, courseId: number) => prisma.enrollment.upsert({ where: { studentId_courseId: { studentId, courseId } }, create: { studentId, courseId }, update: {} }),
  enrollment: (studentId: number, courseId: number) => prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId, courseId } } }),
  completions: (studentId: number, courseId: number) => prisma.sectionProgress.findMany({ where: { studentId, section: { courseId } } }),
  studentCourses: (studentId: number) => prisma.enrollment.findMany({ where: { studentId, course: { isPublished: true } }, include: { course: { include: courseInclude } }, orderBy: [{ enrolledAt: 'desc' }, { id: 'asc' }] }),
  complete: (studentId: number, sectionId: number, courseId: number) => prisma.$transaction(async tx => {
    const completion = await tx.sectionProgress.upsert({ where: { studentId_sectionId: { studentId, sectionId } }, create: { studentId, sectionId }, update: {} });
    const sections = await tx.section.findMany({ where: { courseId }, orderBy: { position: 'asc' } });
    const completions = await tx.sectionProgress.findMany({ where: { studentId, section: { courseId } } });
    return { completion, sections, completions };
  }, { isolationLevel: 'Serializable' }),
  students: (courseId: number) => prisma.enrollment.findMany({ where: { courseId }, include: { student: { include: { progress: { where: { section: { courseId } } } } } }, orderBy: [{ student: { fullName: 'asc' } }, { studentId: 'asc' }] }),
};
