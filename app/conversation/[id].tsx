import { useLocalSearchParams } from 'expo-router';
import { Chat } from '../../screens/chat.tsx';
import { useResources } from '../../store/resources.store.tsx';
import { useResourceBack } from '../../hooks/use-resource-back.ts';
import { Body, FocusedScreen, Screen } from '../../components/common/index.ts';
import { resourceId } from '../../utils/routes.ts';
export default function ConversationRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = resourceId(params.id), resources = useResources(), back = useResourceBack();
  if (!id) return <Screen title="Conversación" back={back}><Body>La dirección de la conversación no es válida.</Body></Screen>;
  return <FocusedScreen><Chat key={id} id={id} {...resources} back={back} /></FocusedScreen>;
}
