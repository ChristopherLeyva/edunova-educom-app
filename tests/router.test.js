import React from 'react';
import { Text, Button, View } from 'react-native';
import { renderRouter, screen, fireEvent, waitFor, act } from 'expo-router/testing-library';
import RootLayout from '../app/_layout';
import IndexRoute from '../app/index';
import LoginRoute from '../app/login';
import RegisterRoute from '../app/register';
import PinRoute from '../app/pin';
import CleanupRoute from '../app/session-cleanup';
import { useAuth } from '../store/auth.store';
import { useResources } from '../store/resources.store';
import { loadSession, hasPin, scopedCache } from '../utils/storage';

jest.mock('../utils/storage', () => ({
  loadSession: jest.fn(), saveSession: jest.fn(async () => {}), hasPin: jest.fn(),
  unlockWithPin: jest.fn(async () => {}), installationId: jest.fn(async () => 'installation'),
  cachePrefix: session => `${session.identity.sub}:${session.identity.tenant_id}:`,
  scopedCache: jest.fn(),
}));
jest.mock('../services/transport.service', () => ({
  nativeTransport: jest.fn(async () => ({ ok: false, status: 401, text: async () => '{}', headers: { get: () => null } })),
}));
const session = { accessToken: 'fixture', refreshToken: 'fixture', identity: {
  sub: 'guardian', exp: 2000000000, tenant_id: 'institution', session_id: 'session', device_id: 'device',
} };
function ProtectedContent() {
  const auth = useAuth();
  const resources = useResources();
  return <View><Text>Private inbox {resources.userId}</Text>
    <Button title="Expire access" onPress={() => void auth.api.refresh().catch(() => {})} />
    <Button title="Sign out" onPress={() => void auth.logout()} />
    <Button title="Lock" onPress={auth.lock} />
  </View>;
}
const routes = {
  _layout: RootLayout, index: IndexRoute, login: LoginRoute, register: RegisterRoute,
  pin: PinRoute, 'session-cleanup': CleanupRoute, '+not-found': IndexRoute,
  'notice/[id]': ProtectedContent, 'history/[id]': ProtectedContent, 'justification/[id]': ProtectedContent,
  '(tabs)/index': ProtectedContent, 'conversation/[id]': ProtectedContent,
};
let clear;
beforeEach(() => {
  jest.clearAllMocks();
  loadSession.mockResolvedValue(null); hasPin.mockResolvedValue(true);
  clear = jest.fn(async () => {});
  scopedCache.mockImplementation(() => ({ clear, get: async () => null, put: async () => {} }));
});
test('an unauthenticated private deep link cannot show the resource', async () => {
  await renderRouter(routes, { initialUrl: '/conversation/11111111-1111-4111-8111-111111111111' });
  await waitFor(() => expect(screen.queryByText(/Private inbox/)).toBeNull());
  expect(screen.getByText(/Educom/)).toBeTruthy();
});
async function unlock() {
  loadSession.mockResolvedValue(session);
  await renderRouter(routes, { initialUrl: '/' });
  await screen.findByLabelText('PIN');
  await fireEvent.changeText(screen.getByLabelText('PIN'), '1234');
  await fireEvent.press(screen.getByText('Desbloquear'));
  await screen.findByText('Private inbox guardian');
}
test('restored credentials require PIN, and locking removes private content', async () => {
  await unlock();
  await fireEvent.press(screen.getByText('Lock'));
  await screen.findByText('Desbloquea Educom');
  expect(screen.queryByText('Private inbox guardian')).toBeNull();
});
test('refresh 401 blocks private routes until scoped cache cleanup completes', async () => {
  let finish;
  clear.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  await unlock();
  await fireEvent.press(screen.getByText('Expire access'));
  await waitFor(() => expect(clear).toHaveBeenCalledTimes(1));
  expect(screen.queryByText('Private inbox guardian')).toBeNull();
  expect(screen.queryByText('Solicita acceso como apoderado')).toBeNull();
  await act(async () => finish());
  await screen.findByText('Solicita acceso como apoderado');
});
test('logout removes private content and completes scoped cleanup', async () => {
  await unlock();
  await fireEvent.press(screen.getByText('Sign out'));
  await screen.findByText('Solicita acceso como apoderado');
  expect(clear).toHaveBeenCalled();
  expect(screen.queryByText('Private inbox guardian')).toBeNull();
});
test('failed cache deletion keeps access blocked and can be retried', async () => {
  clear.mockRejectedValueOnce(new Error('storage unavailable'));
  await unlock();
  await fireEvent.press(screen.getByText('Expire access'));
  await screen.findByText('Reintentar limpieza');
  expect(screen.queryByText('Solicita acceso como apoderado')).toBeNull();
  expect(screen.queryByText('Private inbox guardian')).toBeNull();
  await fireEvent.press(screen.getByText('Reintentar limpieza'));
  await screen.findByText('Solicita acceso como apoderado');
  expect(clear).toHaveBeenCalledTimes(2);
});
