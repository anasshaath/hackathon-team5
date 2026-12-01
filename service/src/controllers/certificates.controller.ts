import type { Request, Response } from "express";
import { parseId } from "../lib/ids.js";
import { currentUser } from "../middleware/auth.js";
import { getCertificate, getCertificatePdf } from "../services/certificates.service.js";

/** GET /student/courses/:courseId/certificate → CertificateResponse */
export async function showCertificate(req: Request, res: Response): Promise<void> {
  const courseId = parseId(req.params.courseId, "courseId");
  const certificate = await getCertificate(currentUser(res), courseId);
  res.json({ data: { certificate } });
}

/** GET /student/courses/:courseId/certificate/pdf[?download=1] */
export async function sendCertificatePdf(req: Request, res: Response): Promise<void> {
  const courseId = parseId(req.params.courseId, "courseId");
  const pdf = await getCertificatePdf(currentUser(res), courseId);
  const disposition = req.query.download === "1" ? "attachment" : "inline";
  res
    .status(200)
    .type("application/pdf")
    .set("Content-Disposition", `${disposition}; filename="upora-certificate-${courseId}.pdf"`)
    .set("X-Content-Type-Options", "nosniff")
    .send(pdf);
}
