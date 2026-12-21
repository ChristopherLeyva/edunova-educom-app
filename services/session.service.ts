import * as decode from '../utils/validation/responses.ts';
import type { Request } from './http.service.ts';
export function sessionApi(request: Request) {
  const mobile = '/v1/mobile';
  return {
    sessions: () => request(`${mobile}/sessions`, decode.arrayOf(decode.mobileSession)),
    close: (id: string) => request(`${mobile}/sessions/${encodeURIComponent(id)}`, decode.completed, { method: 'DELETE' }),

  };
}
