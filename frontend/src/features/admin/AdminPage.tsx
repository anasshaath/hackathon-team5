import { useState } from 'react';
import { Link } from 'react-router';
import type { AdminCoursesResponse, AdminInstructorsResponse, AdminStatsResponse, AdminStudentsResponse } from '@shared/api.types';
import { PageShell } from '@/components/PageShell';
import { RequestState } from '@/components/RequestState';
import { Button } from '@/components/ui/button';
import { useResource } from '@/lib/useResource';

type Tab = 'students' | 'instructors' | 'courses';
export function AdminPage() {
  const accountManagementLink = <Link className="lms-link" to="/admin/accounts">Manage student and instructor accounts</Link>;
  const [tab, setTab] = useState<Tab>('students');
  const stats = useResource<AdminStatsResponse>('/admin/stats');
  const students = useResource<AdminStudentsResponse>(tab === 'students' ? '/admin/students' : null);
  const instructors = useResource<AdminInstructorsResponse>(tab === 'instructors' ? '/admin/instructors' : null);
  const courses = useResource<AdminCoursesResponse>(tab === 'courses' ? '/admin/courses' : null);
  const active = tab === 'students' ? students : tab === 'instructors' ? instructors : courses;
  return <PageShell title="Admin overview">{accountManagementLink}<RequestState {...stats} />{stats.data && <div className="mb-8 grid gap-4 sm:grid-cols-3">{[['Courses', stats.data.data.totalCourses], ['Students', stats.data.data.studentCount], ['Instructors', stats.data.data.instructorCount]].map(([label, value]) => <div key={label} className="lms-panel"><p>{label}</p><strong className="text-3xl">{value}</strong></div>)}</div>}<p className="mb-6 text-muted-foreground">Read-only overview. Course totals include drafts.</p><nav aria-label="Admin tables" className="mb-6 flex flex-wrap gap-3">{(['students', 'instructors', 'courses'] as const).map(t => <Button key={t} variant={tab === t ? 'default' : 'outline'} aria-pressed={tab === t} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</Button>)}</nav><RequestState {...active} /><div className="overflow-x-auto">{tab === 'students' && students.data && <table><caption className="sr-only">Students</caption><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Courses</th></tr></thead><tbody>{students.data.data.students.map(s => <tr key={s.id}><td>{s.fullName}</td><td>{s.email}</td><td>{s.phone ?? '—'}</td><td>{new Date(s.createdAt).toLocaleDateString()}</td><td>{s.enrolledCourseCount}: {s.courses.map(c => c.title).join(', ')}</td></tr>)}</tbody></table>}{tab === 'instructors' && instructors.data && <table><caption className="sr-only">Instructors</caption><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Courses</th><th>Published</th><th>Drafts</th><th>Students</th></tr></thead><tbody>{instructors.data.data.instructors.map(i => <tr key={i.id}><td>{i.fullName}</td><td>{i.email}</td><td>{i.phone ?? '—'}</td><td>{i.courseCount}</td><td>{i.publishedCourseCount}</td><td>{i.draftCourseCount}</td><td>{i.studentCount}</td></tr>)}</tbody></table>}{tab === 'courses' && courses.data && <table><caption className="sr-only">Courses</caption><thead><tr><th>Course</th><th>Category</th><th>Instructor</th><th>Status</th><th>Sections</th><th>Students</th></tr></thead><tbody>{courses.data.data.courses.map(c => <tr key={c.id}><td>{c.title}</td><td>{c.category?.name ?? '—'}</td><td>{c.instructor.fullName}</td><td>{c.isPublished ? 'Published' : 'Draft'}</td><td>{c.sectionCount}</td><td>{c.studentCount}</td></tr>)}</tbody></table>}</div>{active.data && (tab === 'students' ? students.data?.data.students.length === 0 : tab === 'instructors' ? instructors.data?.data.instructors.length === 0 : courses.data?.data.courses.length === 0) && <p className="lms-panel">No records yet.</p>}</PageShell>;
}
