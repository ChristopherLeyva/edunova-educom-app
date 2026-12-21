import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';
import { client, notificationService } from '../services/index.ts';
import { cachePrefix, scopedCache } from '../utils/storage.ts';
import type { Absence, History, Notice } from '../types/index.ts';
import { useAuth } from './auth.store.tsx';
function useResourceState() {
  const { session, stage, api } = useAuth();
  const scope = stage === 'ready' && session ? `${api.epoch}:${cachePrefix(session)}` : '';
  const selected = useRef({ scope, notices: new Map<string, Notice>(), history: new Map<string, History>(), absences: new Map<number, Absence>() });
  if (selected.current.scope !== scope) selected.current = { scope, notices: new Map(), history: new Map(), absences: new Map() };
  const [revision, setRevision] = useState(0);
  const invalidate = useCallback(() => setRevision(value => value + 1), []);
  const resources = useMemo(() => {
    if (!scope || !session) return null;
    const remote = client(api, session.identity.sub);
    return { remote, service: notificationService(remote, scopedCache(session)), userId: session.identity.sub };
  }, [api, scope]);
  useEffect(() => {
    if (!scope) return;
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') invalidate(); });
    return () => subscription.remove();
  }, [scope, invalidate]);
  return resources ? { ...resources, revision, invalidate,
    rememberNotice: (value: Notice) => selected.current.notices.set(value.id, value),
    notice: (id: string) => selected.current.notices.get(id),
    rememberHistory: (value: History) => selected.current.history.set(value.id, value),
    history: (id: string) => selected.current.history.get(id),
    rememberAbsence: (value: Absence) => selected.current.absences.set(value.attendanceId, value),
    absence: (id: number) => selected.current.absences.get(id),
  } : null;
}
const ResourcesContext = createContext<ReturnType<typeof useResourceState>>(null);
export function ResourcesProvider({ children }: PropsWithChildren) {
  const value = useResourceState();
  return <ResourcesContext value={value}>{children}</ResourcesContext>;
}
export function useResources() {
  const value = useContext(ResourcesContext);
  if (!value) throw new Error('An unlocked session is required');
  return value;
}
