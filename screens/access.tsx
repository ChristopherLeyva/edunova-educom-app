import { useEffect, useRef } from 'react';
import { config } from '../constants/config.ts';
import { intro, styles } from '../constants/styles.ts';
import { colors } from '../constants/theme.ts';
import { Animated, Easing, ImageBackground, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import type { Client } from '../types/index.ts';
import { Body, Button, Card, ErrorText, Field, Heading, Muted, Screen } from '../components/common/index.ts';
import { ApprovedBadge, Icon, IconBadge, WaitingOrbit } from '../components/ui/index.ts';
import { useAccess } from '../hooks/use-access.ts';
import { usePin } from '../hooks/use-pin.ts';

function FloatingLogo({ size }: { size: number }) {
  const float = useRef(new Animated.Value(0)).current;
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(enter, { toValue: 1, useNativeDriver: true, speed: 6, bounciness: 8 }).start();
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [enter, float]);
  return <Animated.Image source={require('../assets/images/logo.png')} accessibilityLabel="Educom" resizeMode="contain"
    style={{ width: size, height: size, opacity: enter, transform: [
      { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }) },
      { rotate: float.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '8deg'] }) },
      { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }} />;
}

export function Intro({ next }: { next: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const logo = Math.min(width * 0.46, height * 0.26, 220);
  return <ImageBackground source={require('../assets/images/intro-background-dark.jpg')} resizeMode="cover" style={intro.background}>
    <StatusBar style="light" />
    <View style={[intro.inner, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 16) + 16 }]}>
      <View style={intro.logoWrap}><FloatingLogo size={logo} /></View>
      <View>
        <Text style={intro.title}>Educom</Text>
        <Text style={intro.subtitle}>La comunicación del colegio,{'\n'}en la palma de tu mano.</Text>
        <Button title="Empezar" icon="arrowRight" onPress={next} style={intro.start} textStyle={intro.startText} />
        <View style={intro.note}><Icon name="shield" size={14} color={colors.introMuted} /><Text style={intro.noteText}>Acceso aprobado por tu colegio</Text></View>
      </View>
    </View>
  </ImageBackground>;
}

export function Access({ remote, onEnter, notice }: {
  remote: Client; onEnter: (id: string, proof: string) => Promise<void>; notice?: string;
}) {
  const { nationalId, phone, request, busy, error, submit, changeNationalId, changePhone, retry, enter, reset } = useAccess(remote, onEnter);
  return <Screen title={request ? 'Acceso a Educom' : 'Bienvenido'}>
    {notice && <Muted>{notice}</Muted>}
    <ErrorText error={error} />
    {!request ? <>
      <Muted>Ingresa con los datos que registraste en el colegio.</Muted>
      <Card>
        <Heading>Solicita acceso como apoderado</Heading>
        <Field label="DNI del apoderado" icon="idCard" keyboardType="number-pad" value={nationalId} maxLength={config.limits.nationalId}
          onChangeText={changeNationalId} />
        <Field label="Celular (+51)" icon="mobile" keyboardType="number-pad" value={phone} maxLength={config.limits.phone}
          onChangeText={changePhone} />
        <Button title={busy ? 'Enviando…' : 'Solicitar acceso'} icon={busy ? undefined : 'arrowRight'} disabled={busy} onPress={() => void submit()} />
      </Card>
      <Card style={styles.rowTight}>
        <IconBadge name="lock" color={colors.action} size={34} />
        <View style={styles.grow}><Muted>Sin contraseñas. Tu colegio aprueba cada ingreso.</Muted></View>
      </Card>
    </> : <Card style={{ alignItems: 'center' }}>
      {request.status === 'PENDING' && <>
        <WaitingOrbit />
        <Heading>Esperando aprobación</Heading>
        <View style={{ alignItems: 'center' }}><Muted>Deja esta pantalla abierta: entrarás en cuanto el colegio apruebe.</Muted></View>
        {error && <Button title="Volver a consultar" icon="refresh" onPress={retry} />}
      </>}
      {request.status === 'APPROVED' && <>
        <ApprovedBadge />
        <Heading>¡Acceso aprobado!</Heading>
        <Muted>Ya puedes entrar a Educom.</Muted>
        <View style={{ alignSelf: 'stretch' }}><Button title="Entrar" icon="arrowRight" disabled={busy} onPress={() => void enter()} /></View>
      </>}
      {request.status === 'REJECTED' && <><IconBadge name="alert" color={colors.danger} size={56} />
        <Body>El colegio rechazó tu solicitud. Comunícate con tu institución.</Body></>}
      {request.status === 'EXPIRED' && <><IconBadge name="hourglass" color={colors.amber} size={56} />
        <Body>La solicitud venció. Puedes enviar una nueva.</Body></>}
      <View style={{ alignSelf: 'stretch' }}><Button title="Volver al formulario" secondary disabled={busy} onPress={reset} /></View>
    </Card>}
  </Screen>;
}

export function Pin({ create, unlock, signOut }: {
  create: boolean; unlock: (pin: string) => Promise<void>; signOut: () => Promise<void>;
}) {
  const { canSubmit, pin, confirmation, busy, error, changePin, changeConfirmation, submit, logout } = usePin(create, unlock, signOut);
  return <Screen title={create ? 'Crea tu PIN' : 'Desbloquea Educom'}>
    <Card>
      <View style={[styles.rowTight, { marginBottom: 4 }]}>
        <IconBadge name="lock" color={colors.action} size={44} />
        <View style={styles.grow}><Body>Usa cuatro dígitos para proteger el acceso en este teléfono.</Body></View>
      </View>
      <Field label="PIN" icon="pin" keyboardType="number-pad" secureTextEntry maxLength={config.limits.pin} value={pin}
        onChangeText={changePin} />
      {create && <Field label="Repite el PIN" icon="pin" keyboardType="number-pad" secureTextEntry maxLength={config.limits.pin}
        value={confirmation} onChangeText={changeConfirmation} />}
      <ErrorText error={error} />
      <Button title={create ? 'Guardar PIN' : 'Desbloquear'} disabled={!canSubmit}
        onPress={() => void submit()} />
      <Button title="Cerrar sesión" secondary disabled={busy} onPress={() => void logout()} />
    </Card>
  </Screen>;
}
