import { ageFromBirthDate, parseIsoDate } from '@/calculations/ageAnalysis';
import { exercisesRegularly } from '@/calculations/activity';
import type { AppState, HistoryRecord } from '@/storage/schema';
import type { EngineInput, NutritionResult, UserProfile } from '@/types';
import { newId } from './dates';

/** Current age in completed years. With a birth date, it updates automatically as time passes. */
export function resolveAge(profile: UserProfile, today: Date = new Date()): number {
  if (profile.ageInputMode === 'birthDate' && profile.birthDate) {
    const d = parseIsoDate(profile.birthDate);
    return d ? ageFromBirthDate(d, today) : Number.NaN;
  }
  return profile.ageYears ?? Number.NaN;
}

export function buildEngineInput(state: AppState, today: Date = new Date()): EngineInput | null {
  const { profile, activity, settings } = state;
  if (!profile || !activity) return null;
  return {
    sex: profile.sex,
    ageYears: resolveAge(profile, today),
    weightKg: profile.weightKg,
    heightCm: profile.heightCm,
    activityLevel: activity.selectedLevel,
    goal: profile.goal,
    bodyFatPercent: profile.bodyFatPercent,
    medicalConditions: profile.medicalConditions,
    exercisesRegularly: exercisesRegularly(activity),
    settings: { rmrEquation: settings.rmrEquation, macroSplit: settings.macroSplit },
  };
}

export function toHistoryRecord(r: NutritionResult, now: Date = new Date()): HistoryRecord {
  return {
    id: newId(),
    createdAt: now.toISOString(),
    ageYears: r.input.ageYears,
    sex: r.input.sex,
    weightKg: r.input.weightKg,
    heightCm: r.input.heightCm,
    activityLevel: r.activity.level,
    activityFactor: r.activity.factor,
    goal: r.goal.requested,
    appliedGoal: r.goal.applied,
    rmrEquation: r.rmr.equationUsed,
    rmr: r.rmr.selected,
    tdee: r.tdee,
    targetCalories: r.goal.targetCalories,
    proteinG: r.macros.protein.grams,
    fatG: r.macros.fat.grams,
    carbsG: r.macros.carbohydrates.grams,
    fiberG: r.fiber.byEnergyGrams,
    totalWaterL: r.hydration.totalWaterL,
    beverageL: r.hydration.beverageL,
    bmi: r.bmi.value,
    engineVersion: r.engineVersion,
  };
}
