import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { buttonSecondary, drawnLink, pageWrap } from "./page-layout";
import { cn } from "@/lib/utils";

const links = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/#about" },
  { label: "Courses", to: "/courses" },
];

// The public site header: fixed, opaque, one hairline under it.
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle("overflow-hidden", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="nav fixed inset-x-0 top-0 z-10 h-14 border-b border-border bg-background sm:h-[72px]">
      <div className={cn(pageWrap, "grid h-full grid-cols-[1fr_auto] items-center gap-6 lg:grid-cols-[1fr_auto_1fr]")}>
        <a
          href="#main"
          className="absolute left-0 top-2 size-px overflow-hidden rounded-lg bg-card px-3 py-2 font-semibold [clip-path:inset(50%)] focus:size-auto focus:[clip-path:none]"
        >
          Skip to content
        </a>
        <Link to="/" aria-label="UPORA home" className="justify-self-start rounded-lg">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {links.map((l) => {
            const current = l.to === pathname;
            return (
              <Link
                key={l.label}
                to={l.to}
                aria-current={current ? "page" : undefined}
                className={cn(
                  drawnLink,
                  "whitespace-nowrap py-1.5 text-[15px] font-medium",
                  current && "bg-[linear-gradient(var(--color-upora-violet),var(--color-upora-violet))] bg-[length:100%_2px]",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 justify-self-end lg:gap-6">
          <Link to="/login" className={cn(drawnLink, "hidden whitespace-nowrap py-1.5 text-[15px] font-medium lg:inline")}>
            Log in
          </Link>
          <Link to="/signup" className={buttonSecondary}>Sign up</Link>
          <button
            type="button"
            className={cn(buttonSecondary, "w-11 px-0 lg:hidden")}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-[18px]" aria-hidden /> : <Menu className="size-[18px]" aria-hidden />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        onClick={() => setOpen(false)}
        className="fixed inset-x-0 bottom-0 top-14 z-[9] bg-background pt-4 sm:top-[72px] lg:hidden"
      >
        <nav aria-label="Mobile" className={cn(pageWrap, "flex flex-col")}>
          {[...links, { label: "Log in", to: "/login" }].map((l) => (
            <Link key={l.label} to={l.to} className="flex h-14 items-center border-b border-border text-xl font-semibold">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
