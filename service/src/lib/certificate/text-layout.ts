import bidiImport, { type Bidi } from "bidi-js";

/**
 * Text helpers for user-supplied strings (student names, course titles) that may be
 * Arabic, English or a mix of both, e.g. "مقدمة في JavaScript".
 *
 * PDFKit hands each string to fontkit, which shapes Arabic and reverses a run that
 * contains right-to-left letters, but it does not reorder mixed-direction text. We
 * apply the Unicode Bidirectional Algorithm (bidi-js) per line, draw each directional
 * run separately, and pick the brand face per run (design.md §6: Plus Jakarta Sans
 * for Latin, IBM Plex Sans Arabic for Arabic).
 */

// bidi-js is CommonJS whose module.exports is the factory, while its types declare an
// ES default export; accept either shape so tsc (NodeNext) and Node agree.
const bidiFactory: () => Bidi = typeof bidiImport === "function" ? bidiImport : bidiImport.default;
const bidi = bidiFactory();

const ARABIC_SCRIPT = /[؀-ۿݐ-ݿࡰ-ࣿﭐ-﷿ﹰ-﻿]/;

export interface FontPair {
  latin: string;
  arabic: string;
}

interface VisualRun {
  text: string;
  font: string;
}

// Passing any feature list makes PDFKit shape a run as a whole. Without it, PDFKit
// shapes word by word, and fontkit then reverses each Arabic word on its own, which
// scrambles multi-word right-to-left text. Kerning is already a default feature.
const SHAPE_WHOLE_RUN: PDFKit.Mixins.TextOptions = { features: ["kern"] };

export function containsArabic(text: string): boolean {
  return ARABIC_SCRIPT.test(text);
}

function isStrongRtl(char: string): boolean {
  const type = bidi.getBidiCharTypeName(char);
  return type === "R" || type === "AL";
}

/** One line split into runs in drawing (left-to-right) order. */
function visualRuns(line: string, fonts: FontPair): VisualRun[] {
  if (!line) return [];
  const embedding = bidi.getEmbeddingLevels(line, "auto");
  const { levels } = embedding;

  // Brackets inside right-to-left runs are mirrored, e.g. "(" becomes ")".
  const chars = line.split("");
  bidi.getMirroredCharactersMap(line, levels).forEach((char, index) => {
    chars[index] = char;
  });

  const runs: { start: number; end: number; level: number }[] = [];
  for (let i = 0; i < line.length; i++) {
    const last = runs[runs.length - 1];
    if (last && last.level === levels[i]) last.end = i + 1;
    else runs.push({ start: i, end: i + 1, level: levels[i] });
  }

  // UAX #9 rule L2 at run granularity: from the highest level down to the lowest
  // odd level, reverse every contiguous sequence of runs at that level or higher.
  const highest = Math.max(...runs.map((run) => run.level));
  const lowestOdd = Math.min(...runs.map((run) => run.level).filter((level) => level % 2 === 1));
  for (let level = highest; level >= lowestOdd; level--) {
    for (let i = 0; i < runs.length; ) {
      if (runs[i].level < level) {
        i++;
        continue;
      }
      let j = i;
      while (j + 1 < runs.length && runs[j + 1].level >= level) j++;
      runs.splice(i, j - i + 1, ...runs.slice(i, j + 1).reverse());
      i = j + 1;
    }
  }

  return runs.map((run) => {
    let text = chars.slice(run.start, run.end).join("");
    const glyphs = Array.from(text);
    // fontkit reverses runs containing RTL letters itself; neutral-only RTL runs are reversed here.
    if (run.level % 2 === 1 && !glyphs.some(isStrongRtl)) text = glyphs.reverse().join("");
    return { text, font: containsArabic(text) ? fonts.arabic : fonts.latin };
  });
}

export function lineWidth(doc: PDFKit.PDFDocument, line: string, fonts: FontPair, size: number): number {
  return visualRuns(line, fonts).reduce(
    (width, run) => width + doc.font(run.font).fontSize(size).widthOfString(run.text, SHAPE_WHOLE_RUN),
    0,
  );
}

/** Splits a word that is wider than the line on its own into the widest fitting pieces. */
function breakWord(doc: PDFKit.PDFDocument, word: string, fonts: FontPair, size: number, maxWidth: number): string[] {
  const pieces: string[] = [];
  let current = "";
  for (const char of Array.from(word)) {
    if (current && lineWidth(doc, current + char, fonts, size) > maxWidth) {
      pieces.push(current);
      current = char;
    } else {
      current += char;
    }
  }
  if (current) pieces.push(current);
  return pieces;
}

/** Greedy word wrap in logical order; reordering happens per line when drawing. */
export function wrapText(doc: PDFKit.PDFDocument, text: string, fonts: FontPair, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = current ? `${current} ${word}` : word;
    if (lineWidth(doc, candidate, fonts, size) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    if (lineWidth(doc, word, fonts, size) <= maxWidth) {
      current = word;
    } else {
      const pieces = breakWord(doc, word, fonts, size, maxWidth);
      lines.push(...pieces.slice(0, -1));
      current = pieces[pieces.length - 1];
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface FitAttempt {
  lines: number;
  maxSize: number;
  minSize: number;
}

export interface FittedText {
  size: number;
  lines: string[];
}

/**
 * Tries each attempt in order, largest size first, and returns the first size at which
 * the text wraps into the allowed number of lines. If nothing fits, the last attempt's
 * minimum size is used and the final line is shortened with an ellipsis.
 */
export function fitText(
  doc: PDFKit.PDFDocument,
  text: string,
  fonts: FontPair,
  maxWidth: number,
  attempts: FitAttempt[],
): FittedText {
  for (const attempt of attempts) {
    for (let size = attempt.maxSize; size >= attempt.minSize; size -= 0.5) {
      const lines = wrapText(doc, text, fonts, size, maxWidth);
      if (lines.length <= attempt.lines) return { size, lines };
    }
  }

  const { lines: maxLines, minSize: size } = attempts[attempts.length - 1];
  const lines = wrapText(doc, text, fonts, size, maxWidth).slice(0, maxLines);
  let last = Array.from(lines[maxLines - 1] ?? "");
  while (last.length > 1 && lineWidth(doc, `${last.join("").trimEnd()}…`, fonts, size) > maxWidth) last.pop();
  lines[maxLines - 1] = `${last.join("").trimEnd()}…`;
  return { size, lines };
}

export type Align = "left" | "center" | "right";

/** Draws one line with its alphabetic baseline at y. x is the left, centre or right edge per align. */
export function drawLine(
  doc: PDFKit.PDFDocument,
  line: string,
  options: { x: number; y: number; size: number; fonts: FontPair; color: string; align?: Align },
): void {
  const { x, y, size, fonts, color, align = "left" } = options;
  const runs = visualRuns(line, fonts).map((run) => ({
    ...run,
    width: doc.font(run.font).fontSize(size).widthOfString(run.text, SHAPE_WHOLE_RUN),
  }));
  const total = runs.reduce((sum, run) => sum + run.width, 0);
  let cursor = align === "left" ? x : align === "center" ? x - total / 2 : x - total;

  doc.fillColor(color);
  for (const run of runs) {
    doc.font(run.font).fontSize(size).text(run.text, cursor, y, { ...SHAPE_WHOLE_RUN, lineBreak: false, baseline: "alphabetic" });
    cursor += run.width;
  }
}
