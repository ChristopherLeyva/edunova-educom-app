import type { Profile, ProfileRow } from '../../types/index.ts';
import { Body, Card, Heading, Muted } from '../common/index.ts';
export function ProfileSummary({ profile }: { profile: Profile }) {
  return <Card><Heading>{profile.institution.name}</Heading><Muted>Institución vinculada</Muted></Card>;
}
/** One person or child per list row, instead of mounting the whole family in a header. */
export function ProfileItem({ row }: { row: ProfileRow }) {
  if (row.kind === 'person') return <Card><Heading>{row.person.fullName}</Heading>
    <Muted>{row.person.role === 'PARENT' ? 'Apoderado/a' : row.person.role}</Muted></Card>;
  const academic = row.child.academic;
  const confirmed = academic?.status === 'AVAILABLE' && academic.gradeName && academic.sectionName && academic.academicYearName;
  return <Card><Muted>Estudiante vinculado a {row.parentName}</Muted><Body>{row.child.fullName}</Body>
    <Muted>{confirmed ? `${academic.gradeName} · Sección ${academic.sectionName} · ${academic.academicYearName}`
      : 'Grado o sección pendientes de confirmar'}</Muted></Card>;
}
