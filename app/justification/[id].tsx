import { useLocalSearchParams } from 'expo-router';
import { Justify } from '../../screens/attendance.tsx';
import { useResources } from '../../store/resources.store.tsx';
import { useResourceBack } from '../../hooks/use-resource-back.ts';
import { Body, FocusedScreen, Screen } from '../../components/common/index.ts';
import { attendanceId } from '../../utils/routes.ts';
export default function JustificationRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>(), resources = useResources();
  const id = attendanceId(params.id);
  const absence = id === undefined ? undefined : resources.absence(id), back = useResourceBack();
  if (!absence) return <Screen title="Justificación" back={back}><Body>Selecciona una falta desde tu lista para justificarla.</Body></Screen>;
  return <FocusedScreen><Justify absence={absence} remote={resources.remote} done={back} back={back} /></FocusedScreen>;
}
