import { validatedCache } from './cache.ts';
import { record, text, count } from './validation/values.ts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { sessionFrom, tenantOf } from '../services/api.service.ts';
import type { Session } from '../types/index.ts';

import { validatePin } from './validators.ts';

const sessionKey = 'educom.rn.session';
const installationKey = 'educom.rn.installation';
const keyOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

export async function loadSession() {
  const raw = await SecureStore.getItemAsync(sessionKey, keyOptions);
  if (!raw) return null;
  try {
    return sessionFrom(JSON.parse(raw));
  } catch {
    await saveSession(null);
    return null;
  }
}

export function saveSession(session: Session | null) {
  if (!session) return SecureStore.deleteItemAsync(sessionKey, keyOptions);
  const { accessToken, refreshToken } = session;
  return SecureStore.setItemAsync(sessionKey, JSON.stringify({ accessToken, refreshToken }), keyOptions);
}

export async function installationId() {
  const current = await SecureStore.getItemAsync(installationKey, keyOptions);
  if (current) return current;
  const id = Crypto.randomUUID();
  await SecureStore.setItemAsync(installationKey, id, keyOptions);
  return id;
}

function pinKey(userId: string) {
  return `educom.rn.pin.${userId.replace(/[^a-zA-Z0-9_.-]/g, '_')}`;
}

export async function unlockWithPin(userId: string, pin: string, create: boolean) {
  validatePin(pin);
  const key = pinKey(userId);
  const raw = await SecureStore.getItemAsync(key, keyOptions);
  let existing: { salt: string; hash: string; failures?: number; until?: number } | null = null;
  if (raw) {
    try {
      const value: unknown = JSON.parse(raw), stored = record(value);
      existing = { salt: text(stored.salt), hash: text(stored.hash),
        failures: stored.failures == null ? undefined : count(stored.failures),
        until: stored.until == null ? undefined : count(stored.until) };
      if (!/^[a-f0-9]{64}$/i.test(existing.hash)) throw new Error('Invalid PIN record');
    } catch { throw new Error('El PIN guardado no es válido. Cierra sesión para recuperar el acceso.'); }
  }
  if (!existing && !create) throw new Error('No se encontró tu PIN.');
  if ((existing?.until ?? 0) > Date.now()) throw new Error('Espera un minuto antes de volver a intentar.');
  const salt = existing?.salt ?? Crypto.randomUUID();
  const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
  if (existing && hash !== existing.hash) {
    const failures = existing.until ? 1 : (existing.failures ?? 0) + 1;
    await SecureStore.setItemAsync(key, JSON.stringify({
      ...existing, failures, until: failures >= 5 ? Date.now() + 60000 : 0,
    }), keyOptions);
    throw new Error('PIN incorrecto.');
  }
  await SecureStore.setItemAsync(key, JSON.stringify({ salt, hash }), keyOptions);
}

export async function hasPin(userId: string) {
  return Boolean(await SecureStore.getItemAsync(pinKey(userId), keyOptions));
}

export const cachePrefix = (session: Session) =>
  `educom.rn:${encodeURIComponent(tenantOf(session) || session.identity.session_id || session.identity.device_id || 'session')}:${encodeURIComponent(session.identity.sub)}:`;

export function scopedCache(session: Session) {
  return validatedCache(AsyncStorage, cachePrefix(session));
}
