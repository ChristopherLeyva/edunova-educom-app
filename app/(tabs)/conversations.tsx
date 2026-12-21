import { useRouter } from 'expo-router';
import { Chats } from '../../screens/chat.tsx';
import { useResources } from '../../store/resources.store.tsx';
import { FocusedScreen } from '../../components/common/index.ts';
export default function ConversationsRoute() {
  const resources = useResources(), router = useRouter();
  return <FocusedScreen><Chats {...resources} open={conversation => router.push({ pathname: '/conversation/[id]', params: { id: conversation.id } })} /></FocusedScreen>;
}
