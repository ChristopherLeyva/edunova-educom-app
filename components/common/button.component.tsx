import { useRef } from 'react';
import { Animated, Pressable, Text, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { styles } from '../../constants/styles.ts';
import { colors } from '../../constants/theme.ts';
import { Icon, type IconName } from '../ui/icon.component.tsx';
export function Button({ title, onPress, secondary = false, disabled = false, danger = false, icon, style, textStyle }:
  { title: string; onPress: () => void; secondary?: boolean; disabled?: boolean; danger?: boolean; icon?: IconName;
    style?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle> }) {
  const scale = useRef(new Animated.Value(1)).current;
  const spring = (toValue: number) => Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 8 }).start();
  const tone = danger ? colors.danger : secondary ? colors.action : colors.surface;
  return <Animated.View style={{ transform: [{ scale }] }}>
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      onPressIn={() => spring(0.96)} onPressOut={() => spring(1)}
      style={[styles.button, secondary && styles.secondary, danger && styles.danger, disabled && styles.dim, style]}>
      {icon && <Icon name={icon} size={18} color={tone} />}
      <Text style={[styles.buttonText, secondary && styles.secondaryText, danger && styles.dangerText, textStyle]}>{title}</Text>
    </Pressable>
  </Animated.View>;
}
