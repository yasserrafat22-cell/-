import { ageFromBirthDate, isAgeSupported, parseIsoDate } from '@/calculations/ageAnalysis';
import { INPUT_LIMITS, SUPPORTED_AGE } from '@/constants/nutritionStandards';
import { parseLocaleNumber } from '@/utils/numbers';
import type { AgeInputMode } from '@/types';

export type FieldError =
  | 'required'
  | 'notNumber'
  | 'notInteger'
  | 'mustBePositive'
  | 'outOfRange'
  | 'ageUnsupported'
  | 'invalidDate'
  | 'futureDate';

export interface FieldCheck<T> {
  value: T | null;
  error: FieldError | null;
}

export function checkNumber(
  raw: string,
  range: { min: number; max: number },
  opts: { required?: boolean; integer?: boolean } = {},
): FieldCheck<number> {
  const { required = true, integer = false } = opts;
  if (raw.trim() === '') return { value: null, error: required ? 'required' : null };
  const n = parseLocaleNumber(raw);
  if (n === null) return { value: null, error: 'notNumber' };
  if (n <= 0 && range.min > 0) return { value: null, error: 'mustBePositive' };
  if (integer && !Number.isInteger(n)) return { value: null, error: 'notInteger' };
  if (n < range.min || n > range.max) return { value: null, error: 'outOfRange' };
  return { value: n, error: null };
}

export function checkAge(
  mode: AgeInputMode,
  ageRaw: string,
  birthDateRaw: string,
  today: Date = new Date(),
): FieldCheck<number> {
  if (mode === 'age') {
    const r = checkNumber(ageRaw, { min: 0.0001, max: 150 }, { integer: true });
    if (r.error) return r;
    if (!isAgeSupported(r.value!)) return { value: null, error: 'ageUnsupported' };
    return r;
  }
  if (birthDateRaw.trim() === '') return { value: null, error: 'required' };
  const d = parseIsoDate(birthDateRaw);
  if (!d) return { value: null, error: 'invalidDate' };
  const age = ageFromBirthDate(d, today);
  if (Number.isNaN(age)) return { value: null, error: 'futureDate' };
  if (!isAgeSupported(age)) return { value: null, error: 'ageUnsupported' };
  return { value: age, error: null };
}

export const PROFILE_LIMITS = { ...INPUT_LIMITS, age: SUPPORTED_AGE };
