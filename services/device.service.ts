import * as decode from '../utils/validation/responses.ts';
import type { Request } from './http.service.ts';
export function deviceApi(request: Request) {
  const mobile = '/v1/mobile';
  const device = (id: string) => `${mobile}/devices/${encodeURIComponent(id)}`;
  return {
    devices: () => request(`${mobile}/devices`, decode.arrayOf(decode.device)),
    remove: (id: string) => request(device(id), decode.completed, { method: 'DELETE' }),
    update: (id: string, deviceName: string, trusted: boolean) => request(device(id), decode.completed, { method: 'PUT', body: { deviceName, trusted } }),
  };
}
