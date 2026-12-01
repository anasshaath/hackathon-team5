import { useRef, useState } from "react";
import symbol from "@/assets/upora-symbol.svg";
import { pageWrap, screenSection, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { LoopPauseButton } from "./LoopPauseButton";

// The roles come from the scenario: learners (students), instructors and providers (admins).
const audiences = [
  { name: "Learners", text: "Enrol for free and study each course in the browser.", colour: "#7657F6" },
  { name: "Instructors", text: "Publish courses as ordered PDF sections.", colour: "#FF6B4A" },
  { name: "Education providers", text: "Follow courses, students and instructors in one dashboard.", colour: "#3BA776" },
];

// Diagram geometry in a 600 x 420 box: UPORA in the middle, one branch per audience.
const hub = { x: 300, y: 200 };
const nodes = [
  { x: 128, y: 72, path: "M300 200 C 232 200 170 150 140 92" },
  { x: 472, y: 72, path: "M300 200 C 368 200 430 150 460 92" },
  { x: 300, y: 352, path: "M300 200 L 300 330" },
];

// `as="h1"` when the section opens its own page (the About Us page).
export function AboutSection({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {
  return (
    <section id="about" aria-labelledby="about-title" className={screenSection}>
      <div className={pageWrap}>
        <div className="mb-8 flex flex-col gap-4 sm:mb-12">
          <Heading id="about-title" className={sectionTitle}>One platform for learners and instructors</Heading>
          <p className={sectionIntro}>
            UPORA is a free, web-based learning management system for learners, instructors and education providers.
          </p>
        </div>
        <div className="grid grid-cols-12 items-start gap-3 sm:gap-6">
          <ul className="col-span-12 flex flex-col sm:max-lg:flex-row sm:max-lg:gap-6 lg:col-span-6">
            {audiences.map((a) => (
              <li key={a.name} className="border-b border-border py-2 first:pt-0 sm:py-6 sm:max-lg:flex-1 sm:max-lg:pt-0">
                <p className="leading-relaxed">
                  <b className="font-bold tracking-[-0.01em] sm:mb-1 sm:block sm:text-[clamp(18px,0.179vw+17.3px,20px)] sm:leading-[1.3]">
                    {a.name}
                  </b>
                  <span className="sm:hidden">: </span>
                  {a.text}
                </p>
              </li>
            ))}
          </ul>
          <HubDiagram />
        </div>
      </div>
    </section>
  );
}

function HubDiagram() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [paused, setPaused] = useState(false);

  const toggle = () => {
    const svg = svgRef.current;
    if (!svg) return;
    if (paused) svg.unpauseAnimations();
    else svg.pauseAnimations();
    setPaused(!paused);
  };

  return (
    <div
      className="relative col-span-12 rounded-3xl border border-border bg-card p-3 sm:p-6 lg:col-span-6 lg:col-start-7"
      onPointerEnter={() => !paused && svgRef.current?.setCurrentTime(0)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(rgba(118,87,246,0.14)_1.3px,transparent_1.5px)] bg-[length:20px_20px]"
      />
      <div
        role="img"
        aria-label="UPORA in the middle, connected to learners, instructors and education providers"
        className="relative aspect-[600/360] max-w-full sm:aspect-[600/420] lg:max-xl:aspect-[600/520]"
      >
        <svg ref={svgRef} viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full">
          {nodes.map((n, i) => (
            <path key={i} id={`hub-line-${i}`} d={n.path} fill="none" stroke="#D9D3E6" strokeWidth="2" strokeDasharray="4 6" />
          ))}
          {nodes.map((_, i) => (
            <circle key={`p${i}`} r="6" fill={audiences[i].colour} cx="0" cy="0">
              <animateMotion dur="2.8s" begin={`${i * 0.9}s`} repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear">
                <mpath href={`#hub-line-${i}`} />
              </animateMotion>
            </circle>
          ))}
        </svg>
        <span
          className="absolute inline-flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 rounded-lg bg-card px-3.5 py-2.5 text-sm font-extrabold shadow-[0_14px_34px_rgba(86,50,216,0.18)] sm:px-[26px] sm:py-[18px] sm:text-lg"
          style={pos(hub)}
        >
          <img src={symbol} alt="" width={40} height={39} loading="lazy" className="h-auto w-[26px] sm:w-10" />
          UPORA
        </span>
        {nodes.map((n, i) => (
          <span
            key={audiences[i].name}
            className="absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg bg-card px-2.5 py-1.5 text-xs font-semibold shadow-[0_6px_18px_rgba(21,22,43,0.1)] sm:gap-2.5 sm:px-4 sm:py-2.5 sm:text-[15px]"
            style={pos(n)}
          >
            <span className="size-2 flex-none rounded-full sm:size-3" style={{ background: audiences[i].colour }} />
            {audiences[i].name}
          </span>
        ))}
      </div>
      <LoopPauseButton paused={paused} onToggle={toggle} label="the diagram animation" className="bottom-4 right-4" />
    </div>
  );
}

function pos({ x, y }: { x: number; y: number }) {
  return { left: `${(x / 600) * 100}%`, top: `${(y / 420) * 100}%` };
}

