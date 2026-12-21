import { useState } from 'react';
import { Linking } from 'react-native';
import { secureEvidenceUrl } from '../utils/validators.ts';
export function useEvidence(value?: string) {
  const [error, setError] = useState<string>();
  const available = !!value && secureEvidenceUrl(value);
  async function open() {
    if (!available || !value) return;
    setError(undefined);
    try { await Linking.openURL(value); } catch { setError('No se pudo abrir la evidencia.'); }
  }
  return { available, error, open };
}
