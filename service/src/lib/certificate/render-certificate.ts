import { readFileSync } from "node:fs";
import PDFDocument from "pdfkit";
import { brand, drawDotGrid, drawProgressArcs, drawSeal, drawSymbol, symbolAspect } from "./artwork.js";
import { drawLine, fitText, type FontPair } from "./text-layout.js";

export interface CertificatePdfInput {
  certificateNumber: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  totalSections: number;
  completedAt: Date;
}

// Brand typefaces (design.md §6), bundled under service/assets/fonts with their OFL licences.
const FONT_FILES = {
  "Jakarta-Regular": "PlusJakartaSans-Regular.ttf",
  "Jakarta-SemiBold": "PlusJakartaSans-SemiBold.ttf",
  "Jakarta-Bold": "PlusJakartaSans-Bold.ttf",
  "Jakarta-ExtraBold": "PlusJakartaSans-ExtraBold.ttf",
  "PlexArabic-Regular": "IBMPlexSansArabic-Regular.ttf",
  "PlexArabic-SemiBold": "IBMPlexSansArabic-SemiBold.ttf",
  "PlexArabic-Bold": "IBMPlexSansArabic-Bold.ttf",
} as const;

// Same relative depth from src/lib/certificate (tsx) and dist/lib/certificate (node).
const FONT_DIR = new URL("../../../assets/fonts/", import.meta.url);
let fontBuffers: [string, Buffer][] | undefined;

function loadFonts(): [string, Buffer][] {
  fontBuffers ??= Object.entries(FONT_FILES).map(([name, file]) => [name, readFileSync(new URL(file, FONT_DIR))]);
  return fontBuffers;
}

const NAME_FONTS: FontPair = { latin: "Jakarta-ExtraBold", arabic: "PlexArabic-Bold" };
const TITLE_FONTS: FontPair = { latin: "Jakarta-Bold", arabic: "PlexArabic-Bold" };
const VALUE_FONTS: FontPair = { latin: "Jakarta-SemiBold", arabic: "PlexArabic-SemiBold" };
const BODY_FONTS: FontPair = { latin: "Jakarta-Regular", arabic: "PlexArabic-Regular" };

// A4 landscape in PDF points.
const PAGE = { width: 841.89, height: 595.28 };
const FRAME = 22;
const CARD = { x: FRAME, y: FRAME, width: PAGE.width - FRAME * 2, height: PAGE.height - FRAME * 2, radius: 18 };
const PANEL_WIDTH = 236;
const CONTENT = { left: CARD.x + PANEL_WIDTH + 50, right: CARD.x + CARD.width - 50 };
const CONTENT_WIDTH = CONTENT.right - CONTENT.left;

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Letter-spaced uppercase label in a Latin face (static template text only). */
function drawLabel(
  doc: PDFKit.PDFDocument,
  text: string,
  options: { x: number; y: number; font: string; size: number; color: string; spacing?: number; align?: "left" | "center" | "right" },
): number {
  const { x, y, font, size, color, spacing = 0, align = "left" } = options;
  doc.font(font).fontSize(size).fillColor(color);
  // PDFKit adds spacing after the last glyph too; drop it so alignment is exact.
  const width = doc.widthOfString(text, { characterSpacing: spacing }) - spacing;
  const left = align === "left" ? x : align === "center" ? x - width / 2 : x - width;
  doc.text(text, left, y, { lineBreak: false, baseline: "alphabetic", characterSpacing: spacing });
  return width;
}

