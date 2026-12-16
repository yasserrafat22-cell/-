import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { GlowCard } from '@/components/GlowCard';
import { FlameArt, LogoArt, RiceArt, SteakArt, VeggieArt, WaterArt } from '@/components/Illustrations';
import { Segmented } from '@/components/Inputs';
import { Screen } from '@/components/Screen';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import type { TranslationKey } from '@/localization';
import type { AccentKey } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';

const PAGES: { title: TranslationKey; body: TranslationKey; accent: AccentKey; art: React.ReactNode }[] = [
  { title: 'onb1Title', body: 'onb1Body', accent: 'primary', art: <LogoArt size={150} /> },
  {
    title: 'onb2Title',
    body: 'onb2Body',
    accent: 'calories',
    art: (
      <View style={{ alignItems: 'center' }}>
        <FlameArt size={110} />
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <SteakArt size={52} />
          <RiceArt size={52} />
          <VeggieArt size={52} />
        </View>
      </View>
    ),
  },
  { title: 'onb3Title', body: 'onb3Body', accent: 'water', art: <WaterArt size={140} /> },
];

export default function OnboardingScreen() {
  const [page, setPage] = useState(0);
  const { t } = useI18n();
  const { update, state } = useAppStore();
  const { palette, dir, accent } = useTheme();
  const p = PAGES[page];
  const last = page === PAGES.length - 1;

  const finish = () => {
    update((s) => ({ ...s, onboardingDone: true }));
    router.replace(state.profile ? (state.activity ? '/(tabs)' : '/activity') : '/profile');
  };

  return (
    <Screen
      footer={
        <View style={{ flexDirection: dir.row, gap: 10 }}>
          {!last ? <PrimaryButton label={t('skip')} variant="outline" onPress={finish} style={{ flex: 1 }} testID="onb-skip" /> : null}
          <PrimaryButton
            label={last ? t('start') : t('next')}
            icon={last ? 'rocket-launch' : dir.isRTL ? 'arrow-left' : 'arrow-right'}
            accent={p.accent}
            onPress={() => (last ? finish() : setPage(page + 1))}
            style={{ flex: 2 }}
            testID="onb-next"
          />
        </View>
      }
    >
      <Segmented
        options={[
          { value: 'ar', label: 'العربية' },
          { value: 'en', label: 'English' },
        ]}
        value={state.settings.language}
        onChange={(language) => update((s) => ({ ...s, settings: { ...s.settings, language } }))}
      />
      <Animated.View key={page} entering={FadeInDown.duration(400)} style={{ gap: 18 }}>
        <GlowCard accent={p.accent} filled contentStyle={styles.hero}>
          {p.art}
        </GlowCard>
        <AppText size={26} weight="extrabold" align="center" accessibilityRole="header">
          {t(p.title)}
        </AppText>
        <AppText size={17} tone="secondary" align="center">
          {t(p.body)}
        </AppText>
      </Animated.View>
      <View style={[styles.dots, { flexDirection: dir.row }]} accessibilityLabel={`${page + 1} / ${PAGES.length}`}>
        {PAGES.map((_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: i === page ? accent(p.accent).solid : palette.cardBorder, width: i === page ? 28 : 10 }]} />
        ))}
      </View>
      <View style={{ flexDirection: dir.row, gap: 8, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name="shield-lock-outline" size={18} color={palette.textSecondary} />
        <AppText size={13} tone="secondary" align="center">
          {t('privacyNote')}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', justifyContent: 'center', paddingVertical: 28, minHeight: 230 },
  dots: { justifyContent: 'center', gap: 6, marginTop: 4 },
  dot: { height: 10, borderRadius: 5 },
});
