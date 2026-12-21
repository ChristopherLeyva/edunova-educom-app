import { Pressable, Text } from 'react-native';
import { colors } from '../../constants/theme.ts';
import { styles } from '../../constants/styles.ts';
import { Icon } from '../ui/icon.component.tsx';
/** iOS-style back link: compact, but with a full 40-point touch target. */
export function BackLink({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}
    style={({ pressed }) => [styles.back, pressed && styles.dim]}>
    <Icon name="chevronLeft" size={22} color={colors.action} /><Text style={styles.backText}>Volver</Text>
  </Pressable>;
}