function drawBrandPanel(doc: PDFKit.PDFDocument): void {
  const centerX = CARD.x + PANEL_WIDTH / 2;

  doc.rect(CARD.x, CARD.y, PANEL_WIDTH, CARD.height).fill(brand.navy);
  drawDotGrid(doc, { x: CARD.x + PANEL_WIDTH - 82, y: CARD.y + 26, cols: 6, rows: 5, gap: 11, radius: 1.15, color: brand.cream, opacity: 0.16 });

  const symbolWidth = 100;
  const symbolTop = 104;
  drawSymbol(doc, centerX - symbolWidth / 2, symbolTop, symbolWidth);
  const wordmarkY = symbolTop + symbolWidth * symbolAspect + 42;
  drawLabel(doc, "UPORA", { x: centerX, y: wordmarkY, font: "Jakarta-ExtraBold", size: 30, color: brand.cream, spacing: -1.3, align: "center" });
  drawLabel(doc, "LEARNING, UNLOCKED.", { x: centerX, y: wordmarkY + 19, font: "Jakarta-Bold", size: 6.8, color: brand.onDark2, spacing: 2.1, align: "center" });

  drawProgressArcs(doc, CARD.x, CARD.y + CARD.height, [
    { radius: 178, width: 13, sweep: 90, color: brand.violet, opacity: 0.9 },
    { radius: 150, width: 13, sweep: 62, color: brand.coral },
    { radius: 122, width: 13, sweep: 38, color: brand.mint },
  ]);
}

function drawCompletionChip(doc: PDFKit.PDFDocument, x: number, top: number, totalSections: number): void {
  const text = totalSections === 1 ? "1 OF 1 SECTION COMPLETED" : `ALL ${totalSections} SECTIONS COMPLETED`;
  const height = 22;
  const spacing = 1.3;
  doc.font("Jakarta-Bold").fontSize(7.2);
  const textWidth = doc.widthOfString(text, { characterSpacing: spacing }) - spacing;
  const width = 11 + 8 + 7 + textWidth + 13;

  doc.roundedRect(x, top, width, height, height / 2).fill(brand.mint50);
  doc
    .save()
    .path(`M ${x + 11} ${top + 11.2} L ${x + 13.8} ${top + 14} L ${x + 19} ${top + 8.4}`)
    .lineWidth(1.6)
    .lineCap("round")
    .lineJoin("round")
    .stroke(brand.mint700)
    .restore();
  drawLabel(doc, text, { x: x + 26, y: top + 14, font: "Jakarta-Bold", size: 7.2, color: brand.mint700, spacing });
}

function drawSignatureBlock(doc: PDFKit.PDFDocument, x: number, width: number, value: string, label: string): void {
  const fitted = fitText(doc, value, VALUE_FONTS, width, [{ lines: 1, maxSize: 12.5, minSize: 8 }]);
  drawLine(doc, fitted.lines[0], { x, y: 486, size: fitted.size, fonts: VALUE_FONTS, color: brand.navy });
  doc.moveTo(x, 498).lineTo(x + width, 498).lineWidth(0.8).stroke("#D9D5E2");
  drawLabel(doc, label, { x, y: 512, font: "Jakarta-Bold", size: 6.5, color: brand.muted, spacing: 1.6 });
}

