import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { GlowCard } from '@/components/GlowCard';
import { ChoiceCard, NumberField, Segmented } from '@/components/Inputs';
import { Disclaimer, InfoNote } from '@/components/Notices';
import { KeyValue, Screen } from '@/components/Screen';
import { calculateBMI, classifyBMI, referenceWeightRange } from '@/calculations/bmi';
import { calculateBodyComposition } from '@/calculations/bodyComposition';
import { calculateCarbohydrates } from '@/calculations/carbohydrates';
import { calculateTDEE } from '@/calculations/energy';
import { calculateFat } from '@/calculations/fat';
import { calculateGoalCalories } from '@/calculations/goals';
import { calculateHeartRate } from '@/calculations/heartRate';
import { getWaterReference } from '@/calculations/hydration';
import { compareRmrEquations } from '@/calculations/metabolism';
import { calculateProtein } from '@/calculations/protein';
import { activityFactors, ACTIVITY_LEVELS } from '@/constants/activityFactors';
import { INPUT_LIMITS, SUPPORTED_AGE } from '@/constants/nutritionStandards';
import { useAppStore, useI18n } from '@/hooks/AppStore';
import { useTheme } from '@/theme/useTheme';
import type { ActivityLevel, Goal, Sex } from '@/types';
import { parseLocaleNumber, roundTo } from '@/utils/numbers';
import { resolveAge } from '@/utils/profile';
import { validateMacroSplit } from '@/validation/engineValidation';
import { checkNumber, type FieldError } from '@/validation/profileValidation';
import { CALCULATORS, type CalculatorId } from './calculatorDefs';

type Field = 'sex' | 'age' | 'weight' | 'height' | 'bodyFat' | 'bodyFatRequired' | 'level' | 'goal' | 'calories' | 'split';

const FIELDS: Record<CalculatorId, Field[]> = {
  rmr: ['sex', 'age', 'weight', 'height', 'bodyFat'],
  calories: ['sex', 'age', 'weight', 'height', 'level', 'goal'],
  macros: ['calories', 'split'],
  bmi: ['weight', 'height'],
  refWeight: ['height'],
  bodyComp: ['weight', 'height', 'bodyFatRequired'],
  heart: ['age'],
  water: ['sex'],
};

