import type { Profile, ProfileRow, LoadRow } from '../types/index.ts';
/** Flatten families into separately virtualized rows; shared children retain parent-scoped keys. */
export function profileRows(profile?: Profile): ProfileRow[] {
  return profile?.participants.flatMap(person => [
    { kind: 'person' as const, key: `person:${person.id}`, person },
    ...(person.children ?? []).map(child => ({ kind: 'child' as const,
      key: `child:${person.id}:${child.id}`, parentName: person.fullName, child })),
  ]) ?? [];
}
export function loadRows(key: string, state: { busy: boolean; error?: string; offline?: boolean; data?: unknown; refresh: () => Promise<void> }, empty?: string): LoadRow[] {
  const busy = state.busy && state.data === undefined;
  return busy || state.error || state.offline || empty
    ? [{ kind: 'load', key: `load:${key}`, busy, error: state.error, offline: state.offline, empty, retry: state.refresh }]
    : [];
}
