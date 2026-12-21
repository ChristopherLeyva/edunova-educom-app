import { Body, Button, LoadStatus, Screen } from '../components/common/index.ts';
import { useAuth } from '../store/auth.store.tsx';
export default function CleanupRoute() {
  const auth = useAuth();
  return <Screen title="Protegiendo tu sesión">
    <Body>Estamos eliminando el acceso y los datos guardados de esta cuenta.</Body>
    <LoadStatus busy={auth.cleaning} error={auth.notice} />
    {!auth.cleaning && <Button title="Reintentar limpieza" onPress={() => void auth.retryCleanup()} />}
  </Screen>;
}
