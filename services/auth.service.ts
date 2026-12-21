import * as decode from '../utils/validation/responses.ts';
import type { Request } from './http.service.ts';
export function authApi(request: Request) {
  const mobile = '/v1/mobile';
  return {
    access: (nationalId: string, phoneNumber: string, deviceId: string, platform: string) =>
      request(`${mobile}/auth/access-requests`, decode.access, {
        method: 'POST', public: true,
        body: { 'dni': nationalId, phoneNumber, deviceId, platform, deviceName: platform === 'ios' ? 'iPhone' : 'Android' },
      }),
    status: (id: string, requestProof: string) => request(`${mobile}/auth/access-requests/${encodeURIComponent(id)}/status`, decode.accessStatus, { public: true, requestProof }),
    enter: (id: string, requestProof: string) => request(`${mobile}/auth/access-requests/${encodeURIComponent(id)}/enter`, decode.credentials, { method: 'POST', public: true, requestProof }),

  };
}
