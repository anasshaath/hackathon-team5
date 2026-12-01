import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { ID, ManagedRole, SafeUser } from "@shared/api.types";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonPrimary, buttonSecondary } from "@/components/layout/page-layout";
import { cn } from "@/lib/utils";
import { AdminDialog } from "./AdminDialog";
import { AdminField } from "./AdminField";
import { createAccount, fetchAccount, updateAccount } from "./admin.api";
import { errorsFromApi, messageFor, validateAccount, type AccountErrors, type AccountValues } from "./admin.forms";

export type AccountTarget = { mode: "create"; role: ManagedRole } | { mode: "edit"; role: ManagedRole; id: ID };

type AccountDialogProps = {
  target: AccountTarget;
  onClose: () => void;
  onSaved: (message: string) => void;
  /** The API refused the session (401): the page signs the admin out. */
  onUnauthorized: (error: unknown) => boolean;
};

const empty: AccountValues = { fullName: "", email: "", phone: "", bio: "", password: "" };

const fromUser = (user: SafeUser): AccountValues => ({
  fullName: user.fullName,
  email: user.email,
  phone: user.phone ?? "",
  bio: user.bio ?? "",
  password: "",
});

/** Create or edit a student or instructor account. */
export function AccountDialog({ target, onClose, onSaved, onUnauthorized }: AccountDialogProps) {
  const editing = target.mode === "edit";
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(empty);
  const [original, setOriginal] = useState<AccountValues | null>(editing ? null : empty);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<AccountErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const editId = target.mode === "edit" ? target.id : null;
  const load = useCallback(() => {
    if (editId === null) return;
    setLoadError(null);
    fetchAccount(editId)
      .then((user) => {
        setValues(fromUser(user));
        setOriginal(fromUser(user));
      })
      .catch((error: unknown) => {
        if (!onUnauthorized(error)) setLoadError(messageFor(error));
      });
  }, [editId, onUnauthorized]);
  useEffect(load, [load]);

  // Move focus to the first invalid field after a failed save.
  useEffect(() => {
    if (Object.keys(errors).length) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const set = (key: keyof AccountValues) => (event: { target: { value: string } }) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving || !original) return;
    setFormError(null);
    const found = validateAccount(values, { passwordRequired: !editing });
    setErrors(found);
    if (Object.keys(found).length) return;

    const fullName = values.fullName.trim();
    const email = values.email.trim().toLowerCase();
    const phone = values.phone.trim() || null;
    const bio = values.bio.trim() || null;

    // An edit sends only what changed.
    const changes = {
      ...(fullName !== original.fullName && { fullName }),
      ...(email !== original.email && { email }),
      ...(phone !== (original.phone || null) && { phone }),
      ...(bio !== (original.bio || null) && { bio }),
      ...(values.password && { password: values.password }),
    };
    if (editing && Object.keys(changes).length === 0) {
      onClose();
      return;
    }

    setSaving(true);
    try {
      if (target.mode === "create") {
        await createAccount({ role: target.role, fullName, email, password: values.password, phone, bio });
        onSaved(`Account created for ${fullName}.`);
      } else {
        await updateAccount(target.id, changes);
        onSaved(`Changes to ${fullName} saved.`);
      }
    } catch (error) {
      if (onUnauthorized(error)) return;
      const fieldErrors = errorsFromApi(error);
      setErrors(fieldErrors);
      setFormError(Object.keys(fieldErrors).length ? "Please check the highlighted fields." : messageFor(error));
      setSaving(false);
    }
  }

  return (
    <AdminDialog title={`${editing ? "Edit" : "Add"} ${target.role}`} onClose={onClose} busy={saving}>
      {!original ? (
        loadError ? (
          <div role="alert" className="mt-5 flex flex-col items-start gap-3">
            <p className="font-semibold text-upora-coral-700">{loadError}</p>
            <button type="button" onClick={load} className={buttonSecondary}>Try again</button>
          </div>
        ) : (
          <div aria-busy="true" aria-label="Loading account" className="mt-5 flex flex-col gap-4">
            {[0, 1, 2, 3].map((row) => <Skeleton key={row} className="h-12" />)}
          </div>
        )
      ) : (
        <form ref={formRef} onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
          {formError && (
            <p role="alert" className="rounded-[10px] border border-upora-coral-700 bg-upora-coral-50 px-4 py-3 font-semibold text-upora-coral-700">
              {formError}
            </p>
          )}
          <AdminField label="Full name" error={errors.fullName}>
            {(control) => <input {...control} autoFocus autoComplete="off" value={values.fullName} onChange={set("fullName")} />}
          </AdminField>
          <AdminField label="Email" error={errors.email}>
            {(control) => <input {...control} type="email" autoComplete="off" value={values.email} onChange={set("email")} />}
          </AdminField>
          <AdminField label="Phone (optional)" error={errors.phone}>
            {(control) => <input {...control} type="tel" autoComplete="off" value={values.phone} onChange={set("phone")} />}
          </AdminField>
          <AdminField label="Bio (optional)" error={errors.bio}>
            {(control) => <textarea {...control} rows={3} value={values.bio} onChange={set("bio")} />}
          </AdminField>
          <AdminField
            label={editing ? "New password (optional)" : "Password"}
            error={errors.password}
            hint={editing ? "Leave empty to keep the current one. A new password signs the account out." : "At least 8 characters."}
          >
            {(control) => <input {...control} type="password" autoComplete="new-password" value={values.password} onChange={set("password")} />}
          </AdminField>
          <div className="mt-2 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={onClose} disabled={saving} className={cn(buttonSecondary, "disabled:opacity-60")}>Cancel</button>
            <button type="submit" disabled={saving} className={cn(buttonPrimary, "disabled:cursor-progress disabled:opacity-70")}>
              {saving ? "Saving…" : editing ? "Save changes" : "Create account"}
            </button>
          </div>
        </form>
      )}
    </AdminDialog>
  );
}
