import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/app/providers/AuthProvider";
import { buttonPrimary, drawnLink } from "@/components/layout/page-layout";
import { ApiRequestError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { AuthShell } from "./AuthShell";
import { FormField } from "./FormField";
import { RoleSelector, type AccountKind } from "./RoleSelector";
import { RoleMismatchError } from "./auth.errors";
import { homeForRole } from "./auth.routes";
import { fieldsFromApi, validateLogin, type FieldErrors } from "./auth.validation";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<AccountKind>("student");
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Move focus to the first invalid field after a failed submit.
  useEffect(() => {
    if (Object.keys(errors).length) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const set = (key: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const user = await login({ email: values.email.trim(), password: values.password }, kind);
      navigate(homeForRole(user.role), { replace: true });
    } catch (error) {
      if (error instanceof RoleMismatchError) {
        const actual = error.actual === "instructor" ? "an instructor" : "a student";
        const other = error.actual === "instructor" ? "Instructor" : "Student";
        setFormError(`This is ${actual} account. Choose “${other}” above and log in again.`);
      } else if (error instanceof ApiRequestError && error.code === "VALIDATION_ERROR") {
        setErrors(fieldsFromApi(error.fields));
        setFormError("Please check your details.");
      } else if (error instanceof ApiRequestError && (error.status === 401 || error.code === "INVALID_CREDENTIALS")) {
        setFormError("Invalid email or password.");
      } else if (error instanceof ApiRequestError) {
        setFormError("Something went wrong on our side. Please try again.");
      } else {
        setFormError("We can’t reach UPORA right now. Check your connection and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      pageTitle="Log in · UPORA"
      title="Log in"
      intro="Welcome back. Choose how you use UPORA, then log in."
      footer={
        <>
          New to UPORA?{" "}
          <Link to="/signup" className={cn(drawnLink, "font-semibold text-upora-violet-700")}>Create an account</Link>
        </>
      }
    >
      <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-4 flex flex-col gap-4">
        {formError && (
          <p role="alert" className="rounded-[10px] border border-upora-coral-700 bg-upora-coral-50 px-4 py-3 font-semibold text-upora-coral-700">
            {formError}
          </p>
        )}
        <RoleSelector legend="I am a" value={kind} onChange={setKind} />
        <FormField label="Email" type="email" name="email" autoComplete="email" inputMode="email"
          value={values.email} onChange={set("email")} error={errors.email} />
        <FormField label="Password" type="password" name="password" autoComplete="current-password"
          value={values.password} onChange={set("password")} error={errors.password} />
        <button type="submit" disabled={submitting} className={cn(buttonPrimary, "mt-2 w-full disabled:cursor-progress disabled:opacity-70")}>
          {submitting ? "Logging in…" : <>Log in <ArrowRight className="size-4" aria-hidden /></>}
        </button>
      </form>
    </AuthShell>
  );
}
