export interface Lesson {
  id: number;
  title: string;
  notes: string;
}

export function createLessons(count: number, existing: Lesson[] = []): Lesson[] {
  return Array.from({ length: count }, (_, index) => existing[index] ?? {
    id: Math.max(0, ...existing.map(lesson => lesson.id)) + index + 1,
    title: `Lesson ${index + 1}`,
    notes: "",
  });
}
