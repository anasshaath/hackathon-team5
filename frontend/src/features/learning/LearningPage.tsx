import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { CompletionResponse, CourseResponse, ManagedCourseResponse, SectionResponse } from '@shared/api.types';
import { useAuth } from '@/app/providers/AuthProvider';
import { PageShell } from '@/components/PageShell';
import { RequestState } from '@/components/RequestState';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useResource } from '@/lib/useResource';

export function LearningPage() {
  const { courseId, sectionId } = useParams();
  const { user } = useAuth();
  const owner = user?.role === 'instructor';
  const course = useResource<CourseResponse | ManagedCourseResponse>(owner ? `/instructor/courses/${courseId}` : `/courses/${courseId}`);
  const section = useResource<SectionResponse>(`/courses/${courseId}/sections/${sectionId}`);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const current = section.data?.data.section;
  useEffect(() => { setMessage(''); setError(''); }, [sectionId]);
  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(section.retry, Math.max(1000, Date.parse(current.expiresAt) - Date.now() - 15000));
    return () => clearTimeout(timer);
  }, [current]);
  async function complete() {
    setBusy(true); setError('');
    try {
      const result = await api<CompletionResponse>(`/student/courses/${courseId}/sections/${sectionId}/completion`, { method: 'PUT' });
      setMessage(`Saved. Course progress: ${result.data.progress.progressPercent}%.`);
      section.retry();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save completion.'); }
    finally { setBusy(false); }
  }
  const navigation = <nav aria-label="Course sections" className="space-y-3">{course.data?.data.course.sections.map(s => <Link key={s.id} className={`block rounded-lg border p-3 ${String(s.id) === sectionId ? 'border-primary bg-muted font-bold' : 'border-border'}`} aria-current={String(s.id) === sectionId ? 'page' : undefined} to={`/learn/${courseId}/sections/${s.id}`}>{s.position}. {s.title}</Link>)}</nav>;
  return <PageShell title={course.data?.data.course.title ?? 'Learning'}><RequestState {...course} /><div className="grid min-w-0 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]"><aside className="hidden lg:block">{navigation}</aside><details className="lms-panel lg:hidden"><summary className="cursor-pointer font-bold">Course sections</summary>{navigation}</details><section className="min-w-0 space-y-5"><RequestState {...section} />{current && <><h2>{current.title}</h2><object key={current.pdfUrl} data={current.pdfUrl} type="application/pdf" className="h-[70vh] w-full max-w-full rounded-xl border border-border"><p>Your browser cannot display this PDF. <a className="lms-link" href={current.pdfUrl} target="_blank" rel="noreferrer">Open the PDF</a></p></object><div className="flex flex-wrap gap-3"><Button variant="outline" onClick={section.retry}>Reload PDF</Button><a className="lms-link" href={current.pdfUrl} target="_blank" rel="noreferrer">Open PDF</a>{!owner && <Button disabled={busy || !!current.completedAt} onClick={complete}>{current.completedAt ? 'Section completed' : busy ? 'Saving…' : 'Mark complete'}</Button>}{current.nextSectionId && <Link className="lms-link" to={`/learn/${courseId}/sections/${current.nextSectionId}`}>Next section →</Link>}</div></>}{message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}</section></div></PageShell>;
}
