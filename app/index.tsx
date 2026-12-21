import { Redirect } from 'expo-router';
import { Intro } from '../screens/access.tsx';
import { LoadStatus, Screen } from '../components/common/index.ts';
import { useAuth } from '../store/auth.store.tsx';
import { landingRoute } from '../utils/routes.ts';
export default function IndexRoute() {
  const auth = useAuth();
  if (auth.stage === 'loading') return <Screen title="Educom"><LoadStatus busy /></Screen>;
  if (auth.stage === 'intro') return <Intro next={auth.startAccess} />;
  return <Redirect href={landingRoute(auth.stage, auth.firstAccess)} />;
}
