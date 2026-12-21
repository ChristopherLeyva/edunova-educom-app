import { ActivityIndicator, Text, View } from 'react-native';
import { colors } from '../../constants/theme.ts';
import { Button } from './button.component.tsx';
import { ErrorText } from './error-text.component.tsx';
import { styles } from '../../constants/styles.ts';
import { Icon } from '../ui/icon.component.tsx';
export function LoadStatus({ busy, error, offline, retry }: {
  busy?: boolean; error?: string; offline?: boolean; retry?: () => void;
}) {
  return <>{busy && <ActivityIndicator accessibilityLabel="Cargando" color={colors.action} />}
    {offline && <View style={[styles.rowTight, { padding: 12, borderRadius: 14, backgroundColor: colors.warningSurface }]}>
      <Icon name="wifiOff" size={18} color={colors.warning} />
      <Text accessibilityRole="alert" style={[styles.muted, { color: colors.warning, flex: 1, fontWeight: '600' }]}>Sin conexión · Comprueba tu acceso a internet.</Text>
    </View>}
    {!offline && <ErrorText error={error} />}
    {(offline || error) && retry && <Button title="Reintentar" icon="refresh" secondary disabled={busy} onPress={retry} />}
  </>;
}
