import { goalFactors } from '@/constants/nutritionStandards';
import type { Goal, MedicalCondition } from '@/types';

export interface GoalCalories {
  factor: number;
  targetCalories: number;
  difference: number;
  differencePct: number;
}

export function calculateGoalCalories(tdee: number, goal: Goal): GoalCalories {
  const factor = goalFactors[goal];
  const targetCalories = tdee * factor;
  const difference = targetCalories - tdee;
  return { factor, targetCalories, difference, differencePct: (difference / tdee) * 100 };
}

const LOSE_BLOCKING_CONDITIONS: MedicalCondition[] = ['eatingDisorder', 'malnutrition'];

/**
 * Safety gate: no automatic weight-loss target for underweight users or for
 * conditions that require specialist supervision. Falls back to maintenance.
 */
export function resolveGoal(
  requested: Goal,
  bmi: number,
  conditions: MedicalCondition[],
): { applied: Goal; blockedBy: 'underweight' | 'condition' | null } {
  if (requested !== 'lose') return { applied: requested, blockedBy: null };
  if (conditions.some((c) => LOSE_BLOCKING_CONDITIONS.includes(c))) {
    return { applied: 'maintain', blockedBy: 'condition' };
  }
  if (bmi < 18.5) return { applied: 'maintain', blockedBy: 'underweight' };
  return { applied: 'lose', blockedBy: null };
}
