import { useState } from 'react';
import type { Client } from '../types/index.ts';
import type { NotificationService } from '../services/inbox.service.ts';
import { useLoad } from './use-load.ts';
import { readable } from '../utils/format.ts';
export function useInbox(service: NotificationService, remote: Client, revision: number) {
  const [offset, setOffset] = useState(0);
  const page = useLoad(() => service.inbox(offset), [service, offset, revision]);
  const counts = useLoad(() => remote.counts(), [remote, revision]);
  const [action, setAction] = useState('');
  const [working, setWorking] = useState(false);
  function refresh() { void page.refresh(); void counts.refresh(); }
  async function readAll() {
    setWorking(true);
    try {
      setAction(await service.read() ? 'Todos los avisos se marcaron como leídos.' : 'Lecturas pendientes de sincronizar.');
      refresh();
    } catch (error) { setAction(readable(error)); }
    finally { setWorking(false); }
  }
  return { offset, setOffset, page, counts, action, working, refresh, readAll };
}
