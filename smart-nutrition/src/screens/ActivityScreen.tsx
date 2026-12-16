import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { GlowCard } from '@/components/GlowCard';
import { ChoiceCard, Chip, NumberField, ToggleRow } from '@/components/Inputs';
import { InfoNote } from '@/components/Notices';
import { Screen, SectionTitle } from '@/components/Screen';
import { suggestActivityLevel } from '@/calculations/activity';
import { calculateTDEE } from '@/calculations/energy';
import { compareRmrEquations, selectRmr } from '@/calculations/metabolism';
import { activityFactors, ACTIVITY_LEVELS } from '@/constants/activityFactors';
import { INPUT_LIMITS } from '@/constants/nutritionStandards';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import { useTheme } from '@/theme/useTheme';
import type { ActivityLevel, ActivityProfile, CommuteType, ExerciseIntensity, ExerciseType, WorkType } from '@/types';
import { resolveAge } from '@/utils/profile';
import { checkNumber } from '@/validation/profileValidation';

type Icon = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const WORK: { v: WorkType; icon: Icon }[] = [
  { v: 'desk', icon: 'desk' },
  { v: 'standing', icon: 'human-handsup' },
  { v: 'walking', icon: 'walk' },
  { v: 'heavy', icon: 'hammer-wrench' },
  { v: 'veryHeavy', icon: 'weight-lifter' },
];

const EXERCISES: { v: ExerciseType; icon: Icon }[] = [
  { v: 'none', icon: 'sofa-outline' },
  { v: 'walking', icon: 'walk' },
  { v: 'running', icon: 'run-fast' },
  { v: 'cycling', icon: 'bike' },
  { v: 'swimming', icon: 'swim' },
  { v: 'resistance', icon: 'arm-flex' },
  { v: 'weightlifting', icon: 'dumbbell' },
  { v: 'cardio', icon: 'heart-pulse' },
  { v: 'football', icon: 'soccer' },
  { v: 'basketball', icon: 'basketball' },
  { v: 'hiit', icon: 'lightning-bolt' },
  { v: 'yoga', icon: 'yoga' },
  { v: 'other', icon: 'dots-horizontal-circle-outline' },
];

const DURATIONS = [15, 30, 45, 60, 90];
const LEVEL_ICON: Record<ActivityLevel, Icon> = {
  sedentary: 'sofa-outline',
  lightlyActive: 'walk',
  moderatelyActive: 'run',
  veryActive: 'run-fast',
  extremelyActive: 'fire',
};

