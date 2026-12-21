import { config } from '../constants/config.ts';
import { ProfileItem, ListStatus } from '../components/ui/index.ts';
import { View } from 'react-native';
import type { Client, Conversation } from '../types/index.ts';
import { Body, Button, Card, ErrorText, Field, Heading, LoadStatus, Muted, ListScreen } from '../components/common/index.ts';
import { useChat } from '../hooks/use-chat.ts';
import { useConversations } from '../hooks/use-conversations.ts';
import { styles } from '../constants/styles.ts';
import { colors } from '../constants/theme.ts';
import { Text } from 'react-native';
import { dateLabel } from '../utils/format.ts';

export function Chats({ remote, revision, open }: {
  remote: Client; revision: number; open: (conversation: Conversation) => void;
}) {
  const { deleted, setDeleted, working, error, list, institution, items, restore, refresh } = useConversations(remote, revision);
  return <ListScreen title="Conversaciones" data={items} keyExtractor={item => item.id}
    refresh={refresh} busy={list.busy} header={<>
      {institution.data && <Card><Heading>{institution.data.name}</Heading><Muted>Institución de tu sesión</Muted></Card>}
      <LoadStatus busy={institution.busy && !institution.data} error={institution.error} offline={institution.offline} retry={() => void institution.refresh()} />
      <View style={styles.row}>
        <Button title="Activas" secondary={deleted} onPress={() => setDeleted(false)} />
        <Button title="Eliminadas" secondary={!deleted} onPress={() => setDeleted(true)} />
      </View>
      <ErrorText error={error} />
      <LoadStatus busy={list.busy && !list.data} error={list.error} offline={list.offline} retry={() => void list.refresh()} />
      {list.data && items.length === 0 && <Body>{deleted ? 'No hay conversaciones eliminadas.' : 'Aún no tienes conversaciones.'}</Body>}
    </>} renderItem={({ item }) => <Card>
      <Heading>{item.title}</Heading>
      <Muted>{item.isPinned ? 'Fijada · ' : ''}{dateLabel(item.lastMessageAt)}</Muted>
      <Body>{item.lastMessagePreview ?? ''}</Body>
      {deleted ? <Button title="Restaurar" secondary disabled={working} onPress={() => void restore(item.id)} />
        : <Button title="Abrir chat" icon="chat" secondary onPress={() => open(item)} />}
    </Card>} />;

}

export function Chat({ id, initial, remote, userId, revision, back }: {
  id: string; initial?: Conversation; remote: Client; userId: string; revision: number; back: () => void;
}) {
  const state = useChat(id, initial, remote, userId, revision);
  const { rows, conversation, deleted, setDeleted, showPeople, setShowPeople, showActions, setShowActions,
    title, setTitle, body, setBody, editing, busy, error, undo, list, profile, ownConversation,
    canSend, canRename, canTrash, canCompose, canRestore, markRead, rename, trash, restore, undoLast, restoreMessage, startEditing,
    cancelEditing, trashMessage, send } = state;
  return <ListScreen title={conversation?.title ?? 'Conversación'} back={back}
    data={rows} keyExtractor={row => row.key} extraData={state} refresh={() => void list.refresh()} busy={list.busy}
    header={<>
      {profile && <Muted>{profile.institution.name}</Muted>}
      <View style={styles.row}>
        <Button title={showPeople ? 'Ocultar participantes' : 'Ver participantes'} secondary onPress={() => setShowPeople(!showPeople)} />
        <Button title="Opciones" secondary onPress={() => setShowActions(!showActions)} />
      </View>
    </>} renderItem={({ item }) => {
      if (item.kind === 'person' || item.kind === 'child') return <ProfileItem row={item} />;
      if (item.kind === 'heading' || item.kind === 'load') return <ListStatus row={item} />;
      if (item.kind === 'actions') return <Card>
      <Button title="Marcar chat como leído" secondary disabled={busy} onPress={() => void markRead()} />
      {/* Fijar es global a la conversación y Notifications solo lo permite a dirección: el apoderado no lo ve. */}
      {ownConversation && <>
        <Field label="Título de la conversación" value={title} onChangeText={setTitle} maxLength={config.limits.title} />
        <Button title="Guardar título" secondary disabled={!canRename} onPress={() => void rename()} />
        <Button title="Mover conversación a eliminadas" danger disabled={!canTrash} onPress={() => void trash()} />
      </>}
      {canRestore && <Button title="Restaurar conversación" secondary disabled={busy}
        onPress={() => void restore()} />}
    </Card>;
      if (item.kind === 'undo') return undo ? <Card><Body>{undo.label}</Body><Button title="Deshacer" secondary disabled={busy} onPress={() => void undoLast()} /></Card> : null;
      if (item.kind === 'filters') return <View style={styles.listSection}>
        <ErrorText error={error} /><View style={styles.row}>
          <Button title="Mensajes" secondary={deleted} onPress={() => setDeleted(false)} />
          <Button title="Eliminados" secondary={!deleted} onPress={() => setDeleted(true)} />
        </View>
      </View>;
      if (item.kind !== 'message') return null;
      const message = item.value;
      return <View key={message.id} style={{ gap: 6 }}>
      <View style={[styles.bubble, message.own ? styles.bubbleOwn : styles.bubbleOther]}>
        {!message.own && <Text style={[styles.label, { color: colors.action }]}>{message.senderName ?? 'Colegio'}</Text>}
        <Text style={message.own ? styles.bubbleOwnText : styles.body}>{message.body}</Text>
        <Text style={message.own ? styles.bubbleOwnMeta : styles.muted}>{dateLabel(message.createdAt)}{message.editedAt ? ' · Editado' : ''}</Text>
      </View>
      {message.own && <View style={[styles.row, { justifyContent: 'flex-end' }]}>
        {deleted ? <Button title="Restaurar mensaje" secondary disabled={busy}
          onPress={() => void restoreMessage(message)} />
          : <>
            <Button title="Editar" secondary disabled={busy} onPress={() => startEditing(message)} />
            <Button title="Eliminar" danger disabled={busy} onPress={() => void trashMessage(message)} />
          </>}
      </View>}
    </View>;
    }} footer={<>{canCompose && <Card>
      <Field label={editing ? 'Editar mensaje' : 'Escribe un mensaje'} value={body} onChangeText={setBody} multiline maxLength={config.limits.message} />
      {editing && <Button title="Cancelar edición" secondary disabled={busy} onPress={cancelEditing} />}
      <Button title={editing ? 'Guardar mensaje' : 'Enviar'} icon={editing ? 'check' : 'send'} disabled={!canSend} onPress={() => void send()} />
    </Card>}</>} />;
}