function drawContent(doc: PDFKit.PDFDocument, input: CertificatePdfInput): void {
  const { left, right } = CONTENT;

  // Top row: eyebrow pill and certificate number.
  const pillText = "CERTIFICATE OF COMPLETION";
  doc.font("Jakarta-Bold").fontSize(8);
  const pillWidth = doc.widthOfString(pillText, { characterSpacing: 2.2 }) - 2.2 + 28;
  doc.roundedRect(left, 62, pillWidth, 24, 12).fill(brand.violet50);
  drawLabel(doc, pillText, { x: left + 14, y: 77, font: "Jakarta-Bold", size: 8, color: brand.violet700, spacing: 2.2 });
  drawLabel(doc, "CERTIFICATE NO.", { x: right, y: 71, font: "Jakarta-Bold", size: 6.2, color: brand.muted, spacing: 1.6, align: "right" });
  drawLabel(doc, input.certificateNumber, { x: right, y: 86, font: "Jakarta-SemiBold", size: 10, color: brand.navy, align: "right" });

  // Main block: measured first so it can be centred between the top and bottom rows.
  const name = fitText(doc, input.studentName, NAME_FONTS, CONTENT_WIDTH, [
    { lines: 1, maxSize: 46, minSize: 28 },
    { lines: 2, maxSize: 32, minSize: 22 },
  ]);
  const title = fitText(doc, input.courseTitle, TITLE_FONTS, CONTENT_WIDTH, [
    { lines: 1, maxSize: 28, minSize: 22 },
    { lines: 2, maxSize: 25, minSize: 18 },
    { lines: 3, maxSize: 18, minSize: 14 },
  ]);
  const nameLeading = name.size * 1.12;
  const titleLeading = title.size * 1.24;

  const introToName = 16 + name.size * 0.92;
  const nameToBar = (name.lines.length - 1) * nameLeading + 17;
  const barToSentence = 4.5 + 27;
  const sentenceToTitle = 12 + title.size * 0.92;
  const titleToChip = (title.lines.length - 1) * titleLeading + 20;
  const blockHeight = 10 + introToName + nameToBar + barToSentence + sentenceToTitle + titleToChip + 22;

  const regionTop = 112;
  const regionBottom = 448;
  let y = regionTop + Math.max(0, (regionBottom - regionTop - blockHeight) / 2) + 10;

  drawLine(doc, "This certifies that", { x: left, y, size: 13, fonts: BODY_FONTS, color: brand.muted });
  y += introToName;
  name.lines.forEach((line, index) => {
    drawLine(doc, line, { x: left, y: y + index * nameLeading, size: name.size, fonts: NAME_FONTS, color: brand.navy });
  });
  y += nameToBar;

  const bar = doc.linearGradient(left, 0, left + 72, 0).stop(0, brand.violet).stop(1, brand.coral);
  doc.roundedRect(left, y, 72, 4.5, 2.25).fill(bar);
  y += barToSentence;

  drawLine(doc, "has successfully completed the course", { x: left, y, size: 13, fonts: BODY_FONTS, color: brand.muted });
  y += sentenceToTitle;
  title.lines.forEach((line, index) => {
    drawLine(doc, line, { x: left, y: y + index * titleLeading, size: title.size, fonts: TITLE_FONTS, color: brand.violet700 });
  });
  y += titleToChip;
  drawCompletionChip(doc, left, y, input.totalSections);

  // Bottom row: completion date, instructor and seal.
  drawSignatureBlock(doc, left, 150, dateFormat.format(input.completedAt), "COMPLETED ON");
  drawSignatureBlock(doc, left + 184, 168, input.instructorName, "INSTRUCTOR");
  drawSeal(doc, right - 42, 490, 38, "COMPLETED", "Jakarta-Bold");
}

/** Renders the UPORA certificate of completion as an A4 landscape PDF. */
export function renderCertificatePdf(input: CertificatePdfInput): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margin: 0,
      lang: "en",
      displayTitle: true,
      info: {
        Title: `Certificate of Completion: ${input.courseTitle}`,
        Author: "UPORA",
        Subject: `${input.studentName} completed ${input.courseTitle}`,
        Creator: "UPORA",
        Producer: "UPORA",
      },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    try {
      for (const [name, buffer] of loadFonts()) doc.registerFont(name, buffer);

      doc.rect(0, 0, PAGE.width, PAGE.height).fill(brand.cream);
      doc.save();
      doc.roundedRect(CARD.x, CARD.y, CARD.width, CARD.height, CARD.radius).clip();
      doc.rect(CARD.x, CARD.y, CARD.width, CARD.height).fill(brand.white);
      drawBrandPanel(doc);
      doc.restore();
      doc.roundedRect(CARD.x, CARD.y, CARD.width, CARD.height, CARD.radius).lineWidth(0.75).stroke(brand.line);

      drawContent(doc, input);
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
