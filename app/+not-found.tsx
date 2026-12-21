import { useRouter } from 'expo-router';
import { Body, Button, Screen } from '../components/common/index.ts';
export default function NotFoundRoute() {
  const router = useRouter();
  return <Screen title="Pantalla no encontrada"><Body>Esta dirección no está disponible.</Body>
    <Button title="Ir al inicio" onPress={() => router.replace('/')} />
  </Screen>;
}
