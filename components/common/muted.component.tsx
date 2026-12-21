import type { PropsWithChildren } from 'react';
import { Text } from 'react-native';
import { styles } from '../../constants/styles.ts';
export function Muted({ children }: PropsWithChildren) { return <Text style={styles.muted}>{children}</Text>; }
