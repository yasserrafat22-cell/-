import { FIBER_G_PER_1000_KCAL } from '@/constants/nutritionStandards';
import type { Sex } from '@/types';

/** Fiber by energy: 14 g per 1000 kcal. */
export function calculateFiberByEnergy(targetCalories: number): number {
  return (targetCalories * FIBER_G_PER_1000_KCAL) / 1000;
}

/** Adequate Intake by age and sex (adults). Shown separately — never summed with the energy-based value. */
export function calculateFiberReference(age: number, sex: Sex): number {
  if (sex === 'male') {
    return age <= 50 ? 38 : 30;
  }
  return age <= 50 ? 25 : 21;
}
