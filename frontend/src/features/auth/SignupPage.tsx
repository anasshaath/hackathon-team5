import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/app/providers/AuthProvider";
import { buttonPrimary, buttonSecondary, drawnLink } from "@/components/layout/page-layout";
import { ApiRequestError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { AuthShell } from "./AuthShell";
import { FormField } from "./FormField";
import { RoleSelector, type AccountKind } from "./RoleSelector";
import { homeForRole } from "./auth.routes";
import { fieldsFromApi, validateRegister, type FieldErrors } from "./auth.validation";

const empty = { fullName: "", email: "", phone: "", password: "", passwordConfirmation: "" };

export function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<AccountKind>("student");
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
      navigate(homeForRole(user.role), { replace: true });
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
          <Link to="/login" className={cn(drawnLink, "font-semibold text-upora-violet-700")}>Log in</Link>
        </>
      }
    >
      <div className="mt-4">
        <RoleSelector legend="I want to join as a" value={kind} onChange={setKind} />
      </div>
      {kind === "instructor" ? (
        // The API creates every new account as a student; instructor accounts are provisioned by the UPORA team.
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-5" role="status">
          <p className="font-bold">Instructor accounts are created by the UPORA team.</p>
          <p className="leading-relaxed text-upora-read">
            Instructors can’t sign up on their own yet. If you already have an instructor account, log in with it.
            You can also create a student account to browse and take courses.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/login" className={buttonPrimary}>Log in as an instructor</Link>
            <button type="button" onClick={() => setKind("student")} className={buttonSecondary}>Sign up as a student</button>
          </div>
        </div>
      ) : (
      <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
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
      </form>
      )}
    </AuthShell>
  );
}
