import { useEffect, useState } from 'react';
import { api } from './api';

export function useResource<T>(path: string | null) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<{ path: string | null; data: T | null; loading: boolean; error: string | null }>({ path, data: null, loading: !!path, error: null });
  useEffect(() => {
    if (!path) { setState({ path, data: null, loading: false, error: null }); return; }
    const controller = new AbortController();
    setState(previous => ({ path, data: previous.path === path ? previous.data : null, loading: true, error: null }));
    api<T>(path, { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) setState({ path, data, loading: false, error: null });
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setState(previous => ({ path, data: previous.path === path ? previous.data : null, loading: false, error: error instanceof Error ? error.message : 'Request failed.' }));
    });
    return () => controller.abort();
  }, [path, revision]);
  return { ...(state.path === path ? state : { data: null, loading: !!path, error: null }), retry: () => setRevision(r => r + 1) };
}
