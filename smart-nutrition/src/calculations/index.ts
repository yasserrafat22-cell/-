/**
 * Nutrition Calculation Engine.
 * Pure functions, metric units, full precision. Rounding happens in the UI only.
 */
import { ENGINE_VERSION, CARB_RDA_G } from '@/constants/nutritionStandards';
import type { EngineInput, EngineOutcome, EngineWarning, NutritionResult } from '@/types';
import { validateEngineInput } from '@/validation/engineValidation';
import { getAgeGroup } from './ageAnalysis';
import { calculateBMI, classifyBMI, referenceWeightRange } from './bmi';
import { calculateBodyComposition } from './bodyComposition';
import { calculateCarbohydrates, macroEnergy } from './carbohydrates';
import { calculateTDEE } from './energy';
import { calculateFat, saturatedFatLimit } from './fat';
import { calculateFiberByEnergy, calculateFiberReference } from './fiber';
import { calculateGoalCalories, resolveGoal } from './goals';
import { calculateHeartRate } from './heartRate';
import { getWaterReference } from './hydration';
import { compareRmrEquations, selectRmr } from './metabolism';
import {
  athleteProteinRange,
  calculateProtein,
  evaluateProtein,
  olderAdultProteinRange,
  proteinRdaGrams,
} from './protein';
import { getActivityFactor } from './activity';

export { ENGINE_VERSION };

