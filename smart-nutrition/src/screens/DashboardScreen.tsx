import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { BmiGauge } from '@/components/charts/BmiGauge';
import { DonutChart } from '@/components/charts/DonutChart';
import { LineChart } from '@/components/charts/LineChart';
import { Collapsible, Formula } from '@/components/Collapsible';
import { GlowCard } from '@/components/GlowCard';
import { FlameArt, LogoArt, OilArt, RiceArt, SteakArt, VeggieArt, WaterArt } from '@/components/Illustrations';
import { Stepper } from '@/components/Inputs';
import { NutrientCard } from '@/components/NutrientCard';
import { Disclaimer, InfoNote, WarningList } from '@/components/Notices';
import { KeyValue, Screen } from '@/components/Screen';
import { buildAgeCurve } from '@/calculations/ageAnalysis';
import { INPUT_LIMITS } from '@/constants/nutritionStandards';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import { exportPdf, printReport } from '@/services/pdfService';
import { shareResultsAsText, shareViewAsImage } from '@/services/sharingService';
import { useTheme } from '@/theme/useTheme';
import type { NutritionResult } from '@/types';
import { kgToLb, lbToKg, parseLocaleNumber, roundTo } from '@/utils/numbers';
import { toHistoryRecord } from '@/utils/profile';

export default function DashboardScreen() {
  const { state, outcome } = useAppStore();
  const { t } = useI18n();

  if (!state.profile || !state.activity || !outcome) {
    return (
      <Screen inTabs>
        <Header />
        <GlowCard accent="primary" filled>
          <View style={{ gap: 12, alignItems: 'center', paddingVertical: 10 }}>
            <LogoArt size={90} />
            <AppText size={17} weight="bold" align="center">
              {t('completeProfile')}
            </AppText>
            <PrimaryButton label={state.profile ? t('activityTitle') : t('profileTitle')} icon="account-edit" onPress={() => router.push(state.profile ? '/activity' : '/profile')} />
          </View>
        </GlowCard>
        <Disclaimer />
      </Screen>
    );
  }

  if (!outcome.ok) {
    return (
      <Screen inTabs>
        <Header />
        <ProfileStrip />
        <GlowCard accent="heart">
          <View style={{ gap: 10 }}>
            <AppText size={17} weight="bold">
              {t('calculationUnavailable')}
            </AppText>
            <AppText tone="secondary">
              {outcome.reason === 'unsupportedPopulation' ? t('pregnancyUnsupported') : t('err_ageUnsupported', { min: 19, max: 78 })}
            </AppText>
            <PrimaryButton label={t('editData')} icon="account-edit" onPress={() => router.push('/profile?mode=edit')} />
          </View>
        </GlowCard>
        <Disclaimer />
      </Screen>
    );
  }
  return <Results r={outcome.result} />;
}

function Header() {
  const { t } = useI18n();
  const { dir, accent } = useTheme();
  return (
    <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 10 }}>
      <MaterialCommunityIcons name="silverware-fork-knife" size={36} color={accent('protein').solid} />
      <View style={{ flex: 1 }}>
        <AppText size={21} weight="extrabold" align="center" accessibilityRole="header">
          {t('dashboardTitle')}
        </AppText>
        <AppText size={12} tone="secondary" align="center">
          {t('dashboardSubtitle')}
        </AppText>
      </View>
      <MaterialCommunityIcons name="arm-flex" size={40} color={accent('primary').solid} />
    </View>
  );
}

