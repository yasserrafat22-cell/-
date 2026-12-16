import React from 'react';
import { View } from 'react-native';
import type { AccentKey } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';
import { AnimatedNumber } from './AnimatedNumber';
import { AppText } from './AppText';
import { GlowCard } from './GlowCard';

/** Macro/nutrient tile in the reference style: neon border, title, big number + unit, illustration. */
export function NutrientCard({
  title,
  value,
  unit,
  decimals = 1,
  accent,
  art,
  footnote,
  replacementText,
  testID,
}: {
  title: string;
  value: number;
  unit: string;
  decimals?: number;
  accent: AccentKey;
  art?: React.ReactNode;
  footnote?: string;
  /** Shown instead of the number when a personal value must not be displayed. */
  replacementText?: string;
  testID?: string;
}) {
  const { dir, accent: getAccent } = useTheme();
  const a = getAccent(accent);
  return (
    <GlowCard accent={accent} filled style={{ flex: 1 }} contentStyle={{ paddingVertical: 12, paddingHorizontal: 12 }} testID={testID}>
      <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 6 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText weight="bold" size={15} color={a.solid}>
            {title}
          </AppText>
          {replacementText ? (
            <AppText weight="bold" size={14}>
              {replacementText}
            </AppText>
          ) : (
            <View style={{ flexDirection: dir.row, alignItems: 'baseline', gap: 4, flexWrap: 'wrap' }}>
              <AnimatedNumber value={value} decimals={decimals} size={26} weight="extrabold" testID={testID ? `${testID}-value` : undefined} />
              <AppText size={13} tone="secondary" weight="semibold">
                {unit}
              </AppText>
            </View>
          )}
          {footnote ? (
            <AppText size={11} tone="muted" numberOfLines={2}>
              {footnote}
            </AppText>
          ) : null}
        </View>
        {art}
      </View>
    </GlowCard>
  );
}
