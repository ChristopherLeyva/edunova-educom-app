import type { Profile, Message } from './conversation.types.ts';
import type { Device, MobileSession, Attendance, Absence, Justification } from './index.ts';
export type HeadingRow = { kind: 'heading'; key: string; title: string };
export type LoadRow = { kind: 'load'; key: string; busy: boolean; error?: string; offline?: boolean; empty?: string; retry: () => Promise<void> };
export type ProfileRow =
  | { kind: 'person'; key: string; person: Profile['participants'][number] }
  | { kind: 'child'; key: string; parentName: string; child: NonNullable<Profile['participants'][number]['children']>[number] };
export type AccountRow = ProfileRow | HeadingRow | LoadRow
  | { kind: 'session'; key: string; value: MobileSession & { activeSession: boolean; current: boolean } }
  | { kind: 'device'; key: string; value: Device };
export type AttendanceRow = HeadingRow | LoadRow
  | { kind: 'attendance'; key: string; value: Attendance }
  | { kind: 'absence'; key: string; value: Absence }
  | { kind: 'justification' | 'pending'; key: string; value: Justification };
export type ChatRow = ProfileRow | HeadingRow | LoadRow
  | { kind: 'actions' | 'undo' | 'filters'; key: string }
  | { kind: 'message'; key: string; value: Message & { own: boolean } };
