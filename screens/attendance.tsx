import { ListStatus } from '../components/ui/index.ts';
import { config } from '../constants/config.ts';
import { View } from 'react-native';
import type { Absence, Client, Justification } from '../types/index.ts';
import { Body, Button, Card, ErrorText, Field, Heading, Muted, Screen, ListScreen } from '../components/common/index.ts';
import { useAttendance } from '../hooks/use-attendance.ts';
import { useJustification } from '../hooks/use-justification.ts';
import { useEvidence } from '../hooks/use-evidence.ts';
import { styles } from '../constants/styles.ts';

function Evidence({ value }: { value?: string }) {
  const { available, error, open } = useEvidence(value);
  return available ? <><Button title="Abrir evidencia" secondary onPress={() => void open()} /><ErrorText error={error} /></> : null;
}

function JustificationCard({ item, children }: { item: Justification; children?: React.ReactNode }) {
  return <Card>
    <Heading>{item.studentName ?? 'Estudiante'}</Heading>
    <Muted>{item.absenceDate} · {item.status}</Muted>
    <Body>{item.note}</Body>
    {item.rejectionReason && <Muted>{item.rejectionReason}</Muted>}
    <Evidence value={item.evidenceUrl} />
    {children}
  </Card>;
}

export function AttendanceScreen({ remote, revision, onJustify }: { remote: Client; revision: number; onJustify: (absence: Absence) => void }) {
  const state = useAttendance(remote, revision);
  const { rows, canReject, attendance, requests, reason, setReason, rejectId, busy, error, decideRequest, refresh, reject } = state;
  return <ListScreen title="Faltas y justificaciones" data={rows} keyExtractor={row => row.key}
    extraData={state} refresh={refresh} busy={attendance.busy || requests.busy}
    footer={<ErrorText error={error} />} renderItem={({ item: row }) => {
      if (row.kind === 'heading' || row.kind === 'load') return <ListStatus row={row} />;
      if (row.kind === 'attendance') { const student = row.value; return <Card key={student.studentId}>
      <Heading>{student.studentName}</Heading>
      <Body>Asistencias: {student.present} · Faltas: {student.absent}</Body>
      <Muted>Tardanzas: {student.late} · Justificadas: {student.justified}</Muted>
    </Card>; }
      if (row.kind === 'absence') { const absence = row.value; return <Card key={absence.attendanceId}>
      <Heading>{absence.studentName ?? 'Estudiante'}</Heading>
      <Muted>{absence.date}{absence.justifiableUntil ? ` · Hasta ${absence.justifiableUntil}` : ''}</Muted>
      <Button title="Justificar" icon="camera" secondary onPress={() => onJustify(absence)} />
    </Card>; }
      if (row.kind === 'justification') return <JustificationCard item={row.value} />;
      const item = row.value;
      return <JustificationCard key={item.id} item={item}>
        {rejectId === item.id && <Field label="Motivo del rechazo" value={reason} onChangeText={setReason} maxLength={config.limits.note} />}
        <View style={styles.row}>
          <Button title="Aprobar" disabled={busy} onPress={() => void decideRequest(item.id, true)} />
          <Button title={rejectId === item.id ? 'Confirmar rechazo' : 'Rechazar'} danger
            disabled={busy || (rejectId === item.id && !canReject)} onPress={() => void reject(item.id)} />
        </View>
      </JustificationCard>;
    }} />;
}

export function Justify({ absence, remote, done, back }: { absence: Absence; remote: Client; done: () => void; back: () => void }) {
  const { canSubmit, note, setNote, file, busy, error, pick, submit } = useJustification(absence, remote, done);
  return <Screen title="Justificar falta" back={busy ? undefined : back}>
    <Card>
      <Heading>{absence.studentName ?? 'Estudiante'}</Heading><Muted>{absence.date}</Muted>
      <Field label="Motivo" multiline value={note} onChangeText={setNote} maxLength={config.limits.note} />
      <View style={styles.row}>
        <Button title="Cámara" icon="camera" secondary disabled={busy} onPress={() => void pick('camera')} />
        <Button title="Galería" icon="image" secondary disabled={busy} onPress={() => void pick('gallery')} />
        <Button title="Archivo PDF" icon="file" secondary disabled={busy} onPress={() => void pick('file')} />
      </View>
      {file && <Muted>{file.name}</Muted>}
      <ErrorText error={error} />
      <Button title={busy ? 'Procesando…' : 'Enviar justificación'} icon={busy ? undefined : 'send'} disabled={!canSubmit} onPress={() => void submit()} />
    </Card>
  </Screen>;
}
