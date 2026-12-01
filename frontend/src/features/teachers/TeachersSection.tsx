import { Avatar } from "@/components/Avatar";
import { pageWrap, screenSection, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { demoTeachers } from "./teachers.data";

// Instructors who teach on UPORA, shown under the featured courses. Uses demo data for now (see teachers.data.ts).
export function TeachersSection() {
  return (
    <section id="teachers" aria-labelledby="teachers-title" className={screenSection}>
      <div className={pageWrap}>
        <div className="mb-8 flex flex-col gap-4 sm:mb-12">
          <h2 id="teachers-title" className={sectionTitle}>Meet our teachers</h2>
          <p className={sectionIntro}>Every UPORA course is designed and taught by an instructor who works in the field.</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {demoTeachers.map((teacher) => (
            <li key={teacher.id}>
              <article className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:gap-4 sm:rounded-3xl sm:p-5">
                <Avatar
                  name={teacher.fullName}
                  imageUrl={teacher.avatarUrl}
                  seed={teacher.id}
                  className="size-14 text-xl sm:size-[72px] sm:text-2xl"
                />
                <div className="flex flex-1 flex-col gap-2">
                  <h3 className="text-[15px] font-bold leading-snug tracking-[-0.01em] sm:text-[clamp(18px,0.179vw+17.3px,20px)]">
                    {teacher.fullName}
                  </h3>
                  <p className="text-[13px] font-semibold text-upora-violet-700">{teacher.headline}</p>
                  {teacher.bio && <p className="hidden text-sm leading-relaxed text-upora-read sm:block">{teacher.bio}</p>}
                  <p className="mt-auto pt-2 text-sm text-muted-foreground">{teacher.courseCount} courses</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
