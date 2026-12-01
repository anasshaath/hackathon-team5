import type { Category, InstructorCourseSummary, SafeUser } from "@shared/api.types";
import { createLessons, type Lesson } from "./lessons";

export const instructor: SafeUser = {
  id: 1, fullName: "Maya Chen", email: "maya@example.com", role: "instructor",
  bio: "I teach visual design, from the first sketch to a clear, usable interface.",
  phone: null, avatarUrl: null, createdAt: "2026-01-15T00:00:00Z",
};

export const categories: Category[] = [
  { id: 1, name: "Visual design" },
  { id: 2, name: "Product design" },
  { id: 3, name: "Typography" },
];

type CourseSummary = Pick<InstructorCourseSummary,
  "id" | "title" | "description" | "category" | "isPublished" | "studentCount" | "sectionCount">;
// studentCount matches GET /api/instructor/courses and /api/instructor/courses/:id.
// The backend calculates it from enrollments. Demo course edits preserve it.
// Lessons, notes and outcomes remain local editor data pending section/upload integration.
export type Course = CourseSummary & { lessons: Lesson[]; outcomes: string };
export type CourseInput = Pick<Course, "title" | "description" | "category" | "outcomes"> & { lessonCount: number };

const initialCourses: CourseSummary[] = [
  { id: 1, title: "The fundamentals of visual design", description: "Practice using contrast, alignment and hierarchy to bring a composition into focus.", category: categories[0], isPublished: true, studentCount: 24, sectionCount: 6 },
  { id: 2, title: "From wireframe to interface", description: "Turn a low-fidelity sketch into a purposeful interface, one design decision at a time.", category: categories[1], isPublished: true, studentCount: 18, sectionCount: 4 },
  { id: 3, title: "Type for the screen", description: "Explore type scales, pairing and spacing for readable digital experiences.", category: categories[2], isPublished: false, studentCount: 0, sectionCount: 0 },
];

const key = "upora.instructor-demo.1.courses.v1";

export function listCourses(): Course[] {
  const stored = localStorage.getItem(key);
  const courses: (CourseSummary & Partial<Pick<Course, "lessons" | "outcomes">>)[] =
    stored === null ? initialCourses : JSON.parse(stored);
  return courses.map(course => ({
    ...course,
    outcomes: course.outcomes ?? "",
    lessons: course.lessons ?? createLessons(course.sectionCount),
  }));
}

// Read the latest list for each action so edits in another tab are retained.
export function saveCourse(input: CourseInput, id?: number) {
  const courses = listCourses();
  if (!Number.isInteger(input.lessonCount) || input.lessonCount < 1 || input.lessonCount > 100) {
    throw new Error("Choose a whole number of lessons between 1 and 100.");
  }
  const previous = courses.find(course => course.id === id);
  if (previous?.lessons.slice(input.lessonCount).some(lesson => lesson.notes || !/^Lesson \d+$/.test(lesson.title))) {
    throw new Error("The lessons being removed contain edits. Keep these lessons to preserve their content.");
  }
  if (id !== undefined && !courses.some(course => course.id === id)) {
    throw new Error("This course was removed. Close the editor and refresh the page.");
  }
  const { lessonCount, ...metadata } = input;
  const lessons = createLessons(lessonCount, previous?.lessons);
  const updated = id === undefined
    ? [...courses, { ...metadata, lessons, id: Math.max(0, ...courses.map(course => course.id)) + 1, isPublished: false, sectionCount: lessonCount, studentCount: 0 }]
    : courses.map(course => course.id === id ? { ...course, ...metadata, lessons, sectionCount: lessonCount } : course);
  localStorage.setItem(key, JSON.stringify(updated));
  return updated;
}

export function saveLesson(courseId: number, input: Lesson) {
  const courses = listCourses();
  const course = courses.find(item => item.id === courseId);
  if (!course?.lessons.some(lesson => lesson.id === input.id)) {
    throw new Error("This lesson is no longer available. Refresh to see the latest course.");
  }
  const updated = courses.map(item => item.id === courseId ? {
    ...item,
    lessons: item.lessons.map(lesson => lesson.id === input.id ? input : lesson),
  } : item);
  localStorage.setItem(key, JSON.stringify(updated));
  return updated;
}

export function deleteCourse(id: number) {
  const remaining = listCourses().filter(course => course.id !== id);
  localStorage.setItem(key, JSON.stringify(remaining));
  return remaining;
}
