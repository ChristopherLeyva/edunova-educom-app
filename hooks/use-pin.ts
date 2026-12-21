import { useRef, useState } from 'react';
import { digitsOnly, validatePin } from '../utils/validators.ts';
import { readable } from '../utils/format.ts';
export function usePin(create: boolean, unlock: (pin: string) => Promise<void>, signOut: () => Promise<void>) {
  const [pin, setPin] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const action = useRef(false);
  async function perform(fn: () => Promise<void>) {
    if (action.current) return;
    action.current = true;
    setBusy(true);
    setError(undefined);
    try { await fn(); }
    catch (failure) { setError(readable(failure)); setPin(''); setConfirmation(''); }
    finally { setBusy(false); action.current = false; }
  }
  return { canSubmit: !busy && pin.length === 4, pin, confirmation, busy, error,
    changePin: (value: string) => setPin(digitsOnly(value)), changeConfirmation: (value: string) => setConfirmation(digitsOnly(value)),
    submit: () => perform(async () => { validatePin(pin, create ? confirmation : undefined); await unlock(pin); }),
    logout: () => perform(signOut),
  };
}
