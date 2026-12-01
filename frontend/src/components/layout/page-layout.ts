// Shared layout classes for full-width public pages.

/** The page column: 1280px wide at most, 24/48/80px side margins on phone/tablet/desktop. */
export const pageWrap =
  "wrap relative mx-auto w-[calc(100%-48px)] max-w-[1280px] sm:w-[calc(100%-96px)] lg:w-[calc(100%-160px)]";

/** One section per screen: at least one screen tall (it grows on short screens instead of overlapping the next one). */
export const screenSection =
  "section relative min-h-[100lvh] pt-24 pb-12 sm:min-h-svh sm:pt-[120px] sm:pb-[72px]";

/** Section heading (h2). */
export const sectionTitle =
  "text-[clamp(30px,1.607vw+24.86px,48px)] font-bold leading-[1.1] tracking-[-0.03em] text-balance";

/** One line or two under a section heading. */
export const sectionIntro = "max-w-[62ch] leading-[1.65] text-upora-read";

/** The one button pair: primary (violet) and secondary (outline), pill-shaped. */
export const buttonBase =
  "inline-flex h-11 items-center justify-center gap-2.5 whitespace-nowrap rounded-full border-[1.5px] px-6 text-base font-semibold transition-[transform,background-color,border-color] duration-200 hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-upora-violet";
export const buttonPrimary = `${buttonBase} border-transparent bg-primary text-primary-foreground hover:bg-upora-violet-600`;
export const buttonSecondary = `${buttonBase} border-foreground/30 bg-transparent text-foreground hover:border-foreground hover:bg-foreground/5`;

/** A text link whose underline draws in on hover. */
export const drawnLink =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1.5px] bg-left-bottom bg-no-repeat no-underline transition-[background-size] duration-300 hover:bg-[length:100%_1.5px]";
