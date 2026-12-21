import type { ColorValue } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { navigation } from '../../constants/theme.ts';

type Shape = { d: string; fill?: boolean } | { circle: [number, number, number]; fill?: boolean } | { rect: [number, number, number, number, number]; fill?: boolean };
/** Lucide outlines (ISC), the same family used by the EduNova web. `fill` shapes get the soft tint when active. */
const icons = {
  bell: [{ d: 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326', fill: true }, { d: 'M10.268 21a2 2 0 0 0 3.464 0' }],
  chat: [{ d: 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z', fill: true }, { d: 'M8 12h.01' }, { d: 'M12 12h.01' }, { d: 'M16 12h.01' }],
  attendance: [{ rect: [3, 4, 18, 18, 2], fill: true }, { d: 'M8 2v4' }, { d: 'M16 2v4' }, { d: 'M3 10h18' }, { d: 'm9 16 2 2 4-4' }],
  history: [{ d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }, { d: 'M3 3v5h5' }, { d: 'M12 7v5l4 2' }],
  user: [{ circle: [12, 12, 10] }, { circle: [12, 10, 3] }, { d: 'M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662' }],
  close: [{ d: 'M18 6 6 18' }, { d: 'm6 6 12 12' }],
  megaphone: [{ d: 'm3 11 18-5v12L3 14v-3z' }, { d: 'M11.6 16.8a3 3 0 1 1-5.8-1.6' }],
  graduation: [{ d: 'M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z' }, { d: 'M22 10v6' }, { d: 'M6 12.5V16a6 3 0 0 0 12 0v-3.5' }],
  clock: [{ circle: [12, 12, 10] }, { d: 'M12 6v6l4 2' }],
  users: [{ d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }, { circle: [9, 7, 4] }, { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }, { d: 'M16 3.13a4 4 0 0 1 0 7.75' }],
  shield: [{ d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z' }, { d: 'm9 12 2 2 4-4' }],
  lock: [{ rect: [3, 11, 18, 11, 2] }, { d: 'M7 11V7a5 5 0 0 1 10 0v4' }],
  check: [{ d: 'M20 6 9 17l-5-5' }],
  checks: [{ d: 'M18 6 7 17l-5-5' }, { d: 'm22 10-7.5 7.5L13 16' }],
  camera: [{ d: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z' }, { circle: [12, 13, 3] }],
  image: [{ rect: [3, 3, 18, 18, 2] }, { circle: [9, 9, 2] }, { d: 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21' }],
  file: [{ d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }, { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
  chevronLeft: [{ d: 'm15 18-6-6 6-6' }],
  chevronRight: [{ d: 'm9 18 6-6-6-6' }],
  phone: [{ rect: [5, 2, 14, 20, 2] }, { d: 'M12 18h.01' }],
  logout: [{ d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' }, { d: 'm16 17 5-5-5-5' }, { d: 'M21 12H9' }],
  send: [{ d: 'm22 2-7 20-4-9-9-4Z' }, { d: 'M22 2 11 13' }],
  alert: [{ circle: [12, 12, 10] }, { d: 'M12 8v4' }, { d: 'M12 16h.01' }],
  idCard: [{ d: 'M16 10h2' }, { d: 'M16 14h2' }, { d: 'M6.17 15a3 3 0 0 1 5.66 0' }, { circle: [9, 11, 2] }, { rect: [2, 5, 20, 14, 2] }],
  mobile: [{ d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z' }],
  wifiOff: [{ d: 'M12 20h.01' }, { d: 'M8.5 16.43a5 5 0 0 1 7 0' }, { d: 'M2 8.82a15 15 0 0 1 4.17-2.65' }, { d: 'M10.66 5c4.01-.36 8.14.9 11.34 3.76' }, { d: 'M16.85 11.25a10 10 0 0 1 2.22 1.68' }, { d: 'M5 13a10 10 0 0 1 5.24-2.76' }, { d: 'm2 2 20 20' }],
  refresh: [{ d: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8' }, { d: 'M21 3v5h-5' }],
  trophy: [{ d: 'M6 9H4.5a2.5 2.5 0 0 1 0-5H6' }, { d: 'M18 9h1.5a2.5 2.5 0 0 0 0-5H18' }, { d: 'M4 22h16' }, { d: 'M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22' }, { d: 'M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22' }, { d: 'M18 2H6v7a6 6 0 0 0 12 0V2Z' }],
  calendar: [{ rect: [3, 4, 18, 18, 2] }, { d: 'M8 2v4' }, { d: 'M16 2v4' }, { d: 'M3 10h18' }],
  hourglass: [{ d: 'M5 22h14' }, { d: 'M5 2h14' }, { d: 'M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22' }, { d: 'M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2' }],
  heart: [{ d: 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z' }],
  wallet: [{ d: 'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1' }, { d: 'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4' }],
  pin: [{ d: 'M4 9h16' }, { d: 'M4 15h16' }, { d: 'M10 3 8 21' }, { d: 'M16 3l-2 18' }],
  arrowRight: [{ d: 'M5 12h14' }, { d: 'm12 5 7 7-7 7' }],
} satisfies Record<string, Shape[]>;
export type IconName = keyof typeof icons;

export function Icon({ name, size = 22, color, tint, strokeWidth = navigation.iconStroke }: {
  name: IconName; size?: number; color: ColorValue; tint?: ColorValue; strokeWidth?: number;
}) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth}
    strokeLinecap="round" strokeLinejoin="round" accessible={false} importantForAccessibility="no-hide-descendants">
    {(icons[name] as Shape[]).map((shape, index) => {
      const fill = shape.fill && tint ? tint : 'none';
      if ('d' in shape) return <Path key={index} d={shape.d} fill={fill} />;
      if ('circle' in shape) return <Circle key={index} cx={shape.circle[0]} cy={shape.circle[1]} r={shape.circle[2]} fill={fill} />;
      const [x, y, width, height, rx] = shape.rect;
      return <Rect key={index} x={x} y={y} width={width} height={height} rx={rx} fill={fill} />;
    })}
  </Svg>;
}

/** Icon and color per notification type, so every kind of notice is recognizable at a glance. */
export function noticeVisual(type?: string): { name: IconName; color: string } {
  const value = (type ?? '').toLowerCase();
  if (/falta|asistencia|justific/.test(value)) return { name: 'attendance', color: '#DC2626' };
  if (/tardanza/.test(value)) return { name: 'clock', color: '#D97706' };
  if (/reunion|citacion|tutoria/.test(value)) return { name: 'users', color: '#7C3AED' };
  if (/calificacion|boletin|evaluacion/.test(value)) return { name: 'trophy', color: '#059669' };
  if (/evento|horario/.test(value)) return { name: 'calendar', color: '#0891B2' };
  if (/salud/.test(value)) return { name: 'heart', color: '#DB2777' };
  if (/pago|matricula/.test(value)) return { name: 'wallet', color: '#0F766E' };
  if (/incidencia|urgente|seguimiento/.test(value)) return { name: 'alert', color: '#B91C1C' };
  return { name: 'megaphone', color: '#1D4ED8' };
}
