import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type AdminDialogProps = {
  title: string;
  onClose: () => void;
  /** While a request is running the dialog cannot be dismissed. */
  busy?: boolean;
  children: ReactNode;
};

/** A modal built on the native <dialog>: focus stays inside and Escape closes it. */
export function AdminDialog({ title, onClose, busy = false, children }: AdminDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90svh] w-[min(32rem,calc(100vw-32px))] overflow-y-auto rounded-2xl bg-card p-6 text-foreground backdrop:bg-upora-navy/55"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-2xl font-bold tracking-[-0.02em]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close"
          className="grid size-9 flex-none place-items-center rounded-lg hover:bg-muted focus-visible:outline-3 focus-visible:outline-upora-violet disabled:opacity-50"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
}
