import symbol from "@/assets/upora-symbol.svg";
import { cn } from "@/lib/utils";

type LogoProps = {
  /** "dark" on light grounds, "light" on the navy footer. */
  tone?: "dark" | "light";
  size?: "md" | "lg";
  lazy?: boolean;
};

// The UPORA symbol (cropped from upora-logo.svg) with the wordmark set in Plus Jakarta Sans.
export function Logo({ tone = "dark", size = "md", lazy = false }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center", size === "lg" ? "gap-4" : "gap-2.5")}>
      <img
        src={symbol}
        alt=""
        width={34}
        height={33}
        loading={lazy ? "lazy" : undefined}
        className={cn("h-auto flex-none", size === "lg" ? "w-[clamp(56px,4vw+28px,88px)]" : "w-7 sm:w-[34px]")}
      />
      <span
        className={cn(
          "font-extrabold leading-none",
          size === "lg"
            ? "text-[clamp(48px,4.5vw+16px,112px)] tracking-[-0.045em]"
            : "text-xl tracking-[-0.02em] sm:text-[22px]",
          tone === "light" ? "text-upora-on-dark" : "text-foreground",
        )}
      >
        UPORA
      </span>
    </span>
  );
}
