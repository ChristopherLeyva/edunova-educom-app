import { useRouter } from 'expo-router';
import { Inbox } from '../../screens/notices.tsx';
import { useResources } from '../../store/resources.store.tsx';
import { FocusedScreen } from '../../components/common/index.ts';
export default function InboxRoute() {
  const resources = useResources(), router = useRouter();
  return <FocusedScreen><Inbox {...resources} open={notice => {
    resources.rememberNotice(notice); router.push({ pathname: '/notice/[id]', params: { id: notice.id } });
  }} /></FocusedScreen>;
}