function Stat({ label, value, unit, icon }: { label: string; value: string; unit?: string; icon?: React.ComponentProps<typeof MaterialCommunityIcons>['name'] }) {
  const { palette, dir } = useTheme();
  return (
    <View style={{ alignItems: 'center', flex: 1, gap: 1, minWidth: 0 }} accessible accessibilityLabel={`${label}: ${value}${unit ? ` ${unit}` : ''}`}>
      {icon ? <MaterialCommunityIcons name={icon} size={18} color={palette.textSecondary} /> : null}
      <AppText size={11} tone="secondary" align="center" numberOfLines={2}>
        {label}
      </AppText>
      <View style={{ flexDirection: dir.row, alignItems: 'baseline', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
        <AppText size={16} weight="extrabold" align="center">
          {value}
        </AppText>
        {unit ? (
          <AppText size={11} tone="secondary" align="center">
            {unit}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

function ProfileStrip() {
  const { state, outcome } = useAppStore();
  const { t, n } = useI18n();
  const { dir, palette, accent } = useTheme();
  const p = state.profile!;
  const age = outcome?.ok ? outcome.result.input.ageYears : p.ageYears ?? Number.NaN;
  const lb = state.settings.weightUnit === 'lb';
  const inch = state.settings.heightUnit === 'in';
  return (
    <GlowCard accent="carbs" contentStyle={{ paddingVertical: 10 }}>
      <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 8 }}>
        <View style={[styles.avatar, { borderColor: accent('carbs').solid, backgroundColor: palette.inputBg }]}>
          <MaterialCommunityIcons name="account" size={34} color={palette.textSecondary} />
        </View>
        <View style={{ flex: 1.2, minWidth: 0 }}>
          <AppText weight="bold" size={15} numberOfLines={1}>
            {p.name || '—'}
          </AppText>
          <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 2 }}>
            <MaterialCommunityIcons name={p.sex === 'male' ? 'gender-male' : 'gender-female'} size={16} color={accent('water').solid} />
            <AppText size={12} tone="secondary">
              {t(p.sex)}
            </AppText>
          </View>
        </View>
        <Stat label={t('ageMode')} value={n(age)} unit={t('yearsShort')} />
        <Stat label={t('height')} value={n(inch ? p.heightCm / 2.54 : p.heightCm, inch ? 1 : 0)} unit={inch ? t('in') : t('cm')} />
        <Stat label={t('weight')} value={n(lb ? kgToLb(p.weightKg) : p.weightKg, 1)} unit={lb ? t('lb') : t('kg')} />
        <Pressable
          onPress={() => router.push('/profile?mode=edit')}
          accessibilityRole="button"
          accessibilityLabel={t('editData')}
          style={[styles.editBtn, { borderColor: accent('carbs').solid, flexDirection: dir.row }]}
          testID="edit-profile"
        >
          <MaterialCommunityIcons name="pencil" size={18} color={palette.text} />
        </Pressable>
      </View>
    </GlowCard>
  );
}

function Results({ r }: { r: NutritionResult }) {
  const { state, update } = useAppStore();
  const { t, n, rng, language } = useI18n();
  const { dir, palette, accent, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const twoCols = width >= 360;
  const shotRef = useRef<React.ComponentRef<typeof View>>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const act = state.activity!;
  const unit = state.settings.weightUnit;
  const ctx = { language, numerals: state.settings.numerals, name: state.profile?.name };

  // Quick weight editor (reference design) — updates the profile and recalculates instantly.
  const display = (kg: number) => String(roundTo(unit === 'lb' ? kgToLb(kg) : kg, 1));
  const [weightText, setWeightText] = useState(display(r.input.weightKg));
  useEffect(() => {
    const kg = state.profile!.weightKg;
    setWeightText((cur) => {
      const typed = parseLocaleNumber(cur);
      const typedKg = typed === null ? null : unit === 'lb' ? lbToKg(typed) : typed;
      return typedKg !== null && Math.abs(typedKg - kg) < 1e-6 ? cur : display(kg);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.profile?.weightKg, unit]);
  const onWeight = (s: string) => {
    setWeightText(s);
    const v = parseLocaleNumber(s);
    if (v === null) return;
    const kg = unit === 'lb' ? lbToKg(v) : v;
    if (kg >= INPUT_LIMITS.weightKg.min && kg <= INPUT_LIMITS.weightKg.max) {
      update((st) => (st.profile ? { ...st, profile: { ...st.profile, weightKg: kg } } : st));
    }
  };
  const wRange = unit === 'lb' ? { min: 67, max: 661 } : INPUT_LIMITS.weightKg;

  const run = async (key: string, fn: () => Promise<unknown>) => {
    try {
      setBusy(key);
      await fn();
    } catch (e) {
      Alert.alert(t('error'), e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  const saveToHistory = () => {
    update((s) => ({ ...s, history: [toHistoryRecord(r), ...s.history] }));
    Alert.alert(t('saved'), t('resultSaved'));
  };

  const share = () =>
    Alert.alert(t('share'), undefined, [
      { text: t('shareText'), onPress: () => run('share', () => shareResultsAsText(r, ctx)) },
      { text: t('shareImage'), onPress: () => run('share', () => shareViewAsImage(shotRef)) },
      { text: t('cancel'), style: 'cancel' },
    ]);

  const m = r.macros;
  const goalKey = { lose: 'goalLose', maintain: 'goalMaintain', gain: 'goalGain' } as const;
  const curve = buildAgeCurve(r.input.weightKg, r.input.heightCm, r.input.sex, [20, 30, 40, 50, 60, 70]);

  const donut = (
    <GlowCard style={{ flex: 1 }} testID="donut-card">
      <AppText weight="bold" size={15}>
        {t('calorieSplit')}
      </AppText>
      <View style={{ alignItems: 'center', marginVertical: 8 }}>
        <DonutChart
          size={130}
          stroke={20}
          accessibilityLabel={`${t('protein')} ${n(m.protein.pct, 1)}%, ${t('fat')} ${n(m.fat.pct, 1)}%, ${t('carbs')} ${n(m.carbohydrates.pct, 1)}%`}
          segments={[
            { label: 'protein', value: m.protein.kcal, color: accent('protein').solid },
            { label: 'fat', value: m.fat.kcal, color: accent('fat').solid },
            { label: 'carbs', value: m.carbohydrates.kcal, color: accent('carbs').solid },
          ]}
        >
          <AppText size={18} weight="extrabold" align="center">
            {n(r.goal.targetCalories)}
          </AppText>
          <AppText size={11} tone="secondary" align="center">
            {t('kcal')}
          </AppText>
        </DonutChart>
      </View>
      {(
        [
          ['protein', m.protein.pct],
          ['fat', m.fat.pct],
          ['carbs', m.carbohydrates.pct],
        ] as const
      ).map(([k, pct]) => (
        <View key={k} style={{ flexDirection: dir.row, alignItems: 'center', gap: 6, paddingVertical: 2 }}>
          <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: accent(k).solid }} />
          <AppText size={13} tone="secondary" style={{ flex: 1 }}>
            {t(k)}
          </AppText>
          <AppText size={13} weight="bold">
            {n(pct, 1)}%
          </AppText>
        </View>
      ))}
    </GlowCard>
  );

  const bmiCard = (
    <GlowCard style={{ flex: 1 }} testID="bmi-card">
      <AppText weight="bold" size={15}>
        {t('bmi')}
      </AppText>
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <BmiGauge value={r.bmi.value} width={160} accessibilityLabel={`${t('bmi')} ${n(r.bmi.value, 1)}, ${t(`bmi_${r.bmi.category}`)}`}>
          <AnimatedNumber value={r.bmi.value} decimals={1} size={28} weight="extrabold" align="center" testID="bmi-value" />
        </BmiGauge>
        <View style={[styles.pill, { borderColor: accent('fat').solid, backgroundColor: `${accent('fat').from}26` }]}>
          <AppText size={13} weight="bold" align="center" testID="bmi-category">
            {t(`bmi_${r.bmi.category}`)}
          </AppText>
        </View>
        <AppText size={11} tone="muted" align="center" style={{ marginTop: 6 }}>
          {t('bmiNote')}
        </AppText>
      </View>
    </GlowCard>
  );

  return (
    <Screen inTabs>
      <Header />
      <ProfileStrip />

      <GlowCard accent="metabolism" contentStyle={{ paddingVertical: 10 }}>
        <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 8 }}>
          <MaterialCommunityIcons name="run-fast" size={34} color={accent('activity').solid} />
          <View style={{ flex: 1.9 }}>
            <AppText size={13} weight="bold">
              {t('physicalActivity')}
            </AppText>
            <View style={[styles.pill, { borderColor: palette.success, backgroundColor: `${palette.success}22`, marginTop: 2 }]}>
              <AppText size={12} weight="bold" align="center" numberOfLines={2}>
                {t(`lvl_${r.activity.level}`)}
              </AppText>
            </View>
          </View>
          <Stat icon="shoe-sneaker" label={t('activityFactorShort')} value={n(r.activity.factor, 3)} />
          <Stat icon="calendar-week" label={t('daysPerWeek')} value={n(act.trainingDaysPerWeek)} />
          <Stat icon="timer-outline" label={t('minPerSession')} value={n(act.sessionMinutes)} />
          <Pressable onPress={() => router.push('/activity?mode=edit')} accessibilityRole="button" accessibilityLabel={t('editActivity')} hitSlop={8} testID="edit-activity">
            <MaterialCommunityIcons name="dumbbell" size={24} color={palette.text} />
            {act.resistanceTraining ? <MaterialCommunityIcons name="check-circle" size={16} color={palette.success} /> : null}
          </Pressable>
        </View>
      </GlowCard>

      <Stepper label={unit === 'lb' ? `${t('yourWeight')} (${t('lb')})` : `${t('yourWeight')} (${t('kg')})`} value={weightText} onChangeText={onWeight} min={wRange.min} max={wRange.max} step={0.5} icon="scale-bathroom" testID="dash-weight" />

      <View ref={shotRef} collapsable={false} style={{ gap: 14, backgroundColor: palette.background, borderRadius: 22 }}>
        <Animated.View entering={FadeInDown.duration(450)}>
          <GlowCard accent="calories" filled testID="calories-card">
            <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 8 }}>
              <FlameArt size={86} />
              <View style={{ flex: 1.3, alignItems: 'center' }}>
                <AppText size={16} weight="bold" align="center">
                  {t('dailyCalories')}
                </AppText>
                <AnimatedNumber
                  value={r.goal.targetCalories}
                  size={44}
                  weight="extrabold"
                  align="center"
                  color={isDark ? accent('fat').from : accent('calories').deep}
                  style={{ textShadowColor: accent('calories').glow, textShadowRadius: 12, lineHeight: 60 }}
                  testID="target-kcal"
                />
                <AppText size={13} tone="secondary" align="center">
                  {t('kcalPerDay')}
                </AppText>
              </View>
              <View style={{ flex: 1, gap: 6, borderStartWidth: 1, borderColor: palette.divider, paddingHorizontal: 6 }}>
                <View>
                  <AppText size={11} tone="secondary">
                    {t('rmrLabel')}
                  </AppText>
                  <AppText size={16} weight="extrabold" testID="rmr-value">
                    {n(r.rmr.selected, 1)}
                  </AppText>
                </View>
                <View>
                  <AppText size={11} tone="secondary">
                    {t('tdeeLabel')}
                  </AppText>
                  <AppText size={16} weight="extrabold" testID="tdee-value">
                    {n(r.tdee, 1)}
                  </AppText>
                </View>
              </View>
            </View>
            <View style={{ flexDirection: dir.row, justifyContent: 'space-between', marginTop: 8, gap: 8 }}>
              <AppText size={13} tone="secondary">
                {t('goal')}: {t(goalKey[r.goal.applied])}
              </AppText>
              {r.goal.applied !== 'maintain' ? (
                <AppText size={13} weight="bold" color={r.goal.difference < 0 ? accent('carbs').solid : accent('protein').solid}>
                  {r.goal.difference < 0 ? t('deficit') : t('surplus')} {n(Math.abs(r.goal.difference))} {t('kcal')} ({n(Math.abs(r.goal.differencePct))}%)
                </AppText>
              ) : null}
            </View>
            {r.goal.requested !== r.goal.applied ? (
              <AppText size={12} color={palette.warning}>
                {t('goalBlocked')}
              </AppText>
            ) : null}
          </GlowCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(450)} style={{ gap: 12 }}>
          <View style={{ flexDirection: twoCols ? dir.row : 'column', gap: 12 }}>
            <NutrientCard title={t('fat')} value={m.fat.grams} unit={t('g')} accent="fat" art={<OilArt size={56} />} footnote={t('satFatMax', { g: n(m.fat.saturatedMaxGrams) })} testID="fat" />
            <NutrientCard
              title={t('protein')}
              value={m.protein.grams}
              unit={t('g')}
              accent="protein"
              art={<SteakArt size={56} />}
              footnote={m.protein.personalised ? `${n(m.protein.gramsPerKg, 2)} ${t('gPerKg')}` : undefined}
              replacementText={m.protein.personalised ? undefined : t('notPersonalisedProtein')}
              testID="protein"
            />
          </View>
          <View style={{ flexDirection: twoCols ? dir.row : 'column', gap: 12 }}>
            <NutrientCard
              title={t('fiber')}
              value={r.fiber.byEnergyGrams}
              unit={t('g')}
              accent="fiber"
              art={<VeggieArt size={56} />}
              footnote={`${t('ageReference')}: ${n(r.fiber.referenceGrams)} ${t('g')}`}
              testID="fiber"
            />
            <NutrientCard title={t('carbs')} value={m.carbohydrates.grams} unit={t('g')} accent="carbs" art={<RiceArt size={56} />} footnote={t('carbRda')} testID="carbs" />
          </View>
          <GlowCard accent="water" filled testID="water-card">
            <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 10 }}>
              <MaterialCommunityIcons name="water" size={40} color={accent('water').solid} />
              <View style={{ flex: 1, alignItems: 'center' }}>
                <AppText weight="bold" size={16} align="center">
                  {t('water')}
                </AppText>
                {r.hydration.personalised ? (
                  <>
                    <View style={{ flexDirection: dir.row, alignItems: 'baseline', gap: 4 }}>
                      <AnimatedNumber value={r.hydration.totalWaterL} decimals={1} size={28} weight="extrabold" testID="water-total" />
                      <AppText tone="secondary">{t('L')}</AppText>
                    </View>
                    <AppText size={12} tone="secondary" align="center">
                      {t('totalWater')} · {t('beverageWater')}: {n(r.hydration.beverageL, 1)} {t('L')}
                    </AppText>
                  </>
                ) : (
                  <AppText weight="bold">{t('notPersonalisedWater')}</AppText>
                )}
              </View>
              <WaterArt size={60} />
            </View>
          </GlowCard>
        </Animated.View>
      </View>

      <View style={{ flexDirection: twoCols ? dir.row : 'column', gap: 12 }}>
        {donut}
        {bmiCard}
      </View>

      <View style={{ flexDirection: twoCols ? dir.row : 'column', gap: 12 }}>
        <GlowCard style={{ flex: 1 }} accent="heart" testID="hr-card">
          <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 6 }}>
            <MaterialCommunityIcons name="heart-pulse" size={22} color={accent('heart').solid} />
            <AppText weight="bold" size={14}>
              {t('heartRate')}
            </AppText>
          </View>
          <AppText size={12} tone="secondary" style={{ marginTop: 6 }}>
            {t('maxHr')}
          </AppText>
          <AppText size={20} weight="extrabold">
            {n(r.heartRate.max)} {t('bpm')}
          </AppText>
          <AppText size={12} tone="secondary">
            {t('moderateZone')}: {rng(r.heartRate.moderate.min, r.heartRate.moderate.max)}
          </AppText>
          <AppText size={12} tone="secondary">
            {t('vigorousZone')}: {rng(r.heartRate.vigorous.min, r.heartRate.vigorous.max)}
          </AppText>
        </GlowCard>
        <Pressable style={{ flex: 1 }} onPress={() => router.push('/analytics/age')} accessibilityRole="button" accessibilityLabel={t('ageAnalysisTitle')}>
          <GlowCard style={{ flex: 1 }} accent="primary" testID="age-card">
            <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 6 }}>
              <MaterialCommunityIcons name="calendar-account" size={22} color={accent('primary').solid} />
              <AppText weight="bold" size={14} style={{ flex: 1 }}>
                {t('ageMetabolism')}
              </AppText>
            </View>
            <LineChart points={curve.map((c) => ({ x: c.age, y: c.rmr }))} height={120} color={accent('protein').solid} highlightX={undefined} />
            <AppText size={11} tone="secondary">
              {t('ageEffectNote', { kcal: n(50) })}
            </AppText>
          </GlowCard>
        </Pressable>
      </View>

      {r.bodyComposition ? (
        <GlowCard accent="fiber" testID="bodycomp-card">
          <AppText weight="bold" size={15}>
            {t('bodyComposition')}
          </AppText>
          <KeyValue label={t('bodyFat')} value={`${n(r.bodyComposition.bodyFatPercent, 1)} %`} />
          <KeyValue label="FM" value={`${n(r.bodyComposition.fatMassKg, 1)} ${t('kg')}`} />
          <KeyValue label="FFM" value={`${n(r.bodyComposition.fatFreeMassKg, 1)} ${t('kg')}`} />
          <KeyValue label="FFMI" value={n(r.bodyComposition.ffmi, 1)} />
          <KeyValue label="FMI" value={n(r.bodyComposition.fmi, 1)} />
        </GlowCard>
      ) : null}

      <View style={{ flexDirection: twoCols ? dir.row : 'column', gap: 12 }}>
        <GlowCard style={{ flex: 1 }}>
          <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 8 }}>
            <MaterialCommunityIcons name="bullseye-arrow" size={26} color={accent('protein').solid} />
            <View style={{ flex: 1 }}>
              <AppText size={12} tone="secondary">
                {t('goal')}
              </AppText>
              <AppText weight="bold">{t(goalKey[r.goal.applied])}</AppText>
            </View>
            <Pressable onPress={() => router.push('/profile?mode=edit')} accessibilityRole="button" accessibilityLabel={t('editGoal')} hitSlop={8}>
              <MaterialCommunityIcons name="pencil" size={20} color={palette.textSecondary} />
            </Pressable>
          </View>
        </GlowCard>
        <GlowCard style={{ flex: 1 }}>
          <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 8 }}>
            <MaterialCommunityIcons name="speedometer" size={26} color={palette.textSecondary} />
            <View style={{ flex: 1 }}>
              <AppText size={12} tone="secondary">
                {t('referenceWeight')}
              </AppText>
              <AppText weight="bold">
                {unit === 'lb'
                  ? `${rng(kgToLb(r.referenceWeight.min), kgToLb(r.referenceWeight.max), 1)} ${t('lb')}`
                  : `${rng(r.referenceWeight.min, r.referenceWeight.max, 1)} ${t('kg')}`}
              </AppText>
            </View>
          </View>
        </GlowCard>
      </View>

      <Collapsible title={t('showFormulas')} openTitle={t('hideFormulas')} testID="formulas">
        <Formula
          title={t(r.rmr.equationUsed === 'mifflin' ? 'mifflin' : r.rmr.equationUsed === 'harrisBenedict' ? 'harrisBenedict' : 'cunningham')}
          formula={
            r.rmr.equationUsed === 'mifflin'
              ? `RMR = 10×${n(r.input.weightKg, 1)} + 6.25×${n(r.input.heightCm, 1)} − 5×${n(r.input.ageYears)} ${r.input.sex === 'male' ? '+ 5' : '− 161'} = ${n(r.rmr.selected, 2)}`
              : r.rmr.equationUsed === 'cunningham'
                ? `RMR = 500 + 22 × FFM = ${n(r.rmr.selected, 2)}`
                : `RMR (Roza & Shizgal 1984) = ${n(r.rmr.selected, 2)}`
          }
        />
        <Formula title="TDEE" formula={`TDEE = RMR × ${n(r.activity.factor, 3)} = ${n(r.tdee, 2)}`} note={t('heuristicNote')} />
        <Formula title={t('targetCalories')} formula={`Target = TDEE × ${n(r.goal.factor, 2)} = ${n(r.goal.targetCalories, 2)}`} />
        <Formula
          title={t('protein') + ' / ' + t('fat') + ' / ' + t('carbs')}
          formula={`P = ${n(m.protein.pct)}% ÷ 4 = ${n(m.protein.grams, 2)} g\nF = ${n(m.fat.pct)}% ÷ 9 = ${n(m.fat.grams, 2)} g\nC = (kcal − P×4 − F×9) ÷ 4 = ${n(m.carbohydrates.grams, 2)} g\nΣ = ${n(m.energyCheckKcal, 2)} kcal`}
        />
        <Formula title={t('fiber')} formula={`Fiber = 14 × kcal / 1000 = ${n(r.fiber.byEnergyGrams, 2)} g`} />
        <Formula title="BMI" formula={`BMI = ${n(r.input.weightKg, 1)} / ${n(r.input.heightCm / 100, 2)}² = ${n(r.bmi.value, 2)}`} />
        <Formula title={t('heartRate')} formula={`HRmax = 208 − 0.7 × ${n(r.input.ageYears)} = ${n(r.heartRate.max, 1)}`} />
        <PrimaryButton compact variant="outline" label={t('references')} icon="book-open-variant" onPress={() => router.push('/references')} />
      </Collapsible>

      <WarningList warnings={r.warnings} title={t('notes')} />

      <View style={{ flexDirection: dir.row, gap: 10 }}>
        <PrimaryButton compact accent="protein" label={t('saveResult')} icon="content-save" onPress={saveToHistory} style={{ flex: 1 }} testID="save-history" />
        <PrimaryButton compact accent="water" label={t('share')} icon="share-variant" onPress={share} loading={busy === 'share'} style={{ flex: 1 }} testID="share" />
      </View>
      <View style={{ flexDirection: dir.row, gap: 10 }}>
        <PrimaryButton compact accent="carbs" label={t('print')} icon="printer" onPress={() => run('print', () => printReport(r, ctx))} loading={busy === 'print'} style={{ flex: 1 }} testID="print" />
        <PrimaryButton compact accent="fiber" label={t('exportPdf')} icon="file-pdf-box" onPress={() => run('pdf', () => exportPdf(r, ctx))} loading={busy === 'pdf'} style={{ flex: 1 }} testID="pdf" />
      </View>

      <InfoNote text={t('noMetabolicAge')} />
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  editBtn: { width: 44, height: 44, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  pill: { borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2, marginTop: 4 },
});
