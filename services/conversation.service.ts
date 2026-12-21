import * as decode from '../utils/validation/responses.ts';
import type { Request } from './http.service.ts';
export function conversationApi(request: Request, userId: string) {
  const notifications = '/v1/notifications';
  const conversation = (id: string) => `${notifications}/conversations/${encodeURIComponent(id)}`;
  return {
    profile: () => request(`${notifications}/conversations/profile`, decode.profile),
    institution: () => request(`${notifications}/conversations/institution`, decode.institution),
    context: (id: string) => request(`${conversation(id)}/context`, decode.profile),
    conversations: (deleted: boolean) => request(`${notifications}/conversations`, decode.arrayOf(decode.conversation), { query: { userId, deleted } }),
    conversationRead: (id: string) => request(`${conversation(id)}/read`, decode.completed, { method: 'PUT', query: { userId } }),
    rename: (id: string, title: string) => request(conversation(id), decode.conversation, { method: 'PUT', body: { title } }),
    pin: (id: string, pinned: boolean) => request(`${conversation(id)}/pin`, decode.completed, { method: 'PUT', body: { pinned } }),
    trash: (id: string) => request(`${conversation(id)}/trash`, decode.completed, { method: 'DELETE' }),
    restore: (id: string) => request(`${conversation(id)}/restore`, decode.conversation, { method: 'PUT' }),

  };
}
