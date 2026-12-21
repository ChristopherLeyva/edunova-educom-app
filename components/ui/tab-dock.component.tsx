import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { borders, colors, elevation, layout } from '../../constants/theme.ts';
import { Icon, type IconName } from './icon.component.tsx';
import { IconBadge } from './icon-badge.component.tsx';

type DockRoute = { key: string; name: string };
export type DockProps = {
  state: { index: number; routes: DockRoute[] };
  insets: { bottom: number };
  onLock: () => void; onLogout: () => void;
};
const TABS: { name: string; label: string; icon: IconName }[] = [
  { name: 'index', label: 'Bandeja', icon: 'bell' },
  { name: 'conversations', label: 'Chat', icon: 'chat' },
  { name: 'attendance', label: 'Faltas', icon: 'attendance' },
];
const PAGES: { name: string; label: string; icon: IconName; color: string }[] = [
  { name: 'history', label: 'Historial', icon: 'history', color: colors.violet },
  { name: 'account', label: 'Mi cuenta, hijos y sesiones', icon: 'user', color: colors.action },
];
const spring = (value: Animated.Value, toValue: number) =>
  Animated.spring(value, { toValue, useNativeDriver: true, speed: 18, bounciness: 7 });

/** Floating glass dock: the three daily sections, plus a button that unfolds the rest. */
export function TabDock({ state, insets, onLock, onLogout }: DockProps) {
  const router = useRouter();
  const current = state.routes[state.index]?.name;
  const active = TABS.findIndex(tab => tab.name === current);
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const knob = useRef(new Animated.Value(Math.max(active, 0))).current;
  const menu = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (active >= 0) spring(knob, active).start(); }, [active, knob]);
  useEffect(() => { spring(menu, open ? 1 : 0).start(); }, [menu, open]);
  const tabWidth = (width - 12) / TABS.length;
  const bottom = Math.max(insets.bottom, 10) + 6;
  /** The router always exists; the tab bar's `navigation` prop is not guaranteed by expo-router. */
  function go(name: string) { setOpen(false); router.navigate((name === 'index' ? '/(tabs)' : `/(tabs)/${name}`) as Href); }
  function act(action: () => void) { setOpen(false); action(); }
  const rotate = menu.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] });
  const panelScale = menu.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  const panelLift = menu.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
  return <>
    <View pointerEvents="box-none" style={[dock.wrap, { bottom }]}>
      <View style={dock.bar} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && <Animated.View style={[dock.knob, { width: tabWidth, opacity: active >= 0 ? 1 : 0,
          transform: [{ translateX: knob.interpolate({ inputRange: [0, TABS.length - 1], outputRange: [0, tabWidth * (TABS.length - 1)] }) }] }]} />}
        {TABS.map(tab => {
          const on = tab.name === current;
          return <Pressable key={tab.name} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected: on }}
            onPress={() => go(tab.name)} style={dock.tab}>
            <Icon name={tab.icon} size={23} color={on ? colors.action : colors.muted} tint={on ? colors.accent : undefined} />
            <Text style={[dock.label, on && dock.labelOn]}>{tab.label}</Text>
          </Pressable>;
        })}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={open ? 'Cerrar menú' : 'Más opciones'}
        onPress={() => setOpen(value => !value)} style={[dock.more, active < 0 && dock.moreOn]}>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Icon name={open ? 'close' : 'user'} size={26} color={active < 0 ? colors.surface : colors.ink} />
        </Animated.View>
      </Pressable>
    </View>
    <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
      <Pressable accessibilityLabel="Cerrar menú" style={dock.scrim} onPress={() => setOpen(false)} />
      <Animated.View style={[dock.panel, { bottom: bottom + layout.dockHeight + 12, opacity: menu, transform: [{ translateY: panelLift }, { scale: panelScale }] }]}>
        {PAGES.map(page => <Pressable key={page.name} accessibilityRole="button" onPress={() => go(page.name)}
          style={({ pressed }) => [dock.item, pressed && dock.itemPressed]}>
          <IconBadge name={page.icon} color={page.color} size={36} />
          <Text style={dock.itemText}>{page.label}</Text>
          <Icon name="chevronRight" size={18} color={colors.muted} />
        </Pressable>)}
        <Pressable accessibilityRole="button" onPress={() => act(onLock)} style={({ pressed }) => [dock.item, pressed && dock.itemPressed]}>
          <IconBadge name="lock" color={colors.amber} size={36} /><Text style={dock.itemText}>Bloquear con PIN</Text>
        </Pressable>
        <View style={dock.sep} />
        <Pressable accessibilityRole="button" onPress={() => act(onLogout)} style={({ pressed }) => [dock.item, pressed && dock.itemPressed]}>
          <IconBadge name="logout" color={colors.danger} size={36} /><Text style={[dock.itemText, { color: colors.danger }]}>Cerrar sesión</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar menú" onPress={() => setOpen(false)} style={dock.closeRow}>
          <Text style={dock.closeText}>Cerrar</Text>
        </Pressable>
      </Animated.View>
    </Modal>
  </>;
}

const dock = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', gap: 10, alignItems: 'center', maxWidth: 560, alignSelf: 'center' },
  bar: { flex: 1, height: layout.dockHeight, borderRadius: layout.dockHeight / 2, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6,
    backgroundColor: colors.glassStrong, borderWidth: borders.width, borderColor: colors.glassBorder, ...elevation(3) },
  knob: { position: 'absolute', left: 6, top: 6, bottom: 6, borderRadius: 26, backgroundColor: colors.accent },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, fontWeight: '600', color: colors.muted },
  labelOn: { color: colors.action, fontWeight: '700' },
  more: { width: layout.dockHeight, height: layout.dockHeight, borderRadius: layout.dockHeight / 2, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.glassStrong, borderWidth: borders.width, borderColor: colors.glassBorder, ...elevation(3) },
  moreOn: { backgroundColor: colors.action, borderColor: colors.action },
  scrim: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.scrim },
  panel: { position: 'absolute', right: 14, width: 270, maxWidth: '92%', padding: 8, borderRadius: 26, backgroundColor: colors.glassStrong,
    borderWidth: borders.width, borderColor: colors.glassBorder, ...elevation(3) },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 8, borderRadius: 16 },
  itemPressed: { backgroundColor: colors.accent },
  itemText: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.ink },
  sep: { height: 1, backgroundColor: colors.border, marginVertical: 4, marginHorizontal: 8 },
  closeRow: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: colors.muted, fontWeight: '600' },
});
