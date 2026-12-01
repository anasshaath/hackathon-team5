import type { ReactNode } from "react";
import symbol from "@/assets/upora-symbol.svg";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { pageWrap, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { usePageMeta } from "@/components/layout/usePageMeta";
import { cn } from "@/lib/utils";

const points = [
  "Browse every course without an account",
  "Enrol for free in one click",
  "Pick up right where you stopped",
];

type AuthShellProps = {
  /** Browser tab title. */
  pageTitle: string;
  title: string;
  intro: string;
  children: ReactNode;
  footer: ReactNode;
};

// Header, then two columns on desktop: the form on the left and a brand panel on the right.
export function AuthShell({ pageTitle, title, intro, children, footer }: AuthShellProps) {
  usePageMeta(pageTitle);
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-svh pb-12 pt-24 sm:pb-16 sm:pt-[120px]">
        <div className={cn(pageWrap, "grid grid-cols-12 items-start gap-6")}>
          <section aria-labelledby="auth-title" className="col-span-12 flex max-w-[560px] flex-col gap-4 lg:col-span-5">
            <h1 id="auth-title" className={sectionTitle}>{title}</h1>
            <p className={sectionIntro}>{intro}</p>
            {children}
            <p className="text-upora-read">{footer}</p>
          </section>
          <aside
            aria-hidden
            className="relative sticky top-[104px] col-span-5 col-start-8 hidden min-h-[440px] flex-col gap-5 overflow-hidden rounded-3xl bg-[radial-gradient(90%_70%_at_85%_0%,rgba(255,107,74,0.35)_0%,transparent_60%),radial-gradient(80%_70%_at_0%_100%,rgba(118,87,246,0.55)_0%,transparent_65%)] bg-upora-navy px-8 py-12 text-upora-on-dark lg:flex"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,248,241,0.12)_1.3px,transparent_1.5px)] bg-[length:20px_20px]" />
            <img src={symbol} alt="" width={72} height={70} className="relative h-auto w-[72px]" />
            <p className="relative text-[clamp(30px,1.607vw+24.86px,48px)] font-bold leading-[1.1] tracking-[-0.03em]">
              Learning, unlocked.
            </p>
            <ul className="relative mt-auto flex flex-col gap-3 text-upora-on-dark-2">
              {points.map((p) => (
                <li key={p} className="flex items-baseline gap-2.5">
                  <span className="size-2 flex-none rounded-full bg-upora-mint" />
                  {p}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
    </>
  );
}
