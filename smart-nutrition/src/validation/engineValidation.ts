import { AMDR, INPUT_LIMITS } from '@/constants/nutritionStandards';
import { isAgeSupported } from '@/calculations/ageAnalysis';
import type { EngineInput, MacroSplit } from '@/types';

export type MacroSplitError = 'sumNot100' | 'proteinOutOfAmdr' | 'fatOutOfAmdr' | 'carbOutOfAmdr' | 'invalid';

export function validateMacroSplit(split: MacroSplit): MacroSplitError[] {
  const errors: MacroSplitError[] = [];
  const vals = [split.proteinPct, split.fatPct, split.carbPct];
  if (vals.some((v) => !Number.isFinite(v) || v < 0)) return ['invalid'];
  if (Math.abs(vals[0] + vals[1] + vals[2] - 100) > 1e-9) errors.push('sumNot100');
  if (split.proteinPct < AMDR.protein.min || split.proteinPct > AMDR.protein.max) errors.push('proteinOutOfAmdr');
  if (split.fatPct < AMDR.fat.min || split.fatPct > AMDR.fat.max) errors.push('fatOutOfAmdr');
  if (split.carbPct < AMDR.carbohydrate.min || split.carbPct > AMDR.carbohydrate.max) errors.push('carbOutOfAmdr');
  return errors;
}

const inRange = (v: number | undefined, r: { min: number; max: number }) =>
  v !== undefined && Number.isFinite(v) && v >= r.min && v <= r.max;

/** Returns error codes; empty array means valid. The engine never computes on invalid input. */
export function validateEngineInput(input: EngineInput): string[] {
  const errors: string[] = [];
  if (input.sex !== 'male' && input.sex !== 'female') errors.push('sex');
  if (!isAgeSupported(input.ageYears)) errors.push('ageOutOfRange');
  if (!inRange(input.weightKg, INPUT_LIMITS.weightKg)) errors.push('weight');
  if (!inRange(input.heightCm, INPUT_LIMITS.heightCm)) errors.push('height');
  if (input.bodyFatPercent !== undefined && !inRange(input.bodyFatPercent, INPUT_LIMITS.bodyFatPercent)) {
    errors.push('bodyFat');
  }
  errors.push(...validateMacroSplit(input.settings.macroSplit).map((e) => `macro:${e}`));
  return errors;
}
