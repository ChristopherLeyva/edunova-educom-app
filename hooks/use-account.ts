import type { AccountRow } from '../types/index.ts';
import { loadRows, profileRows } from '../utils/list.ts';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';
import type { Client, Device } from '../types/index.ts';
import { useLoad } from './use-load.ts';
import { readable } from '../utils/format.ts';
import { requiredText } from '../utils/validators.ts';
import { config } from '../constants/config.ts';
export function useAccount(remote: Client, currentId: string | undefined, currentDeviceId: string | undefined, logout: () => Promise<void>) {
  const profile = useLoad(() => remote.profile(), [remote]);
  const sessions = useLoad(() => remote.sessions(), [remote]);
  const devices = useLoad(() => remote.devices(), [remote]);
  const [editing, setEditing] = useState<Device>();
  const [name, setName] = useState('');
  const [trusted, setTrusted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  function refresh() { void profile.refresh(); void sessions.refresh(); void devices.refresh(); }
  async function perform(action: () => Promise<void>) {
    setBusy(true); setError(undefined);
    try { await action(); refresh(); } catch (failure) { setError(readable(failure)); }
    finally { setBusy(false); }
  }
  function confirmAction(title: string, task: () => Promise<void>) {
    Alert.alert(title, 'Esta acción afecta el acceso de este dispositivo.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', style: 'destructive', onPress: () => void perform(task) },
    ]);
  }
  const sessionItems = (sessions.data ?? []).map(item => ({ ...item,
    activeSession: item.isActive ?? item.active ?? false, current: item.id === currentId,
  }));
  const closeSession = (id: string) => confirmAction('Cerrar esta sesión', async () => {
    if (id === currentId) await logout(); else await remote.close(id);
  });
  const saveDevice = (id: string) => perform(async () => {
    await remote.update(id, requiredText(name, config.limits.deviceName, 'El nombre'), trusted); setEditing(undefined);
  });
  const editDevice = (item: Device) => { setEditing(item); setName(item.deviceName); setTrusted(item.trusted); };
  const removeDevice = (id: string) => confirmAction('Quitar dispositivo', async () => {
    await remote.remove(id); if (id === currentDeviceId) await logout();
  });
  const familyRows = useMemo(() => profileRows(profile.data), [profile.data]);
  const rows: AccountRow[] = [
    ...loadRows('profile', profile, profile.data?.participants.length === 0 ? 'No hay participantes vinculados.' : undefined),
    ...familyRows,
    { kind: 'heading', key: 'heading:sessions', title: 'Sesiones' },
    ...loadRows('sessions', sessions, sessions.data?.length === 0 ? 'No hay sesiones registradas.' : undefined),
    ...sessionItems.map(value => ({ kind: 'session' as const, key: `session:${value.id}`, value })),
    { kind: 'heading', key: 'heading:devices', title: 'Dispositivos' },
    ...loadRows('devices', devices, devices.data?.length === 0 ? 'No hay dispositivos registrados.' : undefined),
    ...(devices.data ?? []).map(value => ({ kind: 'device' as const, key: `device:${value.id}`, value })),
  ];
  return { rows, canSave: !busy && !!name.trim(), profile, sessions, devices, editing, name, setName, trusted, setTrusted, busy, error, refresh,
    sessionItems, closeSession, saveDevice, editDevice, removeDevice,
    cancelEditing: () => setEditing(undefined), signOut: () => confirmAction('Cerrar sesión', logout),
  };
}
