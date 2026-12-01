import { prisma } from "../lib/prisma.js";

// Admin lists: newest accounts first (API_CONTRACT.md, Conventions).
const newestFirst = [{ createdAt: "desc" as const }, { id: "asc" as const }];

export function findStudentsWithCourses() {
  return prisma.user.findMany({
    where: { role: "student" },
    orderBy: newestFirst,
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      createdAt: true,
      enrollments: {
        orderBy: [{ enrolledAt: "desc" }, { id: "asc" }],
        select: { course: { select: { id: true, title: true } } },
      },
    },
  });
}

export function findInstructorsWithCourses() {
  return prisma.user.findMany({
    where: { role: "instructor" },
    orderBy: newestFirst,
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      courses: { select: { isPublished: true, enrollments: { select: { studentId: true } } } },
    },
  });
}
