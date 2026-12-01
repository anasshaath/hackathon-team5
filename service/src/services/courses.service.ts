import { courses, type CourseRecord } from '../repositories/courses.repository.js';
import { AppError, invalid } from '../lib/errors.js';
import * as v from '../lib/validation.js';
import { signedPdf, validateMedia } from '../lib/storage.js';
import type { User } from '../generated/prisma/client.js';

export function summary(course: CourseRecord) {
  return { id: course.id, title: course.title, description: course.description, imageUrl: course.imageUrl, category: course.category, instructor: { id: course.instructor.id, fullName: course.instructor.fullName, avatarUrl: course.instructor.avatarUrl, bio: course.instructor.bio }, sectionCount: course.sections.length, createdAt: course.createdAt.toISOString() };
}
export function instructorSummary(course: CourseRecord) { return { ...summary(course), isPublished: course.isPublished, studentCount: course._count.enrollments }; }
export const categories = () => courses.categories();
export async function catalog(categoryId?: number) { return (await courses.list({ isPublished: true, categoryId })).map(summary); }
export async function listOwned(user: User) { return (await courses.list({ instructorId: user.id })).map(instructorSummary); }
function sectionSummary(section: { id: number; title: string; position: number }) { return { id: section.id, title: section.title, position: section.position }; }
export function managed(course: CourseRecord) { return { ...instructorSummary(course), sections: course.sections.map(section => ({ ...sectionSummary(section), pdfUrl: section.pdfUrl })) }; }
export async function publicDetail(id: number) {
  const course = await courses.byId(id);
  if (!course?.isPublished) throw new AppError(404, 'NOT_FOUND', 'Course not found.');
  return { ...summary(course), sections: course.sections.map(sectionSummary) };
}
export async function owned(id: number, user: User) {
  const course = await courses.byId(id);
  if (!course) throw new AppError(404, 'NOT_FOUND', 'Course not found.');
  if (user.role !== 'instructor' || course.instructorId !== user.id) throw new AppError(403, 'FORBIDDEN', 'You do not own this course.');
  return course;
}
async function metadata(raw: unknown, owner: number, creating: boolean) {
  const body = v.object(raw, ['title', 'description', 'imageUrl', 'categoryId'], creating ? ['title'] : []);
  if (!Object.keys(body).length) invalid('body', 'Provide at least one field.');
  const data: { title?: string; description?: string | null; imageUrl?: string | null; categoryId?: number | null } = {};
  if ('title' in body) data.title = v.text(body.title, 'title', 120);
  if ('description' in body) data.description = v.nullable(body.description, 'description', 2000);
  if ('imageUrl' in body) data.imageUrl = body.imageUrl === null ? null : await validateMedia(body.imageUrl, 'courseImage', owner);
  if ('categoryId' in body) {
    data.categoryId = body.categoryId === null ? null : v.jsonId(body.categoryId, 'categoryId');
    if (data.categoryId && !await courses.category(data.categoryId)) invalid('categoryId', 'Choose an existing category.');
  }
  return data;
}
export async function create(raw: unknown, user: User) {
  const data = await metadata(raw, user.id, true);
  return managed(await courses.create({ ...data, title: data.title!, instructorId: user.id }));
}
export async function update(id: number, raw: unknown, user: User) {
  const course = await owned(id, user);
  const data = await metadata(raw, user.id, false);
  if (course.isPublished) for (const field of ['description', 'imageUrl', 'categoryId'] as const) if (data[field] === null) invalid(field, 'Published course metadata cannot be cleared.');
  return managed(await courses.update(id, data, { isPublished: course.isPublished }));
}
export async function publish(id: number, user: User) {
  const course = await owned(id, user);
  for (const field of ['title', 'description', 'imageUrl', 'categoryId'] as const) if (!course[field]) invalid(field, 'Required to publish.');
  if (!course.sections.length) invalid('sections', 'Upload at least one PDF section.');
  await validateMedia(course.imageUrl, 'courseImage', user.id);
  for (const section of course.sections) await validateMedia(section.pdfUrl, 'sectionPdf', user.id);
  return managed(await courses.update(id, { isPublished: true }, { title: course.title, description: course.description, imageUrl: course.imageUrl, categoryId: course.categoryId }));
}
export async function saveSection(id: number, sectionId: number | null, raw: unknown, user: User) {
  const course = await owned(id, user);
  if (sectionId && !course.sections.some(s => s.id === sectionId)) throw new AppError(404, 'NOT_FOUND', 'Section not found.');
  const body = v.object(raw, ['title', 'pdfUrl'], sectionId ? [] : ['title', 'pdfUrl']);
  if (!Object.keys(body).length) invalid('body');
  const data: { title?: string; pdfUrl?: string } = {};
  if ('title' in body) data.title = v.text(body.title, 'title', 120);
  if ('pdfUrl' in body) data.pdfUrl = await validateMedia(body.pdfUrl, 'sectionPdf', user.id);
  const section = sectionId ? await courses.sectionUpdate(sectionId, data) : await courses.append(id, data.title!, data.pdfUrl!);
  return { ...sectionSummary(section), pdfUrl: section.pdfUrl };
}
export async function reorder(id: number, raw: unknown, user: User) {
  await owned(id, user);
  const body = v.object(raw, ['sectionIds'], ['sectionIds']);
  if (!Array.isArray(body.sectionIds)) invalid('sectionIds');
  const ids = body.sectionIds.map(value => v.jsonId(value, 'sectionIds'));
  const sections = await courses.reorder(id, ids);
  if (!sections) invalid('sectionIds', 'Provide every current section ID exactly once.');
  return sections.map(s => ({ ...sectionSummary(s), pdfUrl: s.pdfUrl }));
}
export function progress(courseId: number, sections: { id: number }[], completions: { sectionId: number; completedAt: Date }[]) {
  const completed = new Set(completions.map(item => item.sectionId));
  const count = sections.filter(s => completed.has(s.id)).length;
  return { courseId, completedSections: count, totalSections: sections.length, progressPercent: sections.length ? Math.round(count / sections.length * 10000) / 100 : 0, nextSectionId: sections.find(s => !completed.has(s.id))?.id ?? null };
}
export async function enroll(id: number, user: User) {
  await publicDetail(id);
  const enrollment = await courses.enroll(user.id, id);
  return { id: enrollment.id, courseId: id, enrolledAt: enrollment.enrolledAt.toISOString() };
}
async function readable(id: number, sectionId: number, user: User) {
  const course = await courses.byId(id);
  const section = course?.sections.find(s => s.id === sectionId);
  if (!course || !section) throw new AppError(404, 'NOT_FOUND', 'Section not found.');
  if (user.role === 'student') {
    if (!course.isPublished) throw new AppError(404, 'NOT_FOUND', 'Course not found.');
    if (!await courses.enrollment(user.id, id)) throw new AppError(403, 'FORBIDDEN', 'Enroll to read this course.');
  } else if (user.role !== 'instructor' || course.instructorId !== user.id) throw new AppError(403, 'FORBIDDEN', 'You do not have access to this section.');
  return { course, section };
}
export async function content(id: number, sectionId: number, user: User) {
  const { course, section } = await readable(id, sectionId, user);
  const completions = user.role === 'student' ? await courses.completions(user.id, id) : [];
  return { ...sectionSummary(section), courseId: id, ...await signedPdf(section.pdfUrl, course.instructorId), nextSectionId: course.sections[course.sections.findIndex(s => s.id === sectionId) + 1]?.id ?? null, completedAt: completions.find(c => c.sectionId === sectionId)?.completedAt.toISOString() ?? null };
}
export async function complete(id: number, sectionId: number, user: User) {
  await readable(id, sectionId, user);
  const result = await courses.complete(user.id, sectionId, id);
  return { sectionId, completedAt: result.completion.completedAt.toISOString(), progress: progress(id, result.sections, result.completions) };
}
export async function studentCourses(user: User) {
  const enrollments = await courses.studentCourses(user.id);
  return Promise.all(enrollments.map(async e => {
    const completions = await courses.completions(user.id, e.courseId);
    return { id: e.id, enrolledAt: e.enrolledAt.toISOString(), course: summary(e.course), progress: progress(e.courseId, e.course.sections, completions), sectionCompletions: e.course.sections.map(s => ({ sectionId: s.id, completedAt: completions.find(c => c.sectionId === s.id)?.completedAt.toISOString() ?? null })) };
  }));
}
export async function students(id: number, user: User) {
  const course = await owned(id, user);
  return (await courses.students(id)).map(e => ({ studentId: e.studentId, fullName: e.student.fullName, enrolledAt: e.enrolledAt.toISOString(), ...(({ completedSections, totalSections, progressPercent }) => ({ completedSections, totalSections, progressPercent }))(progress(id, course.sections, e.student.progress)) }));
}
