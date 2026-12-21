import { useRouter } from 'expo-router';
import { AttendanceScreen } from '../../screens/attendance.tsx';
import { useResources } from '../../store/resources.store.tsx';
import { FocusedScreen } from '../../components/common/index.ts';
export default function AttendanceRoute() {
  const resources = useResources(), router = useRouter();
  return <FocusedScreen><AttendanceScreen {...resources} onJustify={absence => {
    resources.rememberAbsence(absence); router.push({ pathname: '/justification/[id]', params: { id: String(absence.attendanceId) } });
  }} /></FocusedScreen>;
}
