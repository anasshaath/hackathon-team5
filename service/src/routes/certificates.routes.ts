import { Router } from "express";
import { sendCertificatePdf, showCertificate } from "../controllers/certificates.controller.js";
import { authenticate, requireRole } from "../middleware/auth.js";

export const certificatesRouter = Router();

const studentOnly = [authenticate, requireRole("student")];

certificatesRouter.get("/student/courses/:courseId/certificate", ...studentOnly, showCertificate);
certificatesRouter.get("/student/courses/:courseId/certificate/pdf", ...studentOnly, sendCertificatePdf);
