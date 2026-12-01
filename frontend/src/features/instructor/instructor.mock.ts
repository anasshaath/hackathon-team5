import type { Category, InstructorCourseSummary, SafeUser } from "@shared/api.types";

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

export type Course = Pick<InstructorCourseSummary,
  "id" | "title" | "description" | "category" | "isPublished" | "studentCount" | "sectionCount">;
export type CourseInput = Pick<Course, "title" | "description" | "category">;

const initialCourses: Course[] = [
  { id: 1, title: "The fundamentals of visual design", description: "Practice using contrast, alignment and hierarchy to bring a composition into focus.", category: categories[0], isPublished: true, studentCount: 24, sectionCount: 6 },
  { id: 2, title: "From wireframe to interface", description: "Turn a low-fidelity sketch into a purposeful interface, one design decision at a time.", category: categories[1], isPublished: true, studentCount: 18, sectionCount: 4 },
  { id: 3, title: "Type for the screen", description: "Explore type scales, pairing and spacing for readable digital experiences.", category: categories[2], isPublished: false, studentCount: 0, sectionCount: 0 },
];

const key = "upora.instructor-demo.1.courses.v1";

export function listCourses(): Course[] {
  const stored = localStorage.getItem(key);
  return stored === null ? initialCourses : JSON.parse(stored);
}

// Read the latest list for each action so edits in another tab are retained.
export function saveCourse(input: CourseInput, id?: number) {
  const courses = listCourses();
  if (id !== undefined && !courses.some(course => course.id === id)) {
    throw new Error("This course was removed. Close the editor and refresh the page.");
  }
  const updated = id === undefined
    ? [...courses, { ...input, id: Math.max(0, ...courses.map(course => course.id)) + 1, isPublished: false, sectionCount: 0, studentCount: 0 }]
    : courses.map(course => course.id === id ? { ...course, ...input } : course);
  localStorage.setItem(key, JSON.stringify(updated));
  return updated;
}

export function deleteCourse(id: number) {
  const remaining = listCourses().filter(course => course.id !== id);
  localStorage.setItem(key, JSON.stringify(remaining));
  return remaining;
}
