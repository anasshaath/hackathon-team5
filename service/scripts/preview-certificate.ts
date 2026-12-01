/**
 * Renders sample certificates without a database or login, for design review.
 * Usage (from the repository root): npm run certificate:preview -w service -- [output-directory]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { renderCertificatePdf, type CertificatePdfInput } from "../src/lib/certificate/render-certificate.js";

const samples: Record<string, CertificatePdfInput> = {
  english: {
    certificateNumber: "UPR-0012-000245",
    studentName: "Layla Haddad",
    courseTitle: "JavaScript Basics",
    instructorName: "Omar Khalil",
    totalSections: 12,
    completedAt: new Date("2026-12-01T10:30:00Z"),
  },
  arabic: {
    certificateNumber: "UPR-0014-000246",
    studentName: "محمد عبد الرحمن الخطيب",
    courseTitle: "مقدمة في JavaScript (الجزء الأول)",
    instructorName: "سارة يوسف",
    totalSections: 8,
    completedAt: new Date("2026-11-28T08:00:00Z"),
  },
  long: {
    certificateNumber: "UPR-0031-001024",
    studentName: "Alexandra Catherine Montgomery-Fitzgerald Van der Berg",
    courseTitle:
      "Designing Accessible, Responsive and Scalable Web Applications with React, TypeScript and Modern Tooling: From Fundamentals to Production",
    instructorName: "Dr. Jonathan Fitzgerald-Whitmore",
    totalSections: 1,
    completedAt: new Date("2026-06-15T23:59:00Z"),
  },
};

const outputDir = resolve(process.argv[2] ?? join(tmpdir(), "upora-certificates"));
mkdirSync(outputDir, { recursive: true });

for (const [name, input] of Object.entries(samples)) {
  const file = join(outputDir, `certificate-${name}.pdf`);
  writeFileSync(file, await renderCertificatePdf(input));
  console.log(file);
}
