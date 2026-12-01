import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { ID } from "@shared/api.types";
import { cn } from "@/lib/utils";

export type AccountRow = {
  id: ID;
  fullName: string;
  email: string;
  phone: string | null;
  /** Course information for this kind of account. */
  summary: ReactNode;
};

type AccountsTableProps = {
  caption: string;
  summaryHeading: string;
  rows: AccountRow[];
  onEdit: (id: ID) => void;
  onDelete: (id: ID) => void;
};

const action =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-upora-violet";

// A table from tablet width up; on phones each row stacks into a card.
export function AccountsTable({ caption, summaryHeading, rows, onEdit, onDelete }: AccountsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <table className="block w-full text-left md:table">
        <caption className="sr-only">{caption}</caption>
        <thead className="sr-only bg-muted text-sm text-muted-foreground md:not-sr-only md:table-header-group">
          <tr>
            {["Name", "Phone", summaryHeading, "Actions"].map((heading) => (
              <th key={heading} scope="col" className="px-5 py-3 font-semibold last:text-right">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody className="block divide-y divide-border md:table-row-group">
          {rows.map((row) => (
            <tr key={row.id} className="flex flex-col gap-2 p-4 md:table-row md:p-0">
              <th scope="row" className="min-w-0 break-words font-normal md:max-w-[22rem] md:px-5 md:py-4">
                <span className="block font-bold" dir="auto">{row.fullName}</span>
                <span className="block text-sm text-muted-foreground">{row.email}</span>
              </th>
              <td className="text-sm md:px-5 md:py-4">
                <span className="text-muted-foreground md:hidden">Phone: </span>
                {row.phone ?? <span className="text-muted-foreground">None</span>}
              </td>
              <td className="break-words text-sm md:px-5 md:py-4">{row.summary}</td>
              <td className="md:px-5 md:py-4">
                <div className="flex gap-2 md:justify-end">
                  <button type="button" onClick={() => onEdit(row.id)} className={cn(action, "hover:bg-muted")}>
                    <Pencil className="size-4" aria-hidden /> Edit<span className="sr-only"> {row.fullName}</span>
                  </button>
                  <button type="button" onClick={() => onDelete(row.id)} className={cn(action, "text-upora-coral-700 hover:bg-upora-coral-50")}>
                    <Trash2 className="size-4" aria-hidden /> Delete<span className="sr-only"> {row.fullName}</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
