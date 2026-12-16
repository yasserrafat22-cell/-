import { WATER_REFERENCE } from '@/constants/nutritionStandards';
import type { Sex } from '@/types';

/**
 * Adequate Intake for water. totalWaterL includes water from food AND beverages;
 * beverageL is the approximate part that comes from drinks. No arbitrary age/activity multipliers.
 */
export function getWaterReference(sex: Sex): { totalWaterL: number; beverageL: number } {
  const ref = WATER_REFERENCE[sex];
  return { totalWaterL: ref.totalWaterL, beverageL: ref.beverageL };
}
