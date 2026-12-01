import { Button } from './ui/button';

export function RequestState({ loading, error, retry }: { loading: boolean; error: string | null; retry: () => void }) {
  if (loading) return <p role="status" aria-busy="true" className="py-8 text-muted-foreground">Loading…</p>;
  if (error) return <div role="alert" className="lms-panel"><p>{error}</p><Button onClick={retry}>Try again</Button></div>;
  return null;
}
