import { useLocalSearchParams } from 'expo-router';
import { useResources } from '../../store/resources.store.tsx';
import { useResourceBack } from '../../hooks/use-resource-back.ts';
import { Body, Card, Muted, Screen } from '../../components/common/index.ts';
import { dateLabel } from '../../utils/format.ts';
import { resourceId } from '../../utils/routes.ts';
export default function HistoryDetailRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>(), resources = useResources();
  const id = resourceId(params.id), item = id ? resources.history(id) : undefined;
  const back = useResourceBack();
  return <Screen title={item?.title ?? 'Historial'} back={back}>{item
    ? <Card><Muted>{dateLabel(item.sentAt)}</Muted><Body>{item.body}</Body><Muted>{item.status}</Muted></Card>
    : <Body>Selecciona el aviso desde tu historial para ver su contenido.</Body>}
  </Screen>;
}
