import { Navigate, Outlet, useLocation } from 'react-router';
import type { Role } from '@shared/api.types';
import { useAuth } from '../providers/AuthProvider';
import { PageShell } from '@/components/PageShell';
import { RequestState } from '@/components/RequestState';

export function ProtectedRoute({ roles }: { roles: Role[] }) {
  const { status, user, retry, revision } = useAuth();
  const location = useLocation();
  if (status !== 'ready') return <PageShell title="Your account"><RequestState loading={status === 'loading'} error={status === 'error' ? 'Your session could not be checked.' : null} retry={retry} /></PageShell>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (!roles.includes(user.role)) return <PageShell title="Access restricted"><p>Your account does not have access to this page.</p></PageShell>;
  return <Outlet key={`${user.id}-${location.pathname === '/settings' ? 'settings' : revision}`} />;
}
