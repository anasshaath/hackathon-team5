import type { ReactNode } from "react";
import { Link } from "react-router";
import { Logo } from "./Logo";
import { drawnLink, pageWrap } from "./page-layout";
import { cn } from "@/lib/utils";

const columns = [
  {
    title: "Platform",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Courses", to: "/courses" },
      { label: "Teachers", to: "/#teachers" },
    ],
  },
  { title: "Account", links: [{ label: "Log in", to: "/login" }, { label: "Sign up", to: "/signup" }] },
];

type SiteFooterProps = {
  /** Optional closing content shown above the links, e.g. the home page's call to action. */
  children?: ReactNode;
  /** true makes the footer exactly one screen tall (used by the home page). */
  fullScreen?: boolean;
  labelledBy?: string;
};

// The public footer on navy: brand, link columns and the legal line.
export function SiteFooter({ children, fullScreen = false, labelledBy }: SiteFooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer
      aria-labelledby={labelledBy}
      className={cn(
        "closing bg-upora-navy text-upora-on-dark",
        fullScreen ? "flex min-h-[100lvh] flex-col pt-24 pb-12 sm:min-h-svh sm:pt-[120px] sm:pb-[72px]" : "py-16",
      )}
    >
      <div className={cn(pageWrap, "flex flex-1 flex-col justify-between gap-8 sm:gap-16")}>
        {children}
        <div className="grid grid-cols-12 items-end gap-6">
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-7">
            <Logo tone="light" size="lg" lazy />
            <p className="text-upora-on-dark-2">A modern learning management system built for everyone.</p>
          </div>
          <nav aria-label="Footer" className="col-span-12 grid grid-cols-2 gap-6 lg:col-span-4 lg:col-start-9">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="mb-3 text-[13px] font-semibold text-upora-on-dark-2">{col.title}</p>
                <ul className="flex flex-col gap-2">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className={cn(drawnLink, "font-medium text-upora-on-dark")}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <p className="col-span-12 text-sm text-upora-on-dark-2">© {year} UPORA</p>
        </div>
      </div>
    </footer>
  );
}
