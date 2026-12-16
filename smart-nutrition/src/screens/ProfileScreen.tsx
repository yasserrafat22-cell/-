import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { GlowCard } from '@/components/GlowCard';
import { ChoiceCard, Chip, NumberField, Segmented, Stepper, TextField } from '@/components/Inputs';
import { InfoNote } from '@/components/Notices';
import { Screen, SectionTitle } from '@/components/Screen';
import { INPUT_LIMITS, SUPPORTED_AGE } from '@/constants/nutritionStandards';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import type { TranslationKey } from '@/localization';
import { useTheme } from '@/theme/useTheme';
import type { AgeInputMode, Goal, MedicalCondition, Sex, UserProfile } from '@/types';
import { cmToIn, inToCm, kgToLb, lbToKg, roundTo } from '@/utils/numbers';
import { checkAge, checkNumber, type FieldError } from '@/validation/profileValidation';

const CONDITIONS: MedicalCondition[] = [
  'kidneyDisease',
  'heartDisease',
  'eatingDisorder',
  'malnutrition',
  'metabolicCondition',
  'fluidRestriction',
  'sarcopenia',
  'heartRateMedication',
  'pregnancy',
  'lactation',
];

const GOALS: { value: Goal; key: TranslationKey; icon: 'trending-down' | 'scale-balance' | 'trending-up' }[] = [
  { value: 'lose', key: 'goalLose', icon: 'trending-down' },
  { value: 'maintain', key: 'goalMaintain', icon: 'scale-balance' },
  { value: 'gain', key: 'goalGain', icon: 'trending-up' },
];

const str = (v: number | undefined, d = 1) => (v === undefined || !Number.isFinite(v) ? '' : String(roundTo(v, d)));

