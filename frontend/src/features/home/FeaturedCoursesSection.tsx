import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import type { CourseSummary } from "@shared/api.types";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonSecondary, drawnLink, pageWrap, screenSection, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { cn } from "@/lib/utils";
import { CourseCard } from "@/features/courses/CourseCard";
import { fetchPublishedCourses } from "@/features/courses/courses.api";

const FEATURED_COUNT = 4;

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; courses: CourseSummary[] };

// The newest published courses from GET /courses.
export function FeaturedCoursesSection() {
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(() => {
    let cancelled = false;
    setState({ status: "loading" });
    fetchPublishedCourses()
      .then((courses) => {
        if (cancelled) return;
        const newest = [...courses]
          .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
          .slice(0, FEATURED_COUNT);
        setState({ status: "ready", courses: newest });
      })
      .catch((err: unknown) => {
        if (!cancelled) setState({ status: "error", message: err instanceof Error ? err.message : "Request failed" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => load(), [load]);

  return (
    <section id="courses" aria-labelledby="courses-title" className={screenSection}>
      <div className={pageWrap}>
        <div className="mb-8 flex flex-col items-start gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="flex flex-col gap-4">
            <h2 id="courses-title" className={sectionTitle}>Featured courses</h2>
            <p className={sectionIntro}>The newest courses published on UPORA.</p>
          </div>
          <Link to="/courses" className={cn(drawnLink, "group inline-flex items-center gap-2 whitespace-nowrap pb-1 font-semibold text-upora-violet-700")}>
            Browse all courses
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-[3px]" aria-hidden />
          </Link>
        </div>

        {state.status === "loading" && (
          <ul aria-busy="true" aria-label="Loading courses" className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {Array.from({ length: FEATURED_COUNT }, (_, i) => (
              <li key={i} className="overflow-hidden rounded-2xl border border-border bg-card sm:rounded-3xl">
                <Skeleton className="aspect-video rounded-none sm:max-lg:aspect-[2/1]" />
                <div className="flex flex-col gap-3 p-3 sm:p-5">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </li>
            ))}
          </ul>
        )}

        {state.status === "error" && (
          <div role="alert" className="flex flex-col items-start gap-4 rounded-3xl border border-border bg-card p-6 sm:p-8">
            <p className="text-lg font-bold">Courses could not be loaded</p>
            <p className="text-upora-read">Check your connection or try again in a moment. ({state.message})</p>
            <button type="button" onClick={() => load()} className={buttonSecondary}>Try again</button>
          </div>
        )}

        {state.status === "ready" && state.courses.length === 0 && (
          <div className="flex flex-col items-start gap-2 rounded-3xl border border-border bg-card p-6 sm:p-8">
            <p className="text-lg font-bold">No courses are published yet</p>
            <p className="text-upora-read">New courses appear here as soon as an instructor publishes them.</p>
          </div>
        )}

        {state.status === "ready" && state.courses.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {state.courses.map((course) => (
              <li key={course.id}>
                <CourseCard course={course} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
