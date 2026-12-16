import type { BodyCompositionResult } from '@/types';

/**
 * Body composition from a MEASURED body-fat percentage.
 * Fat-free mass includes water, bone, organs and muscle — it is not muscle mass alone.
 */
export function calculateBodyComposition(
  weightKg: number,
  heightCm: number,
  bodyFatPercent: number,
): BodyCompositionResult {
  const heightMeters = heightCm / 100;
  const fatMassKg = (weightKg * bodyFatPercent) / 100;
  const fatFreeMassKg = weightKg - fatMassKg;
  return {
    bodyFatPercent,
    fatMassKg,
    fatFreeMassKg,
    ffmi: fatFreeMassKg / heightMeters ** 2,
    fmi: fatMassKg / heightMeters ** 2,
  };
}