export default function ProfileScreen() {
  const { state, update, today } = useAppStore();
  const { t, n } = useI18n();
  const { dir } = useTheme();
  const params = useLocalSearchParams<{ mode?: string }>();
  const editing = params.mode === 'edit';
  const { weightUnit, heightUnit } = state.settings;
  const p = state.profile;
  const toW = (kg?: number) => (kg === undefined ? undefined : weightUnit === 'lb' ? kgToLb(kg) : kg);
  const toH = (cm?: number) => (cm === undefined ? undefined : heightUnit === 'in' ? cmToIn(cm) : cm);

  const [name, setName] = useState(p?.name ?? '');
  const [sex, setSex] = useState<Sex>(p?.sex ?? 'male');
  const [ageMode, setAgeMode] = useState<AgeInputMode>(p?.ageInputMode ?? 'age');
  const [age, setAge] = useState(p?.ageYears !== undefined ? String(p.ageYears) : '');
  const [birth, setBirth] = useState(p?.birthDate ?? '');
  const [weight, setWeight] = useState(str(toW(p?.weightKg)));
  const [height, setHeight] = useState(str(toH(p?.heightCm)));
  const [goal, setGoal] = useState<Goal>(p?.goal ?? 'maintain');
  const [target, setTarget] = useState(str(toW(p?.targetWeightKg)));
  const [bodyFat, setBodyFat] = useState(str(p?.bodyFatPercent));
  const [conditions, setConditions] = useState<MedicalCondition[]>(p?.medicalConditions ?? []);
  const [submitted, setSubmitted] = useState(false);

  const wUnit = weightUnit === 'lb' ? t('lb') : t('kg');
  const hUnit = heightUnit === 'in' ? t('in') : t('cm');
  const wRange = weightUnit === 'lb'
    ? { min: roundTo(kgToLb(INPUT_LIMITS.weightKg.min), 0), max: roundTo(kgToLb(INPUT_LIMITS.weightKg.max), 0) }
    : INPUT_LIMITS.weightKg;
  const hRange = heightUnit === 'in'
    ? { min: roundTo(cmToIn(INPUT_LIMITS.heightCm.min), 0), max: roundTo(cmToIn(INPUT_LIMITS.heightCm.max), 0) }
    : INPUT_LIMITS.heightCm;

  const checks = useMemo(
    () => ({
      age: checkAge(ageMode, age, birth, today),
      weight: checkNumber(weight, wRange),
      height: checkNumber(height, hRange),
      target: checkNumber(target, wRange, { required: false }),
      bodyFat: checkNumber(bodyFat, INPUT_LIMITS.bodyFatPercent, { required: false }),
    }),
    [ageMode, age, birth, today, weight, height, target, bodyFat, wRange, hRange],
  );

  const msg = (e: FieldError | null, range?: { min: number; max: number }): string | null => {
    if (!e || !submitted) return null;
    if (e === 'outOfRange' && range) return t('err_outOfRange', { min: n(range.min), max: n(range.max) });
    if (e === 'ageUnsupported') return t('err_ageUnsupported', { min: SUPPORTED_AGE.min, max: SUPPORTED_AGE.max });
    return t(`err_${e}`);
  };

  const hasErrors = Object.values(checks).some((c) => c.error);

  const save = () => {
    setSubmitted(true);
    if (hasErrors) return;
    const toKg = (v: number) => (weightUnit === 'lb' ? lbToKg(v) : v);
    const profile: UserProfile = {
      name: name.trim() || undefined,
      sex,
      ageInputMode: ageMode,
      ageYears: ageMode === 'age' ? checks.age.value! : undefined,
      birthDate: ageMode === 'birthDate' ? birth.trim() : undefined,
      weightKg: toKg(checks.weight.value!),
      heightCm: heightUnit === 'in' ? inToCm(checks.height.value!) : checks.height.value!,
      goal,
      targetWeightKg: checks.target.value !== null ? toKg(checks.target.value) : undefined,
      bodyFatPercent: checks.bodyFat.value ?? undefined,
      medicalConditions: conditions,
    };
    update((s) => ({ ...s, profile }));
    if (editing && state.activity) router.back();
    else router.replace('/activity');
  };

  const toggleCondition = (c: MedicalCondition) =>
    setConditions((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]));

  return (
    <Screen
      title={t('profileTitle')}
      subtitle={t('supportedAges', { min: SUPPORTED_AGE.min, max: SUPPORTED_AGE.max })}
      back={editing}
      footer={
        <View style={{ gap: 6 }}>
          {submitted && hasErrors ? (
            <AppText size={13} align="center" color="#FF5A6E" accessibilityLiveRegion="assertive">
              {t('fixErrors')}
            </AppText>
          ) : null}
          <PrimaryButton
            testID="profile-save"
            label={editing && state.activity ? t('save') : t('continueToActivity')}
            icon={editing && state.activity ? 'content-save' : 'run-fast'}
            onPress={save}
          />
        </View>
      }
    >
      <GlowCard>
        <View style={{ gap: 14 }}>
          <TextField label={t('name')} value={name} onChangeText={setName} placeholder={t('namePlaceholder')} maxLength={40} testID="name" />
          <View style={{ gap: 8 }}>
            <AppText weight="semibold" size={14} tone="secondary">
              {t('sexForEquations')}
            </AppText>
            <View style={{ flexDirection: dir.row, gap: 10 }}>
              <View style={{ flex: 1 }}>
                <ChoiceCard title={t('male')} icon="gender-male" accent="carbs" selected={sex === 'male'} onPress={() => setSex('male')} testID="sex-male" />
              </View>
              <View style={{ flex: 1 }}>
                <ChoiceCard title={t('female')} icon="gender-female" accent="metabolism" selected={sex === 'female'} onPress={() => setSex('female')} testID="sex-female" />
              </View>
            </View>
          </View>
        </View>
      </GlowCard>

      <GlowCard>
        <View style={{ gap: 14 }}>
          <AppText weight="semibold" size={14} tone="secondary">
            {t('ageMode')}
          </AppText>
          <Segmented
            options={[
              { value: 'age', label: t('ageModeAge') },
              { value: 'birthDate', label: t('ageModeBirth') },
            ]}
            value={ageMode}
            onChange={setAgeMode}
          />
          {ageMode === 'age' ? (
            <NumberField label={t('ageModeAge')} value={age} onChangeText={setAge} placeholder={t('agePlaceholder')} unit={t('years')} error={msg(checks.age.error)} keyboardType="number-pad" testID="age" />
          ) : (
            <View style={{ gap: 6 }}>
              <TextField
                label={t('ageModeBirth')}
                value={birth}
                onChangeText={setBirth}
                placeholder="1995-06-15"
                hint={t('birthDateHint')}
                error={msg(checks.age.error)}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
                testID="birth"
              />
              {checks.age.value !== null ? (
                <AppText size={14} weight="bold" tone="secondary">
                  {t('ageComputed', { age: n(checks.age.value) })}
                </AppText>
              ) : null}
            </View>
          )}
          <Stepper label={`${t('yourWeight')} (${wUnit})`} value={weight} onChangeText={setWeight} min={wRange.min} max={wRange.max} step={0.5} icon="scale-bathroom" testID="weight" />
          {msg(checks.weight.error, wRange) ? (
            <AppText size={13} color="#FF5A6E">
              {msg(checks.weight.error, wRange)}
            </AppText>
          ) : null}
          <NumberField label={t('height')} value={height} onChangeText={setHeight} unit={hUnit} error={msg(checks.height.error, hRange)} testID="height" />
        </View>
      </GlowCard>

      <SectionTitle icon="bullseye-arrow">{t('goal')}</SectionTitle>
      <View style={{ gap: 8 }}>
        {GOALS.map((g) => (
          <ChoiceCard key={g.value} title={t(g.key)} icon={g.icon} accent="protein" selected={goal === g.value} onPress={() => setGoal(g.value)} testID={`goal-${g.value}`} />
        ))}
      </View>

      <GlowCard>
        <View style={{ gap: 14 }}>
          <NumberField label={`${t('targetWeight')} (${t('optional')})`} value={target} onChangeText={setTarget} unit={wUnit} error={msg(checks.target.error, wRange)} testID="target" />
          <NumberField
            label={`${t('bodyFat')} (${t('optional')})`}
            value={bodyFat}
            onChangeText={setBodyFat}
            unit="%"
            hint={t('bodyFatHint')}
            error={msg(checks.bodyFat.error, INPUT_LIMITS.bodyFatPercent)}
            testID="bodyfat"
          />
        </View>
      </GlowCard>

      <SectionTitle icon="medical-bag">{t('healthConditions')}</SectionTitle>
      <InfoNote text={t('healthConditionsHint')} />
      <View style={{ flexDirection: dir.row, flexWrap: 'wrap', gap: 8 }}>
        {CONDITIONS.map((c) => (
          <Chip key={c} label={t(`cond_${c}`)} selected={conditions.includes(c)} onPress={() => toggleCondition(c)} accent="heart" testID={`cond-${c}`} />
        ))}
      </View>
    </Screen>
  );
}
