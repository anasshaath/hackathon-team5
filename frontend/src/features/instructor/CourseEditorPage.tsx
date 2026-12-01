import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { CategoriesResponse, ManagedCourse, ManagedCourseResponse, UploadKind, UploadResponse } from '@shared/api.types';
import { PageShell } from '@/components/PageShell';
import { RequestState } from '@/components/RequestState';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useResource } from '@/lib/useResource';

async function upload(file: File, kind: UploadKind) {
  const body = new FormData(); body.set('kind', kind); body.set('file', file);
  return (await api<UploadResponse>('/uploads', { method: 'POST', body })).data.upload.url;
}
function MetadataForm({ course, saved }: { course: ManagedCourse | null; saved: (course: ManagedCourse) => void }) {
  const categories = useResource<CategoriesResponse>('/categories');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setError('');
    try {
      const image = form.get('image');
      const imageUrl = image instanceof File && image.size ? await upload(image, 'courseImage') : course?.imageUrl ?? null;
      const response = await api<ManagedCourseResponse>(course ? `/instructor/courses/${course.id}` : '/instructor/courses', { method: course ? 'PATCH' : 'POST', body: { title: String(form.get('title')), description: String(form.get('description')).trim() || null, categoryId: form.get('categoryId') ? Number(form.get('categoryId')) : null, imageUrl } });
      saved(response.data.course);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save course.'); }
    finally { setBusy(false); }
  }
  return <form className="lms-panel" onSubmit={submit}><h2>Course details</h2><fieldset disabled={busy} className="space-y-5"><label>Course title<input name="title" required maxLength={120} defaultValue={course?.title} /></label><label>Description<textarea name="description" rows={5} maxLength={2000} defaultValue={course?.description ?? ''} /></label><label>Category<select name="categoryId" defaultValue={course?.category?.id ?? ''}><option value="">Choose category</option>{categories.data?.data.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><RequestState {...categories} /><label>Course image (JPEG, PNG or WebP, up to 5 MiB)<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>{course?.imageUrl && <img src={course.imageUrl} alt="Current course cover" className="h-28 rounded-lg object-cover" />}<Button type="submit" disabled={busy}>{busy ? 'Saving…' : course ? 'Save details' : 'Create draft'}</Button></fieldset>{error && <p role="alert">{error}</p>}</form>;
}
function SectionsEditor({ course, reload }: { course: ManagedCourse; reload: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function mutate(operation: () => Promise<unknown>) {
    setBusy(true); setError('');
    try { await operation(); reload(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not save.'); }
    finally { setBusy(false); }
  }
  function saveSection(event: FormEvent<HTMLFormElement>, sectionId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void mutate(async () => {
      const file = form.get('pdf');
      const pdfUrl = file instanceof File && file.size ? await upload(file, 'sectionPdf') : undefined;
      await api(`/instructor/courses/${course.id}/sections${sectionId ? `/${sectionId}` : ''}`, { method: sectionId ? 'PATCH' : 'POST', body: { title: String(form.get('title')), ...(pdfUrl ? { pdfUrl } : {}) } });
    });
  }
  function move(index: number, direction: number) {
    const sectionIds = course.sections.map(s => s.id);
    [sectionIds[index], sectionIds[index + direction]] = [sectionIds[index + direction], sectionIds[index]];
    void mutate(() => api(`/instructor/courses/${course.id}/section-order`, { method: 'PUT', body: { sectionIds } }));
  }
  return <section className="space-y-6"><h2>PDF sections</h2>{course.sections.map((s, index) => <div className="lms-panel" key={s.id}><form onSubmit={e => saveSection(e, s.id)}><fieldset disabled={busy} className="space-y-4"><label>Section {s.position} title<input name="title" required maxLength={120} defaultValue={s.title} /></label><label>Replace PDF (optional, up to 20 MiB)<input name="pdf" type="file" accept="application/pdf" /></label><div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>Save section</Button><Button variant="outline" disabled={busy || index === 0} onClick={() => move(index, -1)}>Move up</Button><Button variant="outline" disabled={busy || index === course.sections.length - 1} onClick={() => move(index, 1)}>Move down</Button><Link className="lms-link" to={`/learn/${course.id}/sections/${s.id}`}>Preview PDF</Link></div></fieldset></form></div>)}<form className="lms-panel" onSubmit={e => saveSection(e)}><h3>Add PDF section</h3><fieldset disabled={busy} className="space-y-4"><label>Section title<input name="title" required maxLength={120} /></label><label>PDF (up to 20 MiB)<input name="pdf" type="file" required accept="application/pdf" /></label><Button type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Upload and add section'}</Button></fieldset></form>{!course.isPublished && <div className="lms-panel"><p>Publishing requires a title, description, category, course image and at least one PDF section.</p><Button disabled={busy} onClick={() => void mutate(() => api(`/instructor/courses/${course.id}/publish`, { method: 'POST' }))}>Publish course</Button></div>}{error && <p role="alert">{error}</p>}</section>;
}
export function CourseEditorPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const request = useResource<ManagedCourseResponse>(courseId ? `/instructor/courses/${courseId}` : null);
  const [notice, setNotice] = useState('');
  const course = request.data?.data.course ?? null;
  return <PageShell title={courseId ? 'Edit course' : 'Create a course'}><Link className="lms-link" to="/instructor">← Instructor workspace</Link><RequestState {...request} />{(!courseId || course) && <div className="mt-6 space-y-10"><MetadataForm key={course ? `${course.id}-${course.imageUrl}` : 'new'} course={course} saved={saved => { setNotice('Course saved.'); if (!courseId) navigate(`/instructor/courses/${saved.id}/edit`, { replace: true }); else request.retry(); }} />{course && <SectionsEditor course={course} reload={request.retry} />}</div>}{notice && <p role="status">{notice}</p>}</PageShell>;
}
