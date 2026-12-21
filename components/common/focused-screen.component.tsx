import { useCallback, useState, type PropsWithChildren } from 'react';
import { useFocusEffect } from 'expo-router';
/** Matches the previous lifecycle: inactive routes do not keep editors and requests mounted. */
export function FocusedScreen({ children }: PropsWithChildren) {
  const [focused, setFocused] = useState(false);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  return focused ? children : null;
}
