import type { Certificate, CertificateResponse, ID } from "@shared/api.types";
import { api, apiBlob, apiUrl } from "@/lib/api";

/**
 * Certificate of completion for one of the signed-in student's courses
 * (API_CONTRACT.md, Certificates). Offer it when the course progress reaches 100%
 * (nextSectionId === null with totalSections > 0). Until then the API answers
 * 403 COURSE_NOT_COMPLETED, and 403 FORBIDDEN when the student is not enrolled.
 */
export async function fetchCertificate(courseId: ID): Promise<Certificate> {
  const res = await api<CertificateResponse>(`/student/courses/${courseId}/certificate`);
  return res.data.certificate;
}

/** URL of the PDF, for opening in a new tab or embedding; the session cookie authorizes it. */
export function certificatePdfUrl(courseId: ID): string {
  return apiUrl(`/student/courses/${courseId}/certificate/pdf`);
}

/** Saves the PDF via fetch, so errors arrive as ApiRequestError instead of a JSON page. */
export async function downloadCertificatePdf(courseId: ID, fileName = `upora-certificate-${courseId}.pdf`): Promise<void> {
  const blob = await apiBlob(`/student/courses/${courseId}/certificate/pdf?download=1`);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
