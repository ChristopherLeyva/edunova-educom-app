import { arrayOf, cachedHistory, cachedNotice, pageOf } from '../utils/validation/responses.ts';
import { record, text, InvalidData } from '../utils/validation/values.ts';
import { ApiError } from './api.service.ts';
import type { Client } from '../types/index.ts';
import type { validatedCache } from '../utils/cache.ts';

type Read = { all: true } | { id: string };
const offline = (error: unknown) => error instanceof ApiError && error.offline;

export function notificationService(remote: Client, cache: ReturnType<typeof validatedCache>) {
  let pending = Promise.resolve();
  function serial<T>(fn: () => Promise<T>) {
    const result = pending.then(fn);
    pending = result.then(() => undefined, () => undefined);
    return result;
  }
  const readQueue = arrayOf((value: unknown): Read => {
    const item = record(value);
    if (item.all === true) return { all: true };
    if (item.all !== undefined) throw new InvalidData();
    return { id: text(item.id) };
  });
  const queued = async () => (await cache.get('reads', readQueue)) ?? [];
  const pageKey = (offset: number) => `inbox.${offset}`;

  return {
    async inbox(offset: number) {
      try {
        await serial(async () => {
          const queue = await queued();
          while (queue.length) {
            const action = queue[0];
            if ('all' in action) await remote.readAll();
            else await remote.read(action.id);
            queue.shift();
            await cache.put('reads', queue);
          }
        });
        const items = await remote.inbox(offset);
        if (!Array.isArray(items)) throw new ApiError(500, 'Respuesta de bandeja inválida.');
        await serial(() => cache.put(pageKey(offset), items));
        return { items, offline: false };
      } catch (error) {
        if (!offline(error)) throw error;
        const cached = await cache.get(pageKey(offset), arrayOf(cachedNotice));
        if (!cached) throw error;
        const queue = await queued();
        return {
          items: cached.map(item => queue.some(action => 'all' in action || action.id === item.id)
            ? { ...item, isRead: true } : item),
          offline: true,
        };
      }
    },
    read(id?: string) {
      return serial(async () => {
        try {
          if (id) await remote.read(id);
          else await remote.readAll();
          for (let offset = 0; offset < 500; offset += 20) {
            const items = await cache.get(pageKey(offset), arrayOf(cachedNotice));
            if (!items) break;
            await cache.put(pageKey(offset), items.map(item => !id || item.id === id ? { ...item, isRead: true } : item));
          }
          return true;
        } catch (error) {
          if (!offline(error)) throw error;
          const queue = await queued();
          if (!id) await cache.put('reads', [{ all: true }]);
          else if (!queue.some(item => 'all' in item || item.id === id)) await cache.put('reads', [...queue, { id }]);
          return false;
        }
      });
    },
    async history(page: number) {
      const key = `history.${page}`;
      try {
        const result = await remote.history(page);
        if (!Array.isArray(result?.content)) throw new ApiError(500, 'Respuesta de historial inválida.');
        await serial(() => cache.put(key, result));
        return { ...result, offline: false };
      } catch (error) {
        if (!offline(error)) throw error;
        const cached = await cache.get(key, pageOf(cachedHistory));
        if (!cached) throw error;
        return { ...cached, offline: true };
      }
    },
    clear: () => serial(cache.clear),
  };
}
export type NotificationService = ReturnType<typeof notificationService>;
