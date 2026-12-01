import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import type { CourseSummary } from "@shared/api.types";
import { CourseCover } from "./CourseCover";

// One published course. The whole card links to its public details page.
export function CourseCard({ course }: { course: CourseSummary }) {
  const { id, title, imageUrl, category, instructor, sectionCount } = course;
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = imageUrl && !imageFailed;

  return (
    <Link
      to={`/courses/${id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card no-underline transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-upora-violet/45 hover:shadow-[0_14px_32px_rgba(21,22,43,0.08)] sm:rounded-3xl"
    >
      <div className="aspect-video max-w-full overflow-hidden sm:max-lg:aspect-[2/1]">
        {showImage ? (
          <img
            src={imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <CourseCover category={category?.name} seed={id} className="size-full transition-transform duration-300 group-hover:scale-[1.03]" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3 pb-3.5 sm:gap-2 sm:p-5 sm:pb-[22px]">
        {category && <p className="text-[13px] font-semibold text-muted-foreground">{category.name}</p>}
        <h3 className="min-h-[2.6em] text-[15px] font-bold leading-[1.3] tracking-[-0.01em] sm:text-[clamp(18px,0.179vw+17.3px,20px)]">
          {title}
        </h3>
        <p className="text-[13px] text-muted-foreground sm:text-sm">
          {instructor.fullName} · {sectionCount} {sectionCount === 1 ? "section" : "sections"}
        </p>
        <span className="mt-auto hidden items-center gap-2 pt-3 text-[15px] font-semibold text-upora-violet-700 lg:inline-flex">
          View course
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-[3px]" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
