import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { LineChart } from '@/components/charts/LineChart';
import { GlowCard } from '@/components/GlowCard';
import { Disclaimer, InfoNote } from '@/components/Notices';
import { KeyValue, Screen, SectionTitle } from '@/components/Screen';
import { buildAgeCurve, rmrDifferenceBetweenAges } from '@/calculations/ageAnalysis';
import { AGE_GROUPS } from '@/constants/ageGroups';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import { useTheme } from '@/theme/useTheme';

export default function AgeAnalysisScreen() {
  const { outcome } = useAppStore();
  const { t, n, rng } = useI18n();
  const { dir, accent, palette } = useTheme();
  if (!outcome?.ok) {
    return (
      <Screen title={t('ageAnalysisTitle')} back>
        <AppText>{t('completeProfile')}</AppText>
      </Screen>
    );
  }
  const r = outcome.result;
  const age = r.input.ageYears;
  const ages = Array.from({ length: (78 - 19) / 1 + 1 }, (_, i) => 19 + i).filter((a) => a % 5 === 0 || a === 19 || a === 78 || a === age);
  const curve = buildAgeCurve(r.input.weightKg, r.input.heightCm, r.input.sex, [...new Set(ages)].sort((a, b) => a - b));
  const group = AGE_GROUPS.find((g) => g.id === r.ageGroupId);
  const in10 = Math.min(78, age + 10);

  return (
    <Screen title={t('ageAnalysisTitle')} back>
      <View style={{ flexDirection: dir.row, gap: 12 }}>
        <GlowCard accent="primary" style={{ flex: 1 }}>
          <AppText size={12} tone="secondary">
            {t('currentAge')}
          </AppText>
          <AppText size={26} weight="extrabold">
            {n(age)}
          </AppText>
          <AppText size={12} tone="secondary">
            {t('years')}
          </AppText>
        </GlowCard>
        <GlowCard accent="metabolism" style={{ flex: 1 }}>
          <AppText size={12} tone="secondary">
            {t('rmrShort')}
          </AppText>
          <AppText size={26} weight="extrabold">
            {n(r.rmr.selected)}
          </AppText>
          <AppText size={12} tone="secondary">
            {t('kcalPerDay')}
          </AppText>
        </GlowCard>
        <GlowCard accent="fiber" style={{ flex: 1 }}>
          <AppText size={12} tone="secondary">
            {t('ageGroup')}
          </AppText>
          <AppText size={20} weight="extrabold">
            {group ? `${rng(group.min, group.max)}` : '—'}
          </AppText>
        </GlowCard>
      </View>
      <InfoNote text={t('ageGroupNote')} />

      <GlowCard accent="protein">
        <AppText weight="bold" size={15}>
          {t('ageCurveTitle')}
        </AppText>
        <LineChart
          points={curve.map((c) => ({ x: c.age, y: c.rmr }))}
          color={accent('protein').solid}
          highlightX={age}
          height={210}
          accessibilityLabel={curve.map((c) => `${n(c.age)}: ${n(c.rmr)}`).join(', ')}
        />
        <AppText size={13} tone="secondary">
          {t('ageCurveNote')}
        </AppText>
        <KeyValue label={`${n(age)} → ${n(in10)} ${t('years')}`} value={`${n(rmrDifferenceBetweenAges(age, in10))} ${t('kcal')}`} />
      </GlowCard>
      <InfoNote text={t('pontzerNote')} icon="book-open-variant" accent="primary" />

      <SectionTitle icon="scale-unbalanced">{t('equationComparison')}</SectionTitle>
      <GlowCard>
        {(
          [
            ['mifflin', r.rmr.mifflin],
            ['harrisBenedict', r.rmr.harrisBenedict],
            ['cunningham', r.rmr.cunningham],
          ] as const
        ).map(([k, v]) => (
          <KeyValue
            key={k}
            label={`${t(k)}${r.rmr.equationUsed === k ? ` · ${t('inUse')}` : ''}`}
            value={v === null ? t('needsBodyFat') : `${n(v, 1)} ${t('kcal')}`}
            strong={r.rmr.equationUsed === k}
            color={r.rmr.equationUsed === k ? accent('protein').solid : undefined}
          />
        ))}
        <AppText size={12} tone="muted" style={{ marginTop: 6 }}>
          {t('noAverage')}
        </AppText>
      </GlowCard>

      <SectionTitle icon="clipboard-list-outline">{t('ageReferences')}</SectionTitle>
      <GlowCard>
        <KeyValue label={`${t('protein')} — RDA`} value={`${n(r.macros.protein.rdaGrams, 1)} ${t('g')}`} />
        {r.macros.protein.olderAdultRangeGrams ? (
          <KeyValue label={`${t('protein')} — PROT-AGE / ESPEN (65+)`} value={`${rng(r.macros.protein.olderAdultRangeGrams.min, r.macros.protein.olderAdultRangeGrams.max)} ${t('g')}`} />
        ) : null}
        <KeyValue label={`${t('protein')} — ISSN`} value={`${rng(r.macros.protein.athleteRangeGrams.min, r.macros.protein.athleteRangeGrams.max)} ${t('g')}`} />
        <KeyValue label={`${t('fiber')} — ${t('ageReference')}`} value={`${n(r.fiber.referenceGrams)} ${t('g')}`} />
        <KeyValue label={`${t('fiber')} — ${t('byEnergy')}`} value={`${n(r.fiber.byEnergyGrams, 1)} ${t('g')}`} />
      </GlowCard>

      <InfoNote text={t('muscleInfo')} icon="arm-flex" accent="fiber" />
      <InfoNote text={t('noMetabolicAge')} />
      <PrimaryButton variant="outline" label={t('references')} icon="book-open-variant" onPress={() => router.push('/references')} />
      <View style={{ height: 1, backgroundColor: palette.divider }} />
      <Disclaimer />
    </Screen>
  );
}
