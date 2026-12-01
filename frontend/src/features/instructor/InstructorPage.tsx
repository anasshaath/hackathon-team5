import { useEffect, useRef, useState, type FormEvent } from "react";
import { BookOpen, ChevronDown, Mail, Pencil, Plus, Trash2, X } from "lucide-react";
import { categories, deleteCourse, instructor, listCourses, saveCourse, type Course } from "./instructor.mock";
import "./instructor.css";
import { Logo } from "@/components/layout/Logo";
import { useSearchParams } from "react-router";
import { CourseWorkspace } from "./CourseWorkspace";

type DialogState = { mode: "create" } | { mode: "edit" | "delete"; course: Course };

function CourseDialog({ action, close, onSaved }: {
  action: DialogState;
  close: () => void;
  onSaved: (courses: Course[], message: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const course = action.mode === "create" ? undefined : action.course;
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      if (action.mode === "delete") {
        onSaved(deleteCourse(action.course.id), "Course deleted.");
        return;
      }
      const data = new FormData(event.currentTarget);
      const title = String(data.get("title")).trim();
      if (!title) {
        setError("Enter a course title.");
        return;
      }
      const updated = saveCourse({
        title,
        description: String(data.get("description")).trim() || null,
        category: categories.find(item => item.id === Number(data.get("category"))) ?? null,
        outcomes: String(data.get("outcomes")).trim(),
        lessonCount: Number(data.get("lessonCount")),
      }, course?.id);
      onSaved(updated, course ? "Course updated." : "Draft created.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save this change.");
    }
  }

  const heading = { create: "Create course", edit: "Edit course", delete: "Delete course" }[action.mode];
  return <dialog ref={dialog} className="teacher-dialog" aria-labelledby="course-dialog-title" onCancel={close}>
    <header><h2 id="course-dialog-title">{heading}</h2><button type="button" aria-label="Close" onClick={close}><X size={20}/></button></header>
    <form onSubmit={submit}>
      {action.mode === "delete" ? <p>Delete “{course?.title}” from your demo courses? This action is permanent in this browser.</p> : <>
        <label>Course title<input name="title" required maxLength={120} defaultValue={course?.title} autoFocus /></label>
        <label>Category<select name="category" defaultValue={course?.category?.id ?? ""}>
          <option value="">Unassigned</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select></label>
        <label>Description<textarea name="description" rows={4} maxLength={2000} defaultValue={course?.description ?? ""}/></label>
        <label>Learning outcomes<textarea name="outcomes" rows={3} maxLength={2000} defaultValue={course?.outcomes ?? ""} placeholder="What will learners be able to do after this course?"/></label>
        <label>Number of lessons<input name="lessonCount" type="number" min={1} max={100} step={1} required defaultValue={Math.max(1, course?.lessons.length ?? 1)}/></label>
        <p className="teacher-form-help">Choose 1–100 lessons. You can name each lesson and add teaching notes in the course workspace.</p>
      </>}
      {error && <p role="alert">{error}</p>}
      <footer><button type="button" onClick={close}>Cancel</button>
        <button className={action.mode === "delete" ? "danger" : "primary"}>{action.mode === "delete" ? "Delete course" : course ? "Save changes" : "Create draft"}</button></footer>
    </form>
  </dialog>;
}

export function InstructorPage() {
  const [initial] = useState(() => {
    try { return { courses: listCourses(), error: "" }; }
    catch { return { courses: [] as Course[], error: "Your demo courses could not be loaded. Check browser storage and refresh." }; }
  });
  const [courses, setCourses] = useState(initial.courses);
  const [action, setAction] = useState<DialogState | null>(null);
  const [message, setMessage] = useState("");
  const [params, setParams] = useSearchParams();
  const courseId = Number(params.get("course"));
  const selectedCourse = courses.find(course => course.id === courseId);
  return <div className="teacher-workspace">
    <header className="teacher-mast"><Logo /><span>Instructor workspace</span></header>
    {params.has("course") ? selectedCourse ? <CourseWorkspace
      course={selectedCourse}
      onBack={() => setParams({})}
      onEdit={() => setAction({ mode: "edit", course: selectedCourse })}
      onSaved={setCourses}
    /> : <section className="teacher-empty"><h1>Course unavailable</h1><button onClick={() => setParams({})}>Back to my courses</button></section> : <>
    <section className="teacher-profile" aria-label="Instructor profile">
      <div className="teacher-monogram" aria-hidden="true">{instructor.fullName.split(" ").map(part => part[0]).join("")}</div>
      <div><p className="teacher-role">Instructor profile</p><h1>{instructor.fullName}</h1><p>{instructor.bio}</p>
        <span className="teacher-email"><Mail size={15}/>{instructor.email}</span></div>
    </section>
    <section aria-labelledby="teacher-courses">
      <header className="teacher-library"><div><h2 id="teacher-courses">My courses</h2><p>Demo data · Changes are saved in this browser.</p></div>
        <button className="primary" disabled={!!initial.error} onClick={() => setAction({ mode: "create" })}><Plus size={17}/>Create course</button></header>
      <p role="status" className="teacher-status">{initial.error || message}</p>
      {!initial.error && !courses.length && <p className="teacher-empty">Your course list is empty. Create a draft to get started.</p>}
      {courses.map(course => <article className="teacher-course" key={course.id}>
        <details>
          <summary><span className="teacher-icon"><BookOpen size={21}/></span>
            <span className="teacher-course-name"><small>{course.category?.name ?? "Unassigned"}</small><strong>{course.title}</strong><span className="teacher-enrollment">{course.studentCount} {course.studentCount === 1 ? "student" : "students"} enrolled</span></span>
            <span className={course.isPublished ? "teacher-live" : "teacher-draft"}>{course.isPublished ? "Published" : "Draft"}</span><ChevronDown className="teacher-chevron" size={17}/>
          </summary>
          <div className="teacher-details"><p>{course.description || "No description yet."}</p><small>{course.lessons.length} lessons · {course.studentCount} enrolled</small>
            <div className="teacher-actions"><button className="primary" onClick={() => setParams({ course: String(course.id) })}>Open course</button><button onClick={() => setAction({ mode: "edit", course })}><Pencil size={15}/>Edit course</button>
              <button onClick={() => setAction({ mode: "delete", course })}><Trash2 size={15}/>Delete course</button></div></div>
        </details>
      </article>)}
    </section>
    </>}
    {params.has("course") && <p role="status">{message}</p>}
    {action && <CourseDialog action={action} close={() => setAction(null)} onSaved={(updated, notice) => {
      if (action.mode === "create") setParams({ course: String(updated[updated.length - 1].id) });
      setCourses(updated); setMessage(notice); setAction(null);
    }}/>}
  </div>;
}
