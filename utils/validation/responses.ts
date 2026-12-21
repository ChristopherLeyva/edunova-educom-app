import type { AccessRequest, Credentials } from '../../types/index.ts';
import type { Absence, Academic, Attendance, Conversation, Device, History, Justification, Message, MobileSession, Notice, Page, Profile } from '../../types/index.ts';
import { arrayOf, boolean, count, optionalBoolean, optionalText, record, string, text, type Decoder } from './values.ts';
export { arrayOf, completed } from './values.ts';

// Values are external API keys; the keys declared by this module stay in English.
const attendanceWireFields = {
  studentName: 'studentNombre',
  date: 'fecha',
  justifiableUntil: 'justificableHasta',
  absenceDate: 'fechaFalta',
  status: 'estado',
  note: 'nota',
  evidenceUrl: 'fotoUrl',
  rejectionReason: 'motivoRechazo',
} as const;
export function credentials(value: unknown): Credentials {
  const v = record(value); return { accessToken: text(v.accessToken), refreshToken: text(v.refreshToken) };
}
export function accessStatus(value: unknown): Pick<AccessRequest, 'status'> {
  const v = record(value); return { status: text(v.status) };
}
export function access(value: unknown): AccessRequest {
  const v = record(value); return { requestId: text(v.requestId), requestProof: text(v.requestProof), ...accessStatus(v), expiresAt: optionalText(v.expiresAt) };
}
export function notice(value: unknown): Notice {
  const v = record(value); return { id: text(v.id), isRead: boolean(v.isRead), title: optionalText(v.title),
    body: optionalText(v.body), notificationType: optionalText(v['tipo']), category: optionalText(v.category),
    channel: optionalText(v.channel), createdAt: optionalText(v.createdAt), conversationId: optionalText(v.conversationId) };
}
export function history(value: unknown): History {
  const v = record(value); return { id: text(v.id), title: optionalText(v['titulo']), body: optionalText(v['cuerpo']),
    notificationType: optionalText(v['tipo']), status: optionalText(v['estado']), channel: optionalText(v['canal']), sentAt: optionalText(v.sentAt) };
}
export function pageOf<T>(decode: Decoder<T>): Decoder<Page<T>> {
  return value => { const v = record(value); return { content: arrayOf(decode)(v.content), number: count(v.number),
    totalPages: count(v.totalPages), totalElements: count(v.totalElements) }; };
}
export function conversation(value: unknown): Conversation {
  const v = record(value); return { id: text(v.id), title: string(v.title), createdBy: text(v.createdBy),
    isPinned: boolean(v.isPinned), isActive: optionalBoolean(v.isActive),
    messageCount: v.messageCount == null ? undefined : count(v.messageCount),
    lastMessagePreview: optionalText(v.lastMessagePreview), lastMessageAt: optionalText(v.lastMessageAt) };
}
export function message(value: unknown): Message {
  const v = record(value); return { id: text(v.id), senderUserId: text(v.senderUserId), body: string(v.body),
    senderName: optionalText(v.senderName), createdAt: optionalText(v.createdAt), isRead: optionalBoolean(v.isRead), editedAt: optionalText(v.editedAt) };
}
export function institution(value: unknown): Profile['institution'] {
  const v = record(value); return { id: text(v.id), name: string(v.name) };
}
function academic(value: unknown): Academic {
  const v = record(value); return { status: text(v.status), gradeName: optionalText(v.gradeName),
    sectionName: optionalText(v.sectionName), academicYearName: optionalText(v.academicYearName) };
}
function child(value: unknown) {
  const v = record(value); return { id: text(v.id), fullName: string(v.fullName), kinshipType: optionalText(v.kinshipType),
    academic: v.academic == null ? undefined : academic(v.academic) };
}
function participant(value: unknown): Profile['participants'][number] {
  const v = record(value); return { id: text(v.id), fullName: string(v.fullName), role: text(v.role), gender: optionalText(v.gender),
    children: v.children == null ? undefined : arrayOf(child)(v.children) };
}
export function profile(value: unknown): Profile {
  const v = record(value); return { conversationId: optionalText(v.conversationId), institution: institution(v.institution), participants: arrayOf(participant)(v.participants) };
}
export function attendance(value: unknown): Attendance {
  const v = record(value); return { studentId: text(v.studentId), studentName: string(v.studentName), total: count(v.total),
    present: count(v.present), absent: count(v.absent), late: count(v.late), justified: count(v.justified) };
}
export function absence(value: unknown): Absence {
  const v = record(value); return { attendanceId: count(v.attendanceId), studentName: optionalText(v[attendanceWireFields.studentName]),
    date: text(v[attendanceWireFields.date]), justifiableUntil: optionalText(v[attendanceWireFields.justifiableUntil]) };
}
export function justification(value: unknown): Justification {
  const v = record(value); return { id: text(v.id), studentName: optionalText(v[attendanceWireFields.studentName]), absenceDate: text(v[attendanceWireFields.absenceDate]),
    status: text(v[attendanceWireFields.status]), note: string(v[attendanceWireFields.note]), evidenceUrl: optionalText(v[attendanceWireFields.evidenceUrl]), rejectionReason: optionalText(v[attendanceWireFields.rejectionReason]) };
}
export function device(value: unknown): Device {
  const v = record(value); return { id: text(v.id), deviceName: string(v.deviceName), platform: optionalText(v.platform),
    trusted: boolean(v.trusted), lastSeenAt: optionalText(v.lastSeenAt) };
}
export function mobileSession(value: unknown): MobileSession {
  const v = record(value); return { id: text(v.id), deviceId: text(v.deviceId), isActive: optionalBoolean(v.isActive),
    active: optionalBoolean(v.active), lastActivityAt: optionalText(v.lastActivityAt), ipAddress: optionalText(v.ipAddress) };
}
export function counts(value: unknown) {
  const v = record(value); return { total: count(v.total), unread: count(v.unread), read: count(v.read) };
}
export function upload(value: unknown) { return { url: text(record(value).url) }; }

/** Local caches store English application models; older wire-shaped caches remain readable. */
export function cachedNotice(value: unknown): Notice {
  const v = record(value);
  return { ...notice(v), notificationType: optionalText(v.notificationType ?? v['tipo']) };
}
export function cachedHistory(value: unknown): History {
  const v = record(value);
  return { id: text(v.id), title: optionalText(v.title ?? v['titulo']), body: optionalText(v.body ?? v['cuerpo']),
    notificationType: optionalText(v.notificationType ?? v['tipo']), status: optionalText(v.status ?? v['estado']),
    channel: optionalText(v.channel ?? v['canal']), sentAt: optionalText(v.sentAt) };
}
