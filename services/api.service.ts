import { isRecord, record, text, optionalText } from '../utils/validation/values.ts';
import { jwtDecode } from 'jwt-decode';

import type { Credentials, Identity, Session } from '../types/index.ts';

export class ApiError extends Error {
  readonly status: number;
  readonly reference?: string;

  constructor(status: number, message: string, reference?: string) {
    super(reference ? `${message}\nReferencia: ${reference}` : message);
    this.status = status;
    this.reference = reference;
  }

  get offline() {
    return [0, 502, 503, 504].includes(this.status);
  }
}

export function sessionFrom(data: unknown): Session {
  const value = isRecord(data) ? data : {};
  if (typeof value?.accessToken !== 'string' || typeof value.refreshToken !== 'string' || !value.refreshToken.trim()) {
    throw new ApiError(500, 'El servidor no confirmó la sesión.');
  }
  let identity: Identity;
  try {
    const claims = record(jwtDecode<unknown>(value.accessToken));
    if (typeof claims.exp !== 'number' || !Number.isFinite(claims.exp)) throw new Error('Invalid expiry');
    identity = { sub: text(claims.sub), exp: claims.exp, session_id: optionalText(claims.session_id),
      device_id: optionalText(claims.device_id), tenant_id: optionalText(claims.tenant_id), tenantId: optionalText(claims.tenantId) };
  } catch {
    throw new ApiError(500, 'El servidor devolvió una sesión inválida.');
  }
  if (typeof identity?.sub !== 'string' || !identity.sub || !Number.isFinite(identity.exp)) {
    throw new ApiError(500, 'El servidor devolvió una sesión inválida.');
  }
  return { accessToken: value.accessToken, refreshToken: value.refreshToken, identity };
}

export function sameSession(a: Session, b: Session | null) {
  return Boolean(b && a.identity.sub === b.identity.sub &&
    a.identity.session_id === b.identity.session_id &&
    a.identity.device_id === b.identity.device_id &&
    tenantOf(a) === tenantOf(b));
}

export function tenantOf(session: Session) {
  return session.identity.tenant_id ?? session.identity.tenantId ?? '';
}

export type Transport = (url: string, options: {
  method?: string; headers?: Record<string, string>; body?: string | FormData; signal?: AbortSignal;
}) => Promise<Pick<Response, 'ok' | 'status' | 'text' | 'headers'>>;

type Query = Record<string, string | number | boolean>;
type Options = { requestProof?: string; method?: string; body?: unknown; query?: Query; public?: boolean; timeout?: number };

export class Api {
  private current: Session | null = null;
  private generation = 0;
  private refreshing?: { generation: number; promise: Promise<Session> };
  private writes: Promise<void> = Promise.resolve();
  private readonly baseUrl: string;

  private readonly persist: (session: Session | null) => Promise<void>;
  private readonly onExpired: (expired: Session, credentialsCleared: Promise<void>) => void | Promise<void>;
  private readonly transport: Transport;

