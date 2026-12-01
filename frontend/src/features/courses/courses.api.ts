import type { CoursesResponse, CourseSummary, ID } from "@shared/api.types";
import { api } from "@/lib/api";

/** GET /courses: published courses only, optionally filtered by category (API_CONTRACT.md, Public browsing). */
export async function fetchPublishedCourses(categoryId?: ID): Promise<CourseSummary[]> {
  const query = categoryId ? `?categoryId=${categoryId}` : "";
  const res = await api<CoursesResponse>(`/courses${query}`);
  return res.data.courses;
}
