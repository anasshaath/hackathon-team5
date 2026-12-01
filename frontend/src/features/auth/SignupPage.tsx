import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/app/providers/AuthProvider";
import { buttonPrimary, drawnLink } from "@/components/layout/page-layout";
import { ApiRequestError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { AuthShell } from "./AuthShell";
import { FormField } from "./FormField";
import { afterAuth } from "./auth.routes";
import { RoleSelector, type AccountKind } from './RoleSelector';
import { fieldsFromApi, validateRegister, type FieldErrors } from "./auth.validation";

const empty = { fullName: "", email: "", phone: "", password: "", passwordConfirmation: "" };

export function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<AccountKind>('student');
  const [values, setValues] = useState(empty);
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
    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      // Every new account is a student: the role is never sent from the browser.
      const user = await register({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        passwordConfirmation: values.passwordConfirmation,
        phone: values.phone.trim() || null,
      });
      navigate(afterAuth(user.role, params.get('next')), { replace: true });
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === "EMAIL_TAKEN") {
        setErrors({ email: "An account with this email already exists." });
      } else if (error instanceof ApiRequestError && error.code === "VALIDATION_ERROR") {
        setErrors(fieldsFromApi(error.fields));
        setFormError("Please check your details.");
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
      pageTitle="Sign up · UPORA"
      title="Create your account"
      intro="Sign up for free to enrol in courses and track your progress."
      footer={
        <>
          Already have an account?{" "}
          <Link to={`/login${params.get('next') ? `?next=${encodeURIComponent(params.get('next')!)}` : ''}`} className={cn(drawnLink, "font-semibold text-upora-violet-700")}>Log in</Link>
        </>
      }
    >
      <RoleSelector legend="Account type" value={kind} onChange={setKind} />
      {kind === 'instructor' ? <div className="rounded-2xl border border-border bg-card p-6"><p>Instructor accounts are created by your administrator. Ask your administrator for an account, then log in.</p><Link to="/login" className={cn(drawnLink, 'mt-4 inline-block font-semibold text-upora-violet-700')}>Log in as an instructor</Link></div> : <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-4 flex flex-col gap-4">
        {formError && (
          <p role="alert" className="rounded-[10px] border border-upora-coral-700 bg-upora-coral-50 px-4 py-3 font-semibold text-upora-coral-700">
            {formError}
          </p>
        )}
        <FormField label="Full name" name="fullName" autoComplete="name"
          value={values.fullName} onChange={set("fullName")} error={errors.fullName} />
        <FormField label="Email" type="email" name="email" autoComplete="email" inputMode="email"
          value={values.email} onChange={set("email")} error={errors.email} />
        <FormField label="Phone" type="tel" name="phone" autoComplete="tel" optional
          value={values.phone} onChange={set("phone")} error={errors.phone} />
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <FormField label="Password" type="password" name="password" autoComplete="new-password"
            hint="At least 8 characters." value={values.password} onChange={set("password")} error={errors.password} />
          <FormField label="Confirm password" type="password" name="passwordConfirmation" autoComplete="new-password"
            value={values.passwordConfirmation} onChange={set("passwordConfirmation")} error={errors.passwordConfirmation} />
        </div>
        <button type="submit" disabled={submitting} className={cn(buttonPrimary, "mt-2 w-full disabled:cursor-progress disabled:opacity-70")}>
          {submitting ? "Creating account…" : <>Sign up <ArrowRight className="size-4" aria-hidden /></>}
        </button>
      </form>}
    </AuthShell>
  );
}
