import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { GlowCard } from '@/components/GlowCard';
import { Disclaimer } from '@/components/Notices';
import { Screen } from '@/components/Screen';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import type { TranslationKey } from '@/localization';
import type { AccentKey } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';

type Icon = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export default function AnalyticsScreen() {
  const { t, n } = useI18n();
  const { outcome, state } = useAppStore();
  const r = outcome?.ok ? outcome.result : null;
  const items: { href: Href; title: TranslationKey; icon: Icon; accent: AccentKey; summary?: string }[] = [
    {
      href: '/analytics/age',
      title: 'ageAnalysisTitle',
      icon: 'calendar-account',
      accent: 'primary',
      summary: r ? `${n(r.input.ageYears)} ${t('years')} · ${t('rmrShort')} ${n(r.rmr.selected)} ${t('kcal')}` : undefined,
    },
    {
      href: '/analytics/activity',
      title: 'activityAnalysisTitle',
      icon: 'run-fast',
      accent: 'activity',
      summary: r ? `${t(`lvl_${r.activity.level}`)} · TDEE ${n(r.tdee)} ${t('kcal')}` : undefined,
    },
    { href: '/history', title: 'history', icon: 'history', accent: 'fiber', summary: `${n(state.history.length)} ${t('entries')}` },
    { href: '/references', title: 'referencesTitle', icon: 'book-open-variant', accent: 'protein' },
  ];
  return (
    <Screen title={t('analyticsTitle')} inTabs>
      {items.map((it) => (
        <AnalyticsLink key={it.title} {...it} label={t(it.title)} />
      ))}
      <Disclaimer />
    </Screen>
  );
}

function AnalyticsLink({ href, label, icon, accent: acc, summary }: { href: Href; label: string; icon: Icon; accent: AccentKey; summary?: string }) {
  const { dir, accent, palette } = useTheme();
  return (
    <Pressable onPress={() => router.push(href)} accessibilityRole="button" accessibilityLabel={label}>
      <GlowCard accent={acc} filled>
        <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 12 }}>
          <MaterialCommunityIcons name={icon} size={34} color={accent(acc).solid} />
          <View style={{ flex: 1 }}>
            <AppText weight="bold" size={17}>
              {label}
            </AppText>
            {summary ? (
              <AppText size={13} tone="secondary">
                {summary}
              </AppText>
            ) : null}
          </View>
          <MaterialCommunityIcons name={dir.isRTL ? 'chevron-left' : 'chevron-right'} size={28} color={palette.textSecondary} />
        </View>
      </GlowCard>
    </Pressable>
  );
}
