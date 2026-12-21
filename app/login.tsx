import { useMemo } from 'react';
import { Access } from '../screens/access.tsx';
import { client } from '../services/index.ts';
import { useAuth } from '../store/auth.store.tsx';
/** Returning devices use the same institution-approved access flow. */
export default function LoginRoute() {
  const auth = useAuth();
  const remote = useMemo(() => client(auth.api), [auth.api]);
  return <Access remote={remote} onEnter={auth.enter} notice={auth.notice} />;
}
