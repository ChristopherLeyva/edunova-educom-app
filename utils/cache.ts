import type { Decoder } from './validation/values.ts';
export interface CacheStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  getAllKeys(): Promise<readonly string[]>;
  multiRemove(keys: string[]): Promise<void>;
}
type Scope = { epoch: number; pending: Promise<void> };
const stores = new WeakMap<CacheStorage, Map<string, Scope>>();
/** All handles for a scope share serialization and invalidation, including expiration. */
export function validatedCache(storage: CacheStorage, prefix: string) {
  let scopes = stores.get(storage);
  if (!scopes) { scopes = new Map(); stores.set(storage, scopes); }
  let scope = scopes.get(prefix);
  if (!scope) { scope = { epoch: 0, pending: Promise.resolve() }; scopes.set(prefix, scope); }
  const state = scope;
  const epoch = state.epoch;
  function serial<T>(action: () => Promise<T>) {
    const result = state.pending.then(action);
    state.pending = result.then(() => undefined, () => undefined);
    return result;
  }
  return {
    get<T>(key: string, decode: Decoder<T>): Promise<T | null> {
      return serial(async () => {
        if (epoch !== state.epoch) return null;
        const raw = await storage.getItem(prefix + key);
        if (raw === null || epoch !== state.epoch) return null;
        try { const value: unknown = JSON.parse(raw); return decode(value); }
        catch { await storage.removeItem(prefix + key); return null; }
      });
    },
    put(key: string, value: unknown) {
      return serial(async () => {
        if (epoch === state.epoch) await storage.setItem(prefix + key, JSON.stringify(value));
      });
    },
    clear() {
      state.epoch++;
      return serial(async () => {
        const keys = (await storage.getAllKeys()).filter(key => key.startsWith(prefix));
        if (keys.length) await storage.multiRemove(keys);
      });
    },
  };
}
