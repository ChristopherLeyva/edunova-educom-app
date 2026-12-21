import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackLink } from './back-link.component.tsx';
import { colors } from '../../constants/theme.ts';
import { styles } from '../../constants/styles.ts';
export function Screen({ title, children, back, refresh, busy }: PropsWithChildren<{
  title: string; back?: () => void; refresh?: () => void; busy?: boolean;
}>) {
  const insets = useSafeAreaInsets();
  return <KeyboardAvoidingView style={styles.clear} keyboardVerticalOffset={insets.top} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
    refreshControl={refresh ? <RefreshControl refreshing={Boolean(busy)} onRefresh={refresh} tintColor={colors.action} colors={[colors.action]} /> : undefined}>
    {back && <BackLink onPress={back} />}
    <Text accessibilityRole="header" style={styles.title}>{title}</Text>
    {children}
  </ScrollView></KeyboardAvoidingView>;
}
