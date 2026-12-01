import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { buttonPrimary, buttonSecondary, pageWrap } from "@/components/layout/page-layout";
import { cn } from "@/lib/utils";
import { CategoryGlyph, CategoryTabs } from "./CategoryGlyph";
import { LoopPauseButton } from "./LoopPauseButton";
import { previewCategories, previewCourses, type PreviewCategory } from "./preview-content";

export function HeroSection() {
  return (
    <section id="top" aria-labelledby="hero-title" className="hero relative flex min-h-svh flex-col pb-6 pt-24 sm:pb-16 sm:pt-[120px]">
      <div className={cn(pageWrap, "flex flex-1 flex-col")}>
        <div className="hero-text flex flex-1 flex-col gap-8 lg:grid lg:grid-cols-12 lg:gap-6">
          <div className="flex flex-col gap-4 self-stretch sm:gap-6 lg:col-span-6 lg:self-start">
            <h1 id="hero-title" className="text-[clamp(40px,2.286vw+31.09px,64px)] font-bold leading-[1.04] tracking-[-0.035em] text-balance">
              Free online courses for every learner
            </h1>
            <p className="max-w-[46ch] text-[17px] leading-normal text-upora-read sm:text-[clamp(18px,0.179vw+17.3px,20px)]">
              Browse courses by category, enrol for free and learn each course section by section in your browser.
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link to="/courses" className={cn(buttonPrimary, "group max-sm:flex-1")}>
                Browse courses
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-[3px]" aria-hidden />
              </Link>
              <Link to="/signup" className={cn(buttonSecondary, "max-sm:flex-1")}>Sign up</Link>
            </div>
            <p className="text-sm text-muted-foreground">Every course is free to join, with no payment details needed.</p>
          </div>

          <CatalogPreview className="min-h-[220px] flex-1 lg:col-span-6 lg:col-start-7" />
        </div>
      </div>
    </section>
  );
}

const frameBackground =
  "radial-gradient(90% 70% at 85% 0%, rgba(255,107,74,0.35) 0%, rgba(255,107,74,0) 60%), linear-gradient(160deg, #7657F6 0%, #5632D8 100%)";

// The catalogue as a product window on a lit frame, cut by the frame's right and bottom edges.
function CatalogPreview({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-3xl", className)} style={{ backgroundImage: frameBackground }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1.4px,transparent_1.6px)] bg-[length:22px_22px] [mask-image:linear-gradient(200deg,#000_0%,transparent_55%)]"
      />
      <div
        role="img"
        aria-label="The UPORA course catalogue: category tabs and a list of courses with their number of sections"
        className="absolute left-4 top-4 w-[calc(100%-16px)] overflow-hidden rounded-2xl bg-card text-sm shadow-[0_24px_60px_rgba(21,22,43,0.28),0_2px_6px_rgba(21,22,43,0.12)] sm:left-8 sm:top-8 sm:w-[calc(100%-4px)] lg:left-16 lg:top-16 lg:w-[calc(100%-36px)]"
      >
        <div className="flex h-11 items-center gap-3.5 bg-upora-soft px-[18px]">
          <span className="flex gap-1.5">
            <i className="size-2.5 rounded-full bg-upora-coral" />
            <i className="size-2.5 rounded-full bg-[#FFB36B]" />
            <i className="size-2.5 rounded-full bg-upora-mint" />
          </span>
          <span className="text-sm font-bold">Courses</span>
        </div>
        <div className="flex flex-col gap-3.5 px-4 pt-4 sm:pl-6 sm:pr-[76px] sm:pt-5">
          <p className="text-base font-bold">All courses</p>
          <CategoryTabs items={["All", ...previewCategories]} active="All" className="[&>span:nth-child(n+4)]:max-sm:hidden" />
          <ul className="flex flex-col">
            {previewCourses.map((c) => (
              <li key={c.title} className="flex items-center gap-3.5 border-b border-border py-[11px]">
                <CategoryGlyph category={c.category} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-semibold">
                  {c.title}
                  <small className="text-xs font-medium text-muted-foreground">{c.category}</small>
                </span>
                <span className="hidden whitespace-nowrap text-[13px] font-semibold text-muted-foreground sm:inline">
                  {c.sections} sections
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <FilterResultCard category="Programming" />
    </div>
  );
}

// A filter result that loops: finished, hold 1.8 s, then its three courses arrive 0.7 s apart.
function FilterResultCard({ category }: { category: PreviewCategory }) {
  const results = previewCourses.filter((c) => c.category === category).slice(0, 3);
  const [step, setStep] = useState(results.length);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = timers.current;
    const cycle = () => {
      setStep(results.length);
      t.push(window.setTimeout(() => setStep(0), 1800));
      results.forEach((_, i) => t.push(window.setTimeout(() => setStep(i + 1), 1800 + 700 * (i + 1))));
      t.push(window.setTimeout(cycle, 1800 + 700 * results.length + 1800));
    };
    cycle();
    return () => {
      t.forEach(clearTimeout);
      timers.current = [];
    };
  }, [paused, run, results.length]);

  return (
    <div
      className="absolute bottom-8 left-16 z-[2] hidden w-[300px] rounded-2xl bg-card px-4 pb-[18px] pt-4 shadow-[0_24px_60px_rgba(21,22,43,0.28),0_2px_6px_rgba(21,22,43,0.12)] lg:block"
      onPointerEnter={() => !paused && setRun((r) => r + 1)}
    >
      <div role="img" aria-label={`The ${category} filter shows ${results.length} courses`}>
        <div className="flex items-center gap-2 border-b border-border pb-3 text-[15px]">
          <CategoryGlyph category={category} size="sm" />
          <b>{category}</b>
          <span className="ml-auto text-[13px] text-muted-foreground">{results.length} courses</span>
        </div>
        <ul className="flex flex-col gap-2.5 pt-3">
          {results.map((c, i) => (
            <li
              key={c.title}
              className={cn(
                "text-sm font-semibold transition-[opacity,transform] duration-300 motion-reduce:translate-y-0 motion-reduce:opacity-100",
                i < step ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0",
              )}
            >
              {c.title}
              <span className="block text-xs font-medium text-muted-foreground">{c.sections} sections</span>
            </li>
          ))}
        </ul>
      </div>
      <LoopPauseButton paused={paused} onToggle={() => setPaused((p) => !p)} label="the filter animation" className="bottom-3 right-3" />
    </div>
  );
}
