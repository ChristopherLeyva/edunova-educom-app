import { useLocalSearchParams, useRouter } from 'expo-router';
import { NoticeDetail } from '../../screens/notices.tsx';
import { useResources } from '../../store/resources.store.tsx';
import { useResourceBack } from '../../hooks/use-resource-back.ts';
import { Body, FocusedScreen, Screen } from '../../components/common/index.ts';
import { resourceId } from '../../utils/routes.ts';
export default function NoticeRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>(), resources = useResources();
  const id = resourceId(params.id), notice = id ? resources.notice(id) : undefined;
  const back = useResourceBack(), router = useRouter();
  if (!notice) return <Screen title="Aviso" back={back}><Body>Abre este aviso desde tu bandeja para ver su contenido.</Body></Screen>;
  return <FocusedScreen><NoticeDetail key={notice.id} remote={resources.remote} service={resources.service} notice={notice} back={back}
    openChat={chatId => router.push({ pathname: '/conversation/[id]', params: { id: chatId } })} /></FocusedScreen>;
}
