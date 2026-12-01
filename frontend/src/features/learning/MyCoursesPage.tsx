import { Link } from 'react-router';
import type { StudentCoursesResponse } from '@shared/api.types';
import { PageShell } from '@/components/PageShell';
import { RequestState } from '@/components/RequestState';
import { useResource } from '@/lib/useResource';
import { CertificateButton } from './CertificateButton';

export function MyCoursesPage() {
  const request = useResource<StudentCoursesResponse>('/student/courses');
  return <PageShell title="My courses"><RequestState {...request} />{request.data?.data.enrollments.length === 0 && <p className="lms-panel">You haven’t enrolled yet. <Link className="lms-link" to="/courses">Explore free courses</Link></p>}<div className="grid gap-6 sm:grid-cols-2">{request.data?.data.enrollments.map(e => {
    const next = e.progress.nextSectionId ?? e.sectionCompletions[0]?.sectionId;
    return <article className="lms-panel" key={e.id}><h2>{e.course.title}</h2><p>{e.progress.completedSections} of {e.progress.totalSections} sections completed · {e.progress.progressPercent}%</p><progress className="w-full accent-primary" max={100} value={e.progress.progressPercent} aria-label={`${e.course.title} progress`} />{next && <Link className="lms-link" to={`/learn/${e.course.id}/sections/${next}`}>{e.progress.nextSectionId ? 'Continue learning' : 'Review course'}</Link>}{e.progress.totalSections > 0 && e.progress.progressPercent === 100 && <CertificateButton courseId={e.course.id} />}</article>;
  })}</div></PageShell>;
}
