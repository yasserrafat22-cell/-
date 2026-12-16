import type { ActivityLevel } from '@/types';

/**
 * Conventional physical-activity multipliers applied to RMR.
 * These are widely used estimates. They are NOT part of the original Mifflin–St Jeor
 * publication and are not attributed to any single organisation or study.
 */
export const activityFactors: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightlyActive: 1.375,
  moderatelyActive: 1.55,
  veryActive: 1.725,
  extremelyActive: 1.9,
};

export const ACTIVITY_LEVELS: ActivityLevel[] = [
  'sedentary',
  'lightlyActive',
  'moderatelyActive',
  'veryActive',
  'extremelyActive',
];
