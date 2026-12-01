import { prisma } from "../lib/prisma.js";

/**
 * A published course with what a certificate needs about one student: their enrollment
 * (if any) and their completion record, if any, for each current section.
 */
export function findCourseCompletion(courseId: number, studentId: number) {
  return prisma.course.findFirst({
    where: { id: courseId, isPublished: true },
    select: {
      id: true,
      title: true,
      instructor: { select: { fullName: true } },
      enrollments: { where: { studentId }, select: { id: true } },
      sections: {
        select: { id: true, progress: { where: { studentId }, select: { completedAt: true } } },
      },
    },
  });
}
