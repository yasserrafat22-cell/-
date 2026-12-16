import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { GlowCard } from '@/components/GlowCard';
import { Disclaimer } from '@/components/Notices';
import { Screen } from '@/components/Screen';
import { useI18n } from '@/hooks/AppStore';
import { useTheme } from '@/theme/useTheme';
import { CALCULATORS } from './calculatorDefs';

export default function CalculatorsScreen() {
  const { t } = useI18n();
  const { dir, accent } = useTheme();
  const rows: (typeof CALCULATORS)[] = [];
  for (let i = 0; i < CALCULATORS.length; i += 2) rows.push(CALCULATORS.slice(i, i + 2));
  return (
    <Screen title={t('calculatorsTitle')} inTabs>
      {rows.map((row) => (
        <View key={row[0].id} style={{ flexDirection: dir.row, gap: 12 }}>
          {row.map((c) => (
            <Pressable
              key={c.id}
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: '/calculators/[id]', params: { id: c.id } })}
              accessibilityRole="button"
              accessibilityLabel={t(c.title)}
              testID={`calc-${c.id}`}
            >
              <GlowCard accent={c.accent} filled contentStyle={{ alignItems: 'center', paddingVertical: 18, gap: 8 }}>
                <MaterialCommunityIcons name={c.icon} size={38} color={accent(c.accent).solid} />
                <AppText weight="bold" align="center">
                  {t(c.title)}
                </AppText>
              </GlowCard>
            </Pressable>
          ))}
        </View>
      ))}
      <Disclaimer />
    </Screen>
  );
}
