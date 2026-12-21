import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { Api, ApiError, sessionFrom } from '../services/api.service.ts';
import { client } from '../services/index.ts';
import { nativeTransport } from '../services/transport.service.ts';
import { finishSessionCleanup } from '../services/session-cleanup.service.ts';
import { hasPin, loadSession, saveSession, scopedCache, unlockWithPin } from '../utils/storage.ts';
import type { Session } from '../types/index.ts';
import { readable } from '../utils/format.ts';
export type AuthStage = 'loading' | 'intro' | 'access' | 'pin' | 'ready' | 'cleaning';
import { config } from '../constants/config.ts';

function useAuthState() {
  const [session, setSession] = useState<Session | null>(null);
  const [stage, setStage] = useState<AuthStage>('loading');
  const [createPin, setCreatePin] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [firstAccess, setFirstAccess] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const transition = useRef(0);
  const pendingCleanup = useRef<(() => Promise<void>) | undefined>(undefined);
  const [api] = useState(() => new Api(config.apiBaseUrl, saveSession, expired, nativeTransport));

  async function clean(old: Session | null, credentials: Promise<void>, id: number, message?: string, cleanup?: () => Promise<void>) {
    setSession(null); setStage('cleaning'); setCleaning(true); setNotice(undefined);
    try {
      await finishSessionCleanup(credentials, cleanup ?? (() => old ? scopedCache(old).clear() : Promise.resolve()));
      if (transition.current === id && !api.session) {
        pendingCleanup.current = undefined; setFirstAccess(false); setNotice(message); setStage('access');
      }
    } catch (error) {
      if (transition.current === id) setNotice(readable(error));
    } finally {
      if (transition.current === id) setCleaning(false);
    }
  }
  async function expired(old: Session, credentials: Promise<void>) {
    const id = ++transition.current;
    const message = 'Tu sesión terminó. Solicita acceso nuevamente.';
    pendingCleanup.current = () => clean(old, api.setSession(null), id, message);
    await clean(old, credentials, id, message);
  }
  useEffect(() => {
    const id = ++transition.current;
    void (async () => {
      try {
        const restored = await loadSession();
        if (id !== transition.current) return;
        if (!restored) { setStage('intro'); return; }
        const create = !await hasPin(restored.identity.sub);
        if (id !== transition.current) return;
        await api.setSession(restored);
        if (id !== transition.current) return;
        setSession(restored); setCreatePin(create); setStage('pin');
      } catch (error) {
        if (id === transition.current) { setNotice(readable(error)); setStage('access'); }
      }
    })();
    return () => { transition.current++; };
  }, [api]);
  async function enter(id: string, proof: string) {
    const attempt = ++transition.current;
    const next = sessionFrom(await client(api).enter(id, proof));
    const create = !await hasPin(next.identity.sub);
    if (attempt !== transition.current) return;
    await api.setSession(next);
    if (attempt !== transition.current) return;
    setSession(next); setCreatePin(create); setNotice(undefined); setStage('pin');
  }
  async function unlock(pin: string) {
    const current = session;
    if (!current || stage !== 'pin') return;
    const attempt = transition.current;
    await unlockWithPin(current.identity.sub, pin, createPin);
    if (attempt !== transition.current) return;
    if (current.identity.exp * 1000 <= Date.now() + 30000) {
      try { await api.refresh(); }
      catch (error) {
        if (!(error instanceof ApiError && (error.offline || error.status >= 500 || error.status === 403))) throw error;
      }
    }
    if (attempt === transition.current && api.session) { setSession(api.session); setCreatePin(false); setStage('ready'); }
  }
  async function logout(cleanup?: () => Promise<void>) {
    const id = ++transition.current, old = api.session;
    setStage('cleaning'); setCleaning(true);
    let message: string | undefined;
    try { if (old?.identity.session_id) await client(api).close(old.identity.session_id); }
    catch { message = 'Sesión cerrada en el teléfono. El colegio no confirmó el cierre remoto.'; }
    if (id !== transition.current) return;
    pendingCleanup.current = () => clean(old, api.setSession(null), id, message, cleanup);
    await clean(old, api.setSession(null), id, message, cleanup);
  }
  function startAccess() { setFirstAccess(true); setStage('access'); }
  function lock() { if (session) { transition.current++; setStage('pin'); } }
  async function retryCleanup() { if (!cleaning) await pendingCleanup.current?.(); }
  return { session, stage, createPin, notice, firstAccess, cleaning, api, enter, unlock, logout, startAccess, lock, retryCleanup };
}
const AuthContext = createContext<ReturnType<typeof useAuthState> | null>(null);
export function AuthProvider({ children }: PropsWithChildren) {
  const value = useAuthState();
  return <AuthContext value={value}>{children}</AuthContext>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('AuthProvider is required');
  return value;
}
