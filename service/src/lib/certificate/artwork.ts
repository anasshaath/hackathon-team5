/**
 * UPORA brand artwork drawn as PDF vectors. The symbol paths and gradients are copied
 * from upora-logo.svg so the certificate stays crisp at any zoom and matches the site.
 */

export const brand = {
  navy: "#15162B",
  violet: "#7657F6",
  violet700: "#5632D8",
  violet50: "#F3EFFF",
  coral: "#FF6B4A",
  mint: "#B8E8D0",
  mint50: "#E7F6EE",
  mint700: "#155C3F",
  cream: "#FFF8F1",
  white: "#FFFFFF",
  read: "#45475C",
  muted: "#5F6074",
  line: "#E8E3E6",
  onDark2: "#AEB0C8",
} as const;

type Stop = [offset: number, color: string];

function linear(doc: PDFKit.PDFDocument, [x1, y1, x2, y2]: number[], stops: Stop[]) {
  const gradient = doc.linearGradient(x1, y1, x2, y2);
  for (const [offset, color] of stops) gradient.stop(offset, color);
  return gradient;
}

const VIOLET_STOPS: Stop[] = [[0, "#8B5CF6"], [1, "#5632D8"]];
const CORAL_STOPS: Stop[] = [[0, "#FF8A55"], [1, "#F45B45"]];
const BLEND_STOPS: Stop[] = [[0, "#7657F6"], [0.55, "#A34CEB"], [1, "#FF6B4A"]];

// Paths from upora-logo.svg; coordinates are in the logo's own space.
const LEFT_ARM = "M30 55 Q30 28 57 28 Q84 28 84 55 L84 125 Q84 157 116 174 Q91 203 61 185 Q30 167 30 130 Z";
const RIGHT_ARM = "M178 55 Q178 28 205 28 Q232 28 232 55 L232 130 Q232 167 201 185 Q171 203 146 174 Q178 157 178 125 Z";
const BRIDGE =
  "M84 125 Q84 157 116 174 Q148 157 148 125 L148 101 Q148 83 163 72 L178 61 L178 125 Q178 167 146 188 " +
  "Q131 198 116 198 Q101 198 86 188 Q54 167 54 125 L54 61 L69 72 Q84 83 84 101 Z";
const HIGHLIGHT = "M84 101 Q84 83 69 72 L54 61 L54 125 Q54 155 75 174 Q84 158 84 139 Z";
const SPARK = "M132 0 C137 16 143 22 159 27 C143 32 137 38 132 54 C127 38 121 32 105 27 C121 22 127 16 132 0 Z";

/** Bounding box of the symbol inside the logo's coordinate space. */
const SYMBOL_BOX = { x: 30, y: 0, width: 202, height: 203 };

export const symbolAspect = SYMBOL_BOX.height / SYMBOL_BOX.width;

/** The UPORA U-mark with its sparkle, top-left corner at (x, y). */
export function drawSymbol(doc: PDFKit.PDFDocument, x: number, y: number, width: number): void {
  const scale = width / SYMBOL_BOX.width;
  doc.save();
  doc.translate(x, y).scale(scale).translate(-SYMBOL_BOX.x, -SYMBOL_BOX.y);
  doc.path(LEFT_ARM).fill(linear(doc, [30, 28, 116, 195], VIOLET_STOPS));
  doc.path(RIGHT_ARM).fill(linear(doc, [146, 28, 232, 195], CORAL_STOPS));
  doc.fillOpacity(0.98).path(BRIDGE).fill(linear(doc, [54, 61, 178, 198], BLEND_STOPS));
  doc.fillOpacity(0.92).path(HIGHLIGHT).fill("#7657F6");
  doc.fillOpacity(1).path(SPARK).fill("#FF8A35");
  doc.circle(168, 20, 4).fill("#FFB36B");
  doc.restore();
}

/** The four-point discovery sparkle centred on (cx, cy). */
export function drawSpark(doc: PDFKit.PDFDocument, cx: number, cy: number, size: number, color: string): void {
  const scale = size / 54;
  doc.save();
  doc.translate(cx, cy).scale(scale).translate(-132, -27);
  doc.path(SPARK).fill(color);
  doc.restore();
}

/** Subtle connection pattern (design.md §7, dot grids). */
export function drawDotGrid(
  doc: PDFKit.PDFDocument,
  options: { x: number; y: number; cols: number; rows: number; gap: number; radius: number; color: string; opacity: number },
): void {
  const { x, y, cols, rows, gap, radius, color, opacity } = options;
  doc.save().fillColor(color).fillOpacity(opacity);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) doc.circle(x + col * gap, y + row * gap, radius);
  }
  doc.fill();
  doc.restore();
}

/**
 * Layered progress arcs rising from a corner: rounded geometric forms that echo
 * the brand value "progress and achievement". Angles run anticlockwise from the
 * positive x axis in degrees.
 */
export function drawProgressArcs(
  doc: PDFKit.PDFDocument,
  cx: number,
  cy: number,
  arcs: { radius: number; width: number; sweep: number; color: string; opacity?: number }[],
): void {
  for (const { radius, width, sweep, color, opacity = 1 } of arcs) {
    const end = (-sweep * Math.PI) / 180;
    const x1 = cx + radius;
    const x2 = cx + radius * Math.cos(end);
    const y2 = cy + radius * Math.sin(end);
    doc.save();
    doc
      .path(`M ${x1} ${cy} A ${radius} ${radius} 0 ${sweep > 180 ? 1 : 0} 0 ${x2} ${y2}`)
      .lineWidth(width)
      .lineCap("round")
      .strokeOpacity(opacity)
      .stroke(color);
    doc.restore();
  }
}

/** Completion seal: violet disc, dashed inner ring, coral outer ring and the sparkle. */
export function drawSeal(doc: PDFKit.PDFDocument, cx: number, cy: number, radius: number, label: string, labelFont: string): void {
  doc.save();
  doc.circle(cx, cy, radius + 5.5).lineWidth(2).stroke(brand.coral);
  doc.circle(cx, cy, radius).fill(linear(doc, [cx - radius, cy - radius, cx + radius, cy + radius], VIOLET_STOPS));
  doc
    .circle(cx, cy, radius - 5)
    .lineWidth(0.8)
    .dash(1.2, { space: 2.4 })
    .strokeOpacity(0.55)
    .stroke(brand.cream);
  doc.undash().strokeOpacity(1);

  drawSpark(doc, cx, cy - radius * 0.16, radius * 0.78, brand.cream);
  doc.circle(cx + radius * 0.3, cy - radius * 0.5, radius * 0.06).fill("#FFB36B");

  doc
    .font(labelFont)
    .fontSize(5.6)
    .fillColor(brand.cream);
  const spacing = 1.4;
  const width = doc.widthOfString(label, { characterSpacing: spacing }) - spacing;
  doc.text(label, cx - width / 2, cy + radius * 0.52, { lineBreak: false, baseline: "alphabetic", characterSpacing: spacing });
  doc.restore();
}
