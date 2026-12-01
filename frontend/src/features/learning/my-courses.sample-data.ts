import type { ID, SectionSummary } from "@shared/api.types";

type SampleCourseFolder = "FrontEnd" | "BackEnd";

export interface SampleLesson extends SectionSummary {
  courseId: ID;
  fileName: string;
  previewPath: string;
}

export interface SampleCourse {
  id: ID;
  title: SampleCourseFolder;
  folder: SampleCourseFolder;
  description: string;
  lessons: SampleLesson[];
}

const pdfPreviewOrigin = "http://127.0.0.1:5176";

function createSampleCourse(
  id: ID,
  folder: SampleCourseFolder,
  fileNames: string[],
  firstSectionId: ID,
): SampleCourse {
  const lessons = fileNames.map((fileName, index) => ({
    id: firstSectionId + index,
    courseId: id,
    position: index + 1,
    title: fileName,
    fileName,
    previewPath: `/pdf/${folder}/${encodeURIComponent(fileName)}`,
  }));

  return {
    id,
    title: folder,
    folder,
    description: `${lessons.length} PDF lessons from the ${folder} folder in the local archive.`,
    lessons,
  };
}

export const sampleStudentCourses: SampleCourse[] = [
  createSampleCourse(
    301,
    "FrontEnd",
    [
      "Day 2  JavaScript & the DOM.pdf",
      "Day 3  TypeScript & APIs.pdf",
      "Day 4  React Fundamentals.pdf",
      "Day 5  State, Effects & Routes.pdf",
      "Day 6  Next.js, Tailwind & UI systems.pdf",
      "Day 7 Testing, deployment & Spec Kit.pdf",
    ],
    401,
  ),
  createSampleCourse(
    302,
    "BackEnd",
    [
      "Session 1.pdf",
      "Session 2.pptx.pdf",
      "Session 3.pptx.pdf",
      "Session 4.pptx.pdf",
      "Session 5.pptx.pdf",
      "Session 6.pptx.pdf",
      "Session 7.pptx.pdf",
      "Session 8.pptx.pdf",
    ],
    501,
  ),
];

export const localPdfPreviewOrigin = pdfPreviewOrigin;
