import { useState } from 'react';
import type { Client } from '../types/index.ts';
import { useLoad } from './use-load.ts';
import { readable } from '../utils/format.ts';
export function useConversations(remote: Client, revision: number) {
  const [deleted, setDeleted] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string>();
  const list = useLoad(() => remote.conversations(deleted), [remote, deleted, revision]);
  const institution = useLoad(() => remote.institution(), [remote, revision]);
  const items = Array.isArray(list.data) ? list.data : [];
  async function restore(id: string) {
    setWorking(true); setError(undefined);
    try { await remote.restore(id); await list.refresh(); }
    catch (failure) { setError(readable(failure)); }
    finally { setWorking(false); }
  }
  return { deleted, setDeleted, working, error, list, institution, items, restore,
    refresh: () => { void list.refresh(); void institution.refresh(); },
  };
}
