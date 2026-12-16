import { AMDR, KCAL_PER_GRAM, PROTEIN_REFERENCE } from '@/constants/nutritionStandards';
import type { Range } from '@/types';

export function calculateProtein(targetCalories: number, proteinPct: number): { kcal: number; grams: number } {
  const kcal = targetCalories * (proteinPct / 100);
  return { kcal, grams: kcal / KCAL_PER_GRAM.protein };
}

export function proteinRdaGrams(weightKg: number): number {
  return weightKg * PROTEIN_REFERENCE.rdaGPerKg;
}

export function athleteProteinRange(weightKg: number): Range {
  return { min: weightKg * PROTEIN_REFERENCE.athlete.min, max: weightKg * PROTEIN_REFERENCE.athlete.max };
}

export function olderAdultProteinRange(weightKg: number, age: number): Range | null {
  if (age < PROTEIN_REFERENCE.olderAdultFromAge) return null;
  return { min: weightKg * PROTEIN_REFERENCE.olderAdult.min, max: weightKg * PROTEIN_REFERENCE.olderAdult.max };
}

export function isProteinPctInAmdr(pct: number): boolean {
  return pct >= AMDR.protein.min && pct <= AMDR.protein.max;
}

export type ProteinFlag =
  | 'belowRda'
  | 'belowAthleteRange'
  | 'aboveAthleteRange'
  | 'belowOlderRange';

/**
 * Compare the calculated grams with the single most relevant reference set.
 * References are never added together.
 */
export function evaluateProtein(params: {
  grams: number;
  weightKg: number;
  age: number;
  exercisesRegularly: boolean;
}): ProteinFlag[] {
  const { grams, weightKg, age, exercisesRegularly } = params;
  const flags: ProteinFlag[] = [];
  if (grams < proteinRdaGrams(weightKg)) flags.push('belowRda');
  const older = olderAdultProteinRange(weightKg, age);
  if (older && grams < older.min) flags.push('belowOlderRange');
  if (exercisesRegularly) {
    const athlete = athleteProteinRange(weightKg);
    if (grams < athlete.min) flags.push('belowAthleteRange');
    if (grams > athlete.max) flags.push('aboveAthleteRange');
  }
  return flags;
}
