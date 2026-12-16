import { activityFactors } from '@/constants/activityFactors';
import type { ActivityLevel, ActivityProfile, ExerciseIntensity, WorkType } from '@/types';

/**
 * Activity-level SUGGESTION.
 *
 * IMPORTANT: this is an approximate rule set specific to this app, NOT a validated scientific model.
 * It only helps the user choose a conventional activity factor; the user confirms or overrides it.
 * It considers occupation, training volume and intensity, and optional daily movement — never the
 * number of training days alone, and never age.
 */

export const ACTIVITY_SUGGESTION_IS_HEURISTIC = true;

const WORK_POINTS: Record<WorkType, number> = {
  desk: 0,
  standing: 1,
  walking: 2,
  heavy: 3,
  veryHeavy: 4,
};

/**
 * Intensity weights convert session minutes into "moderate-equivalent" minutes.
 * The 2× weight for vigorous follows the WHO 2020 equivalence (75 vigorous ≈ 150 moderate);
 * the 0.5× weight for light activity is an app assumption.
 */
const INTENSITY_WEIGHT: Record<ExerciseIntensity, number> = {
  light: 0.5,
  moderate: 1,
  vigorous: 2,
};

export type ActivityReason =
  | 'workDesk'
  | 'workStanding'
  | 'workWalking'
  | 'workHeavy'
  | 'workVeryHeavy'
  | 'noExercise'
  | 'exerciseBelowWho'
  | 'exerciseMeetsWho'
  | 'exerciseAboveWho'
  | 'exerciseVeryHigh'
  | 'stepsHigh'
  | 'stepsModerate'
  | 'walksAtWork'
  | 'activeCommute'
  | 'longSitting';

export interface ActivitySuggestion {
  level: ActivityLevel;
  factor: number;
  score: number;
  weeklyModerateEquivalentMinutes: number;
  reasons: ActivityReason[];
  isHeuristic: true;
}

export function weeklyModerateEquivalentMinutes(
  days: number,
  minutes: number,
  intensity: ExerciseIntensity,
): number {
  return Math.max(0, days) * Math.max(0, minutes) * INTENSITY_WEIGHT[intensity];
}

function exercisePoints(eqMinutes: number): { points: number; reason: ActivityReason } {
  if (eqMinutes <= 0) return { points: 0, reason: 'noExercise' };
  if (eqMinutes < 150) return { points: eqMinutes < 60 ? 0 : 1, reason: 'exerciseBelowWho' };
  if (eqMinutes < 300) return { points: 2, reason: 'exerciseMeetsWho' };
  if (eqMinutes < 450) return { points: 3, reason: 'exerciseAboveWho' };
  return { points: 4, reason: 'exerciseVeryHigh' };
}

export function scoreToLevel(score: number): ActivityLevel {
  if (score < 1) return 'sedentary';
  if (score < 2) return 'lightlyActive';
  if (score < 3.5) return 'moderatelyActive';
  if (score < 5) return 'veryActive';
  return 'extremelyActive';
}

export function suggestActivityLevel(
  a: Pick<
    ActivityProfile,
    | 'workType'
    | 'trainingDaysPerWeek'
    | 'sessionMinutes'
    | 'intensity'
    | 'dailySteps'
    | 'sittingHours'
    | 'commute'
    | 'walksAtWork'
    | 'exerciseTypes'
  >,
): ActivitySuggestion {
  const reasons: ActivityReason[] = [];
  const workReason: Record<WorkType, ActivityReason> = {
    desk: 'workDesk',
    standing: 'workStanding',
    walking: 'workWalking',
    heavy: 'workHeavy',
    veryHeavy: 'workVeryHeavy',
  };
  let score = WORK_POINTS[a.workType];
  reasons.push(workReason[a.workType]);

  const noExercise = a.exerciseTypes.length === 0 || a.exerciseTypes.includes('none');
  const eq = noExercise
    ? 0
    : weeklyModerateEquivalentMinutes(a.trainingDaysPerWeek, a.sessionMinutes, a.intensity);
  const ex = exercisePoints(eq);
  score += ex.points;
  reasons.push(ex.reason);

  if (a.dailySteps !== undefined) {
    if (a.dailySteps >= 10000) {
      score += 1;
      reasons.push('stepsHigh');
    } else if (a.dailySteps >= 7500) {
      score += 0.5;
      reasons.push('stepsModerate');
    }
  }
  if (a.walksAtWork && a.workType !== 'walking') {
    score += 0.5;
    reasons.push('walksAtWork');
  }
  if (a.commute === 'walkingCycling') {
    score += 0.5;
    reasons.push('activeCommute');
  }
  if (a.sittingHours !== undefined && a.sittingHours >= 10) {
    score = Math.max(0, score - 0.5);
    reasons.push('longSitting');
  }

  const level = scoreToLevel(score);
  return {
    level,
    factor: activityFactors[level],
    score,
    weeklyModerateEquivalentMinutes: eq,
    reasons,
    isHeuristic: true,
  };
}

export function getActivityFactor(level: ActivityLevel): number {
  return activityFactors[level];
}

/** "Exercises regularly" for reference checks only (athlete protein range). */
export function exercisesRegularly(a: Pick<ActivityProfile, 'trainingDaysPerWeek' | 'sessionMinutes' | 'exerciseTypes' | 'resistanceTraining'>): boolean {
  if (a.exerciseTypes.length === 0 || a.exerciseTypes.includes('none')) return false;
  return a.trainingDaysPerWeek >= 3 && a.sessionMinutes >= 30;
}
