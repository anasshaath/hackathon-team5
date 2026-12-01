import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { buttonPrimary, drawnLink, sectionTitle } from "@/components/layout/page-layout";
import { cn } from "@/lib/utils";

// The closing call to action on the navy footer: the brand line, one sentence and the sign-up button.
export function CallToAction() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h2 id="cta-title" className={sectionTitle}>Learning, unlocked.</h2>
        <p className="max-w-[46ch] text-[clamp(18px,0.179vw+17.3px,20px)] leading-normal text-upora-on-dark-2">
          Create a free student account to enrol in courses and learn in your browser.
        </p>
      </div>
      <Link
        to="/signup"
        className={cn(buttonPrimary, "group mt-2 h-14 w-full justify-between px-10 text-lg sm:h-[72px] sm:text-xl focus-visible:outline-upora-mint")}
      >
        Sign up
        <ArrowRight className="size-[22px] transition-transform duration-200 group-hover:translate-x-[3px]" aria-hidden />
      </Link>
      <p className="text-upora-on-dark-2">
        Already have an account?{" "}
        <Link to="/login" className={cn(drawnLink, "font-semibold text-upora-on-dark")}>Log in</Link>
      </p>
    </div>
  );
}
