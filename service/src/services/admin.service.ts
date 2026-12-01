import { admin } from '../repositories/admin.repository.js';
import { courses } from '../repositories/courses.repository.js';
import { instructorSummary } from './courses.service.js';

export async function stats() {
  const [totalCourses, instructorCount, studentCount] = await admin.stats();
  return { totalCourses, instructorCount, studentCount };
}
export async function students() {
  return (await admin.students()).map(u => ({ id: u.id, fullName: u.fullName, email: u.email, phone: u.phone, createdAt: u.createdAt.toISOString(), enrolledCourseCount: u.enrollments.length, courses: u.enrollments.map(e => e.course) }));
}
export async function instructors() {
  return (await admin.instructors()).map(u => ({ id: u.id, fullName: u.fullName, email: u.email, phone: u.phone, courseCount: u.courses.length, publishedCourseCount: u.courses.filter(c => c.isPublished).length, draftCourseCount: u.courses.filter(c => !c.isPublished).length, studentCount: new Set(u.courses.flatMap(c => c.enrollments.map(e => e.studentId))).size }));
}
export async function allCourses() { return (await courses.list({})).map(instructorSummary); }
