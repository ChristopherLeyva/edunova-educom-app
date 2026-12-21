import { Text } from 'react-native';
import { styles } from '../../constants/styles.ts';
export function ErrorText({ error }: { error?: string }) {
  return error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null;
}
