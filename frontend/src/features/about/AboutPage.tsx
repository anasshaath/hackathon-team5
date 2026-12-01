/*
  About Us page (route "/about"): the hub diagram from the old home section, what the team believes,
  how UPORA works, and the team. One section per screen, then the closing call to action and footer.
*/
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { pageWrap, screenSection, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { usePageMeta } from "@/components/layout/usePageMeta";
import { AboutSection } from "@/features/home/AboutSection";
import { CallToAction } from "@/features/home/CallToAction";
import { TeamSection } from "./TeamSection";

// PLACEHOLDER COPY: drawn from design.md (brand values) and the product scope in AGENTS.md.
// Replace with the team's real story, numbers and contact details.
const values = [
  { name: "Access to learning", text: "Courses are free to take, and anyone can browse the catalogue without an account." },
  { name: "Continuous growth", text: "Learn one section at a time and pick up right where you left off." },
  { name: "Clarity and simplicity", text: "A clear catalogue, plain course pages and nothing you do not need." },
  { name: "Progress and achievement", text: "Mark each section complete and see your progress on every course." },
  { name: "Creativity and curiosity", text: "Instructors from different fields share what they know, so there is always something new to try." },
];

const steps = [
  { name: "Browse", text: "Explore published courses by category. No account needed." },
  { name: "Enrol", text: "Create a free student account and enrol in a course in one click." },
  { name: "Learn", text: "Read each section in your browser, mark it complete and continue where you stopped." },
];

const cardTitle = "text-[clamp(18px,0.179vw+17.3px,20px)] font-bold leading-[1.3] tracking-[-0.01em]";

export function AboutPage() {
  usePageMeta("About Us · UPORA");
  return (
    <>
      <SiteHeader />
      <main id="main">
        <AboutSection as="h1" />

        <section id="values" aria-labelledby="values-title" className={screenSection}>
          <div className={`${pageWrap} grid grid-cols-12 items-start gap-6`}>
            <div className="col-span-12 flex flex-col gap-4 lg:col-span-5">
              <h2 id="values-title" className={sectionTitle}>What we believe</h2>
              <p className={sectionIntro}>UPORA exists to make learning open, clear and encouraging, whatever you want to learn.</p>
            </div>
            <ul className="col-span-12 flex flex-col lg:col-span-6 lg:col-start-7">
              {values.map((v) => (
                <li key={v.name} className="border-b border-border py-3 first:pt-0 sm:py-6">
                  <p className={`${cardTitle} mb-0.5`}>{v.name}</p>
                  <p className="leading-relaxed text-upora-read">{v.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how" aria-labelledby="how-title" className={screenSection}>
          <div className={pageWrap}>
            <div className="mb-8 flex flex-col gap-4 sm:mb-12">
              <h2 id="how-title" className={sectionTitle}>How UPORA works</h2>
              <p className={sectionIntro}>From finding a course to finishing it, in three steps.</p>
            </div>
            <ol className="grid gap-3 sm:gap-6 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.name} className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5 sm:gap-3 sm:rounded-3xl sm:p-6">
                  <span
                    aria-hidden
                    className="mb-1 grid size-9 place-items-center rounded-full bg-upora-violet-50 text-base font-extrabold text-upora-violet-700 sm:mb-3 sm:size-11 sm:text-lg"
                  >
                    {i + 1}
                  </span>
                  <h3 className={cardTitle}>{s.name}</h3>
                  <p className="leading-relaxed text-upora-read">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <TeamSection />
      </main>
      <SiteFooter fullScreen labelledBy="cta-title">
        <CallToAction />
      </SiteFooter>
    </>
  );
}