export default function CalculatorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: CalculatorId }>();
  const def = CALCULATORS.find((c) => c.id === id) ?? CALCULATORS[0];
  const fields = FIELDS[def.id];
  const { state, outcome, today } = useAppStore();
  const { t, n, rng } = useI18n();
  const { dir, accent } = useTheme();

  const [sex, setSex] = useState<Sex>('male');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [level, setLevel] = useState<ActivityLevel>('moderatelyActive');
  const [goal, setGoal] = useState<Goal>('maintain');
  const [calories, setCalories] = useState('');
  const [pp, setPp] = useState('25');
  const [fp, setFp] = useState('30');
  const [cp, setCp] = useState('45');
  const [shown, setShown] = useState(false);

  const fillFromProfile = () => {
    const p = state.profile;
    if (!p) return;
    setSex(p.sex);
    const a = resolveAge(p, today);
    if (Number.isFinite(a)) setAge(String(a));
    setWeight(String(roundTo(p.weightKg, 1)));
    setHeight(String(roundTo(p.heightCm, 1)));
    setBodyFat(p.bodyFatPercent !== undefined ? String(p.bodyFatPercent) : '');
    if (state.activity) setLevel(state.activity.selectedLevel);
    setGoal(p.goal);
    if (outcome?.ok) setCalories(String(Math.round(outcome.result.goal.targetCalories)));
  };

  const c = {
    age: checkNumber(age, { min: 1, max: 150 }, { integer: true }),
    weight: checkNumber(weight, INPUT_LIMITS.weightKg),
    height: checkNumber(height, INPUT_LIMITS.heightCm),
    bodyFat: checkNumber(bodyFat, INPUT_LIMITS.bodyFatPercent, { required: fields.includes('bodyFatRequired') }),
    calories: checkNumber(calories, { min: 800, max: 6000 }),
  };
  const ageUnsupported = c.age.value !== null && (c.age.value < SUPPORTED_AGE.min || c.age.value > SUPPORTED_AGE.max);
  const split = { proteinPct: parseLocaleNumber(pp) ?? Number.NaN, fatPct: parseLocaleNumber(fp) ?? Number.NaN, carbPct: parseLocaleNumber(cp) ?? Number.NaN };
  const splitErrors = fields.includes('split') ? validateMacroSplit(split) : [];

  const err = (e: FieldError | null, range?: { min: number; max: number }) => {
    if (!shown || !e) return null;
    return e === 'outOfRange' && range ? t('err_outOfRange', { min: n(range.min), max: n(range.max) }) : t(`err_${e}`);
  };

  const relevantErrors =
    (fields.includes('age') && (c.age.error || ageUnsupported)) ||
    (fields.includes('weight') && c.weight.error) ||
    (fields.includes('height') && c.height.error) ||
    ((fields.includes('bodyFat') || fields.includes('bodyFatRequired')) && c.bodyFat.error) ||
    (fields.includes('calories') && c.calories.error) ||
    splitErrors.length > 0;
  const valid = shown && !relevantErrors;

  const results = valid ? renderResults() : null;
  function renderResults(): React.ReactNode {
    const W = c.weight.value!;
    const H = c.height.value!;
    const A = c.age.value!;
    switch (def.id) {
      case 'rmr': {
        const cmp = compareRmrEquations(W, H, A, sex, c.bodyFat.value ?? undefined);
        return (
          <>
            <KeyValue label={t('mifflin')} value={`${n(cmp.mifflin, 1)} ${t('kcalPerDay')}`} strong />
            <KeyValue label={t('harrisBenedict')} value={`${n(cmp.harrisBenedict, 1)} ${t('kcalPerDay')}`} />
            <KeyValue label={t('cunningham')} value={cmp.cunningham === null ? t('needsBodyFat') : `${n(cmp.cunningham, 1)} ${t('kcalPerDay')}`} />
            <AppText size={12} tone="muted">
              {t('noAverage')}
            </AppText>
          </>
        );
      }
      case 'calories': {
        const rmr = compareRmrEquations(W, H, A, sex).mifflin;
        const tdee = calculateTDEE(rmr, level);
        const g = calculateGoalCalories(tdee, goal);
        return (
          <>
            <KeyValue label={t('rmrLabel')} value={`${n(rmr, 1)} ${t('kcal')}`} />
            <KeyValue label={t('tdeeLabel')} value={`${n(tdee, 1)} ${t('kcal')}`} />
            <KeyValue label={t('targetCalories')} value={`${n(g.targetCalories)} ${t('kcal')}`} strong />
            <KeyValue label={t('difference')} value={`${n(g.difference)} ${t('kcal')} (${n(g.differencePct)}%)`} />
          </>
        );
      }
      case 'macros': {
        const kcal = c.calories.value!;
        const p = calculateProtein(kcal, split.proteinPct);
        const f = calculateFat(kcal, split.fatPct);
        const cb = calculateCarbohydrates(kcal, p.grams, f.grams);
        return (
          <>
            <KeyValue label={t('protein')} value={`${n(p.grams, 1)} ${t('g')} · ${n(p.kcal)} ${t('kcal')}`} color={accent('protein').solid} />
            <KeyValue label={t('fat')} value={`${n(f.grams, 1)} ${t('g')} · ${n(f.kcal)} ${t('kcal')}`} color={accent('fat').solid} />
            <KeyValue label={t('carbs')} value={`${n(cb.grams, 1)} ${t('g')} · ${n(cb.kcal)} ${t('kcal')}`} color={accent('carbs').solid} />
          </>
        );
      }
      case 'bmi': {
        const b = calculateBMI(W, H);
        return (
          <>
            <KeyValue label="BMI" value={n(b, 1)} strong />
            <KeyValue label={t('result')} value={t(`bmi_${classifyBMI(b)}`)} />
            <AppText size={12} tone="muted">
              {t('bmiNote')}
            </AppText>
          </>
        );
      }
      case 'refWeight': {
        const r = referenceWeightRange(H);
        return <KeyValue label={t('referenceWeight')} value={`${rng(r.min, r.max, 1)} ${t('kg')}`} strong />;
      }
      case 'bodyComp': {
        const bc = calculateBodyComposition(W, H, c.bodyFat.value!);
        return (
          <>
            <KeyValue label="FM" value={`${n(bc.fatMassKg, 1)} ${t('kg')}`} />
            <KeyValue label="FFM" value={`${n(bc.fatFreeMassKg, 1)} ${t('kg')}`} />
            <KeyValue label="FFMI" value={n(bc.ffmi, 1)} strong />
            <KeyValue label="FMI" value={n(bc.fmi, 1)} />
          </>
        );
      }
      case 'heart': {
        const hr = calculateHeartRate(A);
        return (
          <>
            <KeyValue label={t('maxHr')} value={`${n(hr.max)} ${t('bpm')}`} strong />
            <KeyValue label={t('moderateZone')} value={`${rng(hr.moderate.min, hr.moderate.max)}`} />
            <KeyValue label={t('vigorousZone')} value={`${rng(hr.vigorous.min, hr.vigorous.max)}`} />
            <AppText size={12} tone="muted">
              {t('w_heartRateCaution')}
            </AppText>
          </>
        );
      }
      case 'water': {
        const w = getWaterReference(sex);
        return (
          <>
            <KeyValue label={t('totalWater')} value={`${n(w.totalWaterL, 1)} ${t('L')}`} strong />
            <KeyValue label={t('beverageWater')} value={`${n(w.beverageL, 1)} ${t('L')}`} />
          </>
        );
      }
    }
  }

  return (
    <Screen title={t(def.title)} back>
      {state.profile ? <PrimaryButton compact variant="outline" label={t('fillFromProfile')} icon="account-arrow-down" onPress={fillFromProfile} testID="fill-profile" /> : null}
      <GlowCard accent={def.accent}>
        <View style={{ gap: 12 }}>
          {fields.includes('sex') ? (
            <Segmented
              options={[
                { value: 'male', label: t('male') },
                { value: 'female', label: t('female') },
              ]}
              value={sex}
              onChange={setSex}
            />
          ) : null}
          {fields.includes('age') ? (
            <NumberField
              label={t('ageModeAge')}
              value={age}
              onChangeText={setAge}
              unit={t('years')}
              keyboardType="number-pad"
              error={shown && ageUnsupported ? t('err_ageUnsupported', { min: SUPPORTED_AGE.min, max: SUPPORTED_AGE.max }) : err(c.age.error)}
              testID="calc-age"
            />
          ) : null}
          {fields.includes('weight') ? <NumberField label={t('weight')} value={weight} onChangeText={setWeight} unit={t('kg')} error={err(c.weight.error, INPUT_LIMITS.weightKg)} testID="calc-weight" /> : null}
          {fields.includes('height') ? <NumberField label={t('height')} value={height} onChangeText={setHeight} unit={t('cm')} error={err(c.height.error, INPUT_LIMITS.heightCm)} testID="calc-height" /> : null}
          {fields.includes('bodyFat') || fields.includes('bodyFatRequired') ? (
            <NumberField
              label={fields.includes('bodyFat') ? `${t('bodyFat')} (${t('optional')})` : t('bodyFat')}
              value={bodyFat}
              onChangeText={setBodyFat}
              unit="%"
              hint={t('bodyFatHint')}
              error={err(c.bodyFat.error, INPUT_LIMITS.bodyFatPercent)}
              testID="calc-bodyfat"
            />
          ) : null}
          {fields.includes('calories') ? <NumberField label={t('targetCalories')} value={calories} onChangeText={setCalories} unit={t('kcal')} error={err(c.calories.error, { min: 800, max: 6000 })} testID="calc-kcal" /> : null}
          {fields.includes('split') ? (
            <>
              <View style={{ flexDirection: dir.row, gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <NumberField label={t('protein')} value={pp} onChangeText={setPp} unit="%" />
                </View>
                <View style={{ flex: 1 }}>
                  <NumberField label={t('fat')} value={fp} onChangeText={setFp} unit="%" />
                </View>
                <View style={{ flex: 1 }}>
                  <NumberField label={t('carbs')} value={cp} onChangeText={setCp} unit="%" />
                </View>
              </View>
              {shown
                ? splitErrors.map((e) => (
                    <AppText key={e} size={13} color="#FF5A6E">
                      {t(`macroErr_${e}`)}
                    </AppText>
                  ))
                : null}
              <AppText size={12} tone="muted">
                {t('macroRanges')}
              </AppText>
            </>
          ) : null}
          {fields.includes('level') ? (
            <View style={{ gap: 8 }}>
              {ACTIVITY_LEVELS.map((l) => (
                <ChoiceCard key={l} title={`${t(`lvl_${l}`)} · ${n(activityFactors[l], 3)}`} selected={level === l} onPress={() => setLevel(l)} accent="activity" />
              ))}
            </View>
          ) : null}
          {fields.includes('goal') ? (
            <Segmented
              options={[
                { value: 'lose', label: t('goalLose') },
                { value: 'maintain', label: t('goalMaintain') },
                { value: 'gain', label: t('goalGain') },
              ]}
              value={goal}
              onChange={setGoal}
            />
          ) : null}
          <PrimaryButton label={t('calculate')} icon="calculator" accent={def.accent} onPress={() => setShown(true)} testID="calc-run" />
        </View>
      </GlowCard>
      {results ? (
        <GlowCard accent={def.accent} filled testID="calc-result">
          <AppText weight="bold" size={16}>
            {t('result')}
          </AppText>
          {results}
        </GlowCard>
      ) : null}
      {def.id === 'calories' ? <InfoNote text={t('heuristicNote')} /> : null}
      <Disclaimer />
    </Screen>
  );
}
