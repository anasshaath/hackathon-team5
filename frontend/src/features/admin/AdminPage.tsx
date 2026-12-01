import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  LogOut,
  Mail,
  Phone,
  UsersRound,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import uporaLogo from "../../../../upora-logo.svg";
import type {
  AdminCourse,
  AdminInstructor,
  AdminStudent,
} from "@shared/api.types";
import {
  sampleAdminCourses,
  sampleAdminInstructors,
  sampleAdminStats,
  sampleAdminStudents,
} from "./admin.sample-data";
import {
  sampleTeacherRequests,
  type SampleTeacherRequest,
} from "./teacher-requests.sample-data";

type AdminView = "students" | "instructors" | "courses" | "teacherRequests";

const viewLabels: Record<AdminView, string> = {
  students: "Students",
  instructors: "Instructors",
  courses: "Courses",
  teacherRequests: "Teacher requests",
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function ContactDetails({
  email,
  phone,
}: {
  email: string;
  phone: string | null;
}) {
  return (
    <div className="space-y-1 text-sm">
      <div className="flex items-center gap-2 text-[#5F6074]">
        <Mail aria-hidden="true" className="size-3.5 shrink-0" />
        <span className="truncate">{email}</span>
      </div>
      {phone && (
        <div className="flex items-center gap-2 text-xs text-[#77788A]">
          <Phone aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{phone}</span>
        </div>
      )}
    </div>
  );
}

function PersonMark({ name, tone = "violet" }: { name: string; tone?: "violet" | "mint" }) {
  const toneClass =
    tone === "mint"
      ? "bg-[#E8F7EF] text-[#287A52]"
      : "bg-[#EEE9FF] text-[#6546E8]";

  return (
    <span
      aria-hidden="true"
      className={`grid size-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${toneClass}`}
    >
      {initials(name)}
    </span>
  );
}

function LoadingDashboard() {
  return (
    <div aria-label="Loading sample dashboard" aria-live="polite" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div className="rounded-2xl border border-[#E8E7EF] bg-white p-5" key={item}>
            <Skeleton className="mb-5 h-10 w-10 rounded-xl" />
            <Skeleton className="mb-2 h-3 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-[#E8E7EF] bg-white p-5">
        <Skeleton className="mb-5 h-6 w-44" />
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    </div>
  );
}

function EmptyTable({ label }: { label: string }) {
  return (
    <div className="px-6 py-16 text-center">
      <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-[#F5F4FA] text-[#7657F6]">
        <BookOpen aria-hidden="true" className="size-5" />
      </span>
      <h3 className="font-semibold text-[#15162B]">No {label.toLowerCase()} to show</h3>
      <p className="mt-1 text-sm text-[#5F6074]">
        This view will fill in when there are sample records.
      </p>
    </div>
  );
}

function StudentsTable({ students }: { students: AdminStudent[] }) {
  if (students.length === 0) return <EmptyTable label="Students" />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <caption className="sr-only">Students and their enrollment details</caption>
        <thead className="bg-[#FAF9FC] text-xs uppercase tracking-wide text-[#77788A]">
          <tr>
            <th className="px-5 py-4 font-semibold" scope="col">Student</th>
            <th className="px-5 py-4 font-semibold" scope="col">Contact</th>
            <th className="px-5 py-4 font-semibold" scope="col">Enrolled</th>
            <th className="px-5 py-4 font-semibold" scope="col">Courses</th>
            <th className="px-5 py-4 font-semibold" scope="col">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F0EFF4]">
          {students.map((student) => (
            <tr className="align-middle" key={student.id}>
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <PersonMark name={student.fullName} />
                  <span className="font-semibold text-[#15162B]">{student.fullName}</span>
                </div>
              </td>
              <td className="max-w-64 px-5 py-4">
                <ContactDetails email={student.email} phone={student.phone} />
              </td>
              <td className="px-5 py-4">
                <span className="rounded-full bg-[#F5F4FA] px-2.5 py-1 text-xs font-semibold text-[#414257]">
                  {student.enrolledCourseCount}
                </span>
              </td>
              <td className="max-w-72 px-5 py-4 text-[#5F6074]">
                {student.courses.length > 0
                  ? student.courses.map((course) => course.title).join(", ")
                  : "No courses yet"}
              </td>
              <td className="whitespace-nowrap px-5 py-4 text-[#5F6074]">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays aria-hidden="true" className="size-4 text-[#9293A2]" />
                  {formatDate(student.createdAt)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InstructorsTable({ instructors }: { instructors: AdminInstructor[] }) {
  if (instructors.length === 0) return <EmptyTable label="Instructors" />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <caption className="sr-only">Instructors and course totals</caption>
        <thead className="bg-[#FAF9FC] text-xs uppercase tracking-wide text-[#77788A]">
          <tr>
            <th className="px-5 py-4 font-semibold" scope="col">Instructor</th>
            <th className="px-5 py-4 font-semibold" scope="col">Contact</th>
            <th className="px-5 py-4 font-semibold" scope="col">Courses</th>
            <th className="px-5 py-4 font-semibold" scope="col">Students</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F0EFF4]">
          {instructors.map((instructor) => (
            <tr className="align-middle" key={instructor.id}>
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <PersonMark name={instructor.fullName} tone="mint" />
                  <span className="font-semibold text-[#15162B]">{instructor.fullName}</span>
                </div>
              </td>
              <td className="max-w-64 px-5 py-4">
                <ContactDetails email={instructor.email} phone={instructor.phone} />
              </td>
              <td className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-[#F5F4FA] px-2.5 py-1 font-semibold text-[#414257]">
                    {instructor.courseCount} total
                  </span>
                  <span className="text-[#5F6074]">
                    {instructor.publishedCourseCount} published / {instructor.draftCourseCount} drafts
                  </span>
                </div>
              </td>
              <td className="px-5 py-4 font-semibold text-[#15162B]">
                {instructor.studentCount}
                <span className="ml-1 font-normal text-[#77788A]">
                  {instructor.studentCount === 1 ? "student" : "students"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CoursesTable({ courses }: { courses: AdminCourse[] }) {
  if (courses.length === 0) return <EmptyTable label="Courses" />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px] text-left text-sm">
        <caption className="sr-only">Courses, including drafts and published courses</caption>
        <thead className="bg-[#FAF9FC] text-xs uppercase tracking-wide text-[#77788A]">
          <tr>
            <th className="px-5 py-4 font-semibold" scope="col">Course</th>
            <th className="px-5 py-4 font-semibold" scope="col">Instructor</th>
            <th className="px-5 py-4 font-semibold" scope="col">Category</th>
            <th className="px-5 py-4 font-semibold" scope="col">Sections</th>
            <th className="px-5 py-4 font-semibold" scope="col">Students</th>
            <th className="px-5 py-4 font-semibold" scope="col">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F0EFF4]">
          {courses.map((course) => (
            <tr className="align-middle" key={course.id}>
              <td className="max-w-72 px-5 py-4">
                <p className="font-semibold text-[#15162B]">{course.title}</p>
                <p className="mt-1 truncate text-xs text-[#77788A]">
                  {course.description || "Description not added yet"}
                </p>
              </td>
              <td className="whitespace-nowrap px-5 py-4 text-[#414257]">
                {course.instructor.fullName}
              </td>
              <td className="px-5 py-4 text-[#5F6074]">
                {course.category?.name ?? "Uncategorized"}
              </td>
              <td className="px-5 py-4 text-[#414257]">{course.sectionCount}</td>
              <td className="px-5 py-4 text-[#414257]">{course.studentCount}</td>
              <td className="px-5 py-4">
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                    course.isPublished
                      ? "bg-[#E8F7EF] text-[#287A52]"
                      : "bg-[#FFF0EA] text-[#A84730]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${
                      course.isPublished ? "bg-[#3E9B6B]" : "bg-[#E06C4D]"
                    }`}
                  />
                  {course.isPublished ? "Published" : "Draft"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TeacherRequestsPanel({
  requests,
  feedback,
  onApprove,
}: {
  requests: SampleTeacherRequest[];
  feedback: string;
  onApprove: (request: SampleTeacherRequest) => void;
}) {
  return (
    <div className="p-4 sm:p-6">
      <div className="mb-5">
        <h3 className="font-bold text-[#15162B]">Pending teacher requests</h3>
        <p className="mt-1 text-sm text-[#5F6074]">
          Review the fictional applicants below. Their names and email addresses are sample data.
        </p>
      </div>

      <div className="mb-5 rounded-xl border border-[#D9CEF9] bg-[#F3F0FF] px-4 py-3.5">
        <p className="text-sm leading-6 text-[#393052]">
          <strong className="font-semibold">Simulation only.</strong> Approve changes this preview
          locally; it does not create an account or grant anyone instructor access.
        </p>
      </div>

      {feedback && (
        <p
          aria-live="polite"
          className="mb-4 rounded-xl border border-[#BDE5CC] bg-[#E8F7EF] px-4 py-3 text-sm text-[#287A52]"
          role="status"
        >
          {feedback}
        </p>
      )}

      {requests.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D9D7E2] bg-[#FAF9FC] px-5 py-12 text-center">
          <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-[#E8F7EF] text-[#287A52]">
            <Check aria-hidden="true" className="size-5" />
          </span>
          <h4 className="font-semibold text-[#15162B]">No pending sample requests</h4>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#5F6074]">
            All fictional requests have been approved in this preview. No real accounts were
            created or changed.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {requests.map((request) => (
            <li
              className="flex flex-col gap-4 rounded-xl border border-[#E8E7EF] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              key={request.id}
            >
              <div className="flex min-w-0 items-center gap-3">
                <PersonMark name={request.fullName} />
                <div className="min-w-0">
                  <p className="font-semibold text-[#15162B]">{request.fullName}</p>
                  <p className="break-all text-sm text-[#5F6074]">{request.email}</p>
                </div>
              </div>
              <button
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7657F6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6546E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7657F6] sm:w-auto"
                onClick={() => onApprove(request)}
                type="button"
              >
                <Check aria-hidden="true" className="size-4" />
                Approve
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AdminStatsCards() {
  const publishedCourses = sampleAdminCourses.filter((course) => course.isPublished).length;
  const draftCourses = sampleAdminCourses.length - publishedCourses;
  const cards = [
    {
      label: "Total courses",
      value: sampleAdminStats.totalCourses,
      detail: `${publishedCourses} published / ${draftCourses} drafts`,
      icon: BookOpen,
      iconClass: "bg-[#EEE9FF] text-[#6546E8]",
    },
    {
      label: "Students",
      value: sampleAdminStats.studentCount,
      detail: "Student accounts in this sample",
      icon: UsersRound,
      iconClass: "bg-[#E8F7EF] text-[#287A52]",
    },
    {
      label: "Instructors",
      value: sampleAdminStats.instructorCount,
      detail: "Instructor accounts in this sample",
      icon: BriefcaseBusiness,
      iconClass: "bg-[#FFF0EA] text-[#B6533C]",
    },
  ];

  return (
    <section aria-label="Platform totals" className="grid gap-4 sm:grid-cols-3">
      {cards.map(({ label, value, detail, icon: Icon, iconClass }) => (
        <article className="rounded-2xl border border-[#E8E7EF] bg-white p-5 shadow-sm shadow-[#15162B]/[0.03]" key={label}>
          <div className={`mb-5 grid size-11 place-items-center rounded-xl ${iconClass}`}>
            <Icon aria-hidden="true" className="size-5" />
          </div>
          <p className="text-sm font-medium text-[#5F6074]">{label}</p>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <p className="text-3xl font-bold tracking-tight text-[#15162B]">{value}</p>
            <p className="text-xs text-[#77788A]">{detail}</p>
          </div>
        </article>
      ))}
    </section>
  );
}

export function AdminPage({ onSignOut }: { onSignOut?: () => Promise<void> } = {}) {
  const [activeView, setActiveView] = useState<AdminView>("students");
  const [isLoading, setIsLoading] = useState(true);
  const [approvedRequestIds, setApprovedRequestIds] = useState<number[]>([]);
  const [approvalFeedback, setApprovalFeedback] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 250);
    return () => window.clearTimeout(timer);
  }, []);

  const pendingTeacherRequests = sampleTeacherRequests.filter(
    (request) => !approvedRequestIds.includes(request.id),
  );

  function approveSampleRequest(request: SampleTeacherRequest) {
    setApprovedRequestIds((current) =>
      current.includes(request.id) ? current : [...current, request.id],
    );
    setApprovalFeedback(
      `${request.fullName} marked approved in this preview only. No account was created or changed.`,
    );
  }

  async function handleSignOut() {
    if (!onSignOut) return;
    setSignOutError(null);
    setIsSigningOut(true);
    try {
      await onSignOut();
    } catch {
      setSignOutError("Sign out failed. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  const viewCounts: Record<AdminView, number> = {
    students: sampleAdminStudents.length,
    instructors: sampleAdminInstructors.length,
    courses: sampleAdminCourses.length,
    teacherRequests: pendingTeacherRequests.length,
  };

  return (
    <main className="min-h-screen bg-[#FFF8F1] px-4 py-6 text-[#15162B] sm:px-6 sm:py-9 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-4 sm:mb-5">
          <div className="flex items-center justify-between gap-3">
            <img
              alt="UPORA — Learning, Unlocked"
              className="h-10 w-auto max-w-[55%] shrink-0 sm:h-12"
              src={uporaLogo}
            />
            <button
              aria-describedby="admin-sign-out-help"
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#E8E7EF] bg-white px-3.5 py-2 text-sm font-semibold shadow-sm ${
                onSignOut && !isSigningOut
                  ? "text-[#414257] hover:bg-[#F5F4FA]"
                  : "cursor-not-allowed text-[#9293A2]"
              }`}
              disabled={!onSignOut || isSigningOut}
              onClick={handleSignOut}
              type="button"
            >
              <LogOut aria-hidden="true" className="size-4" />
              {isSigningOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
          {signOutError && (
            <p className="mt-3 text-sm font-medium text-[#A84730]" role="alert">
              {signOutError}
            </p>
          )}
          <div className="mt-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7657F6]">
              UPORA <span className="px-1 text-[#FF6B4A]">/</span> Admin
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Platform overview
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#5F6074] sm:text-base">
              A clear view of the people and learning content on UPORA.
            </p>
            <Link
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#7657F6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6546E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7657F6]"
              to="/admin/accounts"
            >
              Manage accounts (live data)
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </header>

        <div className="mb-6 flex flex-col items-start gap-2 sm:mb-7 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[#F2C2B3] bg-white px-3.5 py-2 text-xs font-semibold text-[#8F3F2B] shadow-sm"
            role="status"
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-[#FF6B4A]" />
            Sample data / preview only
          </div>
          <p className="text-xs text-[#77788A]" id="admin-sign-out-help">
            {onSignOut
              ? "Sign out of your UPORA account."
              : "Sign out is unavailable in this isolated preview."}
          </p>
        </div>

        <div className="mb-6 rounded-2xl border border-[#D9CEF9] bg-[#F3F0FF] px-4 py-3.5 sm:mb-7 sm:px-5">
          <p className="text-sm leading-6 text-[#393052]">
            <strong className="font-semibold">Preview mode.</strong> These fictional records are
            local sample data and are not connected to the backend.
          </p>
        </div>

        {isLoading ? (
          <LoadingDashboard />
        ) : (
          <>
            <AdminStatsCards />

            <section aria-labelledby="records-heading" className="mt-7 overflow-hidden rounded-2xl border border-[#E8E7EF] bg-white shadow-sm shadow-[#15162B]/[0.03]">
              <div className="border-b border-[#F0EFF4] px-4 py-5 sm:px-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-[#15162B]" id="records-heading">
                      Platform records
                    </h2>
                    <p className="mt-1 text-sm text-[#5F6074]">
                      Read-only overview of accounts and course status.
                    </p>
                  </div>
                  <div
                    aria-label="Choose record view"
                    className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:grid-cols-4"
                    role="group"
                  >
                    {(Object.keys(viewLabels) as AdminView[]).map((view) => {
                      const selected = activeView === view;
                      return (
                        <button
                          aria-pressed={selected}
                          className={`min-w-0 rounded-xl px-2 py-2 text-center text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7657F6] sm:px-3.5 sm:py-2.5 sm:text-sm ${
                            selected
                              ? "bg-[#15162B] text-white"
                              : "bg-[#F5F4FA] text-[#5F6074] hover:bg-[#EEE9FF] hover:text-[#4E35B8]"
                          }`}
                          key={view}
                          onClick={() => setActiveView(view)}
                          type="button"
                        >
                          <span className="block whitespace-nowrap">{viewLabels[view]}</span>
                          <span className={`mx-auto mt-1 block w-fit rounded-full px-1.5 py-0.5 text-[11px] ${
                            selected ? "bg-white/15 text-white" : "bg-white text-[#77788A]"
                          }`}>
                            {viewCounts[view]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {activeView !== "teacherRequests" && (
                <p className="px-4 pt-3 text-xs text-[#77788A] sm:hidden">
                  Tables can be scrolled horizontally to view all columns.
                </p>
              )}
              {activeView === "students" && <StudentsTable students={sampleAdminStudents} />}
              {activeView === "instructors" && <InstructorsTable instructors={sampleAdminInstructors} />}
              {activeView === "courses" && <CoursesTable courses={sampleAdminCourses} />}
              {activeView === "teacherRequests" && (
                <TeacherRequestsPanel
                  feedback={approvalFeedback}
                  onApprove={approveSampleRequest}
                  requests={pendingTeacherRequests}
                />
              )}
            </section>

            <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#77788A]">
              <p>All records are fictional and for layout preview only.</p>
              <p>Course totals include drafts and published courses.</p>
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
