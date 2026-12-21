import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { config } from '../constants/config.ts';
import { ApiError } from '../services/api.service.ts';
import { installationId } from '../utils/storage.ts';
import { accessState, digitsOnly, validateAccess } from '../utils/validators.ts';
import { readable } from '../utils/format.ts';
import type { AccessRequest, Client } from '../types/index.ts';
export function useAccess(remote: Client, onEnter: (id: string, proof: string) => Promise<void>) {
  const [nationalId, setNationalId] = useState('');
  const [phone, setPhone] = useState('');
  const [request, setRequest] = useState<AccessRequest>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [poll, setPoll] = useState(0);
  const action = useRef(false);

  async function execute(task: () => Promise<void>) {
    if (action.current) return;
    action.current = true;
    setBusy(true);
    setError(undefined);
    try { await task(); }
    catch (failure) { setError(readable(failure)); }
    finally { setBusy(false); action.current = false; }
  }

  useEffect(() => {
    if (!request || request.status !== 'PENDING') return;
    const id = request.requestId;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    let retries = 0;
    const check = async () => {
      try {
        const result = await remote.status(id, request.requestProof);
        if (cancelled) return;
        retries = 0;
        setError(undefined);
        const { status } = accessState({ ...request, ...result });
        if (status !== 'PENDING') setRequest(previous => previous?.requestId === id ? { ...previous, status } : previous);
        else timer = setTimeout(check, config.accessPolling.interval);
      } catch (failure) {
        if (cancelled) return;
        if (failure instanceof ApiError && failure.offline && retries++ < config.accessPolling.offlineRetries) {
          timer = setTimeout(check, config.accessPolling.interval * retries);
        } else {
          setError(readable(failure));
        }
      }
    };
    timer = setTimeout(check, poll ? 0 : config.accessPolling.initialDelay);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [poll, remote, request]);

  const submit = () => execute(async () => {
    validateAccess(nationalId, phone);
    const result = await remote.access(nationalId, phone, await installationId(), Platform.OS);
    setRequest(accessState(result));
  });
  return { nationalId, phone, request, busy, error, submit,
    changeNationalId: (value: string) => setNationalId(digitsOnly(value)), changePhone: (value: string) => setPhone(digitsOnly(value)),
    retry: () => { setError(undefined); setPoll(value => value + 1); },
    enter: () => execute(async () => { if (request?.status === 'APPROVED') await onEnter(request.requestId, request.requestProof); }),
    reset: () => { setError(undefined); setRequest(undefined); },
  };
}
