import { useState } from 'react';
import type { NotificationService } from '../services/inbox.service.ts';
import { useLoad } from './use-load.ts';
export function useHistory(service: NotificationService, revision: number) {
  const [number, setNumber] = useState(0);
  const page = useLoad(() => service.history(number), [service, number, revision]);
  return { number, setNumber, page };
}
