// A cover drawn from the UPORA graphic language. Shown only when a course image is missing or fails to load.
const SPARK = "M132 0 C137 16 143 22 159 27 C143 32 137 38 132 54 C127 38 121 32 105 27 C121 22 127 16 132 0 Z";

type Variant = 0 | 1 | 2 | 3;

/** Picks one of four looks from the category name, so courses of one category share a look. */
function variantFor(key: string): Variant {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (h % 4) as Variant;
}

export function CourseCover({ category, seed = 0, className }: { category?: string | null; seed?: number; className?: string }) {
  const variant = variantFor(category ?? "UPORA");
  const s = Math.abs(seed);
  return (
    <svg className={className} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {variant === 0 && <Layered s={s} />}
      {variant === 1 && <Lines s={s} />}
      {variant === 2 && <Bars s={s} />}
      {variant === 3 && <Arch s={s} />}
    </svg>
  );
}

function Dots({ x, y, cols, rows, fill, opacity }: { x: number; y: number; cols: number; rows: number; fill: string; opacity: number }) {
  const dots = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) dots.push(<circle key={`${r}-${c}`} cx={x + c * 14} cy={y + r * 14} r="2.2" />);
  }
  return <g fill={fill} opacity={opacity}>{dots}</g>;
}

function Layered({ s }: { s: number }) {
  const dx = (s % 3) * 8;
  return (
    <>
      <rect width="320" height="180" fill="#EFE9FF" />
      <Dots x={26} y={36} cols={4} rows={8} fill="#7657F6" opacity={0.35} />
      <circle cx={140 + dx} cy="94" r="58" fill="#7657F6" opacity="0.92" />
      <circle cx={198 + dx} cy="94" r="58" fill="#FF6B4A" opacity="0.78" />
      <path d={SPARK} transform="translate(268 40) scale(0.55) translate(-132 -27)" fill="#15162B" />
    </>
  );
}

function Lines({ s }: { s: number }) {
  const lines: [number, number, number, string][] = [
    [44, 40, 96, "#7657F6"],
    [66, 64, 150, "#FF6B4A"],
    [88, 64, 104, "#B8E8D0"],
    [110, 88, 124, "#FFF8F1"],
    [132, 64, 80, "#7657F6"],
  ];
  return (
    <>
      <rect width="320" height="180" fill="#15162B" />
      <Dots x={244} y={30} cols={4} rows={4} fill="#AEB0C8" opacity={0.35} />
      {lines.map(([y, x, w, c], i) => (
        <rect key={i} x={x} y={y - 6} width={w - ((s + i) % 3) * 12} height="12" rx="6" fill={c} opacity={c === "#FFF8F1" ? 0.3 : 0.95} />
      ))}
    </>
  );
}

function Bars({ s }: { s: number }) {
  const base = [46, 84, 64, 108, 92];
  const colours = ["#15162B", "#7657F6", "#FF6B4A", "#7657F6", "#15162B"];
  return (
    <>
      <rect width="320" height="180" fill="#E3F4EA" />
      <Dots x={232} y={26} cols={5} rows={3} fill="#15162B" opacity={0.18} />
      <rect x="56" y="148" width="208" height="2" rx="1" fill="#15162B" opacity="0.2" />
      {base.map((_, i) => {
        const h = base[(i + s) % base.length];
        return <rect key={i} x={66 + i * 40} y={148 - h} width="26" height={h} rx="8" fill={colours[i]} />;
      })}
    </>
  );
}

function Arch({ s }: { s: number }) {
  return (
    <>
      <rect width="320" height="180" fill="#FFE9E1" />
      <Dots x={30} y={30} cols={3} rows={9} fill="#B23A1E" opacity={0.22} />
      <g transform={s % 2 === 1 ? "translate(320 0) scale(-1 1)" : undefined}>
        <path d="M92 150 C92 92 128 50 186 50 L186 150 Z" fill="#7657F6" />
        <path d="M198 150 L198 50 C252 50 282 92 282 150 Z" fill="#FF6B4A" />
      </g>
      <path d={SPARK} transform="translate(250 36) scale(0.5) translate(-132 -27)" fill="#15162B" />
    </>
  );
}
