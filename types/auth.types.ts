export type Credentials = { accessToken: string; refreshToken: string };
export type Identity = { sub: string; exp: number; session_id?: string; device_id?: string; tenant_id?: string; tenantId?: string };
export type Session = Credentials & { identity: Identity };
export type AccessRequest = { requestId: string; requestProof: string; status: string; expiresAt?: string };
