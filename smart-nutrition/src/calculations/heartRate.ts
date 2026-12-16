import type { HeartRateResult } from '@/types';

/**
 * Tanaka (2001): HRmax = 208 − 0.7 × age. Zones per AHA (moderate 50–70%, vigorous 70–85%).
 * Informational only — never used to add calories to TDEE.
 */
export function calculateHeartRate(age: number): HeartRateResult {
  const max = 208 - 0.7 * age;
  return {
    max,
    moderate: { min: max * 0.5, max: max * 0.7 },
    vigorous: { min: max * 0.7, max: max * 0.85 },
  };
}
