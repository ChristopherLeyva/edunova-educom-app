export type Notice = {
  id: string; title?: string; body?: string; notificationType?: string; category?: string;
  channel?: string; isRead: boolean; createdAt?: string; conversationId?: string;
};
export type History = { id: string; title?: string; body?: string; notificationType?: string; status?: string; channel?: string; sentAt?: string };
export type Page<T> = { content: T[]; number: number; totalPages: number; totalElements: number };
