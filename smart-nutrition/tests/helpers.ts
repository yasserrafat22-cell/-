import { DEFAULT_MACRO_SPLIT } from '@/constants/nutritionStandards';
import type { EngineInput } from '@/types';

/** Absolute-tolerance comparison (spec values are rounded to 2 decimals). */
export function expectClose(actual: number, expected: number, tol = 0.01): void {
  if (!(Math.abs(actual - expected) <= tol)) {
    throw new Error(`Expected ${actual} to be within ${tol} of ${expected}`);
  }
}

export function baseInput(overrides: Partial<EngineInput> = {}): EngineInput {
  return {
    sex: 'male',
    ageYears: 30,
    weightKg: 85,
    heightCm: 175,
    activityLevel: 'moderatelyActive',
    goal: 'maintain',
    medicalConditions: [],
    exercisesRegularly: false,
    settings: { rmrEquation: 'mifflin', macroSplit: { ...DEFAULT_MACRO_SPLIT } },
    ...overrides,
  };
}
