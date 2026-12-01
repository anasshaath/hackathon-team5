import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { CourseResponse, EnrollmentResponse } from '@shared/api.types';
import { useAuth } from '@/app/providers/AuthProvider';
import { PageShell } from '@/components/PageShell';
import { RequestState } from '@/components/RequestState';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useResource } from '@/lib/useResource';

export function CourseDetailsPage() {
  const { courseId } = useParams();
  const request = useResource<CourseResponse>(`/courses/${courseId}`);
  const { user, status } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const course = request.data?.data.course;
  async function enroll() {
    setBusy(true); setError('');
    try {
      await api<EnrollmentResponse>(`/courses/${courseId}/enroll`, { method: 'POST' });
      navigate(course?.sections[0] ? `/learn/${courseId}/sections/${course.sections[0].id}` : '/my-courses');
    } catch (e) { setError(e instanceof Error ? e.message : 'Enrollment failed.'); }
    finally { setBusy(false); }
  }
  return <PageShell title={course?.title ?? 'Course details'}><RequestState {...request} />{course && <div className="grid gap-8 lg:grid-cols-[2fr_1fr]"><div className="space-y-6"><p className="text-sm font-semibold text-muted-foreground">{course.category?.name} · Free course</p><p className="whitespace-pre-wrap text-lg">{course.description}</p><section className="lms-panel"><h2>What you’ll learn</h2><ol className="space-y-3">{course.sections.map(s => <li key={s.id}>{s.position}. {s.title}</li>)}</ol></section></div><aside className="lms-panel h-fit"><h2>{course.instructor.fullName}</h2><p>{course.instructor.bio}</p><p>{course.sectionCount} PDF sections</p>{status === 'ready' && !user ? <Link className="lms-link" to={`/login?next=${encodeURIComponent(`/courses/${courseId}`)}`}>Log in to enroll</Link> : user?.role === 'student' ? <Button disabled={busy} onClick={enroll}>{busy ? 'Enrolling…' : 'Enroll for free / Open course'}</Button> : user?.role === 'instructor' && user.id === course.instructor.id ? <Link className="lms-link" to={`/instructor/courses/${course.id}/edit`}>Manage course</Link> : <p>Student accounts can enroll in this course.</p>}{error && <p role="alert">{error}</p>}</aside></div>}</PageShell>;
}
