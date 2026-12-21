import { useRouter } from 'expo-router';
import { HistoryScreen } from '../../screens/notices.tsx';
import { useResources } from '../../store/resources.store.tsx';
import { FocusedScreen } from '../../components/common/index.ts';
export default function HistoryRoute() {
  const resources = useResources(), router = useRouter();
  return <FocusedScreen><HistoryScreen {...resources} open={item => {
    resources.rememberHistory(item); router.push({ pathname: '/history/[id]', params: { id: item.id } });
  }} /></FocusedScreen>;
}
