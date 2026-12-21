import type { PropsWithChildren } from 'react';
import { Text } from 'react-native';
import { styles } from '../../constants/styles.ts';
export function Body({ children }: PropsWithChildren) { return <Text style={styles.body}>{children}</Text>; }
