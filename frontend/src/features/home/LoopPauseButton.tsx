import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

// The pause disc every looping picture on the home page carries.
export function LoopPauseButton({ paused, onToggle, label, className }: {
  paused: boolean;
  onToggle: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={paused ? `Play ${label}` : `Pause ${label}`}
      className={cn(
        "absolute grid size-7 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground transition-transform duration-200 hover:scale-105 motion-reduce:hidden",
        className,
      )}
    >
      {paused ? <Play className="size-3 fill-current" aria-hidden /> : <Pause className="size-3 fill-current" aria-hidden />}
    </button>
  );
}
