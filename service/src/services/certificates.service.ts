import { renderCertificatePdf } from "../lib/certificate/render-certificate.js";
import { HttpError } from "../lib/http-error.js";
import { findCourseCompletion } from "../repositories/certificates.repository.js";

/**
 * Mirrors Certificate in api.types.ts. The service cannot import shared/ yet because
 * tsconfig.json sets rootDir to src (TS6059); switch to
 * `import type { Certificate } from "@shared/api.types.js"` once that is resolved.
 */
export interface Certificate {
  certificateNumber: string;
  courseId: number;
  courseTitle: string;
  studentName: string;
  instructorName: string;
  totalSections: number;
  completedAt: string;
}

interface CertificateStudent {
  id: number;
  fullName: string;
}

/** Stable per enrollment, e.g. course 12 + enrollment 245 gives "UPR-0012-000245". */
function certificateNumber(courseId: number, enrollmentId: number): string {
  return `UPR-${String(courseId).padStart(4, "0")}-${String(enrollmentId).padStart(6, "0")}`;
}

/**
 * Certificates are generated on demand, not stored. A student qualifies when they are
 * enrolled in the published course and every current section has a completion record,
 * the same rule as 100% progress. Adding a section later withholds the certificate
 * until that section is completed too. The date is when the last section was completed,
 * and the name is the student's current profile name.
 */
export async function getCertificate(student: CertificateStudent, courseId: number): Promise<Certificate> {
  const course = await findCourseCompletion(courseId, student.id);
  if (!course) throw new HttpError(404, "NOT_FOUND", "Course not found.");

  const enrollment = course.enrollments[0];
  if (!enrollment) throw new HttpError(403, "FORBIDDEN", "Enroll in this course to earn its certificate.");

  const totalSections = course.sections.length;
  const completionTimes = course.sections.flatMap((section) => section.progress.map((record) => record.completedAt.getTime()));
  if (totalSections === 0 || completionTimes.length < totalSections) {
    throw new HttpError(
      403,
      "COURSE_NOT_COMPLETED",
      `Complete every section to unlock your certificate (${completionTimes.length} of ${totalSections} done).`,
    );
  }

  return {
    certificateNumber: certificateNumber(course.id, enrollment.id),
    courseId: course.id,
    courseTitle: course.title,
    studentName: student.fullName,
    instructorName: course.instructor.fullName,
    totalSections,
    completedAt: new Date(Math.max(...completionTimes)).toISOString(),
  };
}

export async function getCertificatePdf(student: CertificateStudent, courseId: number): Promise<Buffer> {
  const certificate = await getCertificate(student, courseId);
  return renderCertificatePdf({
    certificateNumber: certificate.certificateNumber,
    studentName: certificate.studentName,
    courseTitle: certificate.courseTitle,
    instructorName: certificate.instructorName,
    totalSections: certificate.totalSections,
    completedAt: new Date(certificate.completedAt),
  });
}
