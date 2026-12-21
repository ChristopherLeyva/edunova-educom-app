import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { borders, colors, elevation } from '../../constants/theme.ts';
import { Icon, type IconName } from './icon.component.tsx';

const SIZE = 200, LOGO = 100;
const STEPS = ['DNI verificado', 'Celular confirmado', 'El colegio está revisando…'];
const CHIPS: { icon: IconName; angle: number; done: boolean }[] = [
  { icon: 'idCard', angle: -90, done: true }, { icon: 'mobile', angle: 150, done: true }, { icon: 'graduation', angle: 30, done: false },
];
const loop = (value: Animated.Value, duration: number, easing = Easing.linear) =>
  Animated.loop(Animated.timing(value, { toValue: 1, duration, easing, useNativeDriver: true }));

/** Waiting state: the Educom star turns, the school "scans" it and the verified steps orbit around it. */
export function WaitingOrbit() {
  const spin = useRef(new Animated.Value(0)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const pulseA = useRef(new Animated.Value(0)).current;
  const pulseB = useRef(new Animated.Value(0)).current;
  const beam = useRef(new Animated.Value(0)).current;
  const [step, setStep] = useState(0);
  useEffect(() => {
    const animations = [loop(spin, 4200, Easing.inOut(Easing.cubic)), loop(orbit, 9000), loop(pulseA, 2600, Easing.out(Easing.quad)),
      loop(beam, 2100, Easing.inOut(Easing.quad))];
    animations.forEach(animation => animation.start());
    const delayed = setTimeout(() => loop(pulseB, 2600, Easing.out(Easing.quad)).start(), 1300);
    const ticker = setInterval(() => setStep(value => (value + 1) % STEPS.length), 2400);
    return () => { animations.forEach(animation => animation.stop()); pulseB.stopAnimation(); clearTimeout(delayed); clearInterval(ticker); };
  }, [beam, orbit, pulseA, pulseB, spin]);
  const ring = (value: Animated.Value) => ({
    opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] }),
    transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.45] }) }],
  });
  const turn = orbit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const counter = orbit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-360deg'] });
  return <View style={wait.wrap} accessibilityLabel="Esperando aprobación del colegio">
    <View style={wait.stage}>
      <View style={wait.track} />
      <Animated.View style={[wait.ring, ring(pulseA)]} /><Animated.View style={[wait.ring, ring(pulseB)]} />
      <Animated.Image source={require('../../assets/images/logo.png')} resizeMode="contain" style={[wait.logo, {
        transform: [{ perspective: 600 }, { rotateY: spin.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: ['0deg', '180deg', '360deg', '360deg'] }) },
          { scale: spin.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [1, 0.86, 1, 1] }) }] }]} />
      <View style={wait.beamClip} pointerEvents="none">
        <Animated.View style={[wait.beam, { transform: [{ translateY: beam.interpolate({ inputRange: [0, 1], outputRange: [-30, LOGO + 10] }) }] }]} />
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: turn }] }]} pointerEvents="none">
        {CHIPS.map(chip => {
          const radians = (chip.angle * Math.PI) / 180, radius = SIZE / 2 - 18;
          return <Animated.View key={chip.icon} style={[wait.chip, chip.done && wait.chipDone, {
            left: SIZE / 2 + Math.cos(radians) * radius - 18, top: SIZE / 2 + Math.sin(radians) * radius - 18, transform: [{ rotate: counter }] }]}>
            <Icon name={chip.icon} size={18} color={chip.done ? colors.surface : colors.action} />
          </Animated.View>;
        })}
      </Animated.View>
    </View>
    <Text style={wait.step}>{STEPS[step]}</Text>
  </View>;
}

/** Success state: a green check that pops in with a burst of colored sparks. */
export function ApprovedBadge() {
  const pop = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 9, bounciness: 14 }),
      Animated.timing(burst, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true })]).start();
  }, [burst, pop]);
  const sparks = ['#34C759', '#FFD60A', '#0A84FF', '#FF375F', '#5CE1E6'];
  return <View style={wait.okWrap}>
    {Array.from({ length: 14 }, (_, index) => {
      const angle = (index / 14) * Math.PI * 2, distance = 70 + (index % 3) * 16;
      return <Animated.View key={index} style={[wait.spark, { backgroundColor: sparks[index % sparks.length],
        opacity: burst.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 1, 0] }),
        transform: [{ translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * distance] }) },
          { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * distance] }) }] }]} />;
    })}
    <Animated.View style={[wait.ok, { transform: [{ scale: pop }] }]}><Icon name="check" size={46} color={colors.surface} strokeWidth={3} /></Animated.View>
  </View>;
}

const wait = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 10, paddingVertical: 6 },
  stage: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute', width: SIZE - 36, height: SIZE - 36, borderRadius: SIZE, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.border },
  ring: { position: 'absolute', width: LOGO + 22, height: LOGO + 22, borderRadius: SIZE, borderWidth: 2, borderColor: colors.action },
  logo: { width: LOGO, height: LOGO },
  beamClip: { position: 'absolute', width: LOGO + 10, height: LOGO + 10, borderRadius: SIZE, overflow: 'hidden' },
  beam: { position: 'absolute', left: 0, right: 0, height: 22, backgroundColor: 'rgba(255,255,255,0.45)' },
  chip: { position: 'absolute', width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.glassStrong, borderWidth: borders.width, borderColor: colors.border, ...elevation(1) },
  chipDone: { backgroundColor: colors.success, borderColor: colors.success },
  step: { color: colors.action, fontWeight: '700', fontSize: 14 },
  okWrap: { width: 180, height: 150, alignItems: 'center', justifyContent: 'center' },
  ok: { width: 92, height: 92, borderRadius: 46, backgroundColor: '#34C759', alignItems: 'center', justifyContent: 'center', ...elevation(3) },
  spark: { position: 'absolute', width: 8, height: 8, borderRadius: 2 },
});
