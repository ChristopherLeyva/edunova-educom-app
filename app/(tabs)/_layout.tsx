import { Tabs } from 'expo-router';
import { TabDock, type DockProps } from '../../components/ui/tab-dock.component.tsx';
import { useAuth } from '../../store/auth.store.tsx';
import { useResources } from '../../store/resources.store.tsx';
export const unstable_settings = { initialRouteName: 'index' };
export default function TabsLayout() {
  const auth = useAuth(), resources = useResources();
  return <Tabs backBehavior="history"
    tabBar={props => <TabDock {...(props as unknown as Omit<DockProps, 'onLock' | 'onLogout'>)} onLock={auth.lock}
      onLogout={() => void auth.logout(resources.service.clear)} />}
    screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' }, tabBarStyle: { position: 'absolute' } }}>
    <Tabs.Screen name="index" options={{ title: 'Bandeja' }} />
    <Tabs.Screen name="conversations" options={{ title: 'Chat' }} />
    <Tabs.Screen name="attendance" options={{ title: 'Faltas' }} />
    <Tabs.Screen name="history" options={{ title: 'Historial' }} />
    <Tabs.Screen name="account" options={{ title: 'Mi cuenta' }} />
  </Tabs>;
}
