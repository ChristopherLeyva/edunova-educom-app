import { config } from '../constants/config.ts';
import { View } from 'react-native';
import type { Client, History, Notice } from '../types/index.ts';
import type { NotificationService } from '../services/inbox.service.ts';
import { Body, Button, Card, ErrorText, Field, Heading, LoadStatus, Muted, Screen, ListScreen } from '../components/common/index.ts';
import { useInbox } from '../hooks/use-inbox.ts';
import { useNotice } from '../hooks/use-notice.ts';
import { useHistory } from '../hooks/use-history.ts';
import { styles } from '../constants/styles.ts';
import { colors } from '../constants/theme.ts';
import { Text } from 'react-native';
import { IconBadge, noticeVisual } from '../components/ui/index.ts';
import { dateLabel } from '../utils/format.ts';

export function Inbox({ service, remote, open, revision }: {
  service: NotificationService; remote: Client; open: (notice: Notice) => void; revision: number;
}) {
  const { offset, setOffset, page, counts, action, working, refresh, readAll } = useInbox(service, remote, revision);
  return <ListScreen title="Bandeja" data={page.data?.items ?? []} keyExtractor={notice => notice.id}
    refresh={refresh} busy={page.busy} extraData={page.data} header={<>
      {counts.data && <Muted>{counts.data.unread} sin leer · {counts.data.total} en total</Muted>}
      {(page.offline || page.data?.offline) && <Muted>{page.data ? 'Sin conexión · Mostrando avisos guardados' : 'Sin conexión · No hay avisos guardados. Conéctate y reintenta.'}</Muted>}
      {action && <Muted>{action}</Muted>}
      <Button title="Marcar todo como leído" icon="checks" secondary disabled={working} onPress={() => void readAll()} />
      <LoadStatus busy={page.busy && !page.data} error={page.error} offline={page.offline} retry={() => void page.refresh()} />
      {page.data?.items.length === 0 && <Body>No hay avisos en esta página.</Body>}
    </>} renderItem={({ item: notice }) => { const visual = noticeVisual(notice.notificationType ?? notice.category); return <Card>
      <View style={styles.rowTight}>
        <IconBadge name={visual.name} color={visual.color} />
        <View style={styles.grow}>
          <Muted>{notice.isRead ? 'Leído' : 'Nuevo'} · {notice.notificationType ?? notice.category ?? 'General'}</Muted>
          <Heading>{notice.title ?? 'Aviso'}</Heading>
        </View>
        {!notice.isRead && <View style={styles.dot} />}
      </View>
      <Body>{notice.body}</Body>
      <Muted>{dateLabel(notice.createdAt)}</Muted>
      <Button title="Ver aviso" icon="chevronRight" secondary onPress={() => open(notice)} />
    </Card>; }} footer={<View style={styles.row}>
      {offset > 0 && <Button title="Anterior" secondary disabled={page.busy} onPress={() => setOffset(offset - 20)} />}
      {page.data?.items.length === 20 && <Button title="Siguiente" secondary disabled={page.busy} onPress={() => setOffset(offset + 20)} />}
    </View>} />;

}

export function NoticeDetail({ notice, service, remote, back, openChat }: {
  notice: Notice; service: NotificationService; remote: Client; back: () => void; openChat: (id: string) => void;
}) {
  const { read, response, setResponse, confirmed, busy, message, error, markRead, acknowledge } = useNotice(notice, service, remote);
  return <Screen title={notice.title ?? 'Aviso'} back={back}>
    <Card>
      <View style={styles.pill}><Text style={styles.pillText}>{notice.notificationType ?? notice.category ?? 'General'}</Text></View>
      <Muted>{dateLabel(notice.createdAt)}</Muted>
      <Body>{notice.body}</Body>
      {!read && <Button title="Marcar como leída" icon="check" secondary disabled={busy} onPress={() => void markRead()} />}
      {notice.conversationId && <Button title="Abrir conversación" icon="chat" secondary onPress={() => openChat(notice.conversationId!)} />}
    </Card>
    <Card>
      <Heading>Confirmar recepción</Heading>
      <Field label="Respuesta opcional" value={response} onChangeText={setResponse} multiline maxLength={config.limits.response} />
      <Button title={confirmed ? 'Recepción confirmada' : 'Confirmar'} icon="checks" disabled={busy || confirmed}
        onPress={() => void acknowledge()} />
      {message && <Muted>{message}</Muted>}
      <ErrorText error={error} />
    </Card>
  </Screen>;
}

export function HistoryScreen({ service, revision, open }: { service: NotificationService; revision: number; open: (item: History) => void }) {
  const { number, setNumber, page } = useHistory(service, revision);
  return <ListScreen title="Historial" data={page.data?.content ?? []} keyExtractor={item => item.id}
    refresh={() => void page.refresh()} busy={page.busy} header={<>
      <LoadStatus busy={page.busy && !page.data} error={page.error} offline={page.offline} retry={() => void page.refresh()} />
      {(page.offline || page.data?.offline) && <Muted>{page.data ? 'Sin conexión · Mostrando historial guardado' : 'Sin conexión · No hay historial guardado. Conéctate y reintenta.'}</Muted>}
      {page.data?.content.length === 0 && <Body>No hay avisos en el historial.</Body>}
    </>} renderItem={({ item }) => { const visual = noticeVisual(item.notificationType); return <Card>
      <View style={styles.rowTight}>
        <IconBadge name={visual.name} color={visual.color} size={36} />
        <View style={styles.grow}><Heading>{item.title ?? 'Aviso'}</Heading><Muted>{dateLabel(item.sentAt)}</Muted></View>
        {item.status && <View style={styles.pill}><Text style={[styles.pillText, { color: colors.action }]}>{item.status}</Text></View>}
      </View>
      <Button title="Ver detalle" icon="chevronRight" secondary onPress={() => open(item)} />
    </Card>; }} footer={<View style={styles.row}>
      {number > 0 && <Button title="Anterior" secondary disabled={page.busy} onPress={() => setNumber(number - 1)} />}
      {page.data && page.data.number + 1 < page.data.totalPages &&
        <Button title="Siguiente" secondary disabled={page.busy} onPress={() => setNumber(number + 1)} />}
    </View>} />;

}
