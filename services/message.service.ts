import * as decode from '../utils/validation/responses.ts';
import type { Request } from './http.service.ts';
export function messageApi(request: Request, userId: string) {
  const notifications = '/v1/notifications';
  const conversation = (id: string) => `${notifications}/conversations/${encodeURIComponent(id)}`;
  const message = (id: string, messageId: string) => `${conversation(id)}/messages/${encodeURIComponent(messageId)}`;
  return {
    messages: (id: string, deleted: boolean) => request(`${conversation(id)}/messages`, decode.arrayOf(decode.message), { query: { deleted } }),
    send: (id: string, senderName: string, body: string) => request(`${conversation(id)}/messages`, decode.message, {
      method: 'POST', body: { senderUserId: userId, senderName, body },
    }),
    edit: (id: string, messageId: string, body: string) => request(message(id, messageId), decode.message, { method: 'PUT', body: { body } }),
    trashMessage: (id: string, messageId: string) => request(`${message(id, messageId)}/trash`, decode.completed, { method: 'DELETE' }),
    restoreMessage: (id: string, messageId: string) => request(`${message(id, messageId)}/restore`, decode.message, { method: 'PUT' }),

  };
}
