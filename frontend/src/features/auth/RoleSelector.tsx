import { useId } from "react";
import { BookOpen, Presentation } from "lucide-react";
import { cn } from "@/lib/utils";

/** The two kinds of account people choose between on the login and sign up pages (admins just log in). */
export type AccountKind = "student" | "instructor";

const options = [
  { value: "student", label: "Student", hint: "Take courses", Icon: BookOpen },
  { value: "instructor", label: "Instructor", hint: "Teach courses", Icon: Presentation },
] as const;

export function RoleSelector({ value, onChange, legend }: { value: AccountKind; onChange: (kind: AccountKind) => void; legend: string }) {
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="grid grid-cols-2 gap-3">
        {options.map(({ value: option, label, hint, Icon }) => (
          <label key={option} className="relative block cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex h-full items-center gap-3 rounded-[10px] border-[1.5px] border-foreground/30 bg-card px-4 py-3 transition-colors",
                "hover:border-foreground peer-checked:border-upora-violet peer-checked:bg-upora-violet-50",
                "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-upora-violet",
              )}
            >
              <Icon className="size-5 flex-none text-upora-violet-700" aria-hidden />
              <span className="flex flex-col leading-tight">
                <span className="font-bold">{label}</span>
                <span className="text-[13px] text-muted-foreground">{hint}</span>
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
