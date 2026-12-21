import { Account } from '../../screens/account.tsx';
import { useAuth } from '../../store/auth.store.tsx';
import { useResources } from '../../store/resources.store.tsx';
import { FocusedScreen } from '../../components/common/index.ts';
export default function AccountRoute() {
  const auth = useAuth(), resources = useResources();
  return <FocusedScreen><Account remote={resources.remote} currentId={auth.session?.identity.session_id}
    currentDeviceId={auth.session?.identity.device_id} lock={auth.lock} logout={() => auth.logout(resources.service.clear)} /></FocusedScreen>;
}
