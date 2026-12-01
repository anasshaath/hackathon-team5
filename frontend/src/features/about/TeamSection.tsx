import { Avatar } from "@/components/Avatar";
import { pageWrap, screenSection, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { team } from "./team.data";

export function TeamSection() {
  return (
    <section id="team" aria-labelledby="team-title" className={screenSection}>
      <div className={pageWrap}>
        <div className="mb-8 flex flex-col gap-4 sm:mb-12">
          <h2 id="team-title" className={sectionTitle}>The team behind UPORA</h2>
          <p className={sectionIntro}>UPORA was designed and built by a team of six.</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {team.map((member, i) => (
            <li
              key={member.name}
              className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-4 sm:rounded-3xl sm:p-5"
            >
              <Avatar name={member.name} seed={i} className="size-[52px] text-lg sm:size-16 sm:text-[22px]" />
              <p className="text-[15px] font-bold leading-snug tracking-[-0.01em] sm:text-[clamp(18px,0.179vw+17.3px,20px)]">
                {member.name}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
