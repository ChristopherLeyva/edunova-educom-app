import { View } from 'react-native';
import { styles } from '../../constants/styles.ts';
import { Icon, type IconName } from './icon.component.tsx';
/** Rounded tinted square behind an icon, colored per kind of content. */
export function IconBadge({ name, color, size = 40 }: { name: IconName; color: string; size?: number }) {
  return <View style={[styles.iconBadge, { width: size, height: size, borderRadius: size * 0.32, backgroundColor: `${color}1F` }]}>
    <Icon name={name} size={size * 0.5} color={color} />
  </View>;
}
