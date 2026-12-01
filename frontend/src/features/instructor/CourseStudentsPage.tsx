import { Link, useParams } from 'react-router';
import type { CourseStudentsResponse } from '@shared/api.types';
import { PageShell } from '@/components/PageShell';
import { RequestState } from '@/components/RequestState';
import { useResource } from '@/lib/useResource';

export function CourseStudentsPage() {
  const { courseId } = useParams();
  const request = useResource<CourseStudentsResponse>(`/instructor/courses/${courseId}/students`);
  return <PageShell title="Student progress"><Link className="lms-link" to={`/instructor/courses/${courseId}/edit`}>← Back to course</Link><RequestState {...request} />{request.data?.data.students.length === 0 && <p className="lms-panel">No students have enrolled yet.</p>}{request.data && <div className="overflow-x-auto"><table><thead><tr><th>Student</th><th>Enrolled</th><th>Sections complete</th><th>Progress</th></tr></thead><tbody>{request.data.data.students.map(s => <tr key={s.studentId}><td>{s.fullName}</td><td>{new Date(s.enrolledAt).toLocaleDateString()}</td><td>{s.completedSections} / {s.totalSections}</td><td>{s.progressPercent}%</td></tr>)}</tbody></table></div>}</PageShell>;
}