export default function ActivityScreen() {
  const { state, update, today } = useAppStore();
  const { t, n } = useI18n();
  const { dir, palette, accent } = useTheme();
  const params = useLocalSearchParams<{ mode?: string }>();
  const editing = params.mode === 'edit';
  const a = state.activity;

  const [workType, setWorkType] = useState<WorkType>(a?.workType ?? 'desk');
  const [exerciseTypes, setExerciseTypes] = useState<ExerciseType[]>(a?.exerciseTypes ?? []);
  const [days, setDays] = useState(a?.trainingDaysPerWeek ?? 3);
  const [minutes, setMinutes] = useState(a?.sessionMinutes ?? 45);
  const [customMin, setCustomMin] = useState(a && !DURATIONS.includes(a.sessionMinutes) ? String(a.sessionMinutes) : '');
  const [intensity, setIntensity] = useState<ExerciseIntensity>(a?.intensity ?? 'moderate');
  const [resistance, setResistance] = useState(a?.resistanceTraining ?? false);
  const [steps, setSteps] = useState(a?.dailySteps !== undefined ? String(a.dailySteps) : '');
  const [sitting, setSitting] = useState(a?.sittingHours !== undefined ? String(a.sittingHours) : '');
  const [commute, setCommute] = useState<CommuteType | undefined>(a?.commute);
  const [walksAtWork, setWalksAtWork] = useState(a?.walksAtWork ?? false);
  const [manualLevel, setManualLevel] = useState<ActivityLevel | null>(a?.manuallySelected ? a.selectedLevel : null);

  const noExercise = exerciseTypes.length === 0 || exerciseTypes.includes('none');
  const stepsCheck = checkNumber(steps, INPUT_LIMITS.dailySteps, { required: false, integer: true });
  const sittingCheck = checkNumber(sitting, INPUT_LIMITS.sittingHours, { required: false });
  const customCheck = checkNumber(customMin, { min: 1, max: INPUT_LIMITS.sessionMinutes.max }, { required: false, integer: true });

  const suggestion = useMemo(
    () =>
      suggestActivityLevel({
        workType,
        exerciseTypes,
        trainingDaysPerWeek: noExercise ? 0 : days,
        sessionMinutes: minutes,
        intensity,
        dailySteps: stepsCheck.value ?? undefined,
        sittingHours: sittingCheck.value ?? undefined,
        commute,
        walksAtWork,
      }),
    [workType, exerciseTypes, noExercise, days, minutes, intensity, stepsCheck.value, sittingCheck.value, commute, walksAtWork],
  );
  const level = manualLevel ?? suggestion.level;

  const rmr = useMemo(() => {
    const p = state.profile;
    if (!p) return null;
    const age = resolveAge(p, today);
    if (!Number.isFinite(age)) return null;
    return selectRmr(compareRmrEquations(p.weightKg, p.heightCm, age, p.sex, p.bodyFatPercent), state.settings.rmrEquation).value;
  }, [state.profile, state.settings.rmrEquation, today]);

  const toggleExercise = (v: ExerciseType) => {
    if (v === 'none') {
      setExerciseTypes(exerciseTypes.includes('none') ? [] : ['none']);
      return;
    }
    const without = exerciseTypes.filter((x) => x !== 'none');
    const next = without.includes(v) ? without.filter((x) => x !== v) : [...without, v];
    setExerciseTypes(next);
    if ((v === 'resistance' || v === 'weightlifting') && next.includes(v)) setResistance(true);
  };

  const invalid = !!stepsCheck.error || !!sittingCheck.error || (customMin !== '' && !!customCheck.error);

  const save = () => {
    if (invalid) return;
    const activity: ActivityProfile = {
      workType,
      exerciseTypes: exerciseTypes.length ? exerciseTypes : ['none'],
      trainingDaysPerWeek: noExercise ? 0 : days,
      sessionMinutes: noExercise ? 0 : minutes,
      intensity,
      resistanceTraining: !noExercise && resistance,
      dailySteps: stepsCheck.value ?? undefined,
      sittingHours: sittingCheck.value ?? undefined,
      commute,
      walksAtWork,
      selectedLevel: level,
      manuallySelected: manualLevel !== null,
    };
    update((s) => ({ ...s, activity }));
    if (editing) router.back();
    else router.replace('/(tabs)');
  };

  return (
    <Screen
      title={t('activityTitle')}
      back
      footer={<PrimaryButton testID="activity-save" label={t('saveActivity')} icon="calculator-variant" accent="activity" onPress={save} disabled={invalid} />}
    >
      <SectionTitle icon="briefcase-outline">{t('workType')}</SectionTitle>
      <View style={{ gap: 8 }}>
        {WORK.map((w) => (
          <ChoiceCard key={w.v} title={t(`work_${w.v}`)} icon={w.icon} accent="activity" selected={workType === w.v} onPress={() => setWorkType(w.v)} testID={`work-${w.v}`} />
        ))}
      </View>

      <SectionTitle icon="run">{t('exerciseTypes')}</SectionTitle>
      <View style={{ flexDirection: dir.row, flexWrap: 'wrap', gap: 8 }}>
        {EXERCISES.map((e) => (
          <Chip key={e.v} label={t(`ex_${e.v}`)} icon={e.icon} accent="activity" selected={exerciseTypes.includes(e.v)} onPress={() => toggleExercise(e.v)} testID={`ex-${e.v}`} />
        ))}
      </View>

      {!noExercise ? (
        <GlowCard accent="activity">
          <View style={{ gap: 14 }}>
            <AppText weight="bold">{t('trainingDays')}</AppText>
            <View style={{ flexDirection: dir.row, flexWrap: 'wrap', gap: 8 }}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((d) => (
                <Chip key={d} label={n(d)} selected={days === d} onPress={() => setDays(d)} accent="activity" testID={`days-${d}`} />
              ))}
            </View>
            <AppText weight="bold">{t('sessionDuration')}</AppText>
            <View style={{ flexDirection: dir.row, flexWrap: 'wrap', gap: 8 }}>
              {DURATIONS.map((m) => (
                <Chip
                  key={m}
                  label={`${n(m)} ${t('minutes')}`}
                  selected={minutes === m && customMin === ''}
                  onPress={() => {
                    setMinutes(m);
                    setCustomMin('');
                  }}
                  accent="activity"
                  testID={`dur-${m}`}
                />
              ))}
            </View>
            <NumberField
              label={t('customDuration')}
              value={customMin}
              onChangeText={(s) => {
                setCustomMin(s);
                const c = checkNumber(s, { min: 1, max: INPUT_LIMITS.sessionMinutes.max }, { integer: true });
                if (c.value !== null) setMinutes(c.value);
              }}
              unit={t('minutes')}
              keyboardType="number-pad"
              error={customMin !== '' && customCheck.error ? t('err_outOfRange', { min: 1, max: INPUT_LIMITS.sessionMinutes.max }) : null}
              testID="custom-duration"
            />
            <AppText weight="bold">{t('intensity')}</AppText>
            {(['light', 'moderate', 'vigorous'] as const).map((i) => (
              <ChoiceCard
                key={i}
                title={t(`int_${i}`)}
                description={t(`int_${i}Desc`)}
                icon={i === 'light' ? 'speedometer-slow' : i === 'moderate' ? 'speedometer-medium' : 'speedometer'}
                accent="activity"
                selected={intensity === i}
                onPress={() => setIntensity(i)}
                testID={`int-${i}`}
              />
            ))}
            <ToggleRow label={t('resistanceTraining')} value={resistance} onChange={setResistance} testID="resistance" />
          </View>
        </GlowCard>
      ) : null}

      <SectionTitle icon="shoe-print">{t('dailyMovement')}</SectionTitle>
      <GlowCard>
        <View style={{ gap: 14 }}>
          <NumberField label={t('dailySteps')} value={steps} onChangeText={setSteps} unit={t('steps')} keyboardType="number-pad" error={stepsCheck.error ? t('err_outOfRange', { min: 0, max: n(INPUT_LIMITS.dailySteps.max) }) : null} testID="steps" />
          <NumberField label={t('sittingHours')} value={sitting} onChangeText={setSitting} unit={t('hours')} error={sittingCheck.error ? t('err_outOfRange', { min: 0, max: 24 }) : null} testID="sitting" />
          <AppText weight="semibold" size={14} tone="secondary">
            {t('commute')}
          </AppText>
          <View style={{ flexDirection: dir.row, flexWrap: 'wrap', gap: 8 }}>
            {(['car', 'publicTransport', 'walkingCycling', 'mixed'] as const).map((c) => (
              <Chip key={c} label={t(`com_${c}`)} selected={commute === c} onPress={() => setCommute(commute === c ? undefined : c)} />
            ))}
          </View>
          <ToggleRow label={t('walksAtWork')} value={walksAtWork} onChange={setWalksAtWork} />
        </View>
      </GlowCard>

      <GlowCard accent="activity" filled testID="suggestion-card">
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 10 }}>
            <MaterialCommunityIcons name={LEVEL_ICON[suggestion.level]} size={34} color={accent('activity').solid} />
            <View style={{ flex: 1 }}>
              <AppText size={13} tone="secondary">
                {t('suggestedLevel')}
              </AppText>
              <AppText size={20} weight="extrabold" testID="suggested-level">
                {t(`lvl_${suggestion.level}`)}
              </AppText>
            </View>
            <View style={{ alignItems: 'center' }}>
              <AppText size={22} weight="extrabold" color={accent('activity').solid}>
                {n(suggestion.factor, 3)}
              </AppText>
              <AppText size={11} tone="secondary">
                {t('activityFactor')}
              </AppText>
            </View>
          </View>
          <AppText weight="bold" size={14}>
            {t('whyThisLevel')}
          </AppText>
          {suggestion.reasons.map((r) => (
            <View key={r} style={{ flexDirection: dir.row, gap: 6 }}>
              <MaterialCommunityIcons name="check-circle-outline" size={18} color={palette.success} />
              <AppText size={13} tone="secondary" style={{ flex: 1 }}>
                {t(`rsn_${r}`)}
              </AppText>
            </View>
          ))}
          {!noExercise ? (
            <AppText size={12} tone="muted">
              {t('weeklyEqMinutes', { min: n(suggestion.weeklyModerateEquivalentMinutes) })}
            </AppText>
          ) : null}
          <InfoNote text={t('heuristicNote')} icon="flask-outline" />
        </View>
      </GlowCard>

      <SectionTitle icon="tune-variant">{t('chooseLevelManually')}</SectionTitle>
      <View style={{ gap: 8 }}>
        {ACTIVITY_LEVELS.map((l) => (
          <ChoiceCard
            key={l}
            title={`${t(`lvl_${l}`)} · ${n(activityFactors[l], 3)}`}
            description={t(`lvlDesc_${l}`)}
            icon={LEVEL_ICON[l]}
            accent="activity"
            selected={level === l}
            onPress={() => setManualLevel(l === suggestion.level ? null : l)}
            testID={`level-${l}`}
          />
        ))}
      </View>
      {manualLevel ? (
        <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 10 }}>
          <AppText size={13} tone="secondary" style={{ flex: 1 }}>
            {t('usingManualLevel')}
          </AppText>
          <PrimaryButton compact variant="outline" accent="activity" label={t('useSuggested')} onPress={() => setManualLevel(null)} />
        </View>
      ) : null}

      {rmr !== null ? (
        <GlowCard accent="calories" filled>
          <View style={{ flexDirection: dir.row, alignItems: 'center', gap: 10 }}>
            <MaterialCommunityIcons name="scale-balance" size={30} color={accent('calories').solid} />
            <AppText weight="bold" style={{ flex: 1 }}>
              {t('maintenanceCalories')}
            </AppText>
            <AnimatedNumber value={calculateTDEE(rmr, level)} size={24} weight="extrabold" testID="maintenance-kcal" />
            <AppText size={12} tone="secondary">
              {t('kcal')}
            </AppText>
          </View>
        </GlowCard>
      ) : null}
    </Screen>
  );
}
