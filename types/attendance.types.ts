export type Attendance = { studentId: string; studentName: string; total: number; present: number; absent: number; late: number; justified: number };
export type Absence = { attendanceId: number; studentName?: string; date: string; justifiableUntil?: string };
export type Justification = { id: string; studentName?: string; absenceDate: string; status: string; note: string; evidenceUrl?: string; rejectionReason?: string };
