import { Avatar } from "@/components/Avatar";
import { pageWrap, screenSection, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import type { CoursesResponse, InstructorPublic } from '@shared/api.types';
import { useResource } from '@/lib/useResource';
import { RequestState } from '@/components/RequestState';

// Only public instructor information from published course responses.
export function TeachersSection() {
  const request = useResource<CoursesResponse>('/courses');
  const instructors = new Map<number, InstructorPublic & { courseCount: number }>();
  for (const course of request.data?.data.courses ?? []) {
    const previous = instructors.get(course.instructor.id);
    instructors.set(course.instructor.id, { ...course.instructor, courseCount: (previous?.courseCount ?? 0) + 1 });
  }
  return (
    <section id="teachers" aria-labelledby="teachers-title" className={screenSection}>
      <div className={pageWrap}>
        <div className="mb-8 flex flex-col gap-4 sm:mb-12">
          <h2 id="teachers-title" className={sectionTitle}>Meet our teachers</h2>
          <p className={sectionIntro}>Meet the instructors behind our published courses.</p>
        </div>
        <RequestState {...request} />
        {request.data && instructors.size === 0 && <p>Instructors will appear here when their first course is published.</p>}
        <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {[...instructors.values()].slice(0, 4).map((teacher) => (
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
                  {teacher.bio && <p className="hidden text-sm leading-relaxed text-upora-read sm:block">{teacher.bio}</p>}
                  <p className="mt-auto pt-2 text-sm text-muted-foreground">{teacher.courseCount} published {teacher.courseCount === 1 ? 'course' : 'courses'}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
