import { useState } from "react";
import type { ID } from "@shared/api.types";
import { buttonBase, buttonSecondary } from "@/components/layout/page-layout";
import { cn } from "@/lib/utils";
import { AdminDialog } from "./AdminDialog";
import { deleteAccount } from "./admin.api";
import { messageFor } from "./admin.forms";

export type DeleteTarget = {
  id: ID;
  fullName: string;
  email: string;
  /** What will be removed with the account, shown before confirming. */
  consequence: string;
  /** Set when the account cannot be deleted; confirming is then unavailable. */
  blockedReason?: string;
};

type DeleteAccountDialogProps = {
  target: DeleteTarget;
  onClose: () => void;
  onDeleted: (message: string) => void;
  onUnauthorized: (error: unknown) => boolean;
};

export function DeleteAccountDialog({ target, onClose, onDeleted, onUnauthorized }: DeleteAccountDialogProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setDeleting(true);
    setError(null);
    try {
      await deleteAccount(target.id);
      onDeleted(`${target.fullName} was deleted.`);
    } catch (failure) {
      if (onUnauthorized(failure)) return;
      setError(messageFor(failure));
      setDeleting(false);
    }
  }

  return (
    <AdminDialog title="Delete account" onClose={onClose} busy={deleting}>
      <p className="mt-4 break-words">
        <strong className="font-bold">{target.fullName}</strong>
        <span className="block text-muted-foreground">{target.email}</span>
      </p>
      <p className="mt-4 text-upora-read">{target.blockedReason ?? target.consequence}</p>
      {error && <p role="alert" className="mt-4 font-semibold text-upora-coral-700">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onClose} disabled={deleting} autoFocus className={cn(buttonSecondary, "disabled:opacity-60")}>
          {target.blockedReason ? "Close" : "Cancel"}
        </button>
        {!target.blockedReason && (
          <button
            type="button"
            onClick={confirm}
            disabled={deleting}
            className={cn(buttonBase, "border-transparent bg-upora-coral-700 text-white hover:brightness-90 disabled:cursor-progress disabled:opacity-70")}
          >
            {deleting ? "Deleting…" : "Delete permanently"}
          </button>
        )}
      </div>
    </AdminDialog>
  );
}
