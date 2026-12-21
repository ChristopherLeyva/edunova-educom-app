import type { AttendanceRow } from '../types/index.ts';
import { loadRows } from '../utils/list.ts';
import { useState } from 'react';
import { ApiError } from '../services/api.service.ts';
import type { Client } from '../types/index.ts';
import { useLoad } from './use-load.ts';
import { localDate, readable } from '../utils/format.ts';
import { requiredText } from '../utils/validators.ts';
import { config } from '../constants/config.ts';
export function useAttendance(remote: Client, revision: number) {
  const now = new Date();
  const year = now.getFullYear();
  const attendance = useLoad(() => remote.attendance(`${now.getFullYear()}-01-01`, localDate(now)), [remote, revision]);
  const requests = useLoad(() => Promise.all([remote.absences(), remote.justifications()]), [remote, revision]);
  const pending = useLoad(async () => {
    try { return await remote.pending(); }
    catch (error) { if (error instanceof ApiError && error.status === 403) return null; throw error; }
  }, [remote, revision]);
  const [reason, setReason] = useState('');
  const [rejectId, setRejectId] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  async function decideRequest(id: string, approve: boolean) {
    setBusy(true); setError(undefined);
    try { await remote.decideRequest(id, approve, approve ? '' : requiredText(reason, config.limits.note, 'El motivo')); setRejectId(undefined); setReason(''); await pending.refresh(); }
    catch (failure) { setError(readable(failure)); }
    finally { setBusy(false); }
  }
  const rows: AttendanceRow[] = [
    { kind: 'heading', key: 'heading:attendance', title: `Asistencia de mis hijos · ${year}` },
    ...loadRows('attendance', attendance, attendance.data?.length === 0 ? 'No hay registros de asistencia disponibles.' : undefined),
    ...(attendance.data ?? []).map(value => ({ kind: 'attendance' as const, key: `attendance:${value.studentId}`, value })),
    { kind: 'heading', key: 'heading:absences', title: 'Faltas que puedes justificar' },
    ...loadRows('absences', requests, requests.data?.[0].length === 0 ? 'Sin faltas pendientes.' : undefined),
    ...(requests.data?.[0] ?? []).map(value => ({ kind: 'absence' as const, key: `absence:${value.attendanceId}`, value })),
    { kind: 'heading', key: 'heading:requests', title: 'Mis solicitudes' },
    ...loadRows('requests', requests, requests.data?.[1].length === 0 ? 'Todavía no enviaste solicitudes.' : undefined),
    ...(requests.data?.[1] ?? []).map(value => ({ kind: 'justification' as const, key: `request:${value.id}`, value })),
    ...(pending.data ? [{ kind: 'heading' as const, key: 'heading:pending', title: 'Solicitudes por revisar' },
      ...loadRows('pending', pending, pending.data.length === 0 ? 'No hay solicitudes pendientes.' : undefined),
      ...pending.data.map(value => ({ kind: 'pending' as const, key: `pending:${value.id}`, value }))] : loadRows('pending', pending)),
  ];
  return { rows, canReject: !busy && !!reason.trim(), year, attendance, requests, pending, reason, setReason, rejectId, busy, error, decideRequest,
    refresh: () => { void attendance.refresh(); void requests.refresh(); void pending.refresh(); },
    reject: (id: string) => { if (rejectId === id) return decideRequest(id, false); setRejectId(id); setReason(''); },
  };
}
