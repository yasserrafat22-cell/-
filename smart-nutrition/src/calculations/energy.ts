import { activityFactors, ACTIVITY_LEVELS } from '@/constants/activityFactors';
import type { ActivityLevel } from '@/types';

/**
 * Energy model registry. v1 uses RMR × activity factor only.
 * 'eer2023' (National Academies 2023, DOI 10.17226/26818) is reserved for a future version and
 * intentionally NOT implemented or used in default calculations.
 */
export type EnergyModelId = 'rmrTimesActivityFactor' | 'eer2023';
export const ACTIVE_ENERGY_MODEL: EnergyModelId = 'rmrTimesActivityFactor';

/**
 * TDEE = RMR × activity factor. Exercise calories are already represented by the factor
 * and must not be added again.
 */
export function calculateTDEE(rmr: number, level: ActivityLevel): number {
  return rmr * activityFactors[level];
}

export function tdeeForAllLevels(rmr: number): { level: ActivityLevel; factor: number; tdee: number }[] {
  return ACTIVITY_LEVELS.map((level) => ({
    level,
    factor: activityFactors[level],
    tdee: calculateTDEE(rmr, level),
  }));
}

/**
 * TDEE − RMR. This includes the thermic effect of food, non-exercise activity and exercise;
 * it is NOT "exercise calories" alone.
 */
export function nonRestingEnergy(rmr: number, tdee: number): number {
  return tdee - rmr;
}
