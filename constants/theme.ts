import { Platform } from 'react-native';
import { colors } from './colors.ts';
export { colors };
export const spacing = { field: 6, inline: 8, cardGap: 10, controlY: 13, control: 14, section: 12, card: 16, page: 18, intro: 24, bottom: 32, dock: 116 } as const;
export const borders = { width: 1, input: 15, button: 16, card: 22, intro: 28, pill: 999 } as const;
export const layout = { maxContent: 640, dockHeight: 64, touch: 48 } as const;
export const typography = {
  title: { fontSize: 31, fontWeight: '800', letterSpacing: -0.9 },
  heading: { fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 22 },
  muted: { fontSize: 13, lineHeight: 19 },
  error: { fontSize: 14, lineHeight: 20 },
  button: { fontSize: 15, fontWeight: '700' },
  label: { fontSize: 12, fontWeight: '600' },
  input: { fontSize: 17, fontWeight: '600' },
  introTitle: { fontSize: 46, fontWeight: '800', letterSpacing: -1.6 },
  introSubtitle: { fontSize: 17, lineHeight: 24 },
} as const;
/** Soft elevation that reads the same on Android (elevation) and iOS (shadow). */
export const elevation = (level: 1 | 2 | 3) => Platform.select({
  android: { elevation: level * 2, shadowColor: colors.shadow },
  default: { shadowColor: colors.shadow, shadowOpacity: 0.08 + level * 0.04, shadowRadius: 8 + level * 6, shadowOffset: { width: 0, height: 4 + level * 2 } },
});
export const navigation = { iconStroke: 2 } as const;
