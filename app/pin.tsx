import { Pin } from '../screens/access.tsx';
import { useAuth } from '../store/auth.store.tsx';
export default function PinRoute() {
  const auth = useAuth();
  return <Pin create={auth.createPin} unlock={auth.unlock} signOut={() => auth.logout()} />;
}
