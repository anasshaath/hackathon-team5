import { cn } from "@/lib/utils";

const tones = [
  "bg-upora-violet-50 text-upora-violet-700",
  "bg-upora-coral-50 text-upora-coral-700",
  "bg-upora-mint-50 text-upora-mint-700",
  "bg-upora-navy text-upora-mint",
];

function initials(name: string) {
  return name
    .replace(/^(dr|prof)\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/** A rounded tile with a person's photo, or their initials when there is none. `seed` picks the colour. */
export function Avatar({ name, imageUrl, seed, className }: { name: string; imageUrl?: string | null; seed: number; className?: string }) {
  const base = "flex-none rounded-2xl object-cover";
  if (imageUrl) return <img src={imageUrl} alt="" loading="lazy" className={cn(base, className)} />;
  return (
    <span
      aria-hidden
      className={cn(base, "grid place-items-center font-extrabold tracking-[-0.02em]", tones[seed % tones.length], className)}
    >
      {initials(name)}
    </span>
  );
}
