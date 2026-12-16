import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { GlowCard } from '@/components/GlowCard';
import { Disclaimer, InfoNote } from '@/components/Notices';
import { KeyValue, Screen, SectionTitle } from '@/components/Screen';
import { nonRestingEnergy, tdeeForAllLevels } from '@/calculations/energy';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import { useTheme } from '@/theme/useTheme';

export default function ActivityAnalysisScreen() {
  const { outcome, state } = useAppStore();
  const { t, n, rng } = useI18n();
  const { dir, accent, palette } = useTheme();
  if (!outcome?.ok || !state.activity) {
    return (
      <Screen title={t('activityAnalysisTitle')} back>
        <AppText>{t('completeProfile')}</AppText>
      </Screen>
    );
  }
  const r = outcome.result;
  const a = state.activity;
  const levels = tdeeForAllLevels(r.rmr.selected);
  const maxTdee = Math.max(...levels.map((l) => l.tdee));
  const diff = nonRestingEnergy(r.rmr.selected, r.tdee);

  return (
    <Screen title={t('activityAnalysisTitle')} back>
      <GlowCard accent="activity">
        <KeyValue label={t('workTypeLabel')} value={t(`work_${a.workType}`)} />
        <KeyValue label={t('physicalActivity')} value={t(`lvl_${r.activity.level}`)} strong />
        <KeyValue label={t('activityFactor')} value={n(r.activity.factor, 3)} />
        <KeyValue label={t('trainingDays')} value={`${n(a.trainingDaysPerWeek)}`} />
        <KeyValue label={t('sessionDuration')} value={`${n(a.sessionMinutes)} ${t('minutes')}`} />
        <KeyValue label={t('intensity')} value={t(`int_${a.intensity}`)} />
        {a.dailySteps !== undefined ? <KeyValue label={t('dailySteps')} value={n(a.dailySteps)} /> : null}
        {a.sittingHours !== undefined ? <KeyValue label={t('sittingHours')} value={n(a.sittingHours, 1)} /> : null}
        {a.manuallySelected ? (
          <AppText size={12} tone="muted" style={{ marginTop: 6 }}>
            {t('usingManualLevel')}
          </AppText>
        ) : null}
      </GlowCard>

      <SectionTitle icon="compare-horizontal">{t('rmrVsTdee')}</SectionTitle>
      <GlowCard accent="calories">
        {(
          [
            [t('rmrLabel'), r.rmr.selected, accent('metabolism').solid],
            [t('tdeeLabel'), r.tdee, accent('calories').solid],
          ] as const
        ).map(([label, v, color]) => (
          <View key={label} style={{ gap: 4, marginBottom: 10 }}>
            <View style={{ flexDirection: dir.row, justifyContent: 'space-between' }}>
              <AppText size={13} tone="secondary">
                {label}
              </AppText>
              <AppText weight="bold">{`${n(v)} ${t('kcal')}`}</AppText>
            </View>
            <View style={{ height: 14, borderRadius: 7, backgroundColor: palette.inputBg, overflow: 'hidden', alignItems: dir.alignStart }}>
              <View style={{ width: `${(v / r.tdee) * 100}%`, height: '100%', backgroundColor: color, borderRadius: 7 }} />
            </View>
          </View>
        ))}
        <KeyValue label={t('difference')} value={`${n(diff)} ${t('kcal')}`} strong />
        <AppText size={12} tone="muted" style={{ marginTop: 6 }}>
          {t('nonRestingNote')}
        </AppText>
      </GlowCard>

      <SectionTitle icon="chart-bar">{t('levelsComparison')}</SectionTitle>
      <GlowCard>
        {levels.map((l) => {
          const current = l.level === r.activity.level;
          return (
            <View key={l.level} style={{ gap: 4, marginBottom: 10 }} accessible accessibilityLabel={`${t(`lvl_${l.level}`)} ${n(l.factor, 3)}: ${n(l.tdee)} ${t('kcal')}`}>
              <View style={{ flexDirection: dir.row, justifyContent: 'space-between' }}>
                <AppText size={13} weight={current ? 'bold' : 'regular'} tone={current ? 'primary' : 'secondary'}>
                  {`${t(`lvl_${l.level}`)} (${n(l.factor, 3)})`}
                </AppText>
                <AppText size={14} weight="bold">
                  {n(l.tdee)}
                </AppText>
              </View>
              <View style={{ height: 12, borderRadius: 6, backgroundColor: palette.inputBg, overflow: 'hidden', alignItems: dir.alignStart }}>
                <View style={{ width: `${(l.tdee / maxTdee) * 100}%`, height: '100%', borderRadius: 6, backgroundColor: current ? accent('activity').solid : `${accent('activity').from}66` }} />
              </View>
            </View>
          );
        })}
      </GlowCard>

      <SectionTitle icon="heart-pulse">{t('heartRate')}</SectionTitle>
      <GlowCard accent="heart">
        <KeyValue label={t('maxHr')} value={`${n(r.heartRate.max)} ${t('bpm')}`} strong />
        <KeyValue label={`${t('moderateZone')} (50–70%)`} value={`${rng(r.heartRate.moderate.min, r.heartRate.moderate.max)} ${t('bpm')}`} />
        <KeyValue label={`${t('vigorousZone')} (70–85%)`} value={`${rng(r.heartRate.vigorous.min, r.heartRate.vigorous.max)} ${t('bpm')}`} />
      </GlowCard>
      <InfoNote text={t('w_heartRateCaution')} icon="heart-cog-outline" accent="heart" />

      <PrimaryButton label={t('editActivity')} icon="pencil" accent="activity" onPress={() => router.push('/activity?mode=edit')} />
      <Disclaimer />
    </Screen>
  );
}
