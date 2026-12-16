import { AMDR, CARB_RDA_G, KCAL_PER_GRAM } from '@/constants/nutritionStandards';

/** Carbohydrates take the remaining energy after protein and fat (full precision, no rounding). */
export function calculateCarbohydrates(
  targetCalories: number,
  proteinGrams: number,
  fatGrams: number,
): { kcal: number; grams: number } {
  const kcal = targetCalories - (proteinGrams * KCAL_PER_GRAM.protein + fatGrams * KCAL_PER_GRAM.fat);
  return { kcal, grams: kcal / KCAL_PER_GRAM.carbohydrate };
}

export const CARBOHYDRATE_RDA_GRAMS = CARB_RDA_G;

export function isCarbPctInAmdr(pct: number): boolean {
  return pct >= AMDR.carbohydrate.min && pct <= AMDR.carbohydrate.max;
}

/** Total kcal = P×4 + F×9 + C×4. */
export function macroEnergy(proteinGrams: number, fatGrams: number, carbGrams: number): number {
  return (
    proteinGrams * KCAL_PER_GRAM.protein +
    fatGrams * KCAL_PER_GRAM.fat +
    carbGrams * KCAL_PER_GRAM.carbohydrate
  );
}
