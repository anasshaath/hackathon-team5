import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const controlClass =
  "w-full rounded-[10px] border-[1.5px] border-foreground/30 bg-card px-4 py-2.5 text-base font-medium hover:border-foreground focus-visible:border-upora-violet focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-upora-violet aria-[invalid=true]:border-upora-coral-700";

type AdminFieldProps = {
  label: string;
  error?: string;
  hint?: string;
  /** Receives the attributes that connect the control to its label, hint and error. */
  children: (control: { id: string; "aria-invalid"?: true; "aria-describedby"?: string; className: string }) => ReactNode;
};

export function AdminField({ label, error, hint, children }: AdminFieldProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": note ? `${id}-note` : undefined,
        className: controlClass,
      })}
      {note && (
        <p id={`${id}-note`} className={cn("text-sm", error ? "font-semibold text-upora-coral-700" : "text-muted-foreground")}>
          {note}
        </p>
      )}
    </div>
  );
}
