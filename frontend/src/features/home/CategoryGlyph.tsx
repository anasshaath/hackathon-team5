import { Briefcase, ChartColumn, Code, PenTool } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreviewCategory } from "./preview-content";

const looks: Record<PreviewCategory, { Icon: typeof Code; className: string }> = {
  Programming: { Icon: Code, className: "bg-upora-navy text-upora-mint" },
  Design: { Icon: PenTool, className: "bg-upora-violet-50 text-upora-violet-700" },
  Data: { Icon: ChartColumn, className: "bg-upora-mint-50 text-upora-mint-700" },
  Business: { Icon: Briefcase, className: "bg-upora-coral-50 text-upora-coral-700" },
};

// A small square tile with a category's icon, used in the product pictures.
export function CategoryGlyph({ category, size = "md" }: { category: PreviewCategory; size?: "sm" | "md" }) {
  const { Icon, className } = looks[category];
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid flex-none place-items-center",
        size === "md" ? "size-9 rounded-[10px]" : "size-7 rounded-lg",
        className,
      )}
    >
      <Icon className="size-[55%]" strokeWidth={1.8} />
    </span>
  );
}

// Category tabs, as the catalogue shows them.
export function CategoryTabs({ items, active, className }: { items: string[]; active: string; className?: string }) {
  return (
    <div className={cn("flex flex-nowrap gap-[18px]", className)}>
      {items.map((c) => (
        <span
          key={c}
          className={cn(
            "relative whitespace-nowrap pb-2 pt-1 text-[13px] font-semibold",
            c === active
              ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-sm after:bg-upora-violet"
              : "text-muted-foreground",
          )}
        >
          {c}
        </span>
      ))}
    </div>
  );
}
