import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { ImageBackground } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../store/auth.store.tsx';
import { ResourcesProvider } from '../store/resources.store.tsx';
import { styles } from '../constants/styles.ts';
import { landingRoute } from '../utils/routes.ts';
void SplashScreen.preventAutoHideAsync().catch(() => undefined);
function Navigator() {
  const { session, stage, firstAccess } = useAuth();
  const destination = landingRoute(stage, firstAccess);
  useEffect(() => { if (stage !== 'loading') void SplashScreen.hideAsync().catch(() => undefined); }, [stage]);
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' }, animation: 'fade_from_bottom' }}>
    <Stack.Screen name="index" />
    <Stack.Screen name="+not-found" />
    <Stack.Protected guard={stage === 'access'} redirectTo={destination}>
      <Stack.Screen name="login" /><Stack.Screen name="register" />
    </Stack.Protected>
    <Stack.Protected guard={stage === 'pin' && !!session} redirectTo={destination}>
      <Stack.Screen name="pin" />
    </Stack.Protected>
    <Stack.Protected guard={stage === 'cleaning'} redirectTo={destination}>
      <Stack.Screen name="session-cleanup" />
    </Stack.Protected>
    <Stack.Protected guard={stage === 'ready' && !!session} redirectTo={destination}>
      <Stack.Screen name="(tabs)" /><Stack.Screen name="conversation/[id]" />
      <Stack.Screen name="notice/[id]" /><Stack.Screen name="history/[id]" /><Stack.Screen name="justification/[id]" />
    </Stack.Protected>
  </Stack>;
}
export default function RootLayout() {
  return <SafeAreaProvider><ImageBackground source={require('../assets/images/app-background.jpg')} resizeMode="cover" style={styles.app}>
    <SafeAreaView style={styles.clear} edges={['left', 'right']}>
      <StatusBar style="dark" /><AuthProvider><ResourcesProvider><Navigator /></ResourcesProvider></AuthProvider>
    </SafeAreaView></ImageBackground></SafeAreaProvider>;
}