  constructor(baseUrl: string, persist: (session: Session | null) => Promise<void>,
    onExpired: (expired: Session, credentialsCleared: Promise<void>) => void | Promise<void>, transport: Transport = fetch) {
    this.persist = persist;
    this.onExpired = onExpired;
    this.transport = transport;
    const url = new URL(baseUrl);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
      throw new Error('Configura una URL HTTPS del gateway.');
    }
    this.baseUrl = url.toString().replace(/\/+$/, '');
  }

  get session() { return this.current; }
  get epoch() { return this.generation; }

  async setSession(session: Session | null) {
    this.generation++;
    this.current = session;
    await this.save(session);
  }

  private save(session: Session | null) {
    const write = this.writes.then(() => this.persist(session));
    this.writes = write.catch(() => undefined);
    return write;
  }

  private assertCurrent(generation: number) {
    if (generation !== this.generation) throw new ApiError(409, 'La sesión cambió. Abre la pantalla nuevamente.');
  }

  async refresh(): Promise<Session> {
    const old = this.current;
    const generation = this.generation;
    if (!old) throw new ApiError(401, 'Inicia sesión para continuar.');
    if (this.refreshing?.generation === generation) return this.refreshing.promise;

    const promise = this.send('/v1/mobile/auth/refresh', {
      method: 'POST', body: { refreshToken: old.refreshToken },
    }).then(async data => {
      this.assertCurrent(generation);
      const next = sessionFrom(data);
      if (!sameSession(old, next)) throw new ApiError(500, 'La renovación no corresponde a tu sesión.');
      await this.save(next);
      this.assertCurrent(generation);
      this.current = next;
      return next;
    }).catch(async error => {
      if (error instanceof ApiError && error.status === 401 && this.generation === generation) {
        const clearing = this.setSession(null);
        await Promise.all([clearing, this.onExpired(old, clearing)]);
      }
      throw error;
    });

    this.refreshing = { generation, promise };
    try {
      return await promise;
    } finally {
      if (this.refreshing?.promise === promise) this.refreshing = undefined;
    }
  }

  async request(path: string, options: Options = {}): Promise<unknown> {
    if (options.public) return this.send(path, options);
    const generation = this.generation;
    const old = this.current;
    if (!old) throw new ApiError(401, 'Inicia sesión para continuar.');
    let result: unknown;
    try {
      result = await this.send(path, options, old.accessToken);
    } catch (error) {
      this.assertCurrent(generation);
      if (!(error instanceof ApiError) || error.status !== 401) throw error;
      const current = this.current;
      const renewed = current && current.accessToken !== old.accessToken ? current : await this.refresh();
      this.assertCurrent(generation);
      try {
        result = await this.send(path, options, renewed.accessToken);
      } catch (retryError) {
        this.assertCurrent(generation);
        if (retryError instanceof ApiError && retryError.status === 401) {
          throw new ApiError(403, 'El servidor no autorizó esta consulta después de renovar el acceso.', retryError.reference);
        }
        throw retryError;
      }
    }
    this.assertCurrent(generation);
    return result;
  }

  private async send(path: string, options: Options, token?: string): Promise<unknown> {
    if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Ruta de API inválida.');
    const url = new URL(this.baseUrl + path);
    for (const [key, value] of Object.entries(options.query ?? {})) url.searchParams.set(key, String(value));
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (options.requestProof) headers['X-Mobile-Access-Proof'] = options.requestProof;
    if (token) headers.Authorization = `Bearer ${token}`;
    let body: string | FormData | undefined;
    if (options.body instanceof FormData) {
      body = options.body;
    } else if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(options.body);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeout ?? 20000);
    try {
      let response: Awaited<ReturnType<Transport>>;
      let raw: string;
      try {
        response = await this.transport(url.toString(), { method: options.method ?? 'GET', headers, body, signal: controller.signal });
        raw = await response.text();
      } catch {
        throw new ApiError(0, 'Sin conexión. Intenta de nuevo cuando tengas internet.');
      }
      let data: unknown;
      try {
        data = raw ? JSON.parse(raw) : undefined;
      } catch {
        if (response.ok) throw new ApiError(500, 'El servidor devolvió una respuesta inválida.');
      }
      const envelope = isRecord(data) ? data : {};
      const payload = envelope.success === false && isRecord(envelope.error) ? envelope.error : envelope;
      const fallbackStatus = payload.code || payload.error || payload.service ? Number(payload.status) : 0;
      const status = response.ok && fallbackStatus >= 400 ? fallbackStatus : response.status;
      if (status >= 400) {
        const reference = response.headers.get('x-correlation-id') ?? payload.correlationId;
        const fields = Array.isArray(payload.fieldErrors)
          ? payload.fieldErrors.flatMap((entry: unknown) => isRecord(entry) && typeof entry.message === 'string' ? [entry.message] : []).join('\n')
          : '';
        // Sin token no hay sesión que pueda "terminar": en el acceso público un 401
        // significa que el colegio no reconoce los datos o la solicitud ya no sirve.
        const message = [502, 503, 504].includes(status) ? 'EduNova no está disponible temporalmente.'
          : status === 401 && !token && path.endsWith('/auth/access-requests')
            ? 'No encontramos un apoderado con ese DNI y celular. Revisa los datos registrados en el colegio.'
          : status === 401 && !token ? 'Tu solicitud ya no está disponible. Solicita acceso nuevamente.'
          : status === 401 ? 'Tu sesión terminó. Inicia sesión nuevamente.'
          : status === 403 ? 'No tienes permiso para esta operación.'
          : status === 429 ? 'Espera un momento antes de intentarlo otra vez.'
          : status < 500 && fields ? fields
          : status < 500 && typeof payload.message === 'string' ? payload.message
          : 'No se pudo completar la operación.';
        throw new ApiError(status, message, typeof reference === 'string' ? reference : undefined);
      }
      if (data === undefined && response.status === 204) return undefined;
      if (!isRecord(data) || data.success !== true) {
        throw new ApiError(502, 'El servidor devolvió una respuesta inválida.');
      }
      return data.data;
    } finally {
      clearTimeout(timer);
    }
  }
}
