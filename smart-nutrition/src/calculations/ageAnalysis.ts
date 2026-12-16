import { AGE_GROUPS, type AgeGroup } from '@/constants/ageGroups';
import { SUPPORTED_AGE } from '@/constants/nutritionStandards';
import type { Sex } from '@/types';
import { calculateMifflinRMR } from './metabolism';

/** Age coefficient in Mifflin–St Jeor (kcal/day per year). */
export const MIFFLIN_AGE_COEFFICIENT = -5;

/** Contribution of age to the Mifflin RMR: −5 × Age. */
export function ageEffect(age: number): number {
  return MIFFLIN_AGE_COEFFICIENT * age;
}

/**
 * RMR difference between two ages with all other variables fixed: −5 × (Age2 − Age1).
 * This is the equation's age term, not necessarily an individual's physiological decline.
 */
export function rmrDifferenceBetweenAges(age1: number, age2: number): number {
  return MIFFLIN_AGE_COEFFICIENT * (age2 - age1);
}

export function getAgeGroup(age: number): AgeGroup | null {
  const whole = Math.floor(age);
  return AGE_GROUPS.find((g) => whole >= g.min && whole <= g.max) ?? null;
}

export function isAgeSupported(age: number): boolean {
  return Number.isFinite(age) && age >= SUPPORTED_AGE.min && age <= SUPPORTED_AGE.max;
}

/**
 * Completed years between a birth date and `today` (local calendar dates).
 * Returns NaN for invalid dates or a birth date in the future.
 */
export function ageFromBirthDate(birth: Date, today: Date = new Date()): number {
  if (Number.isNaN(birth.getTime()) || Number.isNaN(today.getTime())) return Number.NaN;
  if (birth.getTime() > today.getTime()) return Number.NaN;
  let age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** Parse a strict YYYY-MM-DD string into a local Date (rejects impossible dates like 2023-02-30). */
export function parseIsoDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
  return date;
}

export interface AgeCurvePoint {
  age: number;
  rmr: number;
}

/** Estimated Mifflin RMR across ages with weight, height and sex held constant. */
export function buildAgeCurve(
  weight: number,
  height: number,
  sex: Sex,
  ages: number[] = [20, 30, 40, 50, 60, 70],
): AgeCurvePoint[] {
  return ages.map((age) => ({ age, rmr: calculateMifflinRMR(weight, height, age, sex) }));
}
