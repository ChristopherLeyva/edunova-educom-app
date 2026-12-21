import type { ReactNode } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, RefreshControl, Text, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackLink } from './back-link.component.tsx';
import { styles } from '../../constants/styles.ts';
import { colors, spacing } from '../../constants/theme.ts';
const separator = () => <View style={{ height: spacing.section }} />;
/** The list owns scrolling. Never nest this screen inside Screen/ScrollView. */
export function ListScreen<T>({ title, data, renderItem, keyExtractor, header, footer, back, refresh, busy = false, extraData }: {
  title: string; data: readonly T[]; renderItem: ListRenderItem<T>; keyExtractor: (item: T) => string;
  header?: ReactNode; footer?: ReactNode; back?: () => void; refresh?: () => void; busy?: boolean; extraData?: unknown;
}) {
  const insets = useSafeAreaInsets();
  return <KeyboardAvoidingView style={styles.clear} keyboardVerticalOffset={insets.top} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <FlatList data={data} renderItem={renderItem} keyExtractor={keyExtractor} extraData={extraData}
      accessibilityLabel={title} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.listContent, { paddingTop: insets.top + 12 }]} ItemSeparatorComponent={separator}
      ListHeaderComponent={<View style={styles.listSection}>
        {back && <BackLink onPress={back} />}
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>{header}
      </View>} ListHeaderComponentStyle={{ marginBottom: spacing.section }}
      ListFooterComponent={footer ? <View style={styles.listSection}>{footer}</View> : undefined}
      ListFooterComponentStyle={{ marginTop: spacing.section }}
      onRefresh={refresh} refreshing={busy}
      refreshControl={refresh ? <RefreshControl refreshing={busy} onRefresh={refresh} tintColor={colors.action} colors={[colors.action]} /> : undefined}
      initialNumToRender={8} maxToRenderPerBatch={8} windowSize={7} removeClippedSubviews={false} />
  </KeyboardAvoidingView>;
}