export function computeNutritionPlan(input: EngineInput): EngineOutcome {
  if (input.medicalConditions.includes('pregnancy') || input.medicalConditions.includes('lactation')) {
    return { ok: false, reason: 'unsupportedPopulation', errors: ['pregnancyOrLactation'] };
  }
  const errors = validateEngineInput(input);
  if (errors.length > 0) return { ok: false, reason: 'invalidInput', errors };

  const { sex, ageYears: age, weightKg: weight, heightCm: height, settings, medicalConditions } = input;
  const warnings: EngineWarning[] = [];
  const has = (c: (typeof medicalConditions)[number]) => medicalConditions.includes(c);

  // 1. RMR
  const comparison = compareRmrEquations(weight, height, age, sex, input.bodyFatPercent);
  const rmrSel = selectRmr(comparison, settings.rmrEquation);
  if (rmrSel.fellBack) warnings.push({ code: 'cunninghamUnavailable', severity: 'info' });

  // 2. TDEE (activity applied exactly once)
  const factor = getActivityFactor(input.activityLevel);
  const tdee = calculateTDEE(rmrSel.value, input.activityLevel);

  // 3. BMI (needed by the goal safety gate)
  const bmi = calculateBMI(weight, height);
  const bmiCategory = classifyBMI(bmi);

  // 4. Goal
  const resolved = resolveGoal(input.goal, bmi, medicalConditions);
  if (resolved.blockedBy === 'underweight') warnings.push({ code: 'loseBlockedUnderweight', severity: 'important' });
  if (resolved.blockedBy === 'condition') warnings.push({ code: 'loseBlockedCondition', severity: 'important' });
  const goal = calculateGoalCalories(tdee, resolved.applied);
  const target = goal.targetCalories;
  if (resolved.applied === 'lose' && age >= 65) warnings.push({ code: 'olderAdultLoseWeight', severity: 'caution' });
  if (target < rmrSel.value) warnings.push({ code: 'targetBelowRmrInfo', severity: 'info' });

  // 5. Macros
  const { proteinPct, fatPct } = settings.macroSplit;
  const protein = calculateProtein(target, proteinPct);
  const fat = calculateFat(target, fatPct);
  const carbs = calculateCarbohydrates(target, protein.grams, fat.grams);
  const satFat = saturatedFatLimit(target);
  const proteinPersonalised = !has('kidneyDisease');
  if (!proteinPersonalised) warnings.push({ code: 'proteinKidney', severity: 'important' });

  if (proteinPersonalised) {
    const flags = evaluateProtein({
      grams: protein.grams,
      weightKg: weight,
      age,
      exercisesRegularly: input.exercisesRegularly,
    });
    if (flags.includes('belowRda')) warnings.push({ code: 'proteinBelowRda', severity: 'caution' });
    if (flags.includes('belowOlderRange')) warnings.push({ code: 'proteinBelowOlderRange', severity: 'caution' });
    if (flags.includes('belowAthleteRange')) warnings.push({ code: 'proteinBelowAthleteRange', severity: 'info' });
    if (flags.includes('aboveAthleteRange')) warnings.push({ code: 'proteinAboveAthleteRange', severity: 'info' });
    if (bmi >= 30) warnings.push({ code: 'proteinObesityBasis', severity: 'info' });
  }
  if (carbs.grams < CARB_RDA_G) warnings.push({ code: 'carbsBelowRda', severity: 'info' });

  // 6. Fiber & water
  const fiberByEnergy = calculateFiberByEnergy(target);
  const water = getWaterReference(sex);
  const hydrationPersonalised = !has('fluidRestriction');
  if (!hydrationPersonalised) warnings.push({ code: 'fluidRestriction', severity: 'important' });
  if (age >= 65 && hydrationPersonalised) warnings.push({ code: 'olderAdultHydration', severity: 'info' });

  // 7. Heart rate & other safety notes
  const heartRate = calculateHeartRate(age);
  if (has('heartRateMedication')) warnings.push({ code: 'heartRateCaution', severity: 'caution' });
  if (has('heartDisease')) warnings.push({ code: 'heartCondition', severity: 'important' });
  if (has('metabolicCondition')) warnings.push({ code: 'metabolicCondition', severity: 'caution' });
  if (has('eatingDisorder')) warnings.push({ code: 'eatingDisorder', severity: 'important' });
  if (has('sarcopenia')) warnings.push({ code: 'sarcopenia', severity: 'caution' });
  if (age >= 65 || input.exercisesRegularly) warnings.push({ code: 'bmiLimitations', severity: 'info' });

  const result: NutritionResult = {
    engineVersion: ENGINE_VERSION,
    input,
    ageGroupId: getAgeGroup(age)?.id ?? '',
    rmr: {
      mifflin: comparison.mifflin,
      harrisBenedict: comparison.harrisBenedict,
      cunningham: comparison.cunningham,
      selected: rmrSel.value,
      equationUsed: rmrSel.equationUsed,
    },
    activity: { level: input.activityLevel, factor },
    tdee,
    goal: {
      requested: input.goal,
      applied: resolved.applied,
      factor: goal.factor,
      targetCalories: target,
      difference: goal.difference,
      differencePct: goal.differencePct,
    },
    macros: {
      protein: {
        grams: protein.grams,
        kcal: protein.kcal,
        pct: proteinPct,
        gramsPerKg: protein.grams / weight,
        personalised: proteinPersonalised,
        rdaGrams: proteinRdaGrams(weight),
        athleteRangeGrams: athleteProteinRange(weight),
        olderAdultRangeGrams: olderAdultProteinRange(weight, age),
      },
      fat: {
        grams: fat.grams,
        kcal: fat.kcal,
        pct: fatPct,
        saturatedMaxKcal: satFat.kcal,
        saturatedMaxGrams: satFat.grams,
      },
      carbohydrates: { grams: carbs.grams, kcal: carbs.kcal, pct: (carbs.kcal / target) * 100, rdaGrams: CARB_RDA_G },
      energyCheckKcal: macroEnergy(protein.grams, fat.grams, carbs.grams),
    },
    fiber: { byEnergyGrams: fiberByEnergy, referenceGrams: calculateFiberReference(age, sex) },
    hydration: { totalWaterL: water.totalWaterL, beverageL: water.beverageL, personalised: hydrationPersonalised },
    bmi: { value: bmi, category: bmiCategory },
    referenceWeight: referenceWeightRange(height),
    bodyComposition:
      input.bodyFatPercent !== undefined ? calculateBodyComposition(weight, height, input.bodyFatPercent) : null,
    heartRate,
    warnings,
  };
  return { ok: true, result };
}
