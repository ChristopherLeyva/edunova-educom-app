import { useMemo } from 'react';
import { Access } from '../screens/access.tsx';
import { client } from '../services/index.ts';
import { useAuth } from '../store/auth.store.tsx';
/** Registration is an access request and school approval, never local password registration. */
export default function RegisterRoute() {
  const auth = useAuth();
  const remote = useMemo(() => client(auth.api), [auth.api]);
  return <Access remote={remote} onEnter={auth.enter} notice={auth.notice} />;
}
