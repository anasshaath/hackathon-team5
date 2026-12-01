import { Link } from 'react-router';
import type { InstructorCoursesResponse } from '@shared/api.types';
import { PageShell } from '@/components/PageShell';
import { RequestState } from '@/components/RequestState';
import { useResource } from '@/lib/useResource';

export function LiveInstructorPage() {
  const request = useResource<InstructorCoursesResponse>('/instructor/courses');
  return <PageShell title="Instructor workspace"><Link className="lms-link" to="/instructor/courses/new">+ Create course</Link><RequestState {...request} />{request.data?.data.courses.length === 0 && <p className="lms-panel">Create your first draft to start teaching.</p>}<div className="mt-6 grid gap-6 sm:grid-cols-2">{request.data?.data.courses.map(c => <article key={c.id} className="lms-panel"><p className="text-sm text-muted-foreground">{c.isPublished ? 'Published' : 'Draft'} · {c.category?.name ?? 'Unassigned'}</p><h2>{c.title}</h2><p>{c.sectionCount} sections · {c.studentCount} students enrolled</p><div className="flex flex-wrap gap-4"><Link className="lms-link" to={`/instructor/courses/${c.id}/edit`}>Edit course</Link><Link className="lms-link" to={`/instructor/courses/${c.id}/students`}>Student progress</Link>{c.isPublished && <Link className="lms-link" to={`/courses/${c.id}`}>Public page</Link>}</div></article>)}</div></PageShell>;
}
