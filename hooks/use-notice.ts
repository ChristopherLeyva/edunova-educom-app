import { useState } from 'react';
import type { Client, Notice } from '../types/index.ts';
import type { NotificationService } from '../services/inbox.service.ts';
import { readable } from '../utils/format.ts';
import { config } from '../constants/config.ts';
export function useNotice(notice: Notice, service: NotificationService, remote: Client) {
  const [read, setRead] = useState(notice.isRead);
  const [response, setResponse] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string>();
  async function perform(task: () => Promise<void>) {
    setBusy(true); setError(undefined);
    try { await task(); } catch (failure) { setError(readable(failure)); }
    finally { setBusy(false); }
  }
  const markRead = () => perform(async () => {
    const synced = await service.read(notice.id);
    setRead(true); setMessage(synced ? 'Aviso leído.' : 'Lectura pendiente de sincronizar.');
  });
  const acknowledge = () => perform(async () => {
    if (confirmed) return;
    const normalizedResponse = response.trim();
    if (normalizedResponse.length > config.limits.response) throw new Error('La respuesta no puede superar 20 caracteres.');
    await remote.acknowledge(notice.id, normalizedResponse); setConfirmed(true); setMessage('Recepción confirmada.');
  });
  return { read, response, setResponse, confirmed, busy, message, error, markRead, acknowledge };
}
