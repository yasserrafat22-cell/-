import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useI18n } from '@/hooks/AppStore';
import { useTheme } from '@/theme/useTheme';
import type { EngineWarning } from '@/types';
import { AppText } from './AppText';
import { GlowCard } from './GlowCard';

export function Disclaimer() {
  const { t } = useI18n();
  return <InfoNote text={t('disclaimer')} accent="fiber" icon="information" testID="disclaimer" />;
}

export function InfoNote({
  text,
  icon = 'information-outline',
  accent,
  testID,
}: {
  text: string;
  icon?: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  accent?: 'fiber' | 'primary' | 'fat' | 'heart' | 'calories';
  testID?: string;
}) {
  const { palette, dir, accent: getAccent } = useTheme();
  const color = accent ? getAccent(accent).solid : palette.textSecondary;
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={text}
      style={[styles.note, { flexDirection: dir.row, backgroundColor: accent ? `${getAccent(accent).from}1A` : palette.inputBg, borderColor: accent ? `${color}66` : palette.cardBorder }]}
    >
      <MaterialCommunityIcons name={icon} size={22} color={color} />
      <AppText size={13} tone="secondary" style={{ flex: 1 }}>
        {text}
      </AppText>
    </View>
  );
}

const SEVERITY_ICON = { info: 'information-outline', caution: 'alert-outline', important: 'alert-octagon-outline' } as const;

export function WarningList({ warnings, title }: { warnings: EngineWarning[]; title?: string }) {
  const { t } = useI18n();
  const { palette, dir } = useTheme();
  if (warnings.length === 0) return null;
  const colorFor = (s: EngineWarning['severity']) => (s === 'important' ? palette.danger : s === 'caution' ? palette.warning : palette.textSecondary);
  return (
    <GlowCard accent="fat" testID="warnings">
      <View style={{ gap: 10 }}>
        {title ? (
          <AppText weight="bold" size={16} accessibilityRole="header">
            {title}
          </AppText>
        ) : null}
        {warnings.map((w) => (
          <View key={w.code} style={{ flexDirection: dir.row, gap: 8, alignItems: 'flex-start' }} accessible accessibilityLabel={t(`w_${w.code}`)}>
            <MaterialCommunityIcons name={SEVERITY_ICON[w.severity]} size={20} color={colorFor(w.severity)} style={{ marginTop: 2 }} />
            <AppText size={13} tone="secondary" style={{ flex: 1 }}>
              {t(`w_${w.code}`)}
            </AppText>
          </View>
        ))}
      </View>
    </GlowCard>
  );
}

const styles = StyleSheet.create({
  note: { gap: 10, padding: 12, borderRadius: 16, borderWidth: 1, alignItems: 'flex-start' },
});
