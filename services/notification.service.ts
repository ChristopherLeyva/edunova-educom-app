import * as decode from '../utils/validation/responses.ts';
import type { Request } from './http.service.ts';
export function notificationApi(request: Request, userId: string) {
  const u = encodeURIComponent(userId);
  const notifications = '/v1/notifications';
  return {
    inbox: (offset: number) => request(`${notifications}/inbox/users/${u}`, decode.arrayOf(decode.notice), { query: { limit: 20, offset } }),
    counts: () => request(`${notifications}/inbox/users/${u}/count`, decode.counts),
    read: (id: string) => request(`${notifications}/inbox/${encodeURIComponent(id)}/read`, decode.completed, { method: 'PUT', query: { userId } }),
    readAll: () => request(`${notifications}/inbox/read-all`, decode.completed, { method: 'PUT', query: { userId } }),
    acknowledge: (id: string, text: string) => request(`${notifications}/acknowledgments/${encodeURIComponent(id)}/respond`, decode.completed, {
      method: 'POST', body: { userId, responseType: 'acknowledged', responseText: text },
    }),
    history: (page: number) => request(`${notifications}/history/users/${u}`, decode.pageOf(decode.history), { query: { page, size: 20 } }),

  };
}
