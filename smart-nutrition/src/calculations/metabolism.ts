import type { RmrEquation, Sex } from '@/types';

/**
 * Mifflin–St Jeor (1990) resting metabolic rate, kcal/day.
 * Output is an ESTIMATE of resting energy expenditure.
 */
export function calculateRMR(weight: number, height: number, age: number, sex: Sex): number {
  return 10 * weight + 6.25 * height - 5 * age + (sex === 'male' ? 5 : -161);
}

export const calculateMifflinRMR = calculateRMR;

/** Revised Harris–Benedict (Roza & Shizgal, 1984), kcal/day. Comparison only. */
export function calculateHarrisBenedictRMR(weight: number, height: number, age: number, sex: Sex): number {
  return sex === 'male'
    ? 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age
    : 447.593 + 9.247 * weight + 3.098 * height - 4.33 * age;
}

/** Fat-free mass (kg) from weight and a MEASURED body-fat percentage. */
export function calculateFatFreeMass(weight: number, bodyFatPercent: number): number {
  return weight * (1 - bodyFatPercent / 100);
}

/** Cunningham (1980): RMR = 500 + 22 × FFM, kcal/day. */
export function calculateCunninghamRMR(fatFreeMassKg: number): number {
  return 500 + 22 * fatFreeMassKg;
}

export interface RmrComparison {
  mifflin: number;
  harrisBenedict: number;
  /** null when no measured body-fat percentage is available. */
  cunningham: number | null;
}

export function compareRmrEquations(
  weight: number,
  height: number,
  age: number,
  sex: Sex,
  bodyFatPercent?: number,
): RmrComparison {
  return {
    mifflin: calculateMifflinRMR(weight, height, age, sex),
    harrisBenedict: calculateHarrisBenedictRMR(weight, height, age, sex),
    cunningham:
      bodyFatPercent !== undefined && Number.isFinite(bodyFatPercent)
        ? calculateCunninghamRMR(calculateFatFreeMass(weight, bodyFatPercent))
        : null,
  };
}

/**
 * Pick the RMR used downstream. Results are never averaged.
 * Cunningham falls back to Mifflin when body fat is not available.
 */
export function selectRmr(
  comparison: RmrComparison,
  equation: RmrEquation,
): { value: number; equationUsed: RmrEquation; fellBack: boolean } {
  if (equation === 'harrisBenedict') {
    return { value: comparison.harrisBenedict, equationUsed: 'harrisBenedict', fellBack: false };
  }
  if (equation === 'cunningham') {
    if (comparison.cunningham !== null) {
      return { value: comparison.cunningham, equationUsed: 'cunningham', fellBack: false };
    }
    return { value: comparison.mifflin, equationUsed: 'mifflin', fellBack: true };
  }
  return { value: comparison.mifflin, equationUsed: 'mifflin', fellBack: false };
}
