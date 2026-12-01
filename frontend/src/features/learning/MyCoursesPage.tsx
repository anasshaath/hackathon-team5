import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  FileText,
  LogOut,
  Play,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import uporaLogo from "../../../../upora-logo.svg";
import {
  localPdfPreviewOrigin,
  sampleStudentCourses,
  type SampleCourse,
  type SampleLesson,
} from "./my-courses.sample-data";

type PdfStatus = "idle" | "checking" | "loading" | "ready" | "error";

function CourseCard({
  course,
  onOpen,
}: {
  course: SampleCourse;
  onOpen: (course: SampleCourse) => void;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8E7EF] bg-white shadow-sm shadow-[#15162B]/[0.03]">
      <div className="relative flex h-36 items-center justify-center bg-gradient-to-br from-[#EEE9FF] via-[#F5F1FF] to-[#FFF0EA]">
        <span
          aria-hidden="true"
          className="absolute right-5 top-5 size-2 rounded-full bg-[#FF6B4A]"
        />
        <BookOpen aria-hidden="true" className="size-12 text-[#7657F6]" />
        <span className="absolute bottom-4 left-4 rounded-full border border-white/80 bg-white/90 px-3 py-1 text-xs font-semibold text-[#4E35B8]">
          Local sample course
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-xl font-bold text-[#15162B]">{course.title}</h2>
        <p className="mt-2 text-sm leading-6 text-[#5F6074]">{course.description}</p>
        <p className="mt-4 text-xs font-semibold text-[#77788A]">
          {course.lessons.length} PDF lessons
        </p>
        <button
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#7657F6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6546E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7657F6]"
          onClick={() => onOpen(course)}
          type="button"
        >
          View lessons
          <ArrowLeft aria-hidden="true" className="size-4 rotate-180" />
        </button>
      </div>
    </article>
  );
}

function EmptyCourses() {
  return (
    <div className="rounded-2xl border border-dashed border-[#D9CEF9] bg-white px-6 py-14 text-center">
      <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-[#F3F0FF] text-[#7657F6]">
        <BookOpen aria-hidden="true" className="size-6" />
      </span>
      <h2 className="text-lg font-bold text-[#15162B]">Your learning journey starts here</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5F6074]">
        You have no sample courses to show. Enrolled courses will appear here when connected to
        your account.
      </p>
    </div>
  );
}

function LessonList({
  course,
  selectedLessonId,
  onSelect,
}: {
  course: SampleCourse;
  selectedLessonId: number | null;
  onSelect: (lesson: SampleLesson) => void;
}) {
  if (course.lessons.length === 0) {
    return (
      <p className="px-5 py-10 text-center text-sm text-[#5F6074]">
        No PDF lessons are available for this course.
      </p>
    );
  }

  return (
    <ol className="max-h-[70vh] space-y-2 overflow-y-auto p-3">
      {course.lessons.map((lesson) => {
        const selected = lesson.id === selectedLessonId;
        return (
          <li key={lesson.id}>
            <button
              aria-pressed={selected}
              className={`flex min-h-14 w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7657F6] ${
                selected
                  ? "bg-[#EEE9FF] text-[#4E35B8]"
                  : "text-[#414257] hover:bg-[#F5F4FA]"
              }`}
              onClick={() => onSelect(lesson)}
              type="button"
            >
              <FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span className="min-w-0 flex-1 break-words text-sm font-medium leading-5">
                {lesson.title}
              </span>
              {selected && <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function PdfReader({
  lesson,
  localPdfPreview,
  status,
  onLoad,
  onError,
  onRetry,
}: {
  lesson: SampleLesson | undefined;
  localPdfPreview: boolean;
  status: PdfStatus;
  onLoad: () => void;
  onError: () => void;
  onRetry: () => void;
}) {
  if (!lesson) {
    return (
      <div className="grid min-h-[420px] place-items-center bg-[#FAF9FC] p-6 text-center sm:min-h-[560px]">
        <div>
          <FileText aria-hidden="true" className="mx-auto mb-3 size-10 text-[#9293A2]" />
          <h3 className="font-semibold text-[#15162B]">Choose a lesson to read</h3>
          <p className="mt-1 text-sm text-[#5F6074]">
            Select a PDF from the lesson list to open it here.
          </p>
        </div>
      </div>
    );
  }

  if (!localPdfPreview) {
    return (
      <div
        className="grid min-h-[420px] place-items-center bg-[#FAF9FC] p-6 text-center sm:min-h-[560px]"
        role="status"
      >
        <div>
          <FileText aria-hidden="true" className="mx-auto mb-3 size-10 text-[#9293A2]" />
          <h3 className="font-semibold text-[#15162B]">Protected PDF reading is not connected</h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#5F6074]">
            These lesson details are sample data. The full app will open PDFs after the protected
            backend section endpoint is available; it will not use the computer-only preview server.
          </p>
        </div>
      </div>
    );
  }

  if (status === "checking") {
    return (
      <div aria-live="polite" className="grid min-h-[420px] place-items-center bg-[#FAF9FC] p-6 sm:min-h-[560px]">
        <p className="text-sm font-medium text-[#5F6074]" role="status">
          Checking that the local PDF is available...
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="grid min-h-[420px] place-items-center bg-[#FAF9FC] p-6 text-center sm:min-h-[560px]">
        <div role="alert">
          <FileText aria-hidden="true" className="mx-auto mb-3 size-10 text-[#B6533C]" />
          <h3 className="font-semibold text-[#15162B]">This PDF could not be loaded</h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#5F6074]">
            Check that the local PDF preview server is running, then retry. No substitute content
            is shown.
          </p>
          <button
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#D9CEF9] bg-white px-4 py-2 text-sm font-semibold text-[#4E35B8] hover:bg-[#F3F0FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7657F6]"
            onClick={onRetry}
            type="button"
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Retry PDF
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-[#FAF9FC]">
      {status === "loading" && (
        <p
          aria-live="polite"
          className="absolute inset-x-0 top-3 z-10 mx-auto w-fit rounded-full bg-white/95 px-4 py-2 text-xs font-medium text-[#5F6074] shadow-sm"
          role="status"
        >
          Loading PDF reader...
        </p>
      )}
      <iframe
        className="h-[65vh] min-h-[420px] w-full border-0 bg-white sm:min-h-[560px]"
        onError={onError}
        onLoad={onLoad}
        src={`${localPdfPreviewOrigin}${lesson.previewPath}`}
        title={`${lesson.title} PDF document`}
      />
    </div>
  );
}

export function MyCoursesPage({
  onSignOut,
  localPdfPreview = false,
}: {
  onSignOut?: () => Promise<void>;
  localPdfPreview?: boolean;
} = {}) {
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [pdfStatus, setPdfStatus] = useState<PdfStatus>("idle");
  const [retryCount, setRetryCount] = useState(0);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const selectedCourse = sampleStudentCourses.find((course) => course.id === selectedCourseId);
  const selectedLesson = selectedCourse?.lessons.find(
    (lesson) => lesson.id === selectedLessonId,
  );

  useEffect(() => {
    if (!localPdfPreview || !selectedLesson) {
      setPdfStatus("idle");
      return;
    }

    const controller = new AbortController();
    setPdfStatus("checking");
    const pdfUrl = `${localPdfPreviewOrigin}${selectedLesson.previewPath}`;

    fetch(pdfUrl, {
      method: "HEAD",
      cache: "no-store",
      signal: controller.signal,
    })
      .then((response) => {
        const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
        if (!response.ok || !contentType.startsWith("application/pdf")) {
          throw new Error("The local PDF endpoint did not return a PDF.");
        }
        setPdfStatus("loading");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setPdfStatus("error");
        }
      });

    return () => controller.abort();
  }, [localPdfPreview, selectedLesson, retryCount]);

  function openCourse(course: SampleCourse) {
    setSelectedCourseId(course.id);
    setSelectedLessonId(null);
  }

  function returnToCourses() {
    setSelectedCourseId(null);
    setSelectedLessonId(null);
  }

  function selectLesson(lesson: SampleLesson) {
    setSelectedLessonId(lesson.id);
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
              aria-describedby="student-sign-out-help"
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
              STUDENT DASHBOARD
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {selectedCourse ? selectedCourse.title : "My Courses"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#5F6074] sm:text-base">
              {selectedCourse
                ? "Choose a PDF lesson from the list to study."
                : "Welcome back. Keep learning at your own pace, one lesson at a time."}
            </p>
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
          <p className="text-xs text-[#77788A]" id="student-sign-out-help">
            {onSignOut
              ? "Sign out of your UPORA account."
              : "Sign out is unavailable in this isolated preview."}
          </p>
        </div>

        <div className="mb-6 rounded-2xl border border-[#D9CEF9] bg-[#F3F0FF] px-4 py-3.5 sm:mb-7 sm:px-5">
          <p className="flex items-start gap-2 text-sm leading-6 text-[#393052]">
            <Sparkles aria-hidden="true" className="mt-1 size-4 shrink-0 text-[#7657F6]" />
            <span>
              <strong className="font-semibold">
                {localPdfPreview ? "Local preview." : "Sample preview."}
              </strong>{" "}
              {localPdfPreview
                ? "The FrontEnd and BackEnd courses and their PDF lessons are served directly from your ZIP on this computer. Enrollment and progress are not saved to UPORA."
                : "Courses and lesson details are fictional sample data. Enrollment, progress, and protected PDF reading are not connected to UPORA."}
            </span>
          </p>
        </div>

        {selectedCourse ? (
          <section aria-labelledby="course-lessons-heading">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#4E35B8] hover:bg-[#EEE9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7657F6]"
                onClick={returnToCourses}
                type="button"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                My Courses
              </button>
              <p className="text-sm text-[#5F6074]">
                {selectedCourse.lessons.length} PDF lessons
              </p>
            </div>

            <h2 className="sr-only" id="course-lessons-heading">
              {selectedCourse.title} lessons and PDF reader
            </h2>
            <div className="grid gap-5 lg:grid-cols-3">
              <section
                aria-labelledby="lesson-list-heading"
                className="overflow-hidden rounded-2xl border border-[#E8E7EF] bg-white shadow-sm shadow-[#15162B]/[0.03] lg:col-span-1"
              >
                <div className="border-b border-[#F0EFF4] px-5 py-4">
                  <h3 className="font-bold text-[#15162B]" id="lesson-list-heading">
                    Lessons
                  </h3>
                  <p className="mt-1 text-xs text-[#77788A]">
                    Select a PDF to open it in the reader.
                  </p>
                </div>
                <LessonList
                  course={selectedCourse}
                  onSelect={selectLesson}
                  selectedLessonId={selectedLessonId}
                />
              </section>

              <section
                aria-labelledby="pdf-reader-heading"
                className="min-w-0 overflow-hidden rounded-2xl border border-[#E8E7EF] bg-white shadow-sm shadow-[#15162B]/[0.03] lg:col-span-2"
              >
                <div className="border-b border-[#F0EFF4] px-5 py-4">
                  <h3 className="font-bold text-[#15162B]" id="pdf-reader-heading">
                    {selectedLesson ? selectedLesson.title : "PDF reader"}
                  </h3>
                  <p className="mt-1 text-xs text-[#77788A]">
                    {selectedLesson
                      ? "Local sample document"
                      : "Your selected lesson will appear here."}
                  </p>
                </div>
                <PdfReader
                  lesson={selectedLesson}
                  localPdfPreview={localPdfPreview}
                  onError={() => setPdfStatus("error")}
                  onLoad={() => setPdfStatus("ready")}
                  onRetry={() => setRetryCount((count) => count + 1)}
                  status={pdfStatus}
                />
              </section>
            </div>
          </section>
        ) : (
          <section aria-labelledby="my-courses-heading">
            <div className="mb-5">
              <h2
                className="text-xl font-bold tracking-tight text-[#15162B]"
                id="my-courses-heading"
              >
                Your learning
              </h2>
              <p className="mt-1 text-sm text-[#5F6074]">
                Choose a sample course to browse its PDF lessons.
              </p>
            </div>

            {sampleStudentCourses.length === 0 ? (
              <EmptyCourses />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {sampleStudentCourses.map((course) => (
                  <CourseCard course={course} key={course.id} onOpen={openCourse} />
                ))}
              </div>
            )}
          </section>
        )}

        <footer className="mt-8 border-t border-[#E8E7EF] pt-5 text-xs leading-5 text-[#77788A]">
          {localPdfPreview
            ? "Sample course files are read-only and remain inside the local ZIP archive."
            : "Course and lesson data are sample-only. The protected PDF endpoint is not available in this checkout."}
        </footer>
      </div>
    </main>
  );
}
