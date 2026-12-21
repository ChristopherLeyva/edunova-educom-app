import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../services/api.service.ts';
import { readable } from '../utils/format.ts';

export function useLoad<T>(load: () => Promise<T>, dependencies: readonly unknown[]) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(true);
  const [offline, setOffline] = useState(false);
  const run = useRef(0);
  const mounted = useRef(false);
  async function refresh() {
    if (!mounted.current) return;
    const attempt = ++run.current;
    setBusy(true); setError(undefined); setOffline(false);
    try {
      const result = await load();
      if (mounted.current && attempt === run.current) setData(result);
    } catch (failure) {
      if (mounted.current && attempt === run.current) {
        setOffline(failure instanceof ApiError && failure.status === 0);
        setError(readable(failure));
      }
    } finally {
      if (mounted.current && attempt === run.current) setBusy(false);
    }
  }
  useEffect(() => {
    mounted.current = true;
    setData(undefined);
    void refresh();
    return () => { mounted.current = false; run.current++; };
    // Resource identity is supplied by the caller, not by the render closure.
  }, dependencies);
  return { data, error, busy, offline, refresh };
}
