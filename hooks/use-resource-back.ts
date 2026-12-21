import { useRouter } from 'expo-router';
import { useResources } from '../store/resources.store.tsx';
export function useResourceBack() {
  const router = useRouter();
  const { invalidate } = useResources();
  return () => { invalidate(); if (router.canGoBack()) router.back(); else router.replace('/(tabs)'); };
}
