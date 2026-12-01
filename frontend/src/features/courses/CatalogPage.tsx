import { useSearchParams } from 'react-router';
import type { CategoriesResponse, CoursesResponse } from '@shared/api.types';
import { PageShell } from '@/components/PageShell';
import { RequestState } from '@/components/RequestState';
import { useResource } from '@/lib/useResource';
import { CourseCard } from './CourseCard';

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('categoryId') ?? '';
  const categories = useResource<CategoriesResponse>('/categories');
  const courses = useResource<CoursesResponse>(`/courses${category ? `?categoryId=${encodeURIComponent(category)}` : ''}`);
  return <PageShell title="Explore courses"><label className="mb-8 block max-w-sm">Category<select value={category} onChange={e => setParams(e.target.value ? { categoryId: e.target.value } : {})}><option value="">All categories</option>{categories.data?.data.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    <RequestState {...categories} /><RequestState {...courses} />
    {courses.data && (courses.data.data.courses.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{courses.data.data.courses.map(c => <CourseCard key={c.id} course={c} />)}</div> : <p className="lms-panel">No published courses in this category yet.</p>)}
  </PageShell>;
}
