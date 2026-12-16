import { AMDR, KCAL_PER_GRAM, SATURATED_FAT_MAX_PCT } from '@/constants/nutritionStandards';

export function calculateFat(targetCalories: number, fatPct: number): { kcal: number; grams: number } {
  const kcal = targetCalories * (fatPct / 100);
  return { kcal, grams: kcal / KCAL_PER_GRAM.fat };
}

/** WHO 2023: saturated fat below 10% of total energy. */
export function saturatedFatLimit(targetCalories: number): { kcal: number; grams: number } {
  const kcal = targetCalories * (SATURATED_FAT_MAX_PCT / 100);
  return { kcal, grams: kcal / KCAL_PER_GRAM.fat };
}

export function isFatPctInAmdr(pct: number): boolean {
  return pct >= AMDR.fat.min && pct <= AMDR.fat.max;
}
