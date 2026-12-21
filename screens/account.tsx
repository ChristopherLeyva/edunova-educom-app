import { config } from '../constants/config.ts';
import { ProfileItem, ProfileSummary, ListStatus } from '../components/ui/index.ts';
import type { Client } from '../types/index.ts';
import { Button, Card, ErrorText, Field, Heading, Muted, ListScreen } from '../components/common/index.ts';
import { useAccount } from '../hooks/use-account.ts';
import { dateLabel } from '../utils/format.ts';

export function Account({ remote, currentId, currentDeviceId, lock, logout }: {
  remote: Client; currentId?: string; currentDeviceId?: string;
  lock: () => void; logout: () => Promise<void>;
}) {
  const state = useAccount(remote, currentId, currentDeviceId, logout);
  const { rows, profile, sessions, devices, editing, name, setName, trusted, setTrusted, busy, error, refresh,
    canSave, closeSession, saveDevice, editDevice, removeDevice, cancelEditing, signOut } = state;
  return <ListScreen title="Mi cuenta" data={rows} keyExtractor={row => row.key} extraData={state}
    refresh={refresh} busy={profile.busy || devices.busy || sessions.busy}
    header={profile.data ? <ProfileSummary profile={profile.data} /> : undefined}
    renderItem={({ item: row }) => {
      if (row.kind === 'person' || row.kind === 'child') return <ProfileItem row={row} />;
      if (row.kind === 'heading' || row.kind === 'load') return <ListStatus row={row} />;
      if (row.kind === 'session') { const item = row.value; return <Card key={item.id}>
        <Heading>{item.current ? 'Esta sesión' : 'Sesión en otro dispositivo'}</Heading>
        <Muted>{item.activeSession ? 'Activa' : 'Cerrada'} · {dateLabel(item.lastActivityAt)}</Muted>
        {item.activeSession && <Button title="Cerrar sesión" danger disabled={busy} onPress={() => closeSession(item.id)} />}
      </Card>; }
      if (row.kind !== 'device') return null;
      const item = row.value;
      return <Card key={item.id}>
      <Heading>{item.deviceName || 'Dispositivo'}</Heading>
      <Muted>{item.trusted ? 'De confianza' : 'Sin marcar como confiable'} · {item.platform}</Muted>
      {editing?.id === item.id ? <>
        <Field label="Nombre del dispositivo" value={name} onChangeText={setName} maxLength={config.limits.deviceName} />
        <Button title={trusted ? 'Quitar confianza' : 'Marcar de confianza'} secondary onPress={() => setTrusted(!trusted)} />
        <Button title="Guardar dispositivo" disabled={!canSave} onPress={() => void saveDevice(item.id)} />
        <Button title="Cancelar edición" secondary onPress={cancelEditing} />
      </> : <Button title="Editar dispositivo" secondary disabled={busy} onPress={() => editDevice(item)} />}
      <Button title="Quitar dispositivo" danger disabled={busy} onPress={() => removeDevice(item.id)} />
    </Card>;
    }} footer={<>    <ErrorText error={error} />
    <Button title="Bloquear con PIN" icon="lock" secondary disabled={busy} onPress={lock} />
    <Button title="Cerrar sesión en este teléfono" icon="logout" danger disabled={busy} onPress={signOut} />
</>} />;
}
