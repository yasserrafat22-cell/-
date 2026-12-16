import { REFERENCE_BMI } from '@/constants/nutritionStandards';
import type { BmiCategory, Range } from '@/types';

export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightMeters = heightCm / 100;
  return weightKg / heightMeters ** 2;
}

/** Classify using the UNROUNDED value (CDC adult categories). */
export function classifyBMI(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'healthy';
  if (bmi < 30) return 'overweight';
  if (bmi < 35) return 'obesity1';
  if (bmi < 40) return 'obesity2';
  return 'obesity3';
}

/** Approximate reference weight range for BMI 18.5–24.9. Not a mandatory "ideal weight". */
export function referenceWeightRange(heightCm: number): Range {
  const heightMeters = heightCm / 100;
  return { min: REFERENCE_BMI.min * heightMeters ** 2, max: REFERENCE_BMI.max * heightMeters ** 2 };
}
