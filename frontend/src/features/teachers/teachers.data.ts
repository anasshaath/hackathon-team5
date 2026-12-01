import type { InstructorPublic } from "@shared/api.types";

export interface TeacherProfile extends InstructorPublic {
  headline: string;
  courseCount: number;
}

/**
 * DEMO DATA: placeholder teachers for design/testing only.
 * Replace with a real API call once a public instructors endpoint exists
 * (API_CONTRACT.md v2 exposes instructors only inside course responses).
 */
export const demoTeachers: TeacherProfile[] = [
  {
    id: 1,
    fullName: "Dr. Layla Haddad",
    headline: "Data Science & AI",
    bio: "Ten years of teaching machine learning to beginners. Loves turning hard math into clear, visual ideas.",
    avatarUrl: null,
    courseCount: 6,
  },
  {
    id: 2,
    fullName: "Omar Nasser",
    headline: "Web Development",
    bio: "Senior front-end engineer who builds products with React and TypeScript, and mentors new developers.",
    avatarUrl: null,
    courseCount: 8,
  },
  {
    id: 3,
    fullName: "Sara Al-Khatib",
    headline: "UI/UX Design",
    bio: "Product designer focused on accessible, human-centred interfaces and practical design systems.",
    avatarUrl: null,
    courseCount: 4,
  },
  {
    id: 4,
    fullName: "Yusuf Demir",
    headline: "Business & Marketing",
    bio: "Growth consultant who helps small teams plan, launch and measure their first digital campaigns.",
    avatarUrl: null,
    courseCount: 5,
  },
];
