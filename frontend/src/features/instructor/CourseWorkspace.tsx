import { useState, type FormEvent } from "react";
import { ArrowLeft, BookOpen, Pencil } from "lucide-react";
import { saveLesson, type Course } from "./instructor.mock";
import type { Lesson } from "./lessons";

function LessonEditor({ courseId, lesson, onSaved }: {
  courseId: number;
  lesson: Lesson;
  onSaved: (courses: Course[]) => void;
}) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    if (!title) {
      setError("Enter a lesson title.");
      return;
    }
    try {
      onSaved(saveLesson(courseId, { ...lesson, title, notes: String(data.get("notes")).trim() }));
      setError("");
      setMessage("Lesson saved in this browser.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save this lesson.");
    }
  }
  return <form className="teacher-lesson-form" onSubmit={submit} onChange={() => { setMessage(""); setError(""); }}>
    <label>Lesson title<input name="title" required maxLength={120} defaultValue={lesson.title}/></label>
    <label>Teaching notes<textarea name="notes" rows={8} maxLength={10000} defaultValue={lesson.notes} placeholder="Plan the topics, examples and activities for this lesson."/></label>
    <p className="teacher-form-help">PDF materials depend on the upload service. Titles and teaching notes are demo data saved in this browser.</p>
    {error && <p role="alert">{error}</p>}
    <p role="status">{message}</p>
    <button className="primary">Save lesson</button>
  </form>;
}

export function CourseWorkspace({ course, onBack, onEdit, onSaved }: {
  course: Course;
  onBack: () => void;
  onEdit: () => void;
  onSaved: (courses: Course[]) => void;
}) {
  const [selection, setSelection] = useState<number | null>(null);
  const lesson = course.lessons.find(item => item.id === selection);
  const [pendingLesson, setPendingLesson] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [editorRevision, setEditorRevision] = useState(0);

  function selectLesson(id: number | null) {
    if (selection === id) return;
    if (dirty) {
      setPendingLesson(id);
      setLeaving(true);
      return;
    }
    setSelection(id);
  }

  return <section className="teacher-course-workspace" aria-label="Course workspace">
    <button type="button" onClick={() => {
      if (dirty && !window.confirm("Leave this course and discard unsaved lesson changes?")) return;
      onBack();
    }}><ArrowLeft size={16}/>My courses</button>
    <header className="teacher-course-heading"><div><p>{course.category?.name ?? "Unassigned category"} · {course.isPublished ? "Published" : "Draft"}</p><h1>{course.title}</h1><p className="teacher-enrollment">{course.studentCount} {course.studentCount === 1 ? "student" : "students"} enrolled</p></div>
      <button onClick={() => {
        if (dirty && !window.confirm("Discard unsaved lesson changes before editing the course?")) return;
        setDirty(false);
        setLeaving(false);
        setEditorRevision(revision => revision + 1);
        onEdit();
      }}><Pencil size={15}/>Edit course details</button></header>
    <div className="teacher-course-grid">
      <nav className="teacher-lesson-sidebar" aria-label="Course lessons">
        <h2>Course content <span>{course.lessons.length} lessons</span></h2>
        <button aria-current={!lesson ? "page" : undefined} onClick={() => selectLesson(null)}><BookOpen size={16}/>Course overview</button>
        <ol>{course.lessons.map((item, index) => <li key={item.id}>
          <button aria-current={lesson?.id === item.id ? "page" : undefined} onClick={() => selectLesson(item.id)}>
            <span className="teacher-lesson-number">{index + 1}</span><span>{item.title}</span>
          </button>
        </li>)}</ol>
      </nav>
      <div className="teacher-lesson-panel">
        {leaving && <div className="teacher-unsaved" role="alert">
          <p>This lesson has unsaved changes.</p>
          <button onClick={() => { setSelection(pendingLesson); setDirty(false); setLeaving(false); }}>Discard and continue</button>
          <button onClick={() => setLeaving(false)}>Keep editing</button>
        </div>}
        {lesson ? <div onChange={() => setDirty(true)}>
          <p className="teacher-role">Lesson {course.lessons.indexOf(lesson) + 1} of {course.lessons.length}</p>
          <h2>{lesson.title}</h2>
          <LessonEditor key={course.id + "-" + lesson.id + "-" + editorRevision} courseId={course.id} lesson={lesson} onSaved={updated => { onSaved(updated); setDirty(false); setLeaving(false); }}/>
        </div> : <>
          <h2>Course overview</h2>
          <p>{course.description || "Add a course description to introduce learners to this course."}</p>
          <h3>Learning outcomes</h3>
          <p className="teacher-outcomes">{course.outcomes || "Add the skills learners will gain in course details."}</p>
          <p className="teacher-form-help">Select a lesson in the sidebar to name it and prepare your teaching notes.</p>
          {!course.lessons.length && <button onClick={onEdit}>Add lessons</button>}
        </>}
      </div>
    </div>
  </section>;
}
