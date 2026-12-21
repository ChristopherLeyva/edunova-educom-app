import { useState } from 'react';
import { TextInput, Text, View, type TextInputProps } from 'react-native';
import { colors } from '../../constants/theme.ts';
import { styles } from '../../constants/styles.ts';
import { Icon, type IconName } from '../ui/icon.component.tsx';
export function Field({ label, icon, ...props }: TextInputProps & { label: string; icon?: IconName }) {
  const [focused, setFocused] = useState(false);
  return <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <View style={[styles.inputWrap, focused && styles.inputFocus]}>
      {icon && <Icon name={icon} size={19} color={focused ? colors.action : colors.muted} />}
      <TextInput {...props} accessibilityLabel={label} placeholderTextColor={colors.muted}
        onFocus={event => { setFocused(true); props.onFocus?.(event); }}
        onBlur={event => { setFocused(false); props.onBlur?.(event); }}
        style={[styles.input, props.multiline && styles.multiline, props.style]} />
    </View>
  </View>;
}
