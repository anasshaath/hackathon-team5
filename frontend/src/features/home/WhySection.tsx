import { useEffect, useState, type ComponentType } from "react";
import { CircleCheck, FileText } from "lucide-react";
import { pageWrap, screenSection, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { cn } from "@/lib/utils";
import { CategoryGlyph, CategoryTabs } from "./CategoryGlyph";
import { previewCategories, previewCourses, previewSections } from "./preview-content";

// The features in the agreed scope (AGENTS.md): category browsing, free enrolment,
// PDF sections, and progress with Continue. Search and levels are not in this version.
const features: { title: string; text: string; Visual: ComponentType<{ run: number }> }[] = [
  {
    title: "Filters courses by category",
    text: "Pick a category to see only the courses you care about.",
    Visual: FilterFragment,
  },
  {
    title: "Enrols you for free",
    text: "Every course is free. Sign up as a student and enrol in one click.",
    Visual: EnrolFragment,
  },
  {
    title: "Opens each section as a PDF",
    text: "Instructors publish courses as ordered PDF sections you read in the browser.",
    Visual: SectionsFragment,
  },
  {
    title: "Tracks your progress",
    text: "Mark sections complete, watch your progress bar and continue where you stopped.",
    Visual: ProgressFragment,
  },
];

export function WhySection() {
  return (
    <section id="why" aria-labelledby="why-title" className={screenSection}>
      <div className={pageWrap}>
        <div className="mb-8 flex flex-col gap-4 sm:mb-12">
          <h2 id="why-title" className={sectionTitle}>Learn at your own pace, for free</h2>
          <p className={sectionIntro}>Pick a course, enrol in one click and work through it one section at a time.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ title, text, Visual }: (typeof features)[number]) {
  const [run, setRun] = useState(0);
  return (
    <article
      onPointerEnter={() => setRun((r) => r + 1)}
      className="grid grid-cols-1 gap-4 rounded-3xl border border-border bg-card p-4 sm:p-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:max-xl:gap-4 lg:max-xl:p-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-6"
    >
      <div className="flex flex-col gap-2 xl:pl-2 xl:pt-2">
        <h3 className="text-[clamp(18px,0.179vw+17.3px,20px)] font-bold leading-[1.3] tracking-[-0.01em] lg:max-xl:text-lg">{title}</h3>
        <p className="leading-relaxed text-upora-read lg:max-xl:leading-normal">{text}</p>
      </div>
      <div className="flex h-[188px] items-center overflow-hidden rounded-2xl bg-upora-soft p-4 sm:h-[168px] lg:max-xl:h-[160px] lg:max-xl:p-3 xl:h-[184px]">
        <Visual run={run} />
      </div>
    </article>
  );
}

const row = "flex items-center gap-2.5 rounded-[10px] bg-card px-2.5 py-2 text-[13px] font-semibold";

function FilterFragment() {
  const active = "Programming";
  const list = previewCourses.filter((c) => c.category === active).slice(0, 2);
  return (
    <div role="img" aria-label={`The ${active} filter shows ${list.length} courses`} className="flex w-full flex-col gap-2.5">
      <CategoryTabs items={previewCategories} active={active} className="gap-3.5 px-1 [&>span:nth-child(n+4)]:max-xl:hidden" />
      <ul className="flex flex-col gap-2">
        {list.map((c) => (
          <li key={c.title} className={row}>
            <CategoryGlyph category={c.category} size="sm" />
            <span className="truncate">{c.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Replays "enrolling" each time the pointer enters the card; at rest it shows the enrolled state.
function EnrolFragment({ run }: { run: number }) {
  const [enrolled, setEnrolled] = useState(true);
  useEffect(() => {
    if (run === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setEnrolled(false);
    const id = window.setTimeout(() => setEnrolled(true), 700);
    return () => clearTimeout(id);
  }, [run]);
  const course = previewCourses[0];
  return (
    <div role="img" aria-label={`${course.title}: free, enrolled`} className="flex w-full flex-col gap-2.5">
      <div className={cn(row, "py-3")}>
        <CategoryGlyph category={course.category} size="sm" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate">{course.title}</span>
          <span className="text-xs font-medium text-muted-foreground">{course.sections} sections · Free</span>
        </span>
      </div>
      <div
        className={cn(
          "flex items-center gap-2 self-start rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors duration-300",
          enrolled ? "bg-upora-mint-50 text-upora-mint-700" : "bg-card text-muted-foreground",
        )}
      >
        <CircleCheck className={cn("size-4 transition-opacity duration-300", enrolled ? "opacity-100" : "opacity-0")} aria-hidden />
        {enrolled ? "Enrolled" : "Enrolling"}
      </div>
    </div>
  );
}

function SectionsFragment() {
  return (
    <div role="img" aria-label="A course made of three PDF sections in order" className="flex w-full flex-col gap-2">
      {previewSections.map((s, i) => (
        <div key={s} className={row}>
          <span className="grid size-6 flex-none place-items-center rounded-md bg-upora-violet-50 text-xs font-bold text-upora-violet-700">{i + 1}</span>
          <span className="flex-1 truncate">{s}</span>
          <FileText className="size-4 flex-none text-upora-coral-700" aria-hidden />
        </div>
      ))}
    </div>
  );
}

// Fills the bar again each time the pointer enters the card.
function ProgressFragment({ run }: { run: number }) {
  const [filled, setFilled] = useState(true);
  useEffect(() => {
    if (run === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setFilled(false);
    const id = window.setTimeout(() => setFilled(true), 60);
    return () => clearTimeout(id);
  }, [run]);
  const course = previewCourses[1];
  return (
    <div role="img" aria-label={`${course.title}: 3 of 5 sections complete, 60 percent`} className="flex w-full flex-col gap-3 rounded-[10px] bg-card p-3.5">
      <div className="flex items-center gap-2.5 text-[13px] font-semibold">
        <CategoryGlyph category={course.category} size="sm" />
        <span className="flex-1 truncate">{course.title}</span>
        <span>60%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-upora-soft">
        <div
          className={cn("h-full rounded-full bg-upora-violet transition-[width] duration-700 ease-out", filled ? "w-3/5" : "w-0")}
        />
      </div>
      <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
        <span>3 of 5 sections</span>
        <span className="font-semibold text-upora-violet-700">Continue: section 4</span>
      </div>
    </div>
  );
}
