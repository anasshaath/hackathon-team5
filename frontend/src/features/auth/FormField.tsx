import { useId, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
}

export function FormField({ label, error, hint, optional, type = "text", className, ...input }: FormFieldProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {optional && <span className="font-medium text-muted-foreground"> (optional)</span>}
      </label>
      <div className="relative">
        <input
          {...input}
          id={id}
          type={isPassword && shown ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-12 w-full rounded-[10px] border-[1.5px] bg-card px-4 text-base font-medium transition-colors hover:border-foreground focus-visible:border-upora-violet focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-upora-violet",
            error ? "border-upora-coral-700" : "border-foreground/30",
            isPassword && "pr-[72px]",
            className,
          )}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-pressed={shown}
            className="absolute right-2 top-1/2 h-8 -translate-y-1/2 rounded-lg px-2.5 text-sm font-semibold text-upora-violet-700 hover:bg-upora-violet-50"
          >
            {shown ? "Hide" : "Show"}
            <span className="sr-only"> password</span>
          </button>
        )}
      </div>
      {hint && !error && <p id={`${id}-hint`} className="text-[13px] text-muted-foreground">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-sm font-semibold text-upora-coral-700">{error}</p>}
    </div>
  );
}
