import artwork from "../../../../upora-logo.svg?no-inline";
import { cn } from "@/lib/utils";

type LogoProps = {
  tone?: "dark" | "light";
  size?: "md" | "lg";
};

export function Logo({ tone = "dark", size = "md" }: LogoProps) {
  return (
    <svg
      role="img"
      aria-label="UPORA — Learning, Unlocked."
      viewBox="60 25 700 220"
      className={cn(
        "block h-auto max-w-full",
        size === "lg" ? "w-64 sm:w-80" : "w-28 sm:w-36",
        tone === "light" ? "text-upora-on-dark" : "text-foreground",
      )}
    >
      <use href={artwork + "#upora-lockup"} />
    </svg>
  );
}
