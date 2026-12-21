import { useRef, useState } from 'react';
import type { Absence, Client, Upload } from '../types/index.ts';
import { selectEvidence, type EvidenceSource } from '../services/evidence.service.ts';
import { config } from '../constants/config.ts';
import { requiredText, secureEvidenceUrl, validateEvidence } from '../utils/validators.ts';
import { readable } from '../utils/format.ts';
export function useJustification(absence: Absence, remote: Client, done: () => void) {
  const [note, setNote] = useState('');
  const [file, setFile] = useState<Upload>();
  const [uploaded, setUploaded] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const action = useRef(false);
  async function perform(task: () => Promise<void>) {
    if (action.current) return;
    action.current = true; setBusy(true); setError(undefined);
    try { await task(); } catch (failure) { setError(readable(failure)); }
    finally { action.current = false; setBusy(false); }
  }
  const pick = (source: EvidenceSource) => perform(async () => {
    const selected = await selectEvidence(source);
    if (selected) { setFile(selected); setUploaded(undefined); }
  });
  const submit = () => perform(async () => {
    const normalizedNote = requiredText(note, config.limits.note, 'El motivo');
    if (!file) throw new Error('Selecciona una evidencia.');
    validateEvidence(file);
    const url = uploaded ?? (await remote.upload(file)).url;
    if (!secureEvidenceUrl(url)) throw new Error('El servidor no confirmó el archivo adjunto.');
    setUploaded(url);
    await remote.justify(absence.attendanceId, normalizedNote, url);
    done();
  });
  return { canSubmit: !busy && !!file && !!note.trim(), note, setNote, file, busy, error, pick, submit };
}
