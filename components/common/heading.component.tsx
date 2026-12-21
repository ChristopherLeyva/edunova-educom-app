import type { PropsWithChildren } from 'react';
import { Text } from 'react-native';
import { styles } from '../../constants/styles.ts';
export function Heading({ children }: PropsWithChildren) { return <Text accessibilityRole="header" style={styles.heading}>{children}</Text>; }
