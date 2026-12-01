import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, Plus } from "lucide-react";
import type { AdminInstructor, AdminStudent, ID, ManagedRole } from "@shared/api.types";
import { useAuth } from "@/app/providers/AuthProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { buttonPrimary, buttonSecondary, drawnLink, pageWrap, sectionIntro, sectionTitle } from "@/components/layout/page-layout";
import { usePageMeta } from "@/components/layout/usePageMeta";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiRequestError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { AccountDialog, type AccountTarget } from "./AccountDialog";
import { AccountsTable, type AccountRow } from "./AccountsTable";
import { DeleteAccountDialog, type DeleteTarget } from "./DeleteAccountDialog";
import { fetchAccounts } from "./admin.api";
import { messageFor } from "./admin.forms";

type Accounts = { students: AdminStudent[]; instructors: AdminInstructor[] };

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

const studentRow = (student: AdminStudent): AccountRow => ({
  ...student,
  summary: student.courses.length ? (
    <>
      <span className="font-semibold">{plural(student.enrolledCourseCount, "course")}</span>
      <span className="block text-muted-foreground" dir="auto">{student.courses.map((course) => course.title).join(", ")}</span>
    </>
  ) : (
    <span className="text-muted-foreground">Not enrolled</span>
  ),
});

const instructorRow = (instructor: AdminInstructor): AccountRow => ({
  ...instructor,
  summary: (
    <>
      <span className="font-semibold">{plural(instructor.courseCount, "course")}</span>
      <span className="block text-muted-foreground">
        {instructor.publishedCourseCount} published, {instructor.draftCourseCount} draft, {plural(instructor.studentCount, "student")}
      </span>
    </>
  ),
});

function studentDeletion(student: AdminStudent): DeleteTarget {
  return {
    id: student.id,
    fullName: student.fullName,
    email: student.email,
    consequence: student.enrolledCourseCount
      ? `This permanently deletes the account, its ${plural(student.enrolledCourseCount, "enrollment")} and all learning progress. Certificates for those courses can no longer be downloaded.`
      : "This permanently deletes the account. This student has no enrollments.",
  };
}

function instructorDeletion(instructor: AdminInstructor): DeleteTarget {
  return {
    id: instructor.id,
    fullName: instructor.fullName,
    email: instructor.email,
    consequence: "This permanently deletes the account. This instructor has no courses.",
    blockedReason: instructor.courseCount
      ? `This account can’t be deleted because it owns ${plural(instructor.courseCount, "course")}. Deleting the courses would also remove students’ enrollments and progress.`
      : undefined,
  };
}

/** /admin/accounts: manage student and instructor accounts. Mounted behind the admin role guard. */
export function AdminAccountsPage() {
  usePageMeta("Accounts · Admin · UPORA");
  const { retry: recheckSession } = useAuth();
  const [params, setParams] = useSearchParams();
  const role: ManagedRole = params.get("tab") === "instructors" ? "instructor" : "student";

  const [accounts, setAccounts] = useState<Accounts | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState<AccountTarget | null>(null);
  const [removal, setRemoval] = useState<DeleteTarget | null>(null);

  // 401 means the session ended: ask /auth/me again, and the guard sends the visitor to log in.
  const onUnauthorized = useCallback(
    (error: unknown) => {
      if (!(error instanceof ApiRequestError && error.status === 401)) return false;
      recheckSession();
      return true;
    },
    [recheckSession],
  );

  const load = useCallback(() => {
    setLoadError(null);
    fetchAccounts()
      .then(setAccounts)
      .catch((error: unknown) => {
        if (!onUnauthorized(error)) setLoadError(messageFor(error));
      });
  }, [onUnauthorized]);
  useEffect(load, [load]);

  const finish = (text: string) => {
    setForm(null);
    setRemoval(null);
    setMessage(text);
    load();
  };

  const openDelete = (id: ID) => {
    const student = accounts?.students.find((item) => item.id === id);
    const instructor = accounts?.instructors.find((item) => item.id === id);
    if (role === "student" && student) setRemoval(studentDeletion(student));
    if (role === "instructor" && instructor) setRemoval(instructorDeletion(instructor));
  };

  const rows = accounts ? (role === "student" ? accounts.students.map(studentRow) : accounts.instructors.map(instructorRow)) : [];
  const tabs: { role: ManagedRole; label: string; count: number | undefined }[] = [
    { role: "student", label: "Students", count: accounts?.students.length },
    { role: "instructor", label: "Instructors", count: accounts?.instructors.length },
  ];

  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-svh pb-16 pt-24 sm:pt-[120px]">
        <div className={cn(pageWrap, "flex flex-col gap-6")}>
          <div className="flex flex-col items-start gap-3">
            <Link to="/admin" className={cn(drawnLink, "inline-flex items-center gap-1.5 py-1 text-[15px] font-medium")}>
              <ArrowLeft className="size-4" aria-hidden /> Admin overview
            </Link>
            <h1 className={sectionTitle}>Accounts</h1>
            <p className={sectionIntro}>Add, edit and delete student and instructor accounts.</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label="Account type" className="inline-flex rounded-full border border-border bg-card p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.role}
                  type="button"
                  aria-pressed={role === tab.role}
                  onClick={() => {
                    setMessage("");
                    setParams(tab.role === "instructor" ? { tab: "instructors" } : {}, { replace: true });
                  }}
                  className={cn(
                    "rounded-full px-4 py-2 text-[15px] font-semibold focus-visible:outline-3 focus-visible:outline-upora-violet",
                    role === tab.role ? "bg-upora-navy text-upora-on-dark" : "hover:bg-muted",
                  )}
                >
                  {tab.label}
                  {tab.count !== undefined && ` (${tab.count})`}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!accounts}
              onClick={() => setForm({ mode: "create", role })}
              className={cn(buttonPrimary, "disabled:opacity-60")}
            >
              <Plus className="size-4" aria-hidden /> Add {role}
            </button>
          </div>

          <p role="status" className={cn("rounded-[10px] bg-upora-mint-50 px-4 py-3 font-semibold text-upora-mint-700", !message && "sr-only")}>
            {message}
          </p>

          {loadError && (
            <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-upora-coral-700 bg-upora-coral-50 p-5">
              <p className="font-semibold text-upora-coral-700">{loadError}</p>
              <button type="button" onClick={load} className={buttonSecondary}>Try again</button>
            </div>
          )}

          {!accounts ? (
            !loadError && (
              <div aria-busy="true" aria-label="Loading accounts" className="flex flex-col gap-3">
                {[0, 1, 2].map((row) => <Skeleton key={row} className="h-16 bg-card" />)}
              </div>
            )
          ) : rows.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground">
              No {role}s yet. Use “Add {role}” to create the first one.
            </p>
          ) : (
            <AccountsTable
              caption={role === "student" ? "Student accounts" : "Instructor accounts"}
              summaryHeading="Courses"
              rows={rows}
              onEdit={(id) => setForm({ mode: "edit", role, id })}
              onDelete={openDelete}
            />
          )}
        </div>
      </main>

      {form && (
        <AccountDialog target={form} onClose={() => setForm(null)} onSaved={finish} onUnauthorized={onUnauthorized} />
      )}
      {removal && (
        <DeleteAccountDialog target={removal} onClose={() => setRemoval(null)} onDeleted={finish} onUnauthorized={onUnauthorized} />
      )}
    </>
  );
}
